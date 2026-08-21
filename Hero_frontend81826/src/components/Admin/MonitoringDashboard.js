
//MonitoringDashboard.js
import React, {
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
import mqtt from "mqtt";
import axios from "axios";
import API_BASE_URL from "../../config";
import { MQTT_BROKER_URL } from "../../config";
import { useQuery } from "@tanstack/react-query";

function App() {
  const [stages, setStages] = useState({});
  const [selectedLineId, setSelectedLineId] = useState("");
  const [activeModelIndex, setActiveModelIndex] = useState(0);
  const stagesRef = useRef({});
  const modelCacheRef = useRef({});

  const isFrameLineRef = useRef(false);

  const stageIndexRefetchRef = useRef(null);
  const pitchBurstTimersRef = useRef([]);
  const isStageIndexFetchingRef = useRef(false);

  const lastPitchTriggerRef = useRef(0);
  const lastPitchValueRef = useRef({});

  const lastPrePitchTriggerRef = useRef({});
  const lastPrePitchValueRef = useRef({});

  // ✅ Bypass status from MQTT (store for ALL stages)
  const bypassStatusRef = useRef({});

  const [showProductionSummary, setShowProductionSummary] = useState(false);

  useEffect(() => {
    stagesRef.current = stages;
  }, [stages]);

  const HIDDEN_STAGE_NOS = [50, 60, 70, 110, 130, 140, 160, 180, 2011, 2012, 2013, 2023, 2070, 2090, 2110, 2111, 2200, 2201];

  const isHiddenStage = (stageNo) => HIDDEN_STAGE_NOS.includes(Number(stageNo));

  // ============================================================
  // FETCH STAGES
  // ============================================================
  const { data: stagesData = [] } = useQuery({
    queryKey: ["stages"],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/api/stages`);
      return res.data?.data || res.data || [];
    },
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  // ============================================================
  // FETCH LINES
  // ============================================================
  const { data: linesData = [] } = useQuery({
    queryKey: ["lines"],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/api/lines`);
      return res.data?.data || res.data || [];
    },
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  // ============================================================
  // FETCH STAGE RESULTS FROM DATABASE
  // ============================================================
  const {
    data: stageResultData = [],
    refetch: refetchStageResults,
    isLoading: isStageResultsLoading,
  } = useQuery({
    queryKey: ["stage-results", selectedLineId],
    enabled: !!selectedLineId,
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/api/stage-results/line/${selectedLineId}`);
      return res.data?.data || [];
    },
    refetchInterval: 3000,
    refetchOnWindowFocus: false,
    staleTime: 2000,
  });

  useEffect(() => {
    if (!linesData || linesData.length === 0) return;
    if (!selectedLineId) {
      setSelectedLineId(linesData[0].line_id);
    }
  }, [linesData, selectedLineId]);

  const selectedLine = useMemo(() => {
    return linesData?.find((line) => String(line.line_id) === String(selectedLineId));
  }, [linesData, selectedLineId]);

  const selectedLineNameText = (selectedLine?.line_name || selectedLine?.line_code || "").toLowerCase();
  const isFrameLine = selectedLineNameText.includes("frame");
  const isEngineLine = selectedLineNameText.includes("engine");

  // ============================================================
  // TODAY'S ENGINE MODEL COUNT API
  // ============================================================
  const {
    data: TODAYModelCountResponse = {},
    isLoading: isTODAYModelCountLoading,
    isError: isTODAYModelCountError,
  } = useQuery({
    queryKey: ["today-model-count"],
    enabled: isEngineLine,
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/api/sap-offline-engines/today-model-count`);
      return response.data || {};
    },
    refetchInterval: isEngineLine ? 30000 : false,
    refetchOnWindowFocus: false,
    staleTime: 10000,
  });

  useEffect(() => {
    isFrameLineRef.current = isFrameLine;
  }, [isFrameLine]);

  useEffect(() => {
    if (!isEngineLine) {
      setShowProductionSummary(false);
    }
  }, [isEngineLine]);

  // ============================================================
  // FETCH STAGE ENGINE/VIN INDEX
  // ============================================================
  const {
    data: stageEngineIndexData = [],
    refetch: refetchStageIndex,
  } = useQuery({
    queryKey: ["stage-index", selectedLineId, isFrameLine],
    enabled: !!selectedLineId,
    queryFn: async () => {
      const url = isFrameLine
        ? `${API_BASE_URL}/api/stage-engine-index/stage-vin-index`
        : `${API_BASE_URL}/api/stage-engine-index`;
      const res = await axios.get(url);
      return res.data?.data || res.data || [];
    },
    refetchInterval: false,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  useEffect(() => {
    stageIndexRefetchRef.current = refetchStageIndex;
  }, [refetchStageIndex]);

  const safeRefetchStageIndex = useCallback(async () => {
    if (isStageIndexFetchingRef.current) return;
    try {
      isStageIndexFetchingRef.current = true;
      await stageIndexRefetchRef.current?.();
    } catch (err) {
      console.error("Error refetching stage index:", err);
    } finally {
      isStageIndexFetchingRef.current = false;
    }
  }, []);

const startPitchApiBurst = useCallback(() => {
  // Stop previous polling cycle
  pitchBurstTimersRef.current.forEach((timer) =>
    clearTimeout(timer)
  );

  pitchBurstTimersRef.current = [];

  // Poll immediately and then every second for 15 seconds
  const delays = Array.from(
    { length: 16 },
    (_, index) => index * 1000
  );

  delays.forEach((delay) => {
    const timer = setTimeout(async () => {
      console.log(
        `🔄 Refetching stage index after pitch: ${delay / 1000}s`
      );

      await safeRefetchStageIndex();
    }, delay);

    pitchBurstTimersRef.current.push(timer);
  });
}, [safeRefetchStageIndex]);

  useEffect(() => {
    return () => {
      pitchBurstTimersRef.current.forEach((timer) => clearTimeout(timer));
      pitchBurstTimersRef.current = [];
    };
  }, []);

  // ============================================================
  // FILTER STAGES
  // ============================================================
  const filteredStagesData = useMemo(() => {
    if (!Array.isArray(stagesData) || !selectedLineId) return [];
    return stagesData.filter((s) => {
      const stageNo = Number(s.stage_no);
      const stageType = String(s.stage_type || "").toUpperCase();
      return (
        s.is_active === true &&
        String(s.line_id) === String(selectedLineId) &&
        stageType !== "UNRESERVED" &&
        !isHiddenStage(stageNo)
      );
    });
  }, [stagesData, selectedLineId]);

  // ============================================================
  // BUILD RESULT STATUS MAP FROM DATABASE
  // ============================================================
  const resultStatusMap = useMemo(() => {
  const map = {};

  stageResultData.forEach((item) => {
    const stageNo = Number(item.stage_no);

    map[stageNo] = {
      resultStatus:
        item.result_status === null ||
        item.result_status === undefined
          ? null
          : Number(item.result_status),

      updatedAt: item.result_updated_at,
    };
  });

  return map;
}, [stageResultData]);

  // ============================================================
  // BUILD LATEST INDEX MAP
  // ============================================================
  const latestIndexMap = useMemo(() => {
    const map = {};
    if (!Array.isArray(stageEngineIndexData)) return map;
    stageEngineIndexData.forEach((item) => {
      const stageId = String(item.stage_id || "").trim();
      if (!stageId) return;
      const existing = map[stageId];
      const itemTime = new Date(
        item.updated_at || item.engine_updated_at || item.vin_updated_at || 0
      ).getTime();
      const existingTime = new Date(
        existing?.updated_at || existing?.engine_updated_at || existing?.vin_updated_at || 0
      ).getTime();
      if (!existing || itemTime > existingTime) {
        map[stageId] = item;
      }
    });
    return map;
  }, [stageEngineIndexData]);

  // ============================================================
  // FETCH MODEL DATA
  // ============================================================
  // ============================================================
  // FETCH MODEL DATA
  // Stage will be bypassed only when the API confirms that
  // no model is configured for the current VIN and stage.
  // ============================================================
  const fetchModelData = useCallback(async (vin, stageNo) => {
    try {
      const vinValue = String(vin || "").trim();

      if (!vinValue || vinValue === "--" || !stageNo) {
        return null;
      }

      const cacheKey = `${stageNo}_${vinValue}`;

      if (modelCacheRef.current[cacheKey]) {
        return modelCacheRef.current[cacheKey];
      }

      const buildMissingModelData = (operationName = "") => ({
        modelName: "",
        operationName,
        allowBypass: true,
        modelMissing: true,
        modelLookupCompleted: true,
      });

      try {
        const res = await axios.post(
          `${API_BASE_URL}/api/vin/get-model-by-vin`,
          {
            vin_no: vinValue,
            stage_no: stageNo,
          }
        );

        const modelName = String(
          res.data?.model?.model_name ||
          res.data?.model?.model_code ||
          res.data?.modelName ||
          res.data?.modelCode ||
          ""
        ).trim();

        const operationName = String(
          res.data?.routeStep?.operation_name ||
          res.data?.operationName ||
          ""
        ).trim();

        const data = {
          modelName,
          operationName,

          allowBypass:
            res.data?.routeStep?.allow_bypass ??
            res.data?.allowBypass ??
            false,

          // Successful API response but no model returned.
          modelMissing: modelName === "",

          // Confirms API lookup has completed.
          modelLookupCompleted: true,
        };

        modelCacheRef.current[cacheKey] = data;

        return data;
      } catch (apiError) {
        const status = Number(apiError?.response?.status || 0);

        const errorMessage = String(
          apiError?.response?.data?.message ||
          apiError?.response?.data?.error ||
          apiError?.message ||
          ""
        ).toLowerCase();

        const isMissingModelResponse =
          status === 404 ||
          errorMessage.includes("model not found") ||
          errorMessage.includes("no model") ||
          errorMessage.includes("route step not found") ||
          errorMessage.includes("not mapped") ||
          errorMessage.includes("not configured");

        if (isMissingModelResponse) {
          const missingData = buildMissingModelData();

          modelCacheRef.current[cacheKey] = missingData;

          console.log(
            `Stage ${stageNo} has no model mapping for VIN ${vinValue}. Showing BYPASSED.`
          );

          return missingData;
        }

        // Network/server failures should not automatically bypass the stage.
        console.warn(
          `Model API error for VIN ${vinValue}, Stage ${stageNo}:`,
          apiError.message
        );

        return null;
      }
    } catch (err) {
      console.error(
        `Error fetching model data for VIN ${vin}, Stage ${stageNo}:`,
        err
      );

      return null;
    }
  }, []);

  // ============================================================
  // UPDATE STAGES WITH RESULTS FROM DATABASE + BYPASS FROM MQTT
  // ============================================================
  // ============================================================
  // UPDATE STAGES WITH RESULTS + MQTT BYPASS + MODEL BYPASS
  // ============================================================
  useEffect(() => {
    if (
      !Array.isArray(filteredStagesData) ||
      filteredStagesData.length === 0
    ) {
      setStages({});
      return;
    }

    const stageData = {};

    filteredStagesData.forEach((stage) => {
      const stageNo = Number(stage.stage_no);
      const stageId = String(stage.stage_id || "").trim();

      // Result values:
      // 0 = NOK
      // 1 = OK
      // 2 = IN PROGRESS
      const resultInfo = resultStatusMap[stageNo] || {};
      const resultStatus = resultInfo.resultStatus;

      // Current VIN/Engine at this stage
      const latestRecord = latestIndexMap[stageId] || null;

      const vinNo =
        latestRecord?.vin_no ||
        latestRecord?.engine_no ||
        latestRecord?.vin ||
        "";

      const previousStage = stagesRef.current?.[stageNo];

      const isSameVin =
        String(previousStage?.vin || "") === String(vinNo || "");

      // MQTT bypass status
      const bypassActiveFromMqtt =
        typeof bypassStatusRef.current?.[stageNo] === "boolean"
          ? bypassStatusRef.current[stageNo]
          : false;

      const vinValue = String(vinNo || "").trim();

      const isBlankPitch =
        vinValue.toUpperCase() === "BLANKPITCH";

      const isEmpty = vinValue === "";

      // Check cached model response for this VIN and stage
      const modelCacheKey =
        vinValue && !isBlankPitch
          ? `${stageNo}_${vinValue}`
          : "";

      const cachedModelData = modelCacheKey
        ? modelCacheRef.current[modelCacheKey]
        : null;

      const modelMissingFromApi = Boolean(
        cachedModelData?.modelLookupCompleted &&
        cachedModelData?.modelMissing
      );

      const modelMissingFromPreviousState = Boolean(
        previousStage &&
        isSameVin &&
        previousStage.modelMissing === true
      );

      const modelMissing =
        modelMissingFromApi ||
        modelMissingFromPreviousState;

      // Stage bypass conditions:
      // 1. MQTT bypass
      // 2. BLANKPITCH
      // 3. Model API returned no model
      const bypassActive =
        bypassActiveFromMqtt ||
        isBlankPitch ||
        modelMissing;

      let result = null;
      let inProgress = false;
      let status = "IDLE";

      if (bypassActive) {
        status = "BYPASSED";
        result = null;
        inProgress = false;
      } else if (isEmpty) {
        status = "IDLE";
        result = null;
        inProgress = false;
      } else if (resultStatus === 0) {
        result = 0;
        inProgress = false;
        status = "NOK";
      } else if (resultStatus === 1) {
        result = 1;
        inProgress = false;
        status = "OK";
      } else if (resultStatus === 2) {
        result = null;
        inProgress = true;
        status = "IN PROGRESS";
      } else {
        result = null;
        inProgress = false;
        status = "IDLE";
      }

      let modelName = "";
      let operationName = stage.stage_name || "";
      let allowBypass = false;

      if (vinNo && !isBlankPitch) {
        if (cachedModelData) {
          modelName =
            cachedModelData.modelName || "";

          operationName =
            cachedModelData.operationName ||
            stage.stage_name ||
            "";

          allowBypass =
            cachedModelData.allowBypass ?? false;
        } else if (previousStage && isSameVin) {
          modelName =
            previousStage.modelName === "--"
              ? ""
              : previousStage.modelName || "";

          operationName =
            previousStage.operationName ||
            stage.stage_name ||
            "";

          allowBypass =
            previousStage.allowBypass ?? false;
        }
      }

      stageData[stageNo] = {
        stage_id: stage.stage_id,
        line_id: stage.line_id,
        stage_no: stageNo,
        stage_code: stage.stage_code,
        stage_name: stage.stage_name || "",
        stage_type: stage.stage_type || "",

        vin: vinNo || "--",
        modelName: modelName || "--",
        operationName,
        allowBypass,

        modelMissing,

        modelLookupCompleted: Boolean(
          cachedModelData?.modelLookupCompleted
        ),

        bypassActive,
        result,
        inProgress,
        status,

        resultUpdatedAt: resultInfo.updatedAt,

        bypassReason: bypassActiveFromMqtt
          ? "MQTT"
          : isBlankPitch
            ? "BLANKPITCH"
            : modelMissing
              ? "MODEL_NOT_FOUND"
              : "NONE",
      };
    });

    setStages(stageData);
  }, [
    filteredStagesData,
    latestIndexMap,
    resultStatusMap,
  ]);

  // ============================================================
  // LOAD MODEL DATA SEQUENTIALLY
  // ============================================================
  // ============================================================
  // LOAD MODEL DATA SEQUENTIALLY
  // ============================================================
  useEffect(() => {
    let cancelled = false;
    let isProcessing = false;

    const applyModelDataToStage = (
      prev,
      stageNo,
      vin,
      modelData
    ) => {
      const current = prev?.[stageNo];

      if (
        !current ||
        String(current.vin || "") !== String(vin)
      ) {
        return prev;
      }

      const vinValue = String(vin || "").trim();

      const isBlankPitch =
        vinValue.toUpperCase() === "BLANKPITCH";

      const modelMissing =
        Boolean(modelData?.modelMissing);

      const mqttBypassActive =
        bypassStatusRef.current?.[stageNo] === true;

      // No model returned by API means bypassed
      const finalBypass =
        mqttBypassActive ||
        isBlankPitch ||
        modelMissing;

      let nextResult = current.result;
      let nextInProgress = current.inProgress;
      let nextStatus = current.status;

      if (finalBypass) {
        nextResult = null;
        nextInProgress = false;
        nextStatus = "BYPASSED";
      } else if (current.result === 1) {
        nextResult = 1;
        nextInProgress = false;
        nextStatus = "OK";
      } else if (current.result === 0) {
        nextResult = 0;
        nextInProgress = false;
        nextStatus = "NOK";
      } else if (current.inProgress) {
        nextResult = null;
        nextInProgress = true;
        nextStatus = "IN PROGRESS";
      } else {
        nextResult = null;
        nextInProgress = false;
        nextStatus = "IDLE";
      }

      const nextBypassReason = mqttBypassActive
        ? "MQTT"
        : isBlankPitch
          ? "BLANKPITCH"
          : modelMissing
            ? "MODEL_NOT_FOUND"
            : "NONE";

      const nextModelName =
        modelData?.modelName || "--";

      const nextOperationName =
        modelData?.operationName ||
        current.stage_name ||
        "";

      const nextAllowBypass =
        modelData?.allowBypass ?? false;

      const nextLookupCompleted =
        Boolean(modelData?.modelLookupCompleted);

      // Prevent unnecessary state updates
      if (
        current.modelName === nextModelName &&
        current.operationName === nextOperationName &&
        current.allowBypass === nextAllowBypass &&
        current.modelMissing === modelMissing &&
        current.modelLookupCompleted === nextLookupCompleted &&
        current.bypassActive === finalBypass &&
        current.bypassReason === nextBypassReason &&
        current.result === nextResult &&
        current.inProgress === nextInProgress &&
        current.status === nextStatus
      ) {
        return prev;
      }

      return {
        ...prev,

        [stageNo]: {
          ...current,

          modelName: nextModelName,
          operationName: nextOperationName,
          allowBypass: nextAllowBypass,

          modelMissing,
          modelLookupCompleted: nextLookupCompleted,

          bypassActive: finalBypass,
          bypassReason: nextBypassReason,

          result: nextResult,
          inProgress: nextInProgress,
          status: nextStatus,
        },
      };
    };

    const loadModelDataSequentially = async () => {
      if (isProcessing) return;

      isProcessing = true;

      const currentStages = stagesRef.current || {};
      const currentStageList = Object.values(currentStages);

      for (const stage of currentStageList) {
        if (cancelled) break;

        const vin = stage?.vin;
        const stageNo = stage?.stage_no;

        if (!vin || !stageNo) continue;

        const vinValue = String(vin || "").trim();

        // Do not call model API for invalid VIN values
        if (
          vinValue === "--" ||
          vinValue === "" ||
          vinValue.toUpperCase() === "BLANKPITCH"
        ) {
          continue;
        }

        const cacheKey = `${stageNo}_${vinValue}`;
        const cached = modelCacheRef.current[cacheKey];

        if (cached) {
          setStages((prev) =>
            applyModelDataToStage(
              prev,
              stageNo,
              vin,
              cached
            )
          );

          continue;
        }

        const apiData = await fetchModelData(
          vinValue,
          stageNo
        );

        if (!apiData || cancelled) {
          continue;
        }

        setStages((prev) =>
          applyModelDataToStage(
            prev,
            stageNo,
            vin,
            apiData
          )
        );

        await new Promise((resolve) =>
          setTimeout(resolve, 60)
        );
      }

      isProcessing = false;
    };

    if (Object.keys(stagesRef.current).length > 0) {
      loadModelDataSequentially();
    }

    return () => {
      cancelled = true;
      isProcessing = false;
    };
  }, [stages, fetchModelData]);

  // ============================================================
// CHANGE ONLY IN-PROGRESS STAGES OF ONE LINE TO NOK ON UI
// ============================================================
const updateInProgressStagesToNokOnUi = useCallback(
  (triggeredLineId) => {
    setStages((previousStages) => {
      let changed = false;

      const updatedStages = {
        ...previousStages,
      };

      Object.entries(previousStages).forEach(
        ([stageKey, stage]) => {
          const belongsToTriggeredLine =
            String(stage.line_id) ===
            String(triggeredLineId);

          const isInProgress =
            stage.inProgress === true ||
            stage.status === "IN PROGRESS";

          if (
            belongsToTriggeredLine &&
            isInProgress &&
            !stage.bypassActive
          ) {
            updatedStages[stageKey] = {
              ...stage,
              result: 0,
              inProgress: false,
              status: "NOK",
            };

            changed = true;
          }
        }
      );

      return changed
        ? updatedStages
        : previousStages;
    });
  },
  []
);

  // ============================================================
  // MQTT SETUP - PROCESS ALL TOPICS BUT ONLY FOR THEIR RESPECTIVE LINES
  // ============================================================
  useEffect(() => {
    if (!MQTT_BROKER_URL) {
      console.log("❌ MQTT_BROKER_URL is not defined!");
      return;
    }

    console.log("🔌 Connecting to MQTT Broker:", MQTT_BROKER_URL);

    const client = mqtt.connect(MQTT_BROKER_URL, {
      username: "mqttuser",
      password: "Theta@123",
      reconnectPeriod: 3000,
      connectTimeout: 10000,
      clean: true,
    });

    client.on("connect", () => {
      console.log("✅ MQTT Connected successfully!");

      // ✅ Subscribe to ALL topics from ALL lines
      const allActiveStages = stagesData.filter((s) => {
        const stageType = String(s.stage_type || "").toUpperCase();
        return s.is_active === true &&
          stageType !== "UNRESERVED" &&
          !isHiddenStage(Number(s.stage_no));
      });

      const allBypassTopics = allActiveStages
        .map((stage) => Number(stage.stage_no))
        .flatMap((stageNo) => [
          `ST${stageNo}_StageBypass`,
          `ST${stageNo}_Bypass`,
        ]);

      const allResultTopics = allActiveStages
        .map((stage) => Number(stage.stage_no))
        .map((stageNo) => `ST${stageNo}_Result`);

      const topicsToSubscribe = Array.from(
  new Set([
    "PITCH",       // Engine line
    "FramePITCH",  // Frame line — exact MQTT topic casing
    // Exact case-sensitive topics
    "PrePitch",
    "FramePrePitch",
    ...allBypassTopics,
    ...allResultTopics,
  ])
);

      console.log("📡 Subscribing to ALL topics:", topicsToSubscribe);

      client.subscribe(topicsToSubscribe, (err) => {
        if (err) {
          console.error("❌ MQTT subscribe error:", err);
        } else {
          console.log("✅ Successfully subscribed to ALL topics!");
        }
      });
    });

    client.on("message", async (topic, message) => {
      const cleanTopic = String(topic || "").trim();
      const value = message.toString().trim();
      const upperTopic = cleanTopic.toUpperCase();

      console.log(`📨 MQTT Message: Topic="${cleanTopic}", Value="${value}"`);

      // ============================================================
      // 1. HANDLE BYPASS FOR ANY STAGE
      // ============================================================
      const bypassMatch = cleanTopic.match(/^ST(\d+)_(StageBypass|Bypass)$/i);
      if (bypassMatch) {
        const stageNo = Number(bypassMatch[1]);
        const bypassValue = Number(value);

        if (isHiddenStage(stageNo)) return;
        if (![0, 1].includes(bypassValue)) return;

        const isBypassed = bypassValue === 1;

        console.log(`🔵 Bypass ${isBypassed ? 'ACTIVATED' : 'DEACTIVATED'} for Stage ${stageNo}`);

        bypassStatusRef.current[stageNo] = isBypassed;

        // ✅ Only update UI if this stage exists in current line
        setStages((prev) => {
          if (!prev[stageNo]) {
            console.log(
              `Stage ${stageNo} not in current line, skipping UI update`
            );

            return prev;
          }

          const currentStage = prev[stageNo];

          const vinValue = String(
            currentStage.vin || ""
          ).trim();

          const isBlankPitch =
            vinValue.toUpperCase() === "BLANKPITCH";

          const isModelMissing =
            currentStage.modelMissing === true;

          // MQTT bypass, BLANKPITCH or model missing
          const finalBypass =
            isBypassed ||
            isBlankPitch ||
            isModelMissing;

          console.log(
            `Updating Stage ${stageNo}. ` +
            `Bypass=${finalBypass}, ` +
            `MQTT=${isBypassed}, ` +
            `BLANKPITCH=${isBlankPitch}, ` +
            `MODEL_MISSING=${isModelMissing}`
          );

          return {
            ...prev,

            [stageNo]: {
              ...currentStage,

              bypassActive: finalBypass,

              result: finalBypass
                ? null
                : currentStage.result,

              inProgress: finalBypass
                ? false
                : currentStage.inProgress,

              status: finalBypass
                ? "BYPASSED"
                : currentStage.status,

              bypassReason: isBypassed
                ? "MQTT"
                : isBlankPitch
                  ? "BLANKPITCH"
                  : isModelMissing
                    ? "MODEL_NOT_FOUND"
                    : "NONE",
            },
          };
        });

        return;
      }

      // ============================================================
      // 2. HANDLE RESULT - Store in database and update UI
      // ============================================================
      const resultMatch = cleanTopic.match(/^ST(\d+)_Result$/i);
      if (resultMatch) {
        const stageNo = Number(resultMatch[1]);
        const resultValue = Number(value);

        if (isHiddenStage(stageNo)) return;
        if (![0, 1].includes(resultValue)) return;

        console.log(`📊 Result received: Stage ${stageNo} = ${resultValue === 1 ? 'OK ✅' : 'NOK ❌'}`);

        // ✅ Find stage info from ALL stages
        const stageInfo = stagesData.find(s => Number(s.stage_no) === stageNo);
        if (!stageInfo) {
          console.log(`⚠️ Stage ${stageNo} not found in ANY stages`);
          return;
        }

        // ✅ Determine which line this stage belongs to
        const stageLineId = stageInfo.line_id;
        const lineInfo = linesData.find(l => String(l.line_id) === String(stageLineId));
        const lineName = lineInfo?.line_name || lineInfo?.line_code || "Unknown";

        console.log(`📍 Stage ${stageNo} belongs to line: ${lineName}`);

        try {
          // ✅ Always store in database (backend handles status mapping)
          await axios.post(`${API_BASE_URL}/api/stage-results`, {
            stage_id: stageInfo.stage_id,
            line_id: stageInfo.line_id,
            stage_no: stageNo,
            stage_code: stageInfo.stage_code,
            result_status: resultValue // 0=NOK, 1=OK
          });

          console.log(`✅ Stage ${stageNo} result stored in database: ${resultValue === 1 ? 'OK' : 'NOK'}`);

          // ✅ ONLY refetch and update UI if this stage belongs to the CURRENTLY DISPLAYED line
          if (String(stageLineId) === String(selectedLineId)) {
            await refetchStageResults();
            console.log(`✅ UI updated for current line (${lineName})`);
          } else {
            console.log(`⏭️ Stage ${stageNo} belongs to different line (${lineName}), skipping UI update. Database updated.`);
          }

        } catch (error) {
          console.error(`❌ Failed to store result for Stage ${stageNo}:`, error);
        }

        return;
      }

      // ============================================================
      // 3. HANDLE PITCH - ONLY FOR ENGINE LINE
      // ============================================================
    if (cleanTopic === "PITCH") {
  const previousValue =
    lastPitchValueRef.current.PITCH || "0";

  // Store both 0 and 1
  lastPitchValueRef.current.PITCH = value;

  // Reset for the next rising edge
  if (value === "0") {
    console.log("🟢 Engine PITCH reset to 0");
    return;
  }

  // Only process 0 -> 1
  if (value !== "1" || previousValue === "1") {
    console.log(
      `⏭️ Engine PITCH ignored: previous=${previousValue}, current=${value}`
    );
    return;
  }

  console.log("🔴 Engine PITCH rising edge received");

  try {
    const engineLine = linesData.find((line) => {
      const lineName = String(
        line.line_name || line.line_code || ""
      ).toLowerCase();

      return lineName.includes("engine");
    });

    if (!engineLine) {
      console.warn("⚠️ Engine line not found");
      return;
    }

    await axios.post(
      `${API_BASE_URL}/api/stage-results/bulk-in-progress`,
      {
        line_id: engineLine.line_id,
      }
    );

    console.log(
      "✅ Engine stages changed to IN PROGRESS"
    );

    if (
      String(engineLine.line_id) ===
      String(selectedLineId)
    ) {
      await refetchStageResults();

      // Calls GET /api/stage-engine-index repeatedly
      startPitchApiBurst();

      console.log(
        "✅ Engine index polling started"
      );
    } else {
      console.log(
        "⏭️ Engine line is not currently selected"
      );
    }
  } catch (error) {
    console.error(
      "❌ Engine PITCH processing failed:",
      error?.response?.data || error
    );
  }

  return;
}

      // ============================================================
      // 4. HANDLE FRAMEPITCH - ONLY FOR FRAME LINE
      // ============================================================


      if (cleanTopic === "FramePITCH") {
  const previousValue =
    lastPitchValueRef.current.FramePITCH || "0";

  // Store both 0 and 1
  lastPitchValueRef.current.FramePITCH = value;

  // Reset for the next rising edge
  if (value === "0") {
    console.log("🟢 FramePITCH reset to 0");
    return;
  }

  // Only process 0 -> 1
  if (value !== "1" || previousValue === "1") {
    console.log(
      `⏭️ FramePITCH ignored: previous=${previousValue}, current=${value}`
    );
    return;
  }

  console.log("🔴 FramePITCH rising edge received");

  try {
    const frameLine = linesData.find((line) => {
      const lineName = String(
        line.line_name || line.line_code || ""
      ).toLowerCase();

      return lineName.includes("frame");
    });

    if (!frameLine) {
      console.warn("⚠️ Frame line not found");
      return;
    }

    await axios.post(
      `${API_BASE_URL}/api/stage-results/bulk-in-progress`,
      {
        line_id: frameLine.line_id,
      }
    );

    console.log(
      "✅ Frame stages changed to IN PROGRESS"
    );

    if (
      String(frameLine.line_id) ===
      String(selectedLineId)
    ) {
      await refetchStageResults();

      // Calls GET /api/stage-engine-index/stage-vin-index repeatedly
      startPitchApiBurst();

      console.log(
        "✅ Frame VIN index polling started"
      );
    } else {
      console.log(
        "⏭️ Frame line is not currently selected"
      );
    }
  } catch (error) {
    console.error(
      "❌ FramePITCH processing failed:",
      error?.response?.data || error
    );
  }

  return;
}
     

      // ============================================================
      // 5. HANDLE PREPITCH - ONLY FOR ENGINE LINE
      // ============================================================
      // ============================================================
// 5. HANDLE PrePitch - ENGINE LINE
// Only Engine stages with status 2 become status 0
// ============================================================
if (upperTopic === "PREPITCH") {
  const previousValue =
    lastPrePitchValueRef.current[upperTopic] || "0";

  // Store both 0 and 1 values
  lastPrePitchValueRef.current[upperTopic] = value;

  // Reset completed; wait for next value 1
  if (value === "0") {
    console.log("🟢 Engine PrePitch reset to 0");
    return;
  }

  // Process only rising edge 0 → 1
  if (value !== "1" || previousValue === "1") {
    console.log(
      `⏭️ Engine PrePitch ignored: previous=${previousValue}, current=${value}`
    );
    return;
  }

  console.log("🔴 Engine PrePitch rising edge received");

  try {
    const engineLine = linesData.find((line) => {
      const lineName = String(
        line.line_name ||
        line.line_code ||
        ""
      ).toLowerCase();

      return lineName.includes("engine");
    });

    if (!engineLine) {
      console.warn(
        "⚠️ Engine line not found for PrePitch"
      );
      return;
    }

    // Immediately update the displayed Engine-line stages
    if (
      String(engineLine.line_id) ===
      String(selectedLineId)
    ) {
      updateInProgressStagesToNokOnUi(
        engineLine.line_id
      );
    }

    // Database:
    // Only Engine stages with result_status = 2 become 0
    const response = await axios.post(
      `${API_BASE_URL}/api/stage-results/bulk-nok-pending`,
      {
        line_id: engineLine.line_id,
      }
    );

    console.log(
      `✅ Engine PrePitch: ${
        response.data?.count ??
        response.data?.data?.length ??
        0
      } stages changed from IN PROGRESS to NOK`
    );

    if (
      String(engineLine.line_id) ===
      String(selectedLineId)
    ) {
      await refetchStageResults();
    }
  } catch (error) {
    console.error(
      "❌ Engine PrePitch processing failed:",
      error?.response?.data ||
      error.message
    );
  }

  return;
}

      // ============================================================
      // 6. HANDLE FRAMEPREPITCH - ONLY FOR FRAME LINE
      // ============================================================
      // ============================================================
// 6. HANDLE FramePrePitch - FRAME LINE
// Only Frame stages with status 2 become status 0
// ============================================================
if (upperTopic === "FRAMEPREPITCH") {
  const previousValue =
    lastPrePitchValueRef.current[upperTopic] || "0";

  // Store both 0 and 1 values
  lastPrePitchValueRef.current[upperTopic] = value;

  // Reset completed; wait for next value 1
  if (value === "0") {
    console.log("🟢 FramePrePitch reset to 0");
    return;
  }

  // Process only rising edge 0 → 1
  if (value !== "1" || previousValue === "1") {
    console.log(
      `⏭️ FramePrePitch ignored: previous=${previousValue}, current=${value}`
    );
    return;
  }

  console.log("🔴 FramePrePitch rising edge received");

  try {
    const frameLine = linesData.find((line) => {
      const lineName = String(
        line.line_name ||
        line.line_code ||
        ""
      ).toLowerCase();

      return lineName.includes("frame");
    });

    if (!frameLine) {
      console.warn(
        "⚠️ Frame line not found for FramePrePitch"
      );
      return;
    }

    // Immediately update the displayed Frame-line stages
    if (
      String(frameLine.line_id) ===
      String(selectedLineId)
    ) {
      updateInProgressStagesToNokOnUi(
        frameLine.line_id
      );
    }

    // Database:
    // Only Frame stages with result_status = 2 become 0
    const response = await axios.post(
      `${API_BASE_URL}/api/stage-results/bulk-nok-pending`,
      {
        line_id: frameLine.line_id,
      }
    );

    console.log(
      `✅ FramePrePitch: ${
        response.data?.count ??
        response.data?.data?.length ??
        0
      } stages changed from IN PROGRESS to NOK`
    );

    if (
      String(frameLine.line_id) ===
      String(selectedLineId)
    ) {
      await refetchStageResults();
    }
  } catch (error) {
    console.error(
      "❌ FramePrePitch processing failed:",
      error?.response?.data ||
      error.message
    );
  }

  return;
}
    });

    client.on("error", (err) => {
      console.error("❌ MQTT error:", err);
    });

    client.on("close", () => {
      console.log("🔌 MQTT connection closed");
    });

    client.on("reconnect", () => {
      console.log("🔄 MQTT reconnecting...");
    });

    client.on("offline", () => {
      console.log("📡 MQTT offline");
    });

    return () => {
      console.log("🧹 Cleaning up MQTT connection");
      client.end(true);
    };
  }, [
    stagesData,
    linesData,
    selectedLineId,
    refetchStageResults,
    startPitchApiBurst,
    updateInProgressStagesToNokOnUi,
  ]);

  // ============================================================
  // HELPER FUNCTIONS
  // ============================================================
  const getResultLabel = (result, inProgress, bypassActive) => {
    if (bypassActive) return "BYPASSED";
    if (result === 1) return "OK";
    if (result === 0) return "NOK";
    if (inProgress) return "IN PROGRESS";
    return "IDLE";
  };

  const getResultColor = (result, inProgress, bypassActive) => {
    if (bypassActive) return "#0ea5e9";
    if (result === 1) return "#22c55e";
    if (result === 0) return "#ef4444";
    if (inProgress) return "#f97316";
    return "#6b7280";
  };

  // ============================================================
  // STAGE LIST
  // ============================================================
  const stageList = useMemo(() => {
    return Object.values(stages)
      .filter((s) => {
        const stageType = String(s.stage_type || "").toUpperCase();
        return stageType !== "UNRESERVED" && !isHiddenStage(s.stage_no);
      })
      .sort((a, b) => Number(a.stage_no) - Number(b.stage_no));
  }, [stages]);

  const selectedLineName = selectedLine?.line_name || selectedLine?.line_code || "--";

  // ============================================================
  // ENGINE MODEL SUMMARY
  // ============================================================
  const TODAYModelRows = useMemo(() => {
    if (!isEngineLine) return [];
    const rows = TODAYModelCountResponse?.data;
    if (!Array.isArray(rows)) return [];
    return rows.map((row) => ({
      model_code: row?.model_code || "UNKNOWN",
      ok_count: Number(row?.ok_count || 0),
      nok_count: Number(row?.nok_count || 0),
      total_count: Number(row?.total_count || 0),
    }));
  }, [TODAYModelCountResponse, isEngineLine]);

  useEffect(() => {
    if (!TODAYModelRows.length) return;
    const timer = setInterval(() => {
      setActiveModelIndex((prev) => (prev + 1) % TODAYModelRows.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [TODAYModelRows]);

  const TODAYModelSummary = useMemo(() => {
    if (!isEngineLine) {
      return { ok_count: 0, nok_count: 0, total_count: 0 };
    }
    const apiSummary = TODAYModelCountResponse?.summary;
    if (apiSummary) {
      return {
        ok_count: Number(apiSummary.ok_count || 0),
        nok_count: Number(apiSummary.nok_count || 0),
        total_count: Number(apiSummary.total_count || 0),
      };
    }
    return TODAYModelRows.reduce(
      (summary, model) => {
        summary.ok_count += model.ok_count;
        summary.nok_count += model.nok_count;
        summary.total_count += model.total_count;
        return summary;
      },
      { ok_count: 0, nok_count: 0, total_count: 0 }
    );
  }, [TODAYModelCountResponse, TODAYModelRows, isEngineLine]);

  const TODAYDistinctModelCount = isEngineLine
    ? Number(TODAYModelCountResponse?.distinct_model_count ?? TODAYModelRows.length)
    : 0;

  const TODAYOkPercentage = TODAYModelSummary.total_count > 0
    ? Math.round((TODAYModelSummary.ok_count / TODAYModelSummary.total_count) * 100)
    : 0;

  // ============================================================
  // UI STYLES
  // ============================================================
  const ui = {
    header: {
      minHeight: 50,
      background: "#ffffff",
      display: "grid",
      gridTemplateColumns: "180px 1fr 280px",
      alignItems: "center",
      padding: "0 16px",
      borderBottom: "3px solid #f97316",
      borderRadius: "0px 0px 12px 12px",
      gap: 12,
    },
    heroLogo: {
      height: 28,
      objectFit: "contain",
      justifySelf: "start",
    },
    operatexLogo: {
      height: 56,
      objectFit: "contain",
      flexShrink: 0,
    },
    headerTitle: {
      color: "#111",
      fontSize: "clamp(18px, 1.8vw, 28px)",
      fontWeight: "700",
      letterSpacing: "1px",
      textAlign: "center",
      whiteSpace: "nowrap",
      justifySelf: "center",
    },
    rightHeader: {
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      gap: 10,
      flexShrink: 0,
    },
    lineSelectWrapper: {
      display: "flex",
      alignItems: "center",
      gap: 8,
    },
    lineLabel: {
      fontSize: 14,
      fontWeight: "700",
      color: "#111827",
      whiteSpace: "nowrap",
    },
    lineSelect: {
      height: 34,
      minWidth: 160,
      borderRadius: 8,
      border: "1px solid #d1d5db",
      padding: "0 10px",
      fontSize: 13,
      fontWeight: "600",
      outline: "none",
      background: "#fff",
      color: "#111827",
      cursor: "pointer",
    },
    stageCard: {
      display: "flex",
      flexDirection: "column",
      borderRadius: 14,
      overflow: "hidden",
      minHeight: 182,
      height: "100%",
      position: "relative",
      background: "linear-gradient(145deg, #ffffff, #f8fafc)",
      transition: "border-color 0.15s ease",
    },
    stageHeader: {
      padding: "9px 10px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      background: "rgba(0,0,0,0.03)",
      borderBottom: "1px solid #e5e7eb",
      gap: 8,
    },
    stageNo: {
      fontSize: 17,
      fontWeight: "700",
      color: "#111827",
      whiteSpace: "nowrap",
    },
    stageBadge: {
      padding: "3px 8px",
      borderRadius: 20,
      fontSize: 10,
      fontWeight: "700",
      color: "#fff",
      whiteSpace: "nowrap",
    },
    stageOperation: {
      textAlign: "center",
      padding: "7px 9px",
      fontSize: 14,
      fontWeight: "600",
      color: "#374151",
      minHeight: 40,
      lineHeight: "17px",
      display: "-webkit-box",
      WebkitLineClamp: 2,
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
    },
    stageVin: {
      fontSize: 17,
      fontWeight: "700",
      color: "#111827",
      letterSpacing: "0.4px",
      maxWidth: "100%",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    stageModel: {
      fontSize: 12,
      color: "#6b7280",
      fontWeight: "600",
      maxWidth: "100%",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    stageStatus: {
      color: "#fff",
      textAlign: "center",
      padding: "9px",
      fontSize: 14,
      fontWeight: "800",
      letterSpacing: "0.8px",
      boxShadow: "inset 0 2px 6px rgba(0,0,0,0.18)",
    },
  };

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: "#020617",
      }}
    >
      {/* HEADER */}
      <div style={ui.header}>
        <img src="/Hero.svg" alt="Hero Logo" style={ui.heroLogo} />
        <div style={ui.headerTitle}>Monitoring Dashboard</div>
        <div style={ui.rightHeader}>
          {isEngineLine && (
            <button
              type="button"
              onClick={() => setShowProductionSummary(true)}
              style={{
                height: 38,
                padding: "0 16px",
                borderRadius: 12,
                border: "1px solid #bfdbfe",
                background: "linear-gradient(135deg, #ffffff, #eff6ff)",
                color: "#2563eb",
                fontSize: 12,
                fontWeight: "900",
                cursor: "pointer",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                boxShadow: "0 8px 18px rgba(37,99,235,0.14)",
                transition: "all 0.25s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 12px 24px rgba(37,99,235,0.22)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 8px 18px rgba(37,99,235,0.14)";
              }}
            >
              Production Summary
            </button>
          )}
          <div style={ui.lineSelectWrapper}>
            <span style={ui.lineLabel}>Line:</span>
            <select
              value={selectedLineId}
              onChange={(e) => setSelectedLineId(e.target.value)}
              style={ui.lineSelect}
            >
              <option value="">Select Line</option>
              {linesData?.map((line) => (
                <option key={line.line_id} value={line.line_id}>
                  {line.line_name || line.line_code || line.line_id}
                </option>
              ))}
            </select>
          </div>
          <img src="/operatex.png" alt="OperateX Logo" style={ui.operatexLogo} />
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflow: "auto",
          background: "radial-gradient(circle at top left, rgba(249,115,22,0.16), transparent 32%), #020617",
        }}
      >
        {/* PRODUCTION SUMMARY POPUP */}
        {isEngineLine && showProductionSummary && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "radial-gradient(circle at top, rgba(30,199,241,0.10), transparent 35%), rgba(2,6,23,0.82)",
              backdropFilter: "blur(10px)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 20,
            }}
          >
            <div
              style={{
                width: "min(1240px, 96vw)",
                maxHeight: "90vh",
                overflow: "auto",
                borderRadius: 16,
                background: "linear-gradient(145deg, rgba(15,23,42,0.98), rgba(2,6,23,0.98))",
                border: "1px solid rgba(30,199,241,0.36)",
                boxShadow: "0 26px 90px rgba(0,0,0,0.68), inset 0 1px 0 rgba(255,255,255,0.06)",
                padding: 20,
              }}
            >
              {/* Production Summary Content */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 16,
                  marginBottom: 20,
                  borderBottom: "1px solid rgba(148,163,184,0.16)",
                  paddingBottom: 16,
                }}
              >
                <div>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 9,
                      color: "#ffffff",
                      fontSize: 22,
                      fontWeight: "950",
                      textTransform: "uppercase",
                      letterSpacing: "0.4px",
                    }}
                  >
                    <span style={{ color: "#f97316" }}>▰</span>
                    Production Summary
                  </div>
                  <div
                    style={{
                      marginTop: 6,
                      color: "#9fb3c8",
                      fontSize: 13,
                      fontWeight: "700",
                    }}
                  >
                    Engine line production and model wise production overview
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProductionSummary(false)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    border: "1px solid rgba(148,163,184,0.24)",
                    background: "rgba(15,23,42,0.86)",
                    color: "#ffffff",
                    fontSize: 24,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  ×
                </button>
              </div>

              {/* Summary Cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 14,
                  marginBottom: 22,
                }}
              >
                {[
                  { label: "Models", value: TODAYDistinctModelCount, color: "#a855f7", icon: "▥" },
                  { label: "Production", value: TODAYModelSummary.total_count, color: "#1ec7f1", icon: "↻" },
                  { label: "OK", value: TODAYModelSummary.ok_count, color: "#22c55e", icon: "✓" },
                  { label: "NOK", value: TODAYModelSummary.nok_count, color: "#ef4444", icon: "×" },
                  { label: "Overall OK", value: `${TODAYOkPercentage}%`, color: "#22c55e", icon: "◉" },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      minHeight: 118,
                      borderRadius: 12,
                      padding: 16,
                      background: "linear-gradient(145deg, rgba(15,23,42,0.98), rgba(8,13,25,0.98))",
                      border: "1px solid rgba(148,163,184,0.18)",
                      boxShadow: "0 10px 24px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.05)",
                      position: "relative",
                      overflow: "hidden",
                      transition: "all 0.22s ease",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        right: -24,
                        top: -24,
                        width: 80,
                        height: 80,
                        borderRadius: "50%",
                        background: `${item.color}22`,
                        filter: "blur(2px)",
                      }}
                    />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 9,
                        color: "#9fb3c8",
                        fontSize: 12,
                        fontWeight: "950",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        position: "relative",
                        zIndex: 1,
                      }}
                    >
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: item.color,
                          background: `${item.color}18`,
                          border: `1px solid ${item.color}35`,
                          fontSize: 16,
                        }}
                      >
                        {item.icon}
                      </span>
                      {item.label}
                    </div>
                    <div
                      style={{
                        marginTop: 22,
                        color: item.color,
                        fontSize: 36,
                        lineHeight: 1,
                        fontWeight: "950",
                        position: "relative",
                        zIndex: 1,
                      }}
                    >
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Model Wise Production */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <div
                  style={{
                    color: "#ffffff",
                    fontSize: 18,
                    fontWeight: "950",
                    textTransform: "uppercase",
                    letterSpacing: "0.4px",
                  }}
                >
                  Model Wise Production
                </div>
                <div
                  style={{
                    color: "#94a3b8",
                    fontSize: 12,
                    fontWeight: "800",
                    padding: "6px 10px",
                    borderRadius: 999,
                    background: "rgba(15,23,42,0.75)",
                    border: "1px solid rgba(148,163,184,0.18)",
                  }}
                >
                  Today
                </div>
              </div>

              {isTODAYModelCountLoading && (
                <div style={{ color: "#ffffff", padding: 20, fontWeight: "800" }}>
                  Loading production summary...
                </div>
              )}

              {isTODAYModelCountError && (
                <div style={{ color: "#ef4444", padding: 20, fontWeight: "800" }}>
                  Failed to load production summary.
                </div>
              )}

              {!isTODAYModelCountLoading && !isTODAYModelCountError && TODAYModelRows.length === 0 && (
                <div style={{ color: "#9fb3c8", padding: 20, fontWeight: "800" }}>
                  No production data available.
                </div>
              )}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                  gap: 14,
                }}
              >
                {TODAYModelRows.map((model) => {
                  const okPercent = model.total_count > 0
                    ? Math.round((model.ok_count / model.total_count) * 100)
                    : 0;

                  return (
                    <div
                      key={model.model_code}
                      style={{
                        borderRadius: 13,
                        background: "linear-gradient(145deg, rgba(15,23,42,0.96), rgba(8,13,25,0.98))",
                        border: "1px solid rgba(148,163,184,0.2)",
                        padding: 16,
                        boxShadow: "0 10px 26px rgba(0,0,0,0.25)",
                        transition: "all 0.22s ease",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 14,
                        }}
                      >
                        <div
                          style={{
                            color: "#ffffff",
                            fontSize: 18,
                            fontWeight: "950",
                          }}
                        >
                          {model.model_code}
                        </div>
                        <div
                          style={{
                            color: "#22c55e",
                            background: "rgba(34,197,94,0.13)",
                            border: "1px solid rgba(34,197,94,0.3)",
                            borderRadius: 999,
                            padding: "5px 9px",
                            fontSize: 12,
                            fontWeight: "900",
                          }}
                        >
                          {okPercent}% OK
                        </div>
                      </div>
                      <div
                        style={{
                          height: 8,
                          borderRadius: 999,
                          background: "rgba(148,163,184,0.16)",
                          overflow: "hidden",
                          marginBottom: 14,
                        }}
                      >
                        <div
                          style={{
                            width: `${okPercent}%`,
                            height: "100%",
                            borderRadius: 999,
                            background: "linear-gradient(90deg, #22c55e, #1ec7f1)",
                            transition: "width 0.8s ease",
                          }}
                        />
                      </div>
                      <div style={{ display: "grid", gap: 10 }}>
                        {[
                          ["Production", model.total_count, "#1ec7f1"],
                          ["OK", model.ok_count, "#22c55e"],
                          ["NOK", model.nok_count, "#ef4444"],
                        ].map(([label, value, color]) => (
                          <div
                            key={label}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "10px 12px",
                              borderRadius: 9,
                              background: "rgba(2,6,23,0.48)",
                              border: "1px solid rgba(148,163,184,0.13)",
                            }}
                          >
                            <span
                              style={{
                                color: "#9fb3c8",
                                fontSize: 12,
                                fontWeight: "900",
                                textTransform: "uppercase",
                              }}
                            >
                              {label}
                            </span>
                            <span
                              style={{
                                color,
                                fontSize: 20,
                                fontWeight: "950",
                              }}
                            >
                              {value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STAGE CARDS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "10px",
            padding: "12px",
            alignItems: "stretch",
          }}
        >
          {stageList.length === 0 ? (
            <div
              style={{
                gridColumn: "1 / -1",
                color: "#fff",
                textAlign: "center",
                padding: 40,
                fontSize: 20,
                fontWeight: "700",
              }}
            >
              {isStageResultsLoading ? "Loading stages..." : "No stages found for selected line"}
            </div>
          ) : (
            stageList.map((s) => {
              const bypassActive = Boolean(s.bypassActive);
              const statusColor = getResultColor(s.result, s.inProgress, bypassActive);
              const statusLabel = getResultLabel(s.result, s.inProgress, bypassActive);

              // ✅ Get bypass reason for tooltip
              const bypassReason = s.bypassReason || "NONE";
              const bypassTooltip = bypassActive
                ? bypassReason === "MQTT"
                  ? "Bypassed via MQTT"
                  : bypassReason === "MODEL_NOT_FOUND"
                    ? "Bypassed - no model configured for this stage"
                    : "Bypassed - BLANKPITCH"
                : "Not bypassed";

              return (
                <div
                  key={s.stage_id}
                  style={{
                    ...ui.stageCard,
                    border: `2px solid ${statusColor}`,
                    boxShadow: `0 0 8px ${statusColor}35`,
                  }}
                  title={bypassTooltip}
                >
                  <div style={{ height: 4, background: statusColor }} />

                  <div style={ui.stageHeader}>
                    <div style={ui.stageNo}>ST-{s.stage_no}</div>
                    <div
                      style={{
                        ...ui.stageBadge,
                        background: bypassActive ? "#0ea5e9" : "#a16207",
                      }}
                    >
                      {bypassActive ? "BYPASSED" : "INTERLOCKED"}
                    </div>
                  </div>

                  <div style={ui.stageOperation} title={s.operationName || s.stage_name || "No Operation"}>
                    {s.operationName || s.stage_name || "No Operation"}
                  </div>

                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: 7,
                      padding: "8px",
                      textAlign: "center",
                      minWidth: 0,
                    }}
                  >
                    <div style={ui.stageVin} title={s.vin || "--"}>
                      {s.vin || "--"}
                    </div>
                    <div style={ui.stageModel} title={s.modelName || "--"}>
                      {s.modelName || "--"}
                    </div>
                  </div>

                  <div style={{ ...ui.stageStatus, background: statusColor }}>
                    {statusLabel}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* PRODUCTION SUMMARY BAR */}
      {isEngineLine && (
        <div
          style={{
            padding: "4px 12px",
            background: "linear-gradient(180deg,#07101f,#020617)",
            borderBottom: "2px solid rgba(249,115,22,0.25)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
            position: "sticky",
            top: 0,
            zIndex: 5,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `1.5fr repeat(${TODAYModelRows.length}, 1fr)`,
              gap: 14,
              width: "100%",
            }}
          >
            {/* TOTAL */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: 12,
                border: "4px solid #f97316",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                height: 80,
                position: "relative",
                overflow: "hidden",
                flex: "0 0 280px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.08)",
                backdropFilter: "blur(10px)",
                transition: "transform .2s ease, box-shadow .2s ease",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 0 18px rgba(249,115,22,0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 4,
                  background: "#f97316",
                }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 12,
                  fontWeight: "900",
                  fontSize: 32,
                }}
              >
                <span>Total Production</span>
                <span style={{ color: "#000000" }}>:</span>
                <span
                  style={{
                    color: "#f97316",
                    fontWeight: "900",
                    fontSize: 32,
                  }}
                >
                  {TODAYModelSummary.total_count}
                </span>
              </div>
            </div>

            {/* MODEL CARDS */}
            {TODAYModelRows.map((model) => (
              <div
                key={model.model_code}
                style={{
                  background: "#ffffff",
                  borderRadius: 12,
                  width: "100%",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
                  height: "60",
                  backdropFilter: "blur(10px)",
                  border: "3px solid #f97316",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  transition: "transform .2s ease, box-shadow .2s ease",
                  cursor: "pointer",
                  position: "relative",
                  overflow: "hidden",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 0 18px rgba(249,115,22,0.25)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: "linear-gradient(135deg,#f97316)",
                    backgroundSize: "300% 100%",
                    animation: "gradientMove 5s linear infinite",
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    width: "100%",
                    padding: "0 12px",
                    fontSize: 32,
                    fontWeight: 900,
                    color: "#000000",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <span>{model.model_code}</span>
                  <span style={{ color: "#000000", gap: "9px" }}>:</span>
                  <span
                    style={{
                      color: "#f97316",
                      fontSize: 32,
                      fontWeight: 900,
                    }}
                  >
                    {model.total_count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FOOTER */}
      <div
        style={{
          minHeight: 30,
          background: "#0f172a",
          color: "#fff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0 20px",
          fontSize: 13,
          gap: 12,
          flexWrap: "wrap",
          flexShrink: 0,
        }}
      >
        <div>🟡 Interlocked | 🔵 Bypass | 🟠 Progress | 🔴 NOK | 🟢 OK | ⚪ Idle</div>
        <div>Line: {selectedLineName}</div>
      </div>

      {/* Keyframe Animations */}
      <style>
        {`
          @keyframes gradientMove {
            0% { background-position: 0% }
            100% { background-position: 100% }
          }
        `}
      </style>
    </div>
  );
}

export default App;