


// Code with all part scanning screens validations + Enable Rework + DB Ack + DB Duplicate + Screen Refresh


  import React, { useState, useRef, useEffect } from "react";
  import API_BASE_URL from "../../config";
  import { useParams } from "react-router-dom";
  import mqtt from "mqtt";
  import { MQTT_BROKER_URL } from "../../config";

  const STORAGE_KEY = "skd_part_scan_qty";

  const SKDPartScanning = () => {
    const { stageNo } = useParams();
    const stageNumber = Number(stageNo);
    const [stageLineId, setStageLineId] = useState(null);
    const [screenBlink, setScreenBlink] = useState(false);

    const [vin, setVin] = useState("");
    const [routeData, setRouteData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [scannedValue, setScannedValue] = useState("");
    const scanInputRef = useRef(null);
    const [pitchValue, setPitchValue] = useState(null);
    const [prePitchValue, setPrePitchValue] = useState(null);
    const [finalResult, setFinalResult] = useState(null);
    const [fuelPumpTorqueFail, setFuelPumpTorqueFail] = useState(false);
    const [fuelPumpTorquePending, setFuelPumpTorquePending] = useState(false);
    const [fuelPumpTorqueVerified, setFuelPumpTorqueVerified] = useState(false);
    const [pendingFuelPumpBarcode, setPendingFuelPumpBarcode] = useState("");
    const [
      fuelPumpValidationRequired,
      setFuelPumpValidationRequired,
    ] = useState(false);

    const [wrongSku, setWrongSku] = useState(false);
    const fuelPumpValidationRequiredRef = useRef(false);
    const [lastScannedSku, setLastScannedSku] = useState(null);
    const [lastScanText, setLastScanText] = useState("");
    const [lastMqttVin, setLastMqttVin] = useState(null);
    const [prePitchReceived, setPrePitchReceived] = useState(false);
    const [isInterlocked, setIsInterlocked] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [bottomAlerts, setBottomAlerts] = useState([
      { type: "info", message: "No alerts" },
    ]);

    // const [scanPayload, setScanPayload] = useState({
    //   parts: {},
    //   wrong_attempts: [],
    // });

    const [scanPayload, setScanPayload] = useState({
      parts: {},
      wrong_attempts: [],
      rework_attempts: [],
    });

    const isPass = finalResult === "PASS";
    const isFail = finalResult === "FAIL";
    const [mqttConnected, setMqttConnected] = useState(false);
    const [serverConnected, setServerConnected] = useState(false);

    // Actual server health received from MQTT topics
const [itServerConnected, setItServerConnected] = useState(false);
const [otServerConnected, setOtServerConnected] = useState(false);

    const isInvalidStage = !stageNumber || isNaN(stageNumber);
    const [mqttSignals, setMqttSignals] = useState([]);

    const ENGINE_LINE_ID = "f28ab265-e150-4e52-84fd-1e3ecf37ddbd";
    const FRAME_LINE_ID = "0e099dea-1f39-4fc5-b451-ecec3336f0b0";

    // ✅ Stage 2231 must work only with FramePrePitch / FramePITCH
    const IS_FUEL_PUMP_STAGE = Number(stageNumber) === 2231;

    // Stage 2231 has two barcode formats:
    //
    // OLD SCANNER:
    // Fuel Tank/Fuel Pump subassembly validation is required.
    //
    // NEW QR SCANNER:
    // Example: 11G26NA1E014$092141$13$P
    // No subassembly validation is required.

    const NEW_FUEL_TANK_QR_REGEX =
      /^\d{2}[A-Z]\d{2}[DGHNVC][ABC]\d[A-Z]\d{3}\$(?:[01]\d|2[0-3])[0-5]\d[0-5]\d\$\d{2}\$P$/;

    const isNewFuelTankQrCode = (barcode) => {
      return NEW_FUEL_TANK_QR_REGEX.test(
        String(barcode || "")
          .trim()
          .toUpperCase(),
      );
    };

    const normalizeId = (value) =>
      String(value || "")
        .trim()
        .toLowerCase();

    const isFrameLineScreen =
      IS_FUEL_PUMP_STAGE ||
      normalizeId(stageLineId) === normalizeId(FRAME_LINE_ID);

    const isEngineLineScreen =
      normalizeId(stageLineId) === normalizeId(ENGINE_LINE_ID);

    const headerLineText = isFrameLineScreen
      ? "FRAME"
      : isEngineLineScreen
        ? "ENGINE"
        : "LINE";

    const unitLabel = isFrameLineScreen
    ? "VIN"
    : isEngineLineScreen
      ? "EIN"
      : "UNIT";

  const unitName = isFrameLineScreen
    ? "FRAME"
    : isEngineLineScreen
      ? "ENGINE"
      : "UNIT";

  const lineLabel = isFrameLineScreen
    ? "FRAME LINE"
    : isEngineLineScreen
      ? "ENGINE LINE"
      : "LINE";

  const prePitchLabel = isFrameLineScreen
    ? "FRAME PREPITCH"
    : "PREPITCH";

  const dynamicHeaderTitle =
    `${headerLineText} ASSEMBLY LINE 1 : PART SCANNING`;

  const getLineMessage = (message) => `${lineLabel}: ${message}`;

    // ✅ Engine/EIN is now fetched from DB, not from MQTT topic
    const RESULT_TOPIC = `ST${stageNumber}_Result`;

    const STATIC_PREPITCH_TOPIC = isFrameLineScreen
      ? "FramePrePitch"
      : "PrePitch";
    const STATIC_PITCH_TOPIC = isFrameLineScreen ? "FramePITCH" : "PITCH";

    const STAGE_BYPASS_TOPIC = `ST${stageNumber}_StageBypass`;
    const ENABLE_REWORK_TOPIC = `ST${stageNumber}_EnableRework`;
    const DB_ACK_TOPIC = `ST${stageNumber}_DBAck`;
    const IT_SERVER_TOPIC = "IT_SERVER";
const OT_SERVER_TOPIC = "OT_SERVER";

    const [isReworkMode, setIsReworkMode] = useState(false);
    const [alreadyCompletedInDb, setAlreadyCompletedInDb] = useState(false);

    const [lastScannedValue, setLastScannedValue] = useState("");
    const [operationMode, setOperationMode] = useState("AUTO");

    const mqttClientRef = useRef(null);

    // ✅ Used to avoid repeated reset for same DB engine
    const lastDbEngineRef = useRef(null);

    // ✅ Used to call API only on PITCH rising edge: 0 -> 1
    const lastPitchValueRef = useRef(null);

    // ✅ Used to delay index fetch after PITCH so DB index update gets time to complete
    const indexFetchTimerRef = useRef(null);

    // ✅ Used for Stage 2231 pending torqueing re-check after scan
    const pendingFuelPumpBarcodeRef = useRef("");

    const [alert, setAlert] = useState({
      type: null,
      message: "",
    });

    const showAlert = (type, message, autoClear = true) => {
      setAlert({ type, message });

      // also show in bottom alert section
      setBottomAlertMessage(type, message);

      if (autoClear) {
        setTimeout(() => {
          setAlert({ type: null, message: "" });
        }, 5000);
      }
    };

    const [scanQtyMap, setScanQtyMap] = useState({});
    const [scannedBarcodes, setScannedBarcodes] = useState({});

    /* ================= FOCUS ================= */
    useEffect(() => {
      scanInputRef.current?.focus();
    }, [scannedValue, wrongSku]);

    useEffect(() => {
      const timer = setInterval(() => {
        setCurrentTime(new Date());
      }, 1000);

      return () => clearInterval(timer);
    }, []);

    useEffect(() => {
      return () => {
        if (indexFetchTimerRef.current) {
          clearTimeout(indexFetchTimerRef.current);
        }
      };
    }, []);

    /* ================= STAGE DETAILS ================= */
    useEffect(() => {
      if (!stageNumber) return;

      const fetchStages = async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/stages`);
          const json = await res.json();

          const stages = Array.isArray(json) ? json : json?.data || [];
          const matchedStage = stages.find(
            (stage) => Number(stage.stage_no) === Number(stageNumber),
          );

          if (matchedStage) {
            setStageLineId(matchedStage.line_id || null);
            console.log("MATCHED STAGE:", matchedStage);
          } else {
            setStageLineId(null);
          }
        } catch (err) {
          console.error("Error fetching stages:", err);
          setStageLineId(null);
        }
      };

      fetchStages();
    }, [stageNumber]);

    useEffect(() => {
      if (mqttConnected && vin && routeData && finalResult !== "PASS") {
        scanInputRef.current?.focus();
      }
    }, [mqttConnected, vin, routeData, finalResult]);

    useEffect(() => {
      if (!stageNumber) return;

      const fetchMqttSignals = async () => {
        try {
          const res = await fetch(
            `${API_BASE_URL}/api/mqtt-signal/by-stage-no/${stageNumber}`,
          );

          const json = await res.json();

          if (json.success && json.signals) {
            setMqttSignals(json.signals);
            console.log("Loaded MQTT Signals:", json.signals);
          }
        } catch (err) {
          console.error("MQTT Signal Fetch Error:", err);
        }
      };

      fetchMqttSignals();
    }, [stageNumber]);

    const vinSignal = mqttSignals.find((s) => s.payload_format === "RAW");

    const partScanSignal = mqttSignals.find((s) =>
      s.logical_name.toLowerCase().includes("part"),
    );

    const [shiftNo, setShiftNo] = useState(null);

    useEffect(() => {
      const fetchShift = async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/shifts/current`);
          const json = await res.json();

          const currentShift = json?.shift?.shift_no || null;

          console.log("SHIFT FETCHED:", currentShift);

          setShiftNo(currentShift);
        } catch (err) {
          console.error("Shift fetch error:", err);
        }
      };

      fetchShift();
    }, []);

    /* ================= RESET CURRENT CYCLE ================= */
    const resetCurrentCycle = () => {
      setVin("");
      setRouteData(null);

      setScanPayload({
        parts: {},
        wrong_attempts: [],
        rework_attempts: [],
      });

      setScannedBarcodes({});
      setScanQtyMap({});
      setLastScanText("");
      setLastScannedSku(null);
      setWrongSku(false);
      setPrePitchReceived(false);
      setPrePitchValue(null);
      setFinalResult(null);
      setFuelPumpTorqueFail(false);
      setFuelPumpTorquePending(false);
      setFuelPumpTorqueVerified(false);

      setFuelPumpValidationRequired(false);
      fuelPumpValidationRequiredRef.current = false;

      setPendingFuelPumpBarcode("");
      pendingFuelPumpBarcodeRef.current = "";
      setScreenBlink(false);
      setIsReworkMode(false);
      setAlreadyCompletedInDb(false);

      localStorage.removeItem(STORAGE_KEY);
    };

    /* ================= AUTO FETCH CURRENT EIN / VIN FROM INDEX ================= */
    const getIndexApiPriority = (triggerLine = null) => {
      // triggerLine comes directly from MQTT topic:
      // FRAME => FramePITCH
      // ENGINE => PITCH

      if (triggerLine === "FRAME") {
        return ["stage-vin-index", "stage-engine-index"];
      }

      if (triggerLine === "ENGINE") {
        return ["stage-engine-index", "stage-vin-index"];
      }

      // fallback for page refresh / first load
      const isFrameLine = isFrameLineScreen;

      return isFrameLine
        ? ["stage-vin-index", "stage-engine-index"]
        : ["stage-engine-index", "stage-vin-index"];
    };

    const getCurrentEinVinFromIndexData = (data) => {
      const row = Array.isArray(data) ? data[0] : data;

      return String(
        row?.engine_no ||
        row?.ein_no ||
        row?.vin_no ||
        row?.current_engine_no ||
        row?.current_ein ||
        row?.current_vin ||
        row?.serial_no ||
        "",
      ).trim();
    };

    const fetchCurrentEinVinFromIndex = async (triggerLine = null) => {
      try {
        if (!stageNumber || isNaN(stageNumber)) return;

        const indexApis = getIndexApiPriority(triggerLine);
        let lastErrorMessage = "";

        for (const indexApi of indexApis) {
          try {
            const res = await fetch(
              `${API_BASE_URL}/api/${indexApi}/current-by-stage-no/${stageNumber}`,
            );

            const json = await res.json().catch(() => ({}));

            if (!res.ok || json?.success === false) {
              lastErrorMessage =
                json?.message || `${indexApi} fetch failed with ${res.status}`;
              console.warn("Current EIN/VIN index fetch failed:", {
                indexApi,
                message: lastErrorMessage,
              });
              continue;
            }

            const data = json?.data || json?.index || json?.result || null;
            const currentEinVin = getCurrentEinVinFromIndexData(data);

            if (!currentEinVin) {
              lastErrorMessage = `No current EIN/VIN found in ${indexApi}`;
              console.warn(lastErrorMessage, data);
              continue;
            }

            setServerConnected(true);

            console.log("CURRENT EIN/VIN INDEX FROM DB:", {
              indexApi,
              currentEinVin,
              data,
            });

            // ✅ BLANKPITCH handling
            if (currentEinVin.toUpperCase().includes("BLANKPITCH")) {
              if (lastDbEngineRef.current === currentEinVin) return;

              lastDbEngineRef.current = currentEinVin;

              resetCurrentCycle();
              setVin(currentEinVin);

              showAlert("warning", "BLANK PITCH - SCANNING SKIPPED", true);
              return;
            }

            // ✅ Same EIN/VIN par repeated reset avoid karega
            if (lastDbEngineRef.current === currentEinVin) return;

            lastDbEngineRef.current = currentEinVin;

            handleNewVin(currentEinVin);
            return;
          } catch (innerErr) {
            lastErrorMessage = innerErr?.message || "Index fetch failed";
            console.error("Current EIN/VIN index fetch error:", {
              indexApi,
              error: innerErr,
            });
          }
        }

        setServerConnected(false);

        if (lastDbEngineRef.current !== null) {
          lastDbEngineRef.current = null;
          resetCurrentCycle();
        }

        console.warn(
          lastErrorMessage || "No current EIN/VIN found for this stage index",
        );
      } catch (err) {
        console.error("Current EIN/VIN DB fetch error:", err);
        setServerConnected(false);
      }
    };



    const getServerHealthFromMqtt = (value) => {
  const cleanValue = String(value ?? "")
    .trim()
    .toLowerCase();

  if (
    cleanValue === "1" ||
    cleanValue === "true" ||
    cleanValue === "connected" ||
    cleanValue === "online" ||
    cleanValue === "healthy"
  ) {
    return true;
  }

  if (
    cleanValue === "0" ||
    cleanValue === "false" ||
    cleanValue === "disconnected" ||
    cleanValue === "offline"
  ) {
    return false;
  }

  return null;
};


    /* ================= PAGE REFRESH / FIRST LOAD EIN / VIN FETCH ================= */
    useEffect(() => {
      if (!stageNumber || isNaN(stageNumber)) return;

      // ✅ Page refresh / first load pe DB index se current EIN/VIN fetch hoga.
      // stageLineId load hone ke baad frame line ke liye stage-vin-index use hoga.
      fetchCurrentEinVinFromIndex();
    }, [stageNumber, stageLineId, IS_FUEL_PUMP_STAGE]);

    /* ================= MQTT CONNECTION ================= */
    useEffect(() => {
      if (!stageNumber || (!stageLineId && !IS_FUEL_PUMP_STAGE)) return;

      const client = mqtt.connect(MQTT_BROKER_URL, {
        username: "mqttuser",
        password: "Theta@123",
        reconnectPeriod: 3000,
        connectTimeout: 4000,
        clean: true,
        keepalive: 60,
      });

      mqttClientRef.current = client;

      client.on("connect", () => {
        console.log("✅ MQTT Connected");
        setMqttConnected(true);

        // ✅ Engine topic removed. Engine comes from DB.
        // ✅ Stage 2231 listens only to FramePrePitch and FramePITCH.
        client.subscribe("PrePitch", { qos: 0 });
        client.subscribe("PITCH", { qos: 0 });

        client.subscribe("FramePrePitch", { qos: 0 });
        client.subscribe("FramePITCH", { qos: 0 });

        console.log("Subscribed: PrePitch");
        console.log("Subscribed: PITCH");
        console.log("Subscribed: FramePrePitch");
        console.log("Subscribed: FramePITCH");

        client.subscribe(STAGE_BYPASS_TOPIC, { qos: 0 });
        client.subscribe(ENABLE_REWORK_TOPIC, { qos: 0 });
        console.log("Subscribed:", ENABLE_REWORK_TOPIC);


  // ==========================================
  // SERVER HEALTH STATUS TOPICS
  // ==========================================
  client.subscribe(IT_SERVER_TOPIC, { qos: 0 });
  client.subscribe(OT_SERVER_TOPIC, { qos: 0 });

  console.log("Subscribed:", IT_SERVER_TOPIC);
  console.log("Subscribed:", OT_SERVER_TOPIC);

      });

      client.on("message", (topic, message) => {
        const value = message.toString().trim();
        console.log("MQTT Message:", topic, value);

          // =====================================================
  // IT SERVER HEALTH
  // =====================================================
  if (topic === IT_SERVER_TOPIC) {
    const connected = getServerHealthFromMqtt(value);

    console.log("IT SERVER HEALTH:", {
      topic,
      value,
      connected,
    });

    if (connected !== null) {
      setItServerConnected(connected);
    }

    return;
  }

  // =====================================================
  // OT SERVER HEALTH
  // =====================================================
  if (topic === OT_SERVER_TOPIC) {
    const connected = getServerHealthFromMqtt(value);

    console.log("OT SERVER HEALTH:", {
      topic,
      value,
      connected,
    });

    if (connected !== null) {
      setOtServerConnected(connected);
    }

    return;
  }

        // ✅ PREPITCH
        if (topic === "PrePitch" || topic === "FramePrePitch") {
          const prepitchStatus = Number(value || 0);
          const triggerLine = topic === "FramePrePitch" ? "FRAME" : "ENGINE";

          const isRelevantPrePitch =
            (triggerLine === "FRAME" && isFrameLineScreen) ||
            (triggerLine === "ENGINE" && isEngineLineScreen);

          console.log("PREPITCH TOPIC RECEIVED:", {
            topic,
            value,
            prepitchStatus,
            triggerLine,
            stageNumber,
            stageLineId,
            isFrameLineScreen,
            isEngineLineScreen,
            isRelevantPrePitch,
          });

          if (!isRelevantPrePitch) {
            console.log("IGNORED PREPITCH - NOT FOR THIS LINE SCREEN");
            return;
          }

          setPrePitchValue(prepitchStatus);
          console.log("PREPITCH RECEIVED:", topic, value);



          // ✅ Stage 2231: final torqueing decision is checked on FramePrePitch = 1.
          // If operator scanned first and torqueing was not completed, he can complete torqueing before this point.
          if (
            IS_FUEL_PUMP_STAGE &&
            fuelPumpValidationRequiredRef.current &&
            prepitchStatus === 1
          ) {
            const barcodeToCheck = pendingFuelPumpBarcodeRef.current;

            if (barcodeToCheck) {
              const url =
                `${API_BASE_URL}/api/fuel-pump-subassembly/status-by-barcode` +
                `?barcode=${encodeURIComponent(barcodeToCheck)}`;

              fetch(url)
                .then((res) => res.json())
                .then((json) => {
                  const result = String(json?.result || "")
                    .trim()
                    .toUpperCase();
                  const overallStatus = String(
                    json?.data?.overall_status || json?.overall_status || "",
                  )
                    .trim()
                    .toUpperCase();

                  if (
                    json?.success &&
                    json?.found &&
                    (result === "OK" || overallStatus === "OK")
                  ) {
                    setFuelPumpTorqueVerified(true);
                    setFuelPumpTorquePending(false);
                    setFuelPumpTorqueFail(false);
                    setScreenBlink(false);
                    showAlert("success", "Fuel Pump Torqueing is OK", true);
                  } else {
                    setFuelPumpTorqueVerified(false);
                    setFuelPumpTorquePending(false);
                    setFuelPumpTorqueFail(true);
                    setFinalResult("FAIL");
                    setScreenBlink(true);
                    publishPartScanStatus("FAIL");
                    showAlert("error", "Fuel Pump Torqueing is NOK", false);
                  }
                })
                .catch((err) => {
                  console.error(
                    "Fuel Pump Torqueing FramePrePitch check error:",
                    err,
                  );
                  setFuelPumpTorqueVerified(false);
                  setFuelPumpTorqueFail(true);
                  setFinalResult("FAIL");
                  setScreenBlink(true);
                  publishPartScanStatus("FAIL");
                  showAlert(
                    "error",
                    "SERVER ERROR WHILE CHECKING FUEL PUMP TORQUEING",
                    false,
                  );
                });
            }
          }

          return;
        }

        // ✅ PITCH
        // ✅ PITCH / FRAME PITCH
        if (topic === "PITCH" || topic === "FramePITCH") {
          const pitchStatus = Number(value || 0);
          const triggerLine = topic === "FramePITCH" ? "FRAME" : "ENGINE";

          const isRelevantPitch =
            (triggerLine === "FRAME" && isFrameLineScreen) ||
            (triggerLine === "ENGINE" && isEngineLineScreen);

          console.log("PITCH TOPIC RECEIVED:", {
            topic,
            value,
            pitchStatus,
            triggerLine,
            stageNumber,
            stageLineId,
            isFrameLineScreen,
            isEngineLineScreen,
            isRelevantPitch,
          });

          if (!isRelevantPitch) {
            console.log("IGNORED PITCH - NOT FOR THIS LINE SCREEN");
            return;
          }

          setPitchValue(pitchStatus);

          if (pitchStatus === 1) {
            console.log(
              `${topic} = 1 received. Fetching ${triggerLine} EIN/VIN from index after 3 sec...`
            );

            if (indexFetchTimerRef.current) {
              clearTimeout(indexFetchTimerRef.current);
            }

            indexFetchTimerRef.current = setTimeout(() => {
              fetchCurrentEinVinFromIndex(triggerLine);
            }, 4000);
          }

          lastPitchValueRef.current = pitchStatus;
          return;
        }


        if (topic === ENABLE_REWORK_TOPIC) {
          const status = Number(value || 0);

          if (status === 1) {
            setIsReworkMode(true);
            setAlreadyCompletedInDb(false);

            // clear old scanned data from screen
            setScanQtyMap({});
            setScannedBarcodes({});
            setLastScannedValue("");
            setLastScanText("");
            setLastScannedSku(null);
            setScannedValue("");

            setScanPayload((prev) => ({
              ...prev,
              parts: {},
            }));

            setFinalResult("REWORK");

            mqttClientRef.current?.publish(DB_ACK_TOPIC, "0", {
              qos: 0,
              retain: false,
            });

            console.log(`MQTT Published to ${DB_ACK_TOPIC}: 0`);

            setScreenBlink(false);

            showAlert(
    "warning",
    getLineMessage(
      `${unitLabel} REWORK ENABLED - SCAN NEW PART`,
    ),
    false,
  );
            setTimeout(() => {
              scanInputRef.current?.focus();
            }, 100);
          }

          return;
        }

        // ✅ STAGE BYPASS / INTERLOCK STATUS
        if (topic === STAGE_BYPASS_TOPIC) {
          const status = Number(value || 0);

          if (status === 0) {
            setIsInterlocked(true); // 0 = INTERLOCKED
          } else if (status === 1) {
            setIsInterlocked(false); // 1 = BYPASSED
          }

          console.log(
            "STAGE BYPASS STATUS:",
            status === 0 ? "INTERLOCKED" : status === 1 ? "BYPASSED" : "UNKNOWN",
          );
        }
      });

      client.on("offline", () => {
  console.log("MQTT Offline");

  setMqttConnected(false);

  // Cannot trust previous server health when MQTT itself is unavailable
  setItServerConnected(false);
  setOtServerConnected(false);
});

client.on("close", () => {
  console.log("MQTT Connection Closed");

  setMqttConnected(false);
  setItServerConnected(false);
  setOtServerConnected(false);
});

      client.on("reconnect", () => {
        console.log("MQTT Reconnecting...");
      });

      client.on("error", (err) => {
        console.error("❌ MQTT Error:", err.message);
      });

      return () => {
        if (client) {
          client.end(true);
        }
      };
    }, [
      stageNumber,
      stageLineId,
      IS_FUEL_PUMP_STAGE,
      STATIC_PREPITCH_TOPIC,
      STATIC_PITCH_TOPIC,
      STAGE_BYPASS_TOPIC,
      ENABLE_REWORK_TOPIC,
      DB_ACK_TOPIC,
    ]);

    useEffect(() => {
      if (!routeData) {
        setScreenBlink(false);
        return;
      }

      const parts = routeData?.partRequirements || [];

      const allScanned =
        parts.length > 0 &&
        parts.every((p) => (scanQtyMap[p.part_no] || 0) >= p.qty_required);

      const prepitch = Number(prePitchValue ?? 0);

      // ================= STAGE 2231 TORQUEING PENDING LOGIC =================
      // For Stage 2231, part scan alone is not enough for PASS.
      // PASS is allowed only after Fuel Pump torqueing becomes OK.
      if (
        IS_FUEL_PUMP_STAGE &&
        fuelPumpValidationRequired &&
        allScanned &&
        !fuelPumpTorqueVerified
      ) {
        if (fuelPumpTorqueFail && finalResult === "FAIL") {
          setScreenBlink(true);
          return;
        }

        setScreenBlink(false);

        if (finalResult !== "PENDING") {
          setFinalResult("PENDING");
          showAlert(
            "warning",
            "FUEL PUMP TORQUEING PENDING ",
            false,
          );
        }
        return;
      }

      // ================= PASS LOGIC =================

      // ================= REWORK HOLD LOGIC =================
      if (isReworkMode) {
        setScreenBlink(false);
        return;
      }

      if (allScanned) {
        setScreenBlink(false);

        if (
          finalResult !== "PASS" &&
          finalResult !== "SAVING" &&
          !finalSaveInProgressRef.current
        ) {
          const completeAndSave = async () => {
            setFinalResult("SAVING");

            const saveStatus = await saveFinalPayload("PASS");

            if (saveStatus === true) {
              setFinalResult("PASS");
              publishPartScanStatus("PASS");

              showAlert(
    "success",
    getLineMessage(
      `ALL PARTS SCANNED FOR ${unitLabel} ${vin}`,
    ),
    false,
  );

              return;
            }

            if (saveStatus === "ALREADY_SCANNED") {
              setFinalResult("PASS");
              setScreenBlink(false);

              publishPartScanStatus("PASS");

              showAlert(
    "warning",
    getLineMessage(
      `${unitName} ${vin} ALREADY COMPLETED AT THIS STAGE - ENABLE REWORK TO SCAN AGAIN`,
    ),
    false,
  );

              return;
            }

            setFinalResult(null);
            publishPartScanStatus("FAIL");

            showAlert(
    "error",
    getLineMessage(
      `${unitLabel} ${vin} DATA NOT SAVED - CHECK ALL PARTS`,
    ),
    false,
  );
          };

          completeAndSave();
        }

        return;
      }

      // ================= FAIL LOGIC =================
      if (!allScanned && prepitch === 1) {
        setScreenBlink(true);

        if (finalResult !== "FAIL") {
          setFinalResult("FAIL");
          publishPartScanStatus("FAIL");
          showAlert(
    "error",
    getLineMessage(
      `ALL PARTS ARE NOT SCANNED FOR ${unitLabel} ${vin}`,
    ),
    false,
  );
        }
        return;
      }

      // ================= STAGE 2231 FUEL PUMP TORQUEING FAIL HOLD =================
      // If torqueing validation fails, keep FAIL on screen until the operator scans again or next cycle comes.
      if (
        Number(stageNumber) === 2231 &&
        fuelPumpTorqueFail &&
        finalResult === "FAIL"
      ) {
        setScreenBlink(true);
        return;
      }

      // ================= DEFAULT =================
      setScreenBlink(false);
      setFinalResult(null);
    }, [
      scanQtyMap,
      routeData,
      prePitchValue,
      finalResult,
      fuelPumpTorqueFail,
      fuelPumpTorqueVerified,
      fuelPumpValidationRequired,
      IS_FUEL_PUMP_STAGE,
      stageNumber,
      isReworkMode,
    ]);

    const handleNewVin = (newVin) => {
      if (!newVin || typeof newVin !== "string") return;

      const trimmedVin = newVin.trim();

      if (!trimmedVin) return;

      clearBottomAlerts();
      setAlert({ type: null, message: "" });

      if (vin === trimmedVin) return;

      console.log("ENGINE FROM DB CHANGED → RESETTING STATE:", trimmedVin);

      // kept same state name so your rest code does not break
      setLastMqttVin(trimmedVin);
      setVin(trimmedVin);

      setScanPayload({
        parts: {},
        wrong_attempts: [],
        rework_attempts: [],
      });

      // DO NOT clear routeData here (prevents blinking)

      setScannedBarcodes({});
      setScanQtyMap({});
      setLastScanText("");
      setLastScannedSku(null);
      setWrongSku(false);
      setPrePitchReceived(false);
      setPrePitchValue(null);
      setFinalResult(null);
      setFuelPumpTorqueFail(false);
      setFuelPumpTorquePending(false);
      setFuelPumpTorqueVerified(false);
      setFuelPumpValidationRequired(false);
      fuelPumpValidationRequiredRef.current = false;
      setPendingFuelPumpBarcode("");
      pendingFuelPumpBarcodeRef.current = "";
      setScreenBlink(false);
      setIsReworkMode(false);
      setAlreadyCompletedInDb(false);

      localStorage.removeItem(STORAGE_KEY);

      fetchVinDataFromApi(trimmedVin);
    };

    const publishPartScanStatus = (status) => {
      if (!mqttClientRef.current) return;

      const payload = status === "PASS" ? "1" : "0";

      try {
        mqttClientRef.current.publish(RESULT_TOPIC, payload, {
          qos: 0,
          retain: false,
        });

        console.log(`MQTT Published to ${RESULT_TOPIC}:`, payload);
      } catch (err) {
        console.error("MQTT Publish Error:", err);
      }
    };



    const publishDbAck = () => {
      if (!mqttClientRef.current) return;

      try {
        mqttClientRef.current.publish(DB_ACK_TOPIC, "1", {
          qos: 0,
          retain: false,
        });

        console.log(`MQTT Published to ${DB_ACK_TOPIC}: 1`);
      } catch (err) {
        console.error("MQTT DB ACK Publish Error:", err);
      }
    };

    

    const fetchVinDataFromApi = async (incomingVin) => {
      try {
        setLoading(true);

        const res = await fetch(`${API_BASE_URL}/api/vin/get-model-by-vin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vin_no: String(incomingVin).trim(),
            stage_no: Number(stageNumber),
          }),
        });

        setServerConnected(true);

        const json = await res.json();
        console.log("VIN API RESPONSE:", json);

        // ❌ CASE 1: VIN not found at all
        if (!json?.model) {
          setRouteData(null);
          showAlert(
    "error",
    getLineMessage(`${unitLabel} ${incomingVin} NOT FOUND`),
    true,
  );
          return;
        }

        // ❌ CASE 2: VIN exists but no SKU / no parts for this stage
        if (!json?.partRequirements || json.partRequirements.length === 0) {
          setRouteData(null);
        showAlert(
    "error",
    getLineMessage(
      `${unitLabel} ${incomingVin} HAS NO PART CONFIGURATION FOR STAGE ${stageNumber}`,
    ),
    false,
  );
          return;
        }

        // ✅ CASE 3: VALID VIN + SKU
        setRouteData(json);
      } catch (err) {
        console.error(`${unitLabel} API error`, err);
        setServerConnected(false);
        showAlert(
    "error",
    getLineMessage(
      `SERVER CONNECTION FAILED WHILE LOADING ${unitLabel} ${incomingVin}`,
    ),
    false,
  );
      } finally {
        setLoading(false);
      }
    };

    const getCurrentShiftNo = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/shifts/current`);
        const json = await res.json();

        const currentShift = json?.shift?.shift_no || null;

        if (currentShift) {
          setShiftNo(currentShift);
          return currentShift;
        }

        return shiftNo || null;
      } catch (err) {
        console.error("Current shift fetch error:", err);
        return shiftNo || null;
      }
    };

    /* ================= PARTS ================= */
    const parts =
      routeData?.partRequirements?.map((p) => ({
        sku: p.part_name,
        name: p.part_name,
        partCode: p.part_no,
        qty: p.qty_required,
        regex: p.regex_pattern,
        minLen: p.min_len,
        maxLen: p.max_len,
        allowDuplicate: p.allow_duplicate,
        traceType: p.trace_type,
        partId: p.part_id,
      })) || [];

    const chunkData = (data, size) => {
      const chunks = [];
      for (let i = 0; i < data.length; i += size) {
        chunks.push(data.slice(i, i + size));
      }
      return chunks;
    };

    const savePartScanToDb = async ({
      matchedPart,
      barcode,
      status,
      reason = null,
    }) => {
      try {
        const unitId = routeData?.unitData?.unit_id;
        const routeStepId = routeData?.routeStep?.route_step_id;

        if (!unitId || !routeStepId) {
          console.error("Missing unit or route step");
          return { success: false };
        }

        const currentShift = await getCurrentShiftNo();

        const payload = {
          unit_id: unitId,
          event_ts: new Date().toISOString(),
          route_step_id: routeStepId,
          part_id: matchedPart?.part_id || null,
          barcode_value: barcode,
          result: status,
          reason,
          rework_type: isReworkMode ? "INLINE_REWORK" : null,
          is_rework: isReworkMode,
          vin_no: vin,
          line_status: isInterlocked ? "INTERLOCK" : "BYPASS",
          shift_no: currentShift,
        };

        const res = await fetch(`${API_BASE_URL}/api/part-scan-results`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const json = await res.json().catch(() => ({}));

        /* =====================================================
          ENGINE/FRAME ALREADY COMPLETED
        ===================================================== */
        const alreadyCompletedCodes = [
          "UNIT_STAGE_ALREADY_COMPLETED",
          "STAGE_ALREADY_COMPLETED",
          "REWORK_MODE_REQUIRED",
        ];

        /* =====================================================
    ENGINE / FRAME ALREADY COMPLETED
  ===================================================== */
  if (
    res.status === 409 &&
    (
      alreadyCompletedCodes.includes(json?.code) ||
      (
        json?.already_scanned === true &&
        json?.duplicate !== true
      )
    )
  ) {
    setAlreadyCompletedInDb(true);
    setFinalResult("PASS");
    setScreenBlink(false);
    setScannedValue("");

    showAlert(
      "error",
      getLineMessage(
        `${unitName} ${vin} ALREADY COMPLETED AT STAGE ${stageNumber} - ENABLE REWORK TO SCAN AGAIN`,
      ),
      false,
    );

    return {
      success: false,
      alreadyCompleted: true,
      data: json,
    };
  }

        /* =====================================================
    SAME BARCODE ALREADY SCANNED FOR CURRENT UNIT
  ===================================================== */
  if (
    res.status === 409 &&
    (
      json?.code === "BARCODE_ALREADY_SCANNED_FOR_UNIT" ||
      (
        json?.duplicate === true &&
        json?.already_scanned === true
      )
    )
  ) {
    setScannedValue("");

    showAlert(
      "error",
      getLineMessage(
        `BARCODE ${barcode} ALREADY SCANNED FOR ${unitLabel} ${vin}`,
      ),
      true,
    );

    return {
      success: false,
      duplicate: true,
      data: json,
    };
  }

        /* =====================================================
          SCAN SAVED SUCCESSFULLY
        ===================================================== */
        if (res.ok && json?.success) {
          console.log("Scan saved:", json.data);

          publishDbAck();

          return {
            success: true,
            data: json.data,
          };
        }

        console.error("DB Insert Failed:", json?.message);

        showAlert(
    "error",
    getLineMessage(
      json?.code
        ? `${json.code}: ${json?.message || "PART SCAN COULD NOT BE SAVED"}`
        : json?.message || "PART SCAN COULD NOT BE SAVED",
    ),
    true,
  );

        return {
          success: false,
          data: json,
        };
      } catch (err) {
        console.error("Part Scan Save Error:", err);

        showAlert(
    "error",
    getLineMessage(
      `SERVER CONNECTION FAILED - ${unitLabel} ${vin} SCAN NOT SAVED`,
    ),
    false,
  );

        return {
          success: false,
          error: err,
        };
      }
    };

    const getLatestScannedBarcode = () => {
      const allParts = Object.values(scanPayload.parts || {});

      const allScans = allParts.flatMap((part) =>
        Array.isArray(part.scans) ? part.scans : [],
      );

      if (allScans.length === 0) return vin;

      return allScans[allScans.length - 1]?.barcode || vin;
    };

    const finalSaveInProgressRef = useRef(false);

    const saveFinalPayload = async (result) => {
      try {
        if (finalSaveInProgressRef.current) {
          console.log("Final save already in progress");
          return false;
        }

        if (
          !routeData?.unitData?.unit_id ||
          !routeData?.routeStep?.route_step_id
        ) {
          console.error("Missing unit or route step for final save");
          return false;
        }

        const requiredParts = routeData?.partRequirements || [];

        // Final safety validation before database insert
        const incompleteParts = requiredParts.filter((part) => {
          const scannedPart = scanPayload.parts?.[part.part_no];
          const scannedQty = Number(scannedPart?.scanned_qty || 0);
          const requiredQty = Number(part.qty_required || 0);

          return scannedQty < requiredQty;
        });

        if (incompleteParts.length > 0) {
          console.warn("Database save blocked. Parts pending:", incompleteParts);

          showAlert(
            "error",
            `SAVE BLOCKED - ${incompleteParts.length} PART REQUIREMENT(S) PENDING`,
            false,
          );

          return false;
        }

        finalSaveInProgressRef.current = true;

        const currentShift = await getCurrentShiftNo();
        const latestBarcode = getLatestScannedBarcode();

        const payload = {
          vin,
          stage_no: stageNumber,
          result,
          completed_at: new Date().toISOString(),
          parts: Object.values(scanPayload.parts || {}),
          wrong_attempts: scanPayload.wrong_attempts || [],
          rework_attempts: scanPayload.rework_attempts || [],
        };

        const res = await fetch(`${API_BASE_URL}/api/part-scan-results`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            unit_id: routeData.unitData.unit_id,
            route_step_id: routeData.routeStep.route_step_id,
            part_id: routeData.partRequirements[0]?.part_id || null,
            barcode_value: latestBarcode,
            result: result === "PASS" ? "OK" : "NOK",
            vin_no: vin,
            line_status: isInterlocked ? "INTERLOCK" : "BYPASS",
            shift_no: currentShift,

            is_rework: isReworkMode,
            rework_type: isReworkMode ? "INLINE_REWORK" : null,

            payload: {
              ...payload,
              is_rework: isReworkMode,
              rework_type: isReworkMode ? "INLINE_REWORK" : null,
            },
          }),
        });

        const json = await res.json().catch(() => ({}));

        const alreadyCompletedCodes = [
          "UNIT_STAGE_ALREADY_COMPLETED",
          "STAGE_ALREADY_COMPLETED",
          "REWORK_MODE_REQUIRED",
        ];

        if (
          res.status === 409 &&
          (
            json?.already_scanned === true ||
            alreadyCompletedCodes.includes(json?.code)
          )
        ) {
          setAlreadyCompletedInDb(true);
          setFinalResult("PASS");
          setScreenBlink(false);

          showAlert(
    "warning",
    getLineMessage(
      `${unitName} ${vin} ALREADY COMPLETED AT STAGE ${stageNumber} - ENABLE REWORK TO SCAN AGAIN`,
    ),
    false,
  );

          return "ALREADY_SCANNED";
        }

        /* =====================================================
          HANDLE EVERY OTHER DATABASE ERROR
        ===================================================== */
        if (!res.ok || json?.success !== true) {
          console.error("Complete scan payload save failed:", json);

          showAlert(
    "error",
    getLineMessage(
      `${unitLabel} ${vin} FINAL SAVE FAILED: ${
        json?.message || "DATABASE SAVE FAILED"
      }`,
    ),
    false,
  );

          return false;
        }

        console.log("COMPLETE SCAN PAYLOAD SAVED:", json);

        if (result === "PASS") {
          setAlreadyCompletedInDb(true);
        }

        // Publish acknowledgement only after successful DB save.
        publishDbAck();

        return true;
      } catch (err) {
        console.error("Final Save Error:", err);

        showAlert(
    "error",
    getLineMessage(
      `DATABASE CONNECTION FAILED - ${unitLabel} ${vin} DATA NOT SAVED`,
    ),
    false,
  );
        return false;
      } finally {
        finalSaveInProgressRef.current = false;
      }
    };


    const checkBarcodeAlreadyUsedForOtherUnit = async (barcode) => {
      try {
        if (!barcode) return { exists: false };

        const currentStageName = routeData?.routeStep?.stage_name || "";

        const url =
          `${API_BASE_URL}/api/part-scan-results/check-barcode-used` +
          `?barcode_value=${encodeURIComponent(barcode)}` +
          `&vin_no=${encodeURIComponent(vin || "")}` +
          `&stage_name=${encodeURIComponent(currentStageName)}`;

        console.log("CALLING DUPLICATE CHECK API:", url);

        const res = await fetch(url);

        if (!res.ok) {
          console.error("Duplicate check API failed:", res.status);
          return { exists: false, apiError: true };
        }

        const json = await res.json();

        console.log("GLOBAL BARCODE DUP CHECK RESPONSE:", json);

        return json;
      } catch (err) {
        console.error("Global barcode duplicate check error:", err);
        return { exists: false, apiError: true };
      }
    };

    const checkFuelPumpTorqueingStatus = async (barcode) => {
      const normalizedBarcode = String(barcode || "").trim();

      if (!normalizedBarcode) {
        return {
          ok: false,
          found: false,
          apiError: false,
          message: "BARCODE IS REQUIRED FOR FUEL TANK TORQUEING CHECK",
        };
      }

      try {
        const url =
          `${API_BASE_URL}/api/fuel-pump-subassembly/status-by-barcode` +
          `?barcode=${encodeURIComponent(normalizedBarcode)}`;

        console.log("CALLING FUEL TANK VALIDATION API:", url);

        const res = await fetch(url);

        let json = null;

        try {
          json = await res.json();
        } catch (parseError) {
          console.error("INVALID FUEL TANK API RESPONSE:", parseError);
        }

        console.log("FULL FUEL TANK API RESPONSE:", json);

        if (!res.ok || !json) {
          setServerConnected(false);

          return {
            ok: false,
            found: false,
            apiError: true,
            message: `FUEL TANK API ERROR (${res.status})`,
          };
        }

        setServerConnected(true);

        // Supports:
        // { data: {...} }
        // { data: [{...}] }
        // { record: {...} }
        // Direct database row {...}
        const record = Array.isArray(json?.data)
          ? json.data[0]
          : json?.data || json?.record || json?.row || json;

        const status = String(
          json?.result ??
          json?.overall_status ??
          record?.overall_status ??
          record?.result ??
          record?.torque_result ??
          record?.torque_status ??
          record?.cycle_result ??
          record?.final_result ??
          record?.status ??
          "",
        )
          .trim()
          .toUpperCase();

        const recordFound =
          json?.found === true ||
          Boolean(
            record?.id ||
            record?.barcode ||
            record?.barcode_value ||
            record?.fuel_pump_barcode ||
            record?.subassembly_barcode ||
            status,
          );

        console.log("FUEL TANK VALIDATION PARSED:", {
          barcode: normalizedBarcode,
          status,
          recordFound,
          record,
        });

        // Accept OK/PASS even if backend did not send found:true
        if (status === "OK" || status === "PASS") {
          return {
            ok: true,
            found: true,
            apiError: false,
            message: "Fuel Tank Torqueing is OK",
            data: record,
          };
        }

        if (!recordFound) {
          return {
            ok: false,
            found: false,
            apiError: false,
            message:
              json?.message || "FUEL TANK TORQUEING DATA NOT FOUND",
            data: record || null,
          };
        }

        return {
          ok: false,
          found: true,
          apiError: false,
          message: "Fuel Tank Torqueing is NOK",
          data: record,
        };
      } catch (err) {
        console.error("FUEL TANK TORQUEING API ERROR:", err);

        setServerConnected(false);

        return {
          ok: false,
          found: false,
          apiError: true,
          message: "FUEL TANK VALIDATION SERVER DISCONNECTED",
        };
      }
    };

    // ================= STAGE 2231 AUTO RECHECK AFTER SCAN =================
    // If operator scans first and torqueing is not completed yet, this keeps checking.
    // As soon as Fuel Pump torqueing becomes OK, the screen is allowed to PASS.
    useEffect(() => {
      if (!IS_FUEL_PUMP_STAGE) return;

      // New QR code does not require Fuel Pump/Fuel Tank
      // subassembly validation.
      if (!fuelPumpValidationRequired) return;

      if (!fuelPumpTorquePending) return;
      if (!pendingFuelPumpBarcode) return;

      const timer = setInterval(async () => {
        const fuelPumpCheck = await checkFuelPumpTorqueingStatus(
          pendingFuelPumpBarcode,
        );

        if (fuelPumpCheck.apiError) {
          setFuelPumpTorqueVerified(false);
          setFuelPumpTorquePending(false);
          setFuelPumpTorqueFail(false);

          showAlert(
            "error",
            "FUEL TANK VALIDATION SERVER DISCONNECTED - CHECK NETWORK AND RESCAN",
            false,
          );

          return;
        }

        if (fuelPumpCheck.ok) {
          setFuelPumpTorqueVerified(true);
          setFuelPumpTorquePending(false);
          setFuelPumpTorqueFail(false);
          setScreenBlink(false);
          showAlert(
            "success",
            fuelPumpCheck.message || "Fuel Pump Torqueing is OK",
            true,
          );
          return;
        }

        // If torqueing record is available and it is NOK, immediately fail.
        if (fuelPumpCheck.found) {
          setFuelPumpTorqueVerified(false);
          setFuelPumpTorquePending(false);
          setFuelPumpTorqueFail(true);
          setFinalResult("FAIL");
          setScreenBlink(true);
          publishPartScanStatus("FAIL");
          showAlert("error", "Fuel Pump Torqueing is NOK", false);
        }
      }, 2000);

      return () => clearInterval(timer);
    }, [
      IS_FUEL_PUMP_STAGE,
      fuelPumpValidationRequired,
      fuelPumpTorquePending,
      pendingFuelPumpBarcode,
    ]);

    const hasLeftRightPair = () => {
      if (!routeData?.partRequirements) return false;

      const hasL = routeData.partRequirements.some((p) => p.part_no === "L");
      const hasR = routeData.partRequirements.some((p) => p.part_no === "R");

      return hasL && hasR;
    };

    const getNormalizedSideBarcode = (barcode, sideCode) => {
      if (!barcode || !sideCode) return null;

      const upper = barcode.toUpperCase().trim();

      // expected format:
      // 1st char = X/Y
      // 2nd char = L/R
      if (upper.length < 3) return null;

      // make sure side code is actually at 2nd position
      if (upper[1] !== sideCode) return null;

      // compare only the value AFTER the part code
      return upper.slice(2);
    };

    const validateLeftRightPairBarcode = (matchedPart, scannedSku) => {
      if (!hasLeftRightPair()) return { valid: true };

      if (matchedPart.part_no !== "L" && matchedPart.part_no !== "R") {
        return { valid: true };
      }

      const otherSideCode = matchedPart.part_no === "L" ? "R" : "L";
      const otherSideBarcodes = scannedBarcodes[otherSideCode] || [];

      // if opposite side not scanned yet, allow current scan
      if (otherSideBarcodes.length === 0) {
        return { valid: true };
      }

      const otherBarcode = otherSideBarcodes[otherSideBarcodes.length - 1];

      const currentNormalized = getNormalizedSideBarcode(
        scannedSku,
        matchedPart.part_no,
      );
      const otherNormalized = getNormalizedSideBarcode(
        otherBarcode,
        otherSideCode,
      );

      console.log("LR CHECK", {
        current: scannedSku,
        other: otherBarcode,
        currentNormalized,
        otherNormalized,
      });

      if (!currentNormalized || !otherNormalized) {
        return {
          valid: false,
          message: `INVALID ${matchedPart.part_no}/${otherSideCode} BARCODE FORMAT ❌`,
        };
      }

      if (currentNormalized !== otherNormalized) {
        return {
          valid: false,
          message: `${matchedPart.part_no} BARCODE DOES NOT MATCH ${otherSideCode} ❌`,
        };
      }

      return { valid: true };
    };

    const setBottomAlertMessage = (type, message) => {
      setBottomAlerts([{ type, message }]);
    };

    const clearBottomAlerts = () => {
      setBottomAlerts([{ type: "info", message: "No alerts" }]);
    };

    const handleScan = async () => {
      clearBottomAlerts();

      if (!vin) {
    showAlert(
      "error",
      getLineMessage(`NO ${unitLabel} DETECTED`),
      true,
    );

    setScannedValue("");
    return;
  }

      if (!scannedValue) return;

      if (!routeData?.partRequirements) {
        showAlert(
    "error",
    getLineMessage(
      `PART REQUIREMENTS NOT AVAILABLE FOR ${unitLabel} ${vin}`,
    ),
    true,
  );
        setScannedValue("");
        return;
      }

      /* =====================================================
        BLOCK WHEN BACKEND ALREADY REJECTED THIS VIN/EIN
      ===================================================== */
      if (alreadyCompletedInDb && !isReworkMode) {
        showAlert(
    "error",
    getLineMessage(
      `${unitName} ${vin} ALREADY COMPLETED AT STAGE ${stageNumber} - ENABLE REWORK TO SCAN AGAIN`,
    ),
    false,
  );

        setScannedValue("");
        return;
      }

      /* =====================================================
        BLOCK CURRENT SCREEN PASS
      ===================================================== */
      if (finalResult === "PASS" && !isReworkMode) {
        showAlert(
    "warning",
    getLineMessage(
      `${unitName} ${vin} ALREADY COMPLETED AT STAGE ${stageNumber}`,
    ),
    false,
  );

        setScannedValue("");
        return;
      }

      const scannedSku = scannedValue
        .replace(/[\r\n\t]/g, "")
        .trim()
        .toUpperCase();

      setLastScanText(scannedSku);

      if (!scannedSku) return;

      let matchedPart = null;

      // ================= FIND MATCH =================
      for (const part of routeData.partRequirements) {
        if (!part.regex_pattern) continue;

        const finalPattern = part.regex_pattern.replace(
          "PART_CODE",
          part.part_no,
        );

        const regex = new RegExp(finalPattern, "i");

        console.log("Pattern:", finalPattern);
        console.log("Value:", scannedSku);
        console.log("Match:", regex.test(scannedSku));

        if (!regex.test(scannedSku)) continue;

        if (
          (part.min_len && scannedSku.length < part.min_len) ||
          (part.max_len && scannedSku.length > part.max_len)
        ) {
          continue;
        }

        matchedPart = part;
        break;
      }

      // ================= WRONG PART =================
      if (!matchedPart) {
        setScanPayload((prev) => ({
          ...prev,
          wrong_attempts: [
            ...prev.wrong_attempts,
            {
              barcode: scannedSku,
              reason: "WRONG_PART",
              timestamp: new Date().toISOString(),
            },
          ],
        }));

        setWrongSku(true);

        const expectedPartNames = routeData.partRequirements
    .map((part) => part.part_name || part.part_no)
    .filter(Boolean)
    .join(", ");

  showAlert(
    "error",
    getLineMessage(
      `WRONG PART SCANNED FOR ${unitLabel} ${vin}. EXPECTED: ${
        expectedPartNames || "CONFIGURED PART"
      }`,
    ),
    true,
  );

      


        setScannedValue("");
        return;
      }

      setWrongSku(false);

      // ================= GET CURRENT COUNT =================
      const currentCount = scanQtyMap[matchedPart.part_no] || 0;

      // ================= BLOCK IF QTY COMPLETED =================
      if (currentCount >= matchedPart.qty_required && !isReworkMode) {
        showAlert(
    "warning",
    getLineMessage(
      `${matchedPart.part_name || matchedPart.part_no} QUANTITY ALREADY COMPLETED FOR ${unitLabel} ${vin}`,
    ),
    true,
  );

        setScannedValue("");

        return;
      }

      // ================= DUPLICATE BARCODE CHECK =================
      const scannedList = scannedBarcodes[matchedPart.part_no] || [];

      // ================= LOCAL DUPLICATE CHECK =================
      if (
        !matchedPart.allow_duplicate &&
        scannedList.includes(scannedSku) &&
        !isReworkMode
      ) {
      showAlert(
    "error",
    getLineMessage(
      `DUPLICATE BARCODE ${scannedSku} ALREADY SCANNED FOR ${unitLabel} ${vin}`,
    ),
    true,
  );

        setScannedValue("");
        return;
      }

      // ================= DATABASE DUPLICATE CHECK AGAINST OTHER ENGINE =================
      if (
        !matchedPart.allow_duplicate &&
        !isReworkMode
      ) {
        const duplicateCheck =
          await checkBarcodeAlreadyUsedForOtherUnit(scannedSku);

        if (duplicateCheck?.exists) {
          showAlert(
    "error",
    getLineMessage(
      `BARCODE ${scannedSku} ALREADY USED ON ANOTHER ${unitLabel}: ${duplicateCheck.used_on_vin}`,
    ),
    true,
  );

          setScannedValue("");
          return;
        }
      }

      const lrValidation = validateLeftRightPairBarcode(matchedPart, scannedSku);

      if (!lrValidation.valid) {
        showAlert(
    "error",
    getLineMessage(
      `${lrValidation.message} | ${unitLabel}: ${vin}`,
    ),
    true,
  );
        setScannedValue("");
        return;
      }


      // ================= STAGE 2231 FUEL TANK VALIDATION =================
      //
      // OLD SCANNER:
      // Fuel Tank subassembly/torqueing validation is required.
      //
      // NEW QR SCANNER:
      // Example: 11G26NA1E014$092141$13$P
      // Subassembly validation is not required for this QR.

      if (IS_FUEL_PUMP_STAGE) {
        const isNewQrScan = isNewFuelTankQrCode(scannedSku);

       

        // =====================================================
        // NEW QR SCANNER
        // Skip validation only for this barcode.
        //
        // IMPORTANT:
        // Do not clear an old barcode's pending/verified validation.
        // =====================================================
        if (isNewQrScan) {
          console.log(
            "NEW FUEL TANK QR DETECTED - SUBASSEMBLY VALIDATION SKIPPED",
          );
        }

        // =====================================================
        // OLD SCANNER
        // Fuel Tank subassembly validation is required.
        // =====================================================
        else {
          setFuelPumpValidationRequired(true);
          fuelPumpValidationRequiredRef.current = true;

          const fuelPumpCheck =
            await checkFuelPumpTorqueingStatus(scannedSku);

          pendingFuelPumpBarcodeRef.current = scannedSku;
          setPendingFuelPumpBarcode(scannedSku);

          if (fuelPumpCheck.ok) {
            setFuelPumpTorqueVerified(true);
            setFuelPumpTorquePending(false);
            setFuelPumpTorqueFail(false);
            setScreenBlink(false);
            setFinalResult(null);

            showAlert(
              "success",
              fuelPumpCheck.message || "Fuel Tank Torqueing is OK",
              true,
            );
          } else if (fuelPumpCheck.found) {
            setFuelPumpTorqueVerified(false);
            setFuelPumpTorquePending(false);
            setFuelPumpTorqueFail(true);
            setFinalResult("FAIL");
            setScreenBlink(true);

            publishPartScanStatus("FAIL");

            setScanPayload((prev) => ({
              ...prev,
              wrong_attempts: [
                ...prev.wrong_attempts,
                {
                  barcode: scannedSku,
                  reason: "FUEL_TANK_TORQUEING_NOK",
                  message: "Fuel Tank Torqueing is NOK",
                  timestamp: new Date().toISOString(),
                },
              ],
            }));

            showAlert("error", "Fuel Tank Torqueing is NOK", false);
            setScannedValue("");
            return;
          } else {
            setFuelPumpTorqueVerified(false);
            setFuelPumpTorquePending(true);
            setFuelPumpTorqueFail(false);
            setFinalResult("PENDING");
            setScreenBlink(false);

            showAlert(
              "warning",
              "FUEL TANK TORQUEING PENDING - COMPLETE TORQUEING BEFORE FRAME PREPITCH",
              false,
            );
          }
        }
      }

      /* =====================================================
        SAVE TO DATABASE FIRST
      
        The backend checks whether this VIN/EIN and stage
        were already completed. Do not update frontend
        quantity until the backend accepts this scan.
      ===================================================== */

      const saveResult = await savePartScanToDb({
        matchedPart,
        barcode: scannedSku,
        status: "OK",
        reason: isReworkMode ? "REWORK" : null,
      });

      if (!saveResult?.success) {
        setScannedValue("");
        return;
      }

      // ================= VALID SCAN =================
      setScanQtyMap((prev) => ({
        ...prev,
        [matchedPart.part_no]: currentCount + 1,
      }));

      setScannedBarcodes((prev) => ({
        ...prev,
        [matchedPart.part_no]: [
          ...(prev[matchedPart.part_no] || []),
          scannedSku,
        ],
      }));

      setLastScannedSku(matchedPart.part_no);

      setScanPayload((prev) => {
        const partKey = matchedPart.part_no;

        const existing = prev.parts[partKey] || {
          part_no: partKey,
          required_qty: matchedPart.qty_required,
          scanned_qty: 0,
          scans: [],
        };

        return {
          ...prev,
          parts: {
            ...prev.parts,
            [partKey]: {
              ...existing,
              scanned_qty: existing.scanned_qty + 1,
              scans: [
                ...existing.scans,
                {
                  barcode: scannedSku,
                  regex: matchedPart.regex_pattern,
                  result: "OK",
                  type: isReworkMode
                    ? "INLINE_REWORK"
                    : "FIRST_SCAN",
                  is_rework: isReworkMode,
                  timestamp: new Date().toISOString(),
                },
              ],
            },
          },
        };
      });

      if (isReworkMode) {
        setIsReworkMode(false);
        setAlreadyCompletedInDb(true);
        setFinalResult("PASS");

        publishPartScanStatus("PASS");

        showAlert(
    "success",
    getLineMessage(
      `INLINE REWORK PART UPDATED SUCCESSFULLY FOR ${unitLabel} ${vin}`,
    ),
    false,
  );
      }

      setScannedValue("");
    };

    /* ================ ROW STYLE ================ */
    const getRowStyle = (row) => {
      const scanned = scanQtyMap[row.partCode] || 0;

      // DEFAULT (NOT SCANNED)
      if (scanned === 0) {
        return {
          backgroundColor: "#000",
          color: "#fff",
        };
      }

      // 🟠 PARTIALLY SCANNED
      if (scanned > 0 && scanned < row.qty) {
        return {
          backgroundColor: "#ffa500",
          color: "#000",
          fontWeight: "bold",
        };
      }

      // 🟢 FULLY COMPLETED
      if (scanned >= row.qty) {
        return {
          backgroundColor: "#24c224",
          color: "#000",
          fontWeight: "bold",
        };
      }

      return {};
    };

    const latestBottomAlert = bottomAlerts?.[0] || {
      type: "info",
      message: "No alerts",
    };

    const getBottomAlertPanelStyle = () => {
      if (latestBottomAlert.type === "error") {
        return {
          ...ui.bottomAlertPanel,
          border: "2px solid #ff0033",
          color: "#ff4d4f",
          boxShadow: "0 0 14px rgba(255,0,51,0.6)",
          animation: "blinkError 1s infinite",
        };
      }

      return {
        ...ui.bottomAlertPanel,
        border: "2px solid #555",
        color: "#d1d5db",
        boxShadow: "none",
        animation: "none",
      };
    };

    const dynamicBorderColor = isPass ? "#00ff00" : isFail ? "#ff0033" : null;

    const getScannedDataText = (partCode) => {
      const scannedList = scannedBarcodes[partCode] || [];
      return scannedList.length > 0 ? scannedList.join(", ") : "-";
    };

    return (
      <>
        <style>
          {`
      @keyframes blinkError {
        0% {
          opacity: 1;
          box-shadow: 0 0 6px rgba(255,0,51,0.35);
        }
        50% {
          opacity: 0.45;
          box-shadow: 0 0 22px rgba(255,0,51,0.95);
        }
        100% {
          opacity: 1;
          box-shadow: 0 0 6px rgba(255,0,51,0.35);
        }
      }

      @keyframes blinkScreenRed {
        0% {
          background: #0b1220;
          box-shadow: inset 0 0 0 rgba(255, 0, 51, 0);
        }
        50% {
          background: #2a0008;
          box-shadow: inset 0 0 60px rgba(255, 0, 51, 0.65);
        }
        100% {
          background: #0b1220;
          box-shadow: inset 0 0 0 rgba(255, 0, 51, 0);
        }
      }
    `}
        </style>

        {isInvalidStage ? (
          <div style={{ background: "black", color: "white", padding: 40 }}>
            Invalid Stage Number
          </div>
        ) : (
          <div
            style={{
              ...ui.root,
              animation: screenBlink ? "blinkScreenRed 0.9s infinite" : "none",
              transition: "background 0.25s ease, box-shadow 0.25s ease",
            }}
          >
            {/* HEADER */}
            <div style={ui.header}>
              <img src="/Hero.svg" alt="Hero Logo" style={ui.heroLogo} />

              <div style={ui.headerPill}>
                <div style={ui.headerTitle}>{dynamicHeaderTitle}</div>
              </div>

              <img
                src="/operatex.png"
                alt="OperateX Logo"
                style={ui.operatexLogo}
              />
            </div>

            {/* MASTER CONTAINER BOX */}
            <div style={ui.masterBox}>
              {/* TOP INDUSTRIAL HEADER PANEL */}
              <div style={ui.topPanel}>
                {/* FIRST ROW → STAGE STATUS + MODE */}
                <div style={ui.lineRow}>
                  {/* STAGE STATUS */}
                  <div style={ui.lineStatus}>
                    STAGE STATUS :
                    <span
                      style={{
                        marginLeft: 12,
                        padding: "4px 16px",
                        borderRadius: "20px",
                        fontWeight: "bold",
                        fontSize: 20,
                        letterSpacing: "1px",
                        marginBottom: 4,

                        background: isReworkMode ? "#a855f7" : isInterlocked ? "#facc15" : "#0ea5e9",
                        color: isReworkMode ? "#fff" : isInterlocked ? "#000" : "#fff",

                        boxShadow: isInterlocked
                          ? "0 0 15px rgba(250,204,21,0.6)"
                          : "0 0 15px rgba(14,165,233,0.6)",
                      }}
                    >
                      {isReworkMode ? "REWORK" : isInterlocked ? "INTERLOCKED" : "BYPASS"}
                    </span>
                  </div>

                  {/* MODE STATUS */}
                  <div style={ui.lineStatus}>
                    MODE :
                    <span
                      style={{
                        color: operationMode === "AUTO" ? "#00ff00" : "#ffd700",
                        marginLeft: 10,
                      }}
                    >
                      {operationMode}
                    </span>
                  </div>
                </div>

                {/* SECOND ROW → MODEL + PASS + SCAN INPUT */}
                <div style={ui.secondRow}>
                  {/* LEFT → MODEL + SKU */}
                  <div style={ui.modelSection}>
                    <div>
                      <span style={ui.modelLabel}>Model:</span>
                      <span style={ui.modelValue}>
                        {routeData?.model?.model_name || "-"}
                      </span>
                    </div>

                    <div>
                      <span style={ui.modelLabel}>SKU :</span>
                      <span style={ui.modelValue}>
                        {routeData?.model?.model_code || "-"}
                      </span>
                    </div>
                  </div>

                  {/* CENTER → PASS / FAIL */}
                  <div
                    style={{
                      ...ui.passStatus,
                      color:
                        finalResult === "PASS"
                          ? "#00ff00"
                          : finalResult === "FAIL"
                            ? "#ff0033"
                            : "#1faff1",
                      textShadow:
                        finalResult === "PASS"
                          ? "0 0 40px #00ff00, 0 0 80px #00ff00"
                          : finalResult === "FAIL"
                            ? "0 0 40px #ff0033, 0 0 80px #ff0033"
                            : "none",
                    }}
                  >
                    {finalResult ?? "-"}
                  </div>

                  {/* RIGHT → SCANNED DATA INPUT */}
                  <div style={ui.scanTopContainer}>
                    <input
                      ref={scanInputRef}
                      value={scannedValue}
                      disabled={
                        (
                          (finalResult === "PASS" || alreadyCompletedInDb) &&
                          !isReworkMode
                        ) ||
                        !vin ||
                        !routeData ||
                        loading
                      }
                      onChange={(e) => setScannedValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setLastScannedValue(scannedValue);
                          handleScan();
                          setTimeout(() => setScannedValue(""), 400);
                        }
                      }}
                      style={ui.scanTopInput}
                      placeholder="Scanned Data"
                    />

                    <div
                      style={{
                        ...ui.scanAlertBox,
                        border:
                          alert?.type === "error"
                            ? "3px solid #ff0033"
                            : alert?.type === "success"
                              ? "3px solid #00ff00"
                              : "3px solid #555",
                        color:
                          alert?.type === "error"
                            ? "#ff0033"
                            : alert?.type === "success"
                              ? "#00ff00"
                              : "#ccc",
                        boxShadow:
                          alert?.type === "error"
                            ? "0 0 15px #ff0033"
                            : alert?.type === "success"
                              ? "0 0 15px #00ff00"
                              : "none",
                      }}
                    >
                      {alert?.type
                        ? alert.message
                        : lastScannedValue
                          ? `Last Scan: ${lastScannedValue}`
                          : "Waiting for scan..."}
                    </div>
                  </div>
                </div>
              </div>

              {/* MAIN SECTION */}
              <div style={ui.mainSection}>
                {/* LEFT BOX → STAGE + DATE/TIME */}
                <div
                  style={{
                    ...ui.leftBox,
                    border: `3px solid ${dynamicBorderColor || "#3e3f3f"}`,
                  }}
                >
                  <div style={ui.stageTopRow}>
                    <div style={ui.stageNoContainer}>
                      <div style={ui.stageHeader}>Stage Number</div>

                      <div style={ui.stageCircleOuter}>
                        <div style={ui.stageCircleInner}>{stageNumber}</div>
                      </div>
                    </div>

                    <div style={ui.stageNameContainer}>
                      <div style={ui.stageHeader}>Stage Name</div>

                      <div style={ui.stageName}>
                        {routeData?.routeStep?.stage_name || "-"}
                      </div>
                    </div>
                  </div>

                  <div style={ui.dateTimeContainer}>
                    <div style={ui.dateTimeRow}>
                      <span style={ui.dateTag}>Date :</span>
                      <span style={ui.dateValue}>
                        {currentTime.toLocaleDateString("en-GB")}
                      </span>
                    </div>

                    <div style={ui.dateTimeRow}>
                      <span style={ui.dateTag}>Time :</span>
                      <span style={ui.dateValue}>
                        {currentTime.toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* CENTER PANEL → SCAN COMPLETE / SCAN QUANTITY */}
                <div
                  style={{
                    ...ui.centerPanel,
                    border: `3px solid ${dynamicBorderColor || "#3e3f3f"}`,
                  }}
                >
                  <div style={ui.countBoxTop}>
                    <div style={ui.countLabel}> COMPLETE QUANTITY</div>
                    <div style={ui.countValue}>
                      {Object.values(scanQtyMap).reduce((a, b) => a + b, 0)}
                    </div>
                  </div>

                  <div style={ui.centerDividerLine}></div>

                  <div style={ui.countBoxBottom}>
                    <div style={ui.countValue}>
                      {parts.reduce((sum, p) => sum + p.qty, 0)}
                    </div>
                    <div style={ui.countLabel}>REQUIRED QUANTITY</div>
                  </div>
                </div>

                {/* RIGHT BOX → VIN + TABLE */}
                <div
                  style={{
                    ...ui.rightBox,
                    border: `3px solid ${dynamicBorderColor || "#3e3f3f"}`,
                  }}
                >
                  <div style={ui.vinContainer}>
                    <span style={ui.vinLabel}>{unitLabel} :</span>
                    <span style={ui.vinValue}>{vin || "-"}</span>
                  </div>

                  <div style={ui.tableContainer}>
                    <table style={ui.table}>
                      <thead>
                        <tr style={{ background: "#111" }}>
                          <th style={ui.th}>PART NAME</th>
                          <th style={ui.th}>PART CODE</th>
                          <th style={ui.th}>REQUIRED</th>
                          <th style={ui.th}>SCAN</th>
                          <th style={ui.th}>SCANNED DATA</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parts.map((row, i) => (
                          <tr key={i} style={getRowStyle(row)}>
                            <td style={ui.td}>{row.name}</td>
                            <td style={ui.td}>{row.partCode}</td>
                            <td style={ui.td}>{row.qty}</td>
                            <td style={ui.td}>{scanQtyMap[row.partCode] || 0}</td>
                            <td style={ui.td}>
                              {getScannedDataText(row.partCode)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div style={getBottomAlertPanelStyle()}>
                    {bottomAlerts.length === 0 ? (
                      <div style={{ color: "#d1d5db" }}>No alerts</div>
                    ) : (
                      bottomAlerts.map((item, idx) => (
                        <div
                          key={idx}
                          style={{
                            color:
                              item.type === "error"
                                ? "#ff4d4f"
                                : item.type === "warning"
                                  ? "#facc15"
                                  : item.type === "success"
                                    ? "#00ff66"
                                    : "#d1d5db",
                            marginBottom: 4,
                          }}
                        >
                          {item.message}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* SYSTEM STATUS BAR */}
             {/* SYSTEM STATUS BAR */}
<div style={ui.systemStatusBar}>

  {/* IT SERVER */}
  <div style={ui.systemStatusItem}>
    <span style={ui.systemStatusLabel}>
      IT Server :
    </span>

    <span
      style={{
        ...ui.systemStatusValue,
        color: itServerConnected
          ? "#00ff66"
          : "#ff3333",
      }}
    >
      {itServerConnected
        ? "CONNECTED"
        : "DISCONNECTED"}
    </span>
  </div>

  <div style={ui.systemDivider}></div>

  {/* OT SERVER */}
  <div style={ui.systemStatusItem}>
    <span style={ui.systemStatusLabel}>
      OT Server :
    </span>

    <span
      style={{
        ...ui.systemStatusValue,
        color: otServerConnected
          ? "#00ff66"
          : "#ff3333",
      }}
    >
      {otServerConnected
        ? "CONNECTED"
        : "DISCONNECTED"}
    </span>
  </div>

</div>
            </div>

            {/* FOOTER */}
            <div style={ui.footer}>
              Powered by{" "}
              <span>
                <span style={{ color: "red" }}>O</span>perate
                <span style={{ color: "red" }}>X</span>
              </span>{" "}
              Thetavega
            </div>
          </div>
        )}
      </>
    );
  };

  export default SKDPartScanning;




const ui = {
  root: {
    background: "#000",
    color: "#fff",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    fontFamily: "Segoe UI",
    borderLeft: "6px solid #ff8c00",
    borderTop: "6px solid #ff8c00",
    borderRight: "6px solid #ff8c00",
    borderBottom: "none",
    userSelect: "none",
    WebkitUserSelect: "none",
    msUserSelect: "none",
  },

  header: {
    height: 76,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  heroLogo: {
    position: "absolute",
    left: 23,
    height: 55,
    objectFit: "contain",
  },

  operatexLogo: {
    position: "absolute",
    right: 23,
    top: "60%",
    transform: "translateY(-50%)",
    height: 155,
    objectFit: "contain",
  },

  headerPill: {
    width: "100%",
    background: "#fff",
    borderRadius: "0 0 22px 22px",
    padding: "12px 0",
    textAlign: "center",
  },

  headerTitle: {
    fontSize: 35,
    fontWeight: "bold",
    color: "#000",
  },

  masterBox: {
    margin: "5px",
    padding: "5px",
    border: "3px solid #3e3f3f",
    background: "#111",
    display: "flex",
    flexDirection: "column",
    gap: 10,
    flex: 1,
  },

  /* TOP AREA */
  topPanel: {
    background: "linear-gradient(90deg, #030303, #030303)",
    padding: "8px 18px 0px 18px",
    borderBottom: "2px solid #3e3f3f",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },

  lineRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 32,
    fontWeight: "bold",
    letterSpacing: 1,
    borderBottom: "2px solid #3e3f3f",
  },

  lineStatus: {
    letterSpacing: 1,
  },

  /* SECOND ROW */
  secondRow: {
    display: "grid",
    gridTemplateColumns: "32% 20% 1fr",
    alignItems: "center",
    marginTop: 0,
  },

  modelSection: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    fontSize: 36,
    fontWeight: "bold",
  },

  modelLabel: {
    color: "#ffd700",
    marginRight: 10,
  },

  modelValue: {
    color: "#ffffff",
  },

  passStatus: {
    textAlign: "center",
    fontSize: 95,
    fontWeight: "bold",
    letterSpacing: 10,
  },

  scanTopContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 8,
    marginTop: 10,
  },

  scanTopInput: {
    width: 520,
    height: 52,
    fontSize: 22,
    padding: "8px 16px",
    borderRadius: 12,
    border: "3px solid #d1d5db",
    background: "#e5e7eb",
    color: "#333",
    fontWeight: "bold",
    outline: "none",
  },

  scanAlertBox: {
    width: 520,
    height: 48,
    background: "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "clamp(12px, 2vw, 20px)",
    fontWeight: "bold",
    letterSpacing: 1,
    transition: "all 0.3s ease",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    padding: "0 10px",
  },

  /* MAIN SECTION – 3 COLUMN LAYOUT */
  mainSection: {
    flex: 1,
    marginTop: 0,
    padding: "0",
    display: "grid",
    gridTemplateColumns: "32% 18% 1fr",
    gap: 10,
    alignItems: "stretch",
  },

  leftBox: {
    borderRadius: 6,
    padding: 20,
    display: "flex",
    flexDirection: "column",
    minHeight: 280,
    position: "relative",
  },

  /* ===== Top Layout ===== */

  stageTopRow: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 60,
    marginTop: 25
  },

  stageHeader: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#ffc107",
    marginBottom: 40,
  },

  stageNoContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },

  stageNameContainer: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    maxWidth: 260,
  },

  stageName: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#ffffff",
    lineHeight: 1.2,
  },

  stageNoLabel: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#ffc107",
  },

  /* ===== Circle ===== */

  stageCircleOuter: {
    width: 180,
    height: 180,
    borderRadius: "50%",
    border: "5px solid #00ff66",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 25px #00ff66, inset 0 0 20px rgba(0,255,0,0.4)",
  },

  stageCircleInner: {
    width: 125,
    height: 125,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 52,
    fontWeight: "bold",
    color: "#00ff66",
    background: "radial-gradient(circle at center, #033a18 0%, #000 90%)",
  },

  /* ===== Stage Name ===== */

  stageNameContainer: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    gap: 6,
  },

  stageTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffc107",
  },

  /* ===== Date Time ===== */

  dateTimeContainer: {
    position: "absolute",
    left: 20,
    bottom: 20,
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 20,
  },

  dateTimeRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },

  dateTag: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#00ffff",
  },

  dateValue: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#ffffff",
  },

  /* CENTER PANEL */
  centerPanel: {
    borderRadius: 5,
    background: "#151515",
    border: "2px solid #3e3f3f",
    borderRight: "2px solid #3e3f3f",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "40px 0",
  },

  countBoxTop: {
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },

  countBoxBottom: {
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },

  countLabel: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#ffe600",
  },

  countValue: {
    fontSize: 100,
    fontWeight: "bold",
    color: "#ffe600",
    textShadow: "0 0 20px rgba(255,230,0,0.8)",
  },

  centerDividerLine: {
    width: "75%",
    height: 6,
    background: "#e97f06",
    boxShadow: "0 0 14px rgba(233,127,6,0.9)",
    borderRadius: 3,
  },

  /* RIGHT BOX */
  rightBox: {
    borderRadius: 10,
    padding: 18,
    background: "#151515",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },

  vinContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 15,
    padding: "5px 5px",
    borderRadius: 10,
    background: "linear-gradient(180deg,#2b2b2b,#111)",
    border: "2px solid #00c8ff",
    boxShadow: "0 0 15px rgba(0,200,255,0.5)",
    fontSize: 28,
    fontWeight: "bold",
  },

  vinLabel: {
    color: "#00c8ff",
    fontSize: 38,
    letterSpacing: 1,
  },

  vinValue: {
    color: "#ffffff",
    letterSpacing: 4,
    fontSize: 38,
    fontWeight: "bold",
  },

  resultBox: {
    height: 70,
    borderRadius: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 34,
    fontWeight: "bold",
  },

  tableContainer: {
    flex: 1,
    overflow: "auto",
    background: "#000",
    borderRadius: 10,
    padding: 8,
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    background: "#000",
    color: "#fff",
  },

  th: {
    padding: 20,
    border: "1px solid #333",
    fontWeight: "bold",
    fontSize: 26,
    background: "#111",
    color: "#00c3ff",
  },

  td: {
    padding: 10,
    border: "1px solid #333",
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",

  },

  systemStatusBar: {
    marginTop: 12,
    width: "100%",
    height: 50,
    borderRadius: 6,
    border: "2px solid #3e3f3f",
    background: "linear-gradient(180deg,#2d343a,#1a1f24)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 30,
    fontSize: 26,
    fontWeight: "bold",
    color: "#ffffff",
    letterSpacing: 1,
  },

  systemStatusItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },

  systemStatusLabel: {
    color: "#e5e5e5",
  },

  systemStatusValue: {
    fontWeight: "bold",
    letterSpacing: 2,
  },

  systemDivider: {
    width: 2,
    height: 28,
    background: "#777",
  },

  alertBox: {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 20,
    color: "#03c50c",
    padding: 10,
  },

  footer: {
    background: "#ff8c00",
    color: "#000",
    textAlign: "center",
    padding: 4,
    fontWeight: "bold",
  },
  bottomAlertPanel: {
  width: "100%",
  minHeight: 120,
  height: "auto",
  boxSizing: "border-box",

  overflowY: "visible",
  overflowX: "hidden",

  borderRadius: 14,
  border: "2px solid #555",
  background: "#050505",

  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",

  padding: "14px 20px",

  fontSize: 28,
  lineHeight: 1.3,
  fontWeight: "bold",
  textAlign: "center",

  whiteSpace: "normal",
  overflowWrap: "anywhere",
  wordBreak: "break-word",

  transition: "all 0.3s ease",
},
};
