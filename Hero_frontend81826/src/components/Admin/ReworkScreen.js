

// Rework Code with proper Inline,Manual Stage selection for rework + SAP integration for EIN
import React, { useMemo, useRef, useState, useEffect } from "react";
import axios from "axios";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Activity,
  BadgeCheck,
  BriefcaseConveyorBelt,
  Bike,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  Factory,
  FileCheck2,
  Layers3,
  Loader2,
  RefreshCcw,
  ScanLine,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
  XCircle,
  AlertCircle,
  ArrowLeft,
  Save,
  Truck,
  ClipboardList,
  QrCode,
} from "lucide-react";
import { toast } from "react-toastify";
import API_BASE_URL from "../../config";

const REWORK_DETECT_MODEL_API = `${API_BASE_URL}/api/rework/detect-model`;
const REWORK_ROUTE_STAGES_API = `${API_BASE_URL}/api/rework/route-stages`;
const GET_VIN_BY_MODEL_API = `${API_BASE_URL}/api/vin/get-model-by-vin`;
const SAVE_MANUAL_REWORK_API = `${API_BASE_URL}/api/rework/manual/save`;
const SAVE_INLINE_REWORK_API = `${API_BASE_URL}/api/rework/inline/save`;
const VALIDATE_INLINE_REWORK_API =
  `${API_BASE_URL}/api/rework/inline/validate`;

// Hero MotoCorp Color Scheme
const HERO_RED = "#dc3545";
const HERO_DARK_RED = "#b02a37";
const HERO_BLACK = "#1e293b";
const HERO_GRAY = "#64748b";
const HERO_LIGHT_GRAY = "#f8fafc";
const HERO_BORDER = "#e2e8f0";
const HERO_WHITE = "#ffffff";

const LINE_OPTIONS = [
  {
    line_type: "ENGINE",
    line_id: "f28ab265-e150-4e52-84fd-1e3ecf37ddbd",
    line_code: "041",
    line_name: "Engine Assembly Line",
    input_label: "Engine Number", 
    input_placeholder: "Scan or enter Engine number",
    scan_title: "Engine Identification",
    scan_description:
      "Scan or enter the Engine Number to detect the model and continue rework.",
    icon: Cpu,
    color: HERO_RED,
    bgColor: "#fef2f2",
  },
  {
    line_type: "FRAME",
    line_id: "0e099dea-1f39-4fc5-b451-ecec3336f0b0",
    line_code: "042",
    line_name: "Frame Assembly Line",
    input_label: "Frame Number",
    input_placeholder: "Scan or enter Frame number",
    scan_title: "VIN Identification",
    scan_description:
      "Scan or enter the Frame Number to detect the model and continue rework.",
    icon: Bike,
    color: HERO_BLACK,
    bgColor: "#f3f4f6",
  },
];

const REWORK_TYPES = [
  {
    value: "INLINE",
    title: "MI Station Inline Rework",
    description: "Station-driven rework flow",
    icon: BriefcaseConveyorBelt,
    color: HERO_RED,
    bgColor: "#fef2f2",
  },
  {
    value: "MANUAL",
    title: "Manual Rework",
    description: "Scan and enter stage data manually",
    icon: Wrench,
    color: HERO_BLACK,
    bgColor: "#f3f4f6",
  },
];

const emptyObject = {};

const validateIdentifier = (value, lineType) => {
  const normalizedValue = String(value || "").trim();

  if (!normalizedValue) {
    return {
      isValid: false,
      message: "Required",
    };
  }

  if (String(lineType || "").toUpperCase() === "ENGINE") {
    const isValid =
      normalizedValue.length === 10 || normalizedValue.length === 14;

    return {
      isValid,
      message: isValid
        ? ""
        : "Engine Number must be exactly 10 or 14 characters",
    };
  }

  if (String(lineType || "").toUpperCase() === "FRAME") {
    const isValid = normalizedValue.length === 17;

    return {
      isValid,
      message: isValid
        ? ""
        : "Frame Number must be exactly 17 characters",
    };
  }

  return {
    isValid: false,
    message: "Please select a valid production line",
  };
};



const getRouteStepId = (configOrStage) => {
  return (
    configOrStage?.routeStep?.route_step_id ||
    configOrStage?.route_step_id ||
    ""
  );
};

const getStageNo = (configOrStage) => {
  return configOrStage?.routeStep?.stage_no || configOrStage?.stage_no || "";
};

const getStageName = (configOrStage) => {
  return (
    configOrStage?.routeStep?.stage_name ||
    configOrStage?.stage_name ||
    "Unnamed Stage"
  );
};

const getOperationType = (configOrStage) => {
  return String(
    configOrStage?.routeStep?.operation_type ||
      configOrStage?.stage_type ||
      configOrStage?.operation_type ||
      "",
  ).toUpperCase();
};

const makeReqKey = (req, index) => {
  return req?.req_id || req?.part_id || req?.part_no || `REQ_${index}`;
};

const makeProcessKey = (item, index) => {
  return (
    item?.tool_id ||
    item?.program_id ||
    item?.program_no ||
    item?.program_name ||
    `PROCESS_${index}`
  );
};

const toNumberOrNull = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const escapeRegex = (value) => {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const buildDisplayRegex = (pattern, partNo) => {
  if (!pattern) return "";
  const safePartNo = escapeRegex(partNo || "");
  return String(pattern)
    .replace(/\(PART_CODE\)/g, safePartNo)
    .replace(/PART_CODE/g, safePartNo);
};

const validateBarcode = (barcode, req) => {
  const value = String(barcode || "").trim();
  const errors = [];

  if (!value) {
    errors.push("Required");
    return { result: "PENDING", errors };
  }

  const minLen = Number(req?.min_len || 0);
  const maxLen = Number(req?.max_len || 0);

  if (minLen && value.length < minLen) {
    errors.push(`Min ${minLen}`);
  }

  if (maxLen && value.length > maxLen) {
    errors.push(`Max ${maxLen}`);
  }

  if (req?.regex_pattern) {
    try {
      const finalPattern = buildDisplayRegex(req.regex_pattern, req.part_no);
      const regex = new RegExp(finalPattern);

      if (!regex.test(value)) {
        errors.push("Regex mismatch");
      }
    } catch {
      errors.push("Invalid regex");
    }
  }

  return {
    result: errors.length ? "NOK" : "OK",
    errors,
  };
};

const isEngineGBDGBDNStage30 = (configOrRouteStep, selectedLineData) => {
  const stageNo = Number(
    configOrRouteStep?.routeStep?.stage_no || configOrRouteStep?.stage_no || 0,
  );

  const stageName = String(
    configOrRouteStep?.routeStep?.stage_name ||
      configOrRouteStep?.stage_name ||
      "",
  ).toUpperCase();

  const lineType = String(selectedLineData?.line_type || "").toUpperCase();

  return (
    lineType === "ENGINE" &&
    (stageNo === 30 || stageName.includes("GBD") || stageName.includes("GBDN"))
  );
};

const getTorqueRangeByIndex = (item, valueIndex, config, selectedLineData) => {
  if (isEngineGBDGBDNStage30(config, selectedLineData)) {
    if (valueIndex === 0) {
      return {
        lsl: 60,
        usl: 70,
      };
    }

    if (valueIndex === 1) {
      return {
        lsl: 130,
        usl: 140,
      };
    }
  }

  return {
    lsl: toNumberOrNull(item?.lsl),
    usl: toNumberOrNull(item?.usl),
  };
};

const validateProcessValue = (
  value,
  item,
  valueIndex = 0,
  config = null,
  selectedLineData = null,
) => {
  const num = toNumberOrNull(value);

  if (num === null) {
    return {
      result: "PENDING",
      message: "Required",
    };
  }

  const { lsl, usl } = getTorqueRangeByIndex(
    item,
    valueIndex,
    config,
    selectedLineData,
  );

  if (lsl !== null && num < lsl) {
    return {
      result: "NOK",
      message: `Below LSL ${lsl}`,
    };
  }

  if (usl !== null && num > usl) {
    return {
      result: "NOK",
      message: `Above USL ${usl}`,
    };
  }

  return {
    result: "OK",
    message: `Within range ${lsl} - ${usl}`,
  };
};

const ResultPill = ({ result }) => {
  const value = String(result || "PENDING").toUpperCase();

  return (
    <span className={`pill pill-${value.toLowerCase()}`}>
      {value === "OK" && <CheckCircle2 size={12} />}
      {value === "NOK" && <XCircle size={12} />}
      {value === "PENDING" && <Loader2 size={12} />}
      {value}
    </span>
  );
};

// Success Modal Component
const SuccessModal = ({ isOpen, onClose, onConfirm, message }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        backdropFilter: "blur(4px)",
        animation: "fadeIn 0.3s ease-out",
      }}
      onClick={onClose}
    >
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideIn {
          from {
            transform: translateY(-50px) scale(0.9);
            opacity: 0;
          }
          to {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }
        
        @keyframes checkmark {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          50% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>

      <div
        style={{
          backgroundColor: HERO_WHITE,
          borderRadius: "24px",
          padding: "40px 32px",
          maxWidth: "420px",
          width: "90%",
          textAlign: "center",
          animation: "slideIn 0.3s ease-out",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Animated Success Icon */}
        <div
          style={{
            width: "88px",
            height: "88px",
            backgroundColor: "#10b981",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 24px",
            animation: "checkmark 0.5s ease-out",
            boxShadow: "0 8px 16px -4px rgba(16, 185, 129, 0.3)",
          }}
        >
          <CheckCircle2 size={48} color={HERO_WHITE} strokeWidth={2} />
        </div>

        {/* Title */}
        <h3
          style={{
            color: HERO_BLACK,
            fontWeight: "800",
            marginBottom: "12px",
            fontSize: "24px",
          }}
        >
          Success!
        </h3>

        {/* Message */}
        <p
          style={{
            color: HERO_GRAY,
            marginBottom: "32px",
            fontSize: "16px",
            lineHeight: "1.5",
          }}
        >
          {String(message || "Rework has been successfully saved!")
            .split("\n")
            .map((line, index) => (
              <React.Fragment key={index}>
                {line}
                <br />
              </React.Fragment>
            ))}
        </p>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <button
            onClick={onConfirm}
            style={{
              backgroundColor: HERO_RED,
              color: HERO_WHITE,
              border: "none",
              padding: "12px 28px",
              fontWeight: "600",
              borderRadius: "12px",
              cursor: "pointer",
              fontSize: "14px",
              transition: "all 0.2s ease",
              flex: 1,
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = HERO_DARK_RED;
              e.target.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = HERO_RED;
              e.target.style.transform = "translateY(0)";
            }}
          >
            Start New Rework
          </button>
          <button
            onClick={onClose}
            style={{
              backgroundColor: "transparent",
              color: HERO_GRAY,
              border: `2px solid ${HERO_BORDER}`,
              padding: "12px 28px",
              fontWeight: "600",
              borderRadius: "12px",
              cursor: "pointer",
              fontSize: "14px",
              transition: "all 0.2s ease",
              flex: 1,
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = HERO_RED;
              e.target.style.color = HERO_RED;
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = HERO_BORDER;
              e.target.style.color = HERO_GRAY;
            }}
          >
            Stay Here
          </button>
        </div>
      </div>
    </div>
  );
};

const ReworkScreen = () => {
  const identifierInputRef = useRef(null);
  const [currentView, setCurrentView] = useState("LINE_SELECTION");
  const [expandedStages, setExpandedStages] = useState(new Set());
  const [autoDetectTimeout, setAutoDetectTimeout] = useState(null);
  const [lineSelected, setLineSelected] = useState(false);
  const [selectedLine, setSelectedLine] = useState(null);
  const [reworkType, setReworkType] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [detectedModel, setDetectedModel] = useState(null);
  const [selectedStageIds, setSelectedStageIds] = useState([]);
  const [stageConfigs, setStageConfigs] = useState({});
  const [stageForms, setStageForms] = useState({});
  const [stageSearch, setStageSearch] = useState("");
  const [validationErrors, setValidationErrors] = useState({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const selectedLineData = useMemo(() => {
    return LINE_OPTIONS.find((line) => line.line_type === selectedLine) || null;
  }, [selectedLine]);

  const loadedConfigList = useMemo(() => {
    return Object.values(stageConfigs);
  }, [stageConfigs]);

  const resetFlow = () => {
    setCurrentView("LINE_SELECTION");
    setSelectedLine(null);
    setLineSelected(false);
    setReworkType("");
    setIdentifier("");
    setDetectedModel(null);
    setSelectedStageIds([]);
    setStageConfigs({});
    setStageForms({});
    setStageSearch("");
    setValidationErrors({});
    setExpandedStages(new Set());
  };

  const resetAfterLineChange = () => {
    setReworkType("");
    setIdentifier("");
    setDetectedModel(null);
    setSelectedStageIds([]);
    setStageConfigs({});
    setStageForms({});
    setStageSearch("");
    setCurrentView("LINE_SELECTION");
  };

  const resetAfterIdentifierChange = () => {
    setDetectedModel(null);
    setSelectedStageIds([]);
    setStageConfigs({});
    setStageForms({});
    setStageSearch("");
  };

  const focusIdentifierInput = () => {
    setTimeout(() => {
      identifierInputRef.current?.focus();
    }, 80);
  };

  const handleLineSelect = (lineType) => {
    setSelectedLine(lineType);
    setLineSelected(true);
    resetAfterLineChange();
  };

  // Auto redirect when both line and rework type are selected
  useEffect(() => {
    if (selectedLine && reworkType) {
      setCurrentView("SCAN_DETECT");
      focusIdentifierInput();
    }
  }, [selectedLine, reworkType]);

 const detectModelMutation = useMutation({
  mutationFn: async () => {
    const identifierValidation = validateIdentifier(
      identifier,
      selectedLineData?.line_type,
    );

    if (!identifierValidation.isValid) {
      throw new Error(identifierValidation.message);
    }

    const payload = {
      line_id: selectedLineData?.line_id,
      line_type: selectedLineData?.line_type,
      identifier: identifier.trim(),
    };

    // Validation ONLY for MI Station Inline Rework
if (reworkType === "INLINE") {
  await axios.post(VALIDATE_INLINE_REWORK_API, {
    identifier: identifier.trim(),
  });
}

// Manual Rework skips the above validation completely
const response = await axios.post(REWORK_DETECT_MODEL_API, payload);

return response.data;
  },

  onSuccess: (data) => {
    const model = data?.model;

    if (!model?.model_id) {
      toast.error("Model not detected");
      return;
    }

    setDetectedModel(model);
    setCurrentView("STAGE_SELECTION");
    setSelectedStageIds([]);
    setStageConfigs({});
    setStageForms({});

    toast.success(
      `Model detected: ${model.model_name || model.model_code}`,
    );
  },

  onError: (error) => {
  const errorCode = error?.response?.data?.code;

  const backendMessage =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Failed to validate Engine / Frame Number";

  setDetectedModel(null);
  setSelectedStageIds([]);
  setStageConfigs({});
  setStageForms({});
  setCurrentView("SCAN_DETECT");

  // if (errorCode === "ENGINE_NOT_FOUND") {
  //   toast.error(
  //     "Engine Number not found in production records. You can continue typing if it is a 14-character Engine Number.",
  //   );
  // } else if (errorCode === "VIN_NOT_FOUND") {
  //   toast.error(
  //     "Frame/VIN Number not found in production records. Please scan a valid Frame Number.",
  //   );
  // } else {
  //   toast.error(backendMessage);
  // }

  if (errorCode === "INLINE_REWORK_ALREADY_PENDING") {
  toast.warning(
    backendMessage ||
      "MI Station Rework is already pending for this Engine / Frame.",
  );
} else if (errorCode === "ENGINE_NOT_FOUND") {
  toast.error(
    "Engine Number not found in production records. You can continue typing if it is a 14-character Engine Number.",
  );
} else if (errorCode === "VIN_NOT_FOUND") {
  toast.error(
    "Frame Number not found in production records. Please scan a valid Frame Number.",
  );
} else {
  toast.error(backendMessage);
}

  setTimeout(() => {
    const input = identifierInputRef.current;

    if (input) {
      input.focus();

      // Keep existing characters and place cursor at the end.
      const cursorPosition = input.value.length;

      input.setSelectionRange(
        cursorPosition,
        cursorPosition,
      );
    }
  }, 100);
},
});

 useEffect(() => {
  const cleanIdentifier = String(identifier || "").trim();

  const lineType = String(
    selectedLineData?.line_type || "",
  ).toUpperCase();

  if (autoDetectTimeout) {
    clearTimeout(autoDetectTimeout);
  }

  if (
    !["MANUAL", "INLINE"].includes(reworkType) ||
    !selectedLineData ||
    !cleanIdentifier
  ) {
    return;
  }

  let delay = null;

  if (lineType === "ENGINE") {
    if (cleanIdentifier.length === 10) {
      // Wait so the operator can continue up to 14 characters.
      delay = 1000;
    } else if (cleanIdentifier.length === 14) {
      delay = 300;
    }
  }

  if (
    lineType === "FRAME" &&
    cleanIdentifier.length === 17
  ) {
    delay = 300;
  }

  if (delay === null) {
    return;
  }

  const timeout = setTimeout(() => {
    detectModelMutation.mutate();
  }, delay);

  setAutoDetectTimeout(timeout);

  return () => {
    clearTimeout(timeout);
  };
}, [
  identifier,
  selectedLineData,
  reworkType,
]);

  const routeStagesQuery = useQuery({
    queryKey: [
      "rework-route-stages",
      selectedLineData?.line_id,
      detectedModel?.model_id,
    ],
    enabled: Boolean(
      selectedLineData?.line_id &&
      detectedModel?.model_id &&
      ["MANUAL", "INLINE"].includes(reworkType) &&
      currentView === "STAGE_SELECTION",
    ),
    queryFn: async () => {
      const response = await axios.post(REWORK_ROUTE_STAGES_API, {
        line_id: selectedLineData.line_id,
        model_id: detectedModel.model_id,
      });
      return response.data?.data || [];
    },
  });



  // ==========================================================
// STAGES NOT ALLOWED FOR REWORK
// Applies to BOTH:
// 1. MI Station Inline Rework
// 2. Manual Rework
// ==========================================================
const isExcludedReworkStage = (stage, lineType) => {
  const normalizedLineType = String(lineType || "")
    .trim()
    .toUpperCase();

  const normalizedStageName = String(stage?.stage_name || "")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();

  // --------------------------------------------------------
  // ENGINE LINE EXCLUDED STAGES
  // --------------------------------------------------------
  const ENGINE_EXCLUDED_STAGES = [
    "ENGINE NUMBER SCANNING",
  ];

  // --------------------------------------------------------
  // FRAME LINE EXCLUDED STAGES
  // --------------------------------------------------------
  const FRAME_EXCLUDED_STAGES = [
    "VIN SCANNING",
    "MAIN HARNESS SCANNING",
    "BRAKE SYS/ HECU SCANNING",
    "HECU MOUNTING FRAME BODY BOLT TIGHTENING",
  ];

  if (normalizedLineType === "ENGINE") {
    return ENGINE_EXCLUDED_STAGES.includes(normalizedStageName);
  }

  if (normalizedLineType === "FRAME") {
    return FRAME_EXCLUDED_STAGES.includes(normalizedStageName);
  }

  return false;
};


  // const filteredStages = useMemo(() => {
  //   const rows = routeStagesQuery.data || [];
  //   const keyword = stageSearch.trim().toLowerCase();
  //   return rows.filter((stage) => {
  //     if (String(stage.stage_type || "").toUpperCase() === "UNRESERVED")
  //       return false;
  //     if (!keyword) return true;
  //     return (
  //       String(stage.stage_no || "")
  //         .toLowerCase()
  //         .includes(keyword) ||
  //       String(stage.stage_name || "")
  //         .toLowerCase()
  //         .includes(keyword) ||
  //       String(stage.stage_type || "")
  //         .toLowerCase()
  //         .includes(keyword)
  //     );
  //   });
  // }, [routeStagesQuery.data, stageSearch]);




  const filteredStages = useMemo(() => {
  const rows = routeStagesQuery.data || [];
  const keyword = stageSearch.trim().toLowerCase();

  return rows.filter((stage) => {
    // ======================================================
    // 1. REMOVE UNRESERVED STAGES
    // ======================================================
    if (
      String(stage.stage_type || "")
        .trim()
        .toUpperCase() === "UNRESERVED"
    ) {
      return false;
    }

    // ======================================================
    // 2. REMOVE STAGES NOT ALLOWED FOR REWORK
    //
    // ENGINE:
    // - Engine Number Scanning
    //
    // FRAME:
    // - VIN Scanning
    // - Main Harness Scanning
    // - Brake SYS/ HECU Scanning
    // - HECU Mounting Frame Body Bolt Tightening
    //
    // Applies to BOTH:
    // - MI Station Inline Rework
    // - Manual Rework
    // ======================================================
    if (
      isExcludedReworkStage(
        stage,
        selectedLineData?.line_type,
      )
    ) {
      return false;
    }

    // ======================================================
    // 3. SEARCH FILTER
    // ======================================================
    if (!keyword) {
      return true;
    }

    return (
      String(stage.stage_no || "")
        .toLowerCase()
        .includes(keyword) ||
      String(stage.stage_name || "")
        .toLowerCase()
        .includes(keyword) ||
      String(stage.stage_type || "")
        .toLowerCase()
        .includes(keyword)
    );
  });
}, [
  routeStagesQuery.data,
  stageSearch,
  selectedLineData?.line_type,
]);

  const selectedStages = useMemo(() => {
    const rows = routeStagesQuery.data || [];
    return rows.filter((stage) =>
      selectedStageIds.includes(stage.route_step_id),
    );
  }, [routeStagesQuery.data, selectedStageIds]);

  const initFormFromConfig = (config) => {
    const routeStepId = getRouteStepId(config);
    const operationType = getOperationType(config);
    if (!routeStepId) return null;

    if (operationType === "PART_SCAN") {
      const partRequirements = Array.isArray(config?.partRequirements)
        ? config.partRequirements
        : [];
      const partScans = {};
      partRequirements.forEach((req, index) => {
        const key = makeReqKey(req, index);
        const qty = Number(req?.qty_required || 1);
        partScans[key] = Array.from({ length: qty }, () => "");
      });
      return {
        route_step_id: routeStepId,
        type: "PART_SCAN",
        part_scans: partScans,
      };
    }

    const recipeProcess = Array.isArray(config?.recipeProcess)
      ? config.recipeProcess
      : [];
    const processValues = {};
    recipeProcess.forEach((item, index) => {
      const key = makeProcessKey(item, index);
      const count = Number(item?.tightening_cnt || 1);
      processValues[key] = Array.from({ length: count }, () => "");
    });
    return {
      route_step_id: routeStepId,
      type: "PROCESS",
      process_values: processValues,
    };
  };

  const loadStageConfigsMutation = useMutation({
    mutationFn: async () => {
      if (!identifier.trim())
        throw new Error("Please scan / enter Engine No or VIN No first");
      if (!selectedStages.length)
        throw new Error("Please select at least one stage");
      if (!detectedModel?.model_id)
        throw new Error("Please detect model first");

      const requests = selectedStages.map((stage) =>
        axios.post(GET_VIN_BY_MODEL_API, {
          vin_no: identifier.trim(),
          stage_no: stage.stage_no,
          model_id: detectedModel.model_id,
        }),
      );

      const results = await Promise.allSettled(requests);
      const successConfigs = [];
      const failedStages = [];

      results.forEach((result, index) => {
        const stage = selectedStages[index];
        if (result.status === "fulfilled") {
          successConfigs.push(result.value.data);
        } else {
          failedStages.push({
            stage_no: stage.stage_no,
            stage_name: stage.stage_name,
            message:
              result.reason?.response?.data?.message ||
              result.reason?.response?.data?.error ||
              result.reason?.message ||
              "Failed",
          });
        }
      });

      if (failedStages.length > 0) {
        throw new Error(
          failedStages
            .map(
              (x) => `ST ${x.stage_no} - ${x.stage_name || ""}: ${x.message}`,
            )
            .join("\n"),
        );
      }
      return successConfigs;
    },
    onSuccess: (configs) => {
      const configMap = {};
      const formMap = {};
      configs.forEach((config) => {
        const routeStepId = getRouteStepId(config);
        if (!routeStepId) return;
        configMap[routeStepId] = config;
        const initialized = initFormFromConfig(config);
        if (initialized) formMap[routeStepId] = initialized;
      });
      setStageConfigs(configMap);
      setStageForms(formMap);
      setValidationErrors({});
      setCurrentView("DATA_ENTRY");
      toast.success("Stage input forms loaded");
    },
    onError: (error) => {
      toast.error(error?.message || "Failed to load selected stage details");
    },
  });

  const validateAllForms = () => {
    const errors = {};
    let isValid = true;

    Object.entries(stageConfigs).forEach(([routeStepId, config]) => {
      const operationType = getOperationType(config);
      const form = stageForms[routeStepId] || emptyObject;

      if (operationType === "PART_SCAN") {
        const partRequirements = Array.isArray(config?.partRequirements)
          ? config.partRequirements
          : [];
        partRequirements.forEach((req, reqIndex) => {
          const reqKey = makeReqKey(req, reqIndex);
          const qty = Number(req.qty_required || 1);
          const values = form?.part_scans?.[reqKey] || [];
          for (let i = 0; i < qty; i++) {
            const validation = validateBarcode(values[i] || "", req);
            if (validation.result !== "OK") {
              isValid = false;
              errors[`${routeStepId}_${reqKey}_${i}`] =
                validation.errors.join(", ");
            }
          }
        });
      } else {
        const recipeProcess = Array.isArray(config?.recipeProcess)
          ? config.recipeProcess
          : [];
        recipeProcess.forEach((item, processIndex) => {
          const processKey = makeProcessKey(item, processIndex);
          const count = Number(item.tightening_cnt || 1);
          const values = form?.process_values?.[processKey] || [];
          for (let i = 0; i < count; i++) {
            const validation = validateProcessValue(
              values[i] || "",
              item,
              i,
              config,
              selectedLineData,
            );
            if (validation.result !== "OK") {
              isValid = false;
              errors[`${routeStepId}_${processKey}_${i}`] = validation.message;
            }
          }
        });
      }
    });

    setValidationErrors(errors);
    return isValid;
  };

  const saveInlineReworkMutation = useMutation({
    mutationFn: async () => {
      if (!identifier.trim()) {
        throw new Error("Please scan / enter Engine No or Frame No first");
      }

      if (!selectedStageIds.length) {
        throw new Error("Please select at least one stage");
      }

      if (!detectedModel?.model_id) {
        throw new Error("Please detect model first");
      }

      const stagesPayload = selectedStages.map((stage) => ({
        route_step_id: stage.route_step_id,
        route_id: stage.route_id,
        stage_id: stage.stage_id,
        operation_id: stage.operation_id,
        seq_no: stage.seq_no,
        stage_no: stage.stage_no,
        stage_code: stage.stage_code,
        stage_name: stage.stage_name,
        stage_type: stage.stage_type,
        mandatory: stage.mandatory,
        allow_bypass: stage.allow_bypass,
        allow_repeat: stage.allow_repeat,
        max_retries: stage.max_retries,
        rework_required: true,
bypass_on_main_line: false,
      }));

      const response = await axios.post(SAVE_INLINE_REWORK_API, {
        line_id: selectedLineData?.line_id,
        line_type: selectedLineData?.line_type,

        rework_type: "INLINE",

        identifier: identifier.trim(),
        identifier_type:
          selectedLineData?.line_type === "ENGINE" ? "ENGINE" : "VIN",

        engine_no:
          selectedLineData?.line_type === "ENGINE" ? identifier.trim() : null,
        vin_no:
          selectedLineData?.line_type === "FRAME" ? identifier.trim() : null,

        model_id: detectedModel?.model_id,
        model_code: detectedModel?.model_code,
        model_name: detectedModel?.model_name,

        stages: stagesPayload,
      });

      return response.data;
    },

    onSuccess: (data) => {
      setSuccessMessage(
        data?.message || "Inline rework plan saved successfully!",
      );
      setShowSuccessModal(true);
    },

    onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          "Failed to save inline rework plan",
      );
    },
  });

  const saveManualReworkMutation = useMutation({
    mutationFn: async () => {
      if (!validateAllForms()) {
        throw new Error("Please fix validation errors before saving");
      }

      const loadedConfigs = Object.values(stageConfigs);

      if (!loadedConfigs.length) {
        throw new Error("Please load selected stage inputs first");
      }

      if (!detectedModel?.model_id) {
        throw new Error("Please detect model first");
      }

      const stagesPayload = loadedConfigs.map((config) => {
        const routeStepId = getRouteStepId(config);
        const operationType = getOperationType(config);
        const form = stageForms[routeStepId] || emptyObject;

        if (operationType === "PART_SCAN") {
          const partRequirements = Array.isArray(config?.partRequirements)
            ? config.partRequirements
            : [];

          const partScans = partRequirements.map((req, index) => {
            const key = makeReqKey(req, index);

            return {
              req_id: req.req_id,
              part_id: req.part_id,
              part_no: req.part_no,
              part_name: req.part_name,
              barcodes: form?.part_scans?.[key] || [],
            };
          });

          const firstBarcode =
            partScans?.[0]?.barcodes?.[0] ||
            Object.values(form?.part_scans || {})?.[0]?.[0] ||
            "";

          return {
            stage_no: getStageNo(config),
            config,
            barcode_value: firstBarcode,
            part_scans: partScans,
          };
        }

        const recipeProcess = Array.isArray(config?.recipeProcess)
          ? config.recipeProcess
          : [];

        const processValues = recipeProcess.map((item, index) => {
          const key = makeProcessKey(item, index);

          return {
            tool_id: item.tool_id,
            program_id: item.program_id,
            program_no: item.program_no,
            program_name: item.program_name,
            values: form?.process_values?.[key] || [],
          };
        });

        return {
          stage_no: getStageNo(config),
          config,
          process_values: processValues,
        };
      });

      const isEngineLine = selectedLineData?.line_type === "ENGINE";

      const response = await axios.post(SAVE_MANUAL_REWORK_API, {
        line_id: selectedLineData?.line_id,
        line_type: selectedLineData?.line_type,

        rework_type: "MANUAL",

        identifier: identifier.trim(),
        identifier_type: isEngineLine ? "ENGINE" : "VIN",

        engine_no: isEngineLine ? identifier.trim() : null,
        vin_no: isEngineLine ? null : identifier.trim(),

        model_id: detectedModel?.model_id,
        model_code: detectedModel?.model_code,
        model_name: detectedModel?.model_name,

        stages: stagesPayload,
      });

      return response.data;
    },

    onSuccess: (data) => {
      const sapCheck = data?.sap_check;

      let finalMessage = data?.message || "Rework has been successfully saved!";

      if (sapCheck && selectedLineData?.line_type === "ENGINE") {
        const overallStatus = String(
          sapCheck?.overall_status || "",
        ).toUpperCase();
        const apiHit = sapCheck?.api_hit === true;
        const sapApiStatus = sapCheck?.sap_api_status || "";
        const skipReason = sapCheck?.skip_reason || sapCheck?.reason || "";

        if (overallStatus === "OK") {
          finalMessage =
            `Manual rework saved successfully.\n` +
            `SAP Overall Status: OK\n` +
            `SAP API: ${apiHit ? "HIT" : "NOT HIT"}${
              sapApiStatus ? ` (${sapApiStatus})` : ""
            }`;

          toast.success("Manual rework saved. SAP overall status OK.");
        } else if (overallStatus === "NOK") {
          finalMessage =
            `Manual rework saved successfully.\n` +
            `SAP Overall Status: NOK\n` +
            `SAP API: NOT HIT\n` +
            `Reason: ${skipReason || "PROCESS_RESULT_NOT_OK"}`;

          toast.warning(
            `Manual rework saved, but SAP overall status is NOK. ${
              skipReason || "Process data is not fully OK."
            }`,
          );
        } else if (sapCheck?.skipped) {
          finalMessage =
            `Manual rework saved successfully.\n` +
            `SAP Check Skipped: ${sapCheck?.reason || "Not applicable"}`;

          toast.info(sapCheck?.reason || "SAP check skipped.");
        }
      } else {
        toast.success(finalMessage);
      }

      setSuccessMessage(finalMessage);
      setShowSuccessModal(true);
    },

    onError: (error) => {
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          "Failed to save rework",
      );
    },
  });
  const toggleStage = (stage) => {
    const id = stage.route_step_id;

    setSelectedStageIds((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((x) => x !== id);

        setStageConfigs((old) => {
          const copy = { ...old };
          delete copy[id];
          return copy;
        });

        setStageForms((old) => {
          const copy = { ...old };
          delete copy[id];
          return copy;
        });

        return next;
      }

      return [...prev, id];
    });
  };

  const toggleStageExpand = (stageId) => {
    setExpandedStages((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(stageId)) newSet.delete(stageId);
      else newSet.add(stageId);
      return newSet;
    });
  };

  const updatePartScanValue = (routeStepId, reqKey, barcodeIndex, value) => {
    setStageForms((prev) => {
      const stageForm = prev[routeStepId] || {
        type: "PART_SCAN",
        part_scans: {},
      };
      const existingValues = stageForm.part_scans?.[reqKey] || [];
      const nextValues = [...existingValues];
      nextValues[barcodeIndex] = value;
      return {
        ...prev,
        [routeStepId]: {
          ...stageForm,
          part_scans: { ...(stageForm.part_scans || {}), [reqKey]: nextValues },
        },
      };
    });
  };

  const updateProcessValue = (routeStepId, processKey, valueIndex, value) => {
    setStageForms((prev) => {
      const stageForm = prev[routeStepId] || {
        type: "PROCESS",
        process_values: {},
      };
      const existingValues = stageForm.process_values?.[processKey] || [];
      const nextValues = [...existingValues];
      nextValues[valueIndex] = value;
      return {
        ...prev,
        [routeStepId]: {
          ...stageForm,
          process_values: {
            ...(stageForm.process_values || {}),
            [processKey]: nextValues,
          },
        },
      };
    });
  };

  const handleLoadStageInputs = () => {
    if (!selectedStageIds.length) {
      toast.warning("Please select at least one stage");
      return;
    }
    loadStageConfigsMutation.mutate();
  };

  const handleBackToStageSelection = () => {
    setCurrentView("STAGE_SELECTION");
  };

  const handleSave = () => {
    saveManualReworkMutation.mutate();
  };

  const handleSaveInlineRework = () => {
    saveInlineReworkMutation.mutate();
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
  };

  const handleStartNewRework = () => {
    setShowSuccessModal(false);
    resetFlow();
  };

  const focusNextInput = (currentTarget, selector) => {
    const inputs = Array.from(document.querySelectorAll(selector));
    const index = inputs.indexOf(currentTarget);
    const nextInput = inputs[index + 1];
    if (nextInput) {
      nextInput.focus();
      nextInput.select?.();
    }
  };

  const getStageValidationStatus = (config) => {
    const routeStepId = getRouteStepId(config);
    const operationType = getOperationType(config);
    const form = stageForms[routeStepId] || emptyObject;

    if (operationType === "PART_SCAN") {
      const partRequirements = Array.isArray(config?.partRequirements)
        ? config.partRequirements
        : [];
      for (let reqIndex = 0; reqIndex < partRequirements.length; reqIndex++) {
        const req = partRequirements[reqIndex];
        const reqKey = makeReqKey(req, reqIndex);
        const qty = Number(req.qty_required || 1);
        const values = form?.part_scans?.[reqKey] || [];
        for (let i = 0; i < qty; i++) {
          const validation = validateBarcode(values[i] || "", req);
          if (validation.result !== "OK") return "incomplete";
        }
      }
      return "completed";
    } else {
      const recipeProcess = Array.isArray(config?.recipeProcess)
        ? config.recipeProcess
        : [];
      for (
        let processIndex = 0;
        processIndex < recipeProcess.length;
        processIndex++
      ) {
        const item = recipeProcess[processIndex];
        const processKey = makeProcessKey(item, processIndex);
        const count = Number(item.tightening_cnt || 1);
        const values = form?.process_values?.[processKey] || [];
        for (let i = 0; i < count; i++) {
          const validation = validateProcessValue(
            values[i] || "",
            item,
            i,
            config,
            selectedLineData,
          );
          if (validation.result !== "OK") return "incomplete";
        }
      }
      return "completed";
    }
  };

  const identifierValidation = useMemo(
  () => validateIdentifier(identifier, selectedLineData?.line_type),
  [identifier, selectedLineData?.line_type],
);

  return (
    <div className="container-fluid py-3">
      <style>{`
        /* Hero MotoCorp Theme Styles */
        .card {
          border-left: 5px solid ${HERO_RED};
          border-top: 0;
          border-right: 0;
          border-bottom: 0;
          border-radius: 1rem;
          box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
        }
        
        .data-entry-card {
          border-top: 0;
          border-right: 0;
          border-bottom: 0;
          border-radius: 1rem;
          box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
        }

        .btn-hero {
          background-color: ${HERO_RED};
          border-color: ${HERO_RED};
          color: ${HERO_WHITE};
        }

        .btn-hero:hover {
          background-color: ${HERO_DARK_RED};
          border-color: ${HERO_DARK_RED};
          color: ${HERO_WHITE};
        }

        .badge-hero {
          background-color: ${HERO_RED};
          color: ${HERO_WHITE};
        }

        /* Card Selection Animations */
        @keyframes cardFadeIn {
          0% {
            opacity: 0;
            transform: scale(0.95) translateY(10px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes selectedPulse {
          0%, 100% {
            box-shadow: 0 0 0 0 ${HERO_RED}40;
          }
          50% {
            box-shadow: 0 0 0 6px ${HERO_RED}00;
          }
        }

        @keyframes slideInSelected {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInReworkTypes {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Scanner Animations */
        @keyframes scannerPulse {
          0% {
            transform: scale(1);
            opacity: 0.6;
          }
          100% {
            transform: scale(1.3);
            opacity: 0;
          }
        }

        @keyframes scanLineMove {
          0% {
            top: 20%;
          }
          50% {
            top: 80%;
          }
          100% {
            top: 20%;
          }
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .scanner-pulse-ring {
          animation: scannerPulse 2s ease-out infinite;
        }

        .scanner-pulse-ring-delayed {
          animation: scannerPulse 2s ease-out infinite 1s;
        }

        .scan-line-animation {
          animation: scanLineMove 2s ease-in-out infinite;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        /* Selection Cards - Decreased Width & Bold Angles */
        .selection-card {
          background: ${HERO_WHITE};
          border: 3px solid ${HERO_BORDER};
          border-radius: 20px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
          height: 100%;
          min-height: 260px;
          max-width: 380px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 2rem 1.5rem;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        .selection-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
          transition: left 0.5s ease;
        }

        .selection-card:hover {
          border-color: ${HERO_RED};
          transform: translateY(-6px);
          box-shadow: 0 12px 28px rgba(220, 53, 69, 0.2);
        }

        .selection-card:hover::before {
          left: 100%;
        }

        .selection-card.selected {
          border-color: ${HERO_RED};
          border-width: 3px;
          background: linear-gradient(135deg, ${HERO_RED}08, ${HERO_WHITE});
          animation: selectedPulse 0.5s ease-out;
          box-shadow: 0 8px 20px rgba(220, 53, 69, 0.15);
        }

        .selection-card.selected::after {
          content: '';
          position: absolute;
          top: -1px;
          left: -1px;
          right: -1px;
          height: 5px;
          background: linear-gradient(90deg, ${HERO_RED}, ${HERO_DARK_RED});
          border-radius: 20px 20px 0 0;
        }

        .selection-icon {
          width: 85px;
          height: 85px;
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.25rem;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .selection-card:hover .selection-icon {
          transform: scale(1.05);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
        }

        .selection-title {
          font-size: 1.6rem;
          font-weight: 800;
          margin-bottom: 0.5rem;
          color: ${HERO_BLACK};
          letter-spacing: -0.3px;
        }

        .selection-subtitle {
          font-size: 0.85rem;
          font-weight: 500;
          color: ${HERO_GRAY};
          margin-bottom: 0;
        }

        .stage-card {
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .stage-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
        }

        .stage-card.selected {
          background-color: ${HERO_RED}10;
          border-color: ${HERO_RED};
        }

        .pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 8px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 600;
        }

        .pill-ok {
          background: #d1fae5;
          color: #065f46;
        }

        .pill-nok {
          background: #fee2e2;
          color: #991b1b;
        }

        .pill-pending {
          background: #fed7aa;
          color: #92400e;
        }

        @media (max-width: 768px) {
          .selection-card {
            min-height: 220px;
            max-width: 100%;
            padding: 1.5rem;
            border-radius: 16px;
          }
          .selection-icon {
            width: 65px;
            height: 65px;
          }
          .selection-title {
            font-size: 1rem;
          }
        }
      `}</style>

      {/* Header */}
      <div className="card shadow-sm rounded-4 mb-3 mx-2">
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-3 d-flex align-items-center justify-content-center"
              style={{
                width: 48,
                height: 48,
                background: `linear-gradient(135deg, ${HERO_RED}, ${HERO_DARK_RED})`,
              }}
            >
              <RefreshCcw size={24} color={HERO_WHITE} />
            </div>
            <div>
              <h4 className="fw-bold mb-0" style={{ color: HERO_BLACK }}>
                Rework Management
              </h4>
            </div>
          </div>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={resetFlow}
          >
            <RefreshCcw size={14} className="me-1" />
            Reset Flow
          </button>
        </div>
      </div>

      {/* View 1: Line and Type Selection */}
      {currentView === "LINE_SELECTION" && (
        <div className="mx-2">
          <div className="card shadow-sm rounded-4">
            <div className="card-header bg-transparent border-0 pt-4 px-4">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: 40,
                    height: 40,
                    background: `linear-gradient(135deg, ${HERO_RED}, ${HERO_DARK_RED})`,
                  }}
                >
                  <Truck size={20} color={HERO_WHITE} />
                </div>
                <div>
                  <h5 className="fw-bold mb-0" style={{ color: HERO_BLACK }}>
                    Select Production Line
                  </h5>
                  <p className="mb-0 small" style={{ color: HERO_GRAY }}>
                    Choose the line where rework is required
                  </p>
                </div>
              </div>
            </div>
            <div className="card-body p-4">
              {/* Line Selection Section - Cards with decreased width */}
              {!lineSelected ? (
                <div className="row g-4 justify-content-center">
                  {LINE_OPTIONS.map((line, index) => {
                    const Icon = line.icon;
                    return (
                      <div
                        key={line.line_type}
                        className="col-md-6 col-lg-5 col-xl-4"
                      >
                        <div
                          className="selection-card"
                          style={{
                            animation: `cardFadeIn 0.4s ease-out ${index * 0.1}s both`,
                          }}
                          onClick={() => handleLineSelect(line.line_type)}
                        >
                          <div
                            className="selection-icon"
                            style={{
                              background: line.bgColor,
                              color: line.color,
                            }}
                          >
                            <Icon size={48} />
                          </div>
                          <h6 className="selection-title">{line.line_name}</h6>
                         
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  className="rounded-3 p-4 mb-4"
                  style={{
                    background: `linear-gradient(135deg, ${HERO_RED}10, ${HERO_BLACK}05)`,
                    borderLeft: `5px solid ${HERO_RED}`,
                    animation: "slideInSelected 0.4s ease",
                  }}
                >
                  <div className="d-flex gap-3 align-items-center">
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        width: 56,
                        height: 56,
                        background: selectedLineData?.bgColor,
                        color: selectedLineData?.color,
                      }}
                    >
                      {(() => {
                        const Icon = selectedLineData?.icon;
                        return Icon ? <Icon size={28} /> : null;
                      })()}
                    </div>
                    <div>
                      <h5
                        className="fw-bold mb-1"
                        style={{ color: HERO_BLACK }}
                      >
                        {selectedLineData?.line_name}
                      </h5>
                      <p className="mb-0" style={{ color: HERO_GRAY }}>
                        Code: {selectedLineData?.line_code} •{" "}
                        {selectedLineData?.line_type}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Rework Type Selection - Cards with decreased width */}
              {lineSelected && (
                <div
                  className="mt-4"
                  style={{ animation: "slideInReworkTypes 0.4s ease" }}
                >
                  <div className="row g-4 justify-content-center">
                    {REWORK_TYPES.map((type, index) => {
                      const Icon = type.icon;
                      const active = reworkType === type.value;
                      return (
                        <div
                          key={type.value}
                          className="col-md-6 col-lg-5 col-xl-4"
                        >
                          <div
                            className={`selection-card ${active ? "selected" : ""}`}
                            style={{
                              animation: `cardFadeIn 0.4s ease-out ${index * 0.1 + 0.3}s both`,
                            }}
                            onClick={() => setReworkType(type.value)}
                          >
                            <div
                              className="selection-icon"
                              style={{
                                background: type.bgColor,
                                color: type.color,
                              }}
                            >
                              <Icon size={44} />
                            </div>
                            <h6 className="selection-title">{type.title}</h6>
                            <p className="selection-subtitle">
                              {type.description}
                            </p>
                            {active && (
                              <div className="position-absolute top-0 end-0 m-3">
                                <BadgeCheck size={24} color={HERO_RED} />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View 2: Scan and Detect */}
      {currentView === "SCAN_DETECT" &&
        selectedLineData &&
        ["MANUAL", "INLINE"].includes(reworkType) && (
          <div className="mx-2">
            <div className="card shadow-sm rounded-4">
              <div className="card-body p-5 text-center">
                {/* Scanner Circle */}
                <div
                  className="position-relative mx-auto mb-4"
                  style={{ width: 200, height: 200, cursor: "pointer" }}
                  onClick={focusIdentifierInput}
                >
                  <div
                    className="position-absolute top-50 start-50 translate-middle rounded-circle"
                    style={{
                      width: 200,
                      height: 200,
                      border: `2px solid ${HERO_RED}30`,
                    }}
                  />
                  <div
                    className="position-absolute top-50 start-50 translate-middle rounded-circle scanner-pulse-ring"
                    style={{
                      width: 180,
                      height: 180,
                      border: `2px solid ${HERO_RED}50`,
                    }}
                  />
                  <div
                    className="position-absolute top-50 start-50 translate-middle rounded-circle scanner-pulse-ring-delayed"
                    style={{
                      width: 160,
                      height: 160,
                      border: `2px solid ${HERO_RED}70`,
                    }}
                  />
                  <div
                    className="position-absolute start-50 translate-middle-x scan-line-animation"
                    style={{
                      width: 180,
                      height: 2,
                      background: HERO_RED,
                      left: "50%",
                      transform: "translateX(-50%)",
                    }}
                  />
                  <div
                    className="position-absolute top-50 start-50 translate-middle rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: 70,
                      height: 70,
                      background: `linear-gradient(135deg, ${HERO_RED}, ${HERO_DARK_RED})`,
                      boxShadow: `0 0 20px ${HERO_RED}50`,
                      zIndex: 10,
                    }}
                  >
                    {detectModelMutation.isPending ? (
                      <Loader2 size={30} className="spin" color={HERO_WHITE} />
                    ) : (
                      <ScanLine size={30} color={HERO_WHITE} />
                    )}
                  </div>
                </div>

                <div className="mb-3">
                  <h5 className="fw-bold" style={{ color: HERO_BLACK }}>
                    <ScanLine
                      size={18}
                      className="me-2"
                      style={{ display: "inline", color: HERO_RED }}
                    />
                    Scan{" "}
                    {selectedLineData.line_type === "ENGINE"
                      ? "Engine Number"
                      : "VIN Number"}
                  </h5>
                </div>

                <div className="mx-auto" style={{ maxWidth: 350 }}>
  <label
    className="form-label fw-semibold small"
    style={{ color: HERO_BLACK }}
  >
    {selectedLineData.input_label}
  </label>

  <input
    ref={identifierInputRef}
    className={`form-control text-center ${
      identifier.trim()
        ? identifierValidation.isValid
          ? "is-valid"
          : "is-invalid"
        : ""
    }`}
    style={{
      borderRadius: 50,
      letterSpacing: "0.5px",
      borderColor: identifier.trim()
        ? identifierValidation.isValid
          ? "#198754"
          : HERO_RED
        : HERO_BORDER,
      transition: "all 0.3s ease",
    }}
    value={identifier}
    placeholder={selectedLineData.input_placeholder}
    autoFocus
    autoComplete="off"
    maxLength={
      selectedLineData.line_type === "ENGINE" ? 14 : 17
    }
    onChange={(e) => {
      const value = e.target.value.toUpperCase();

      setIdentifier(value);
      resetAfterIdentifierChange();
    }}
  />

  {identifier.trim() && !identifierValidation.isValid && (
    <div className="invalid-feedback d-block text-center">
      {identifierValidation.message}
    </div>
  )}

  {identifier.trim() && identifierValidation.isValid && (
    <div className="valid-feedback d-block text-center">
      Valid {selectedLineData.input_label}
    </div>
  )}
</div>

                {detectModelMutation.isPending && (
                  <div className="mt-3">
                    <Loader2
                      size={18}
                      className="spin me-2"
                      style={{ color: HERO_RED }}
                    />
                    <span className="small" style={{ color: HERO_RED }}>
                      Detecting model...
                    </span>
                  </div>
                )}
              </div>
            </div>

            {detectedModel && (
              <div className="card shadow-sm rounded-4 mt-3">
                <div className="card-header bg-transparent border-0 pt-4 px-4">
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        width: 40,
                        height: 40,
                        background: `linear-gradient(135deg, ${HERO_RED}, ${HERO_DARK_RED})`,
                      }}
                    >
                      <ShieldCheck size={20} color={HERO_WHITE} />
                    </div>
                    <div>
                      <h6
                        className="fw-bold mb-0"
                        style={{ color: HERO_BLACK }}
                      >
                        Model Detected Successfully
                      </h6>
                      <p className="mb-0 small" style={{ color: HERO_GRAY }}>
                        Vehicle model information retrieved
                      </p>
                    </div>
                  </div>
                </div>
                <div className="card-body p-4">
                  <div className="row g-3">
                    <div className="col-md-3">
                      <div
                        className="p-2 rounded"
                        style={{
                          background: HERO_LIGHT_GRAY,
                          border: `1px solid ${HERO_BORDER}`,
                        }}
                      >
                        <span
                          className="small fw-semibold d-block mb-1"
                          style={{ color: HERO_GRAY }}
                        >
                          Line
                        </span>
                        <strong style={{ color: HERO_BLACK }}>
                          {selectedLineData.line_name}
                        </strong>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div
                        className="p-2 rounded"
                        style={{
                          background: HERO_LIGHT_GRAY,
                          border: `1px solid ${HERO_BORDER}`,
                        }}
                      >
                        <span
                          className="small fw-semibold d-block mb-1"
                          style={{ color: HERO_GRAY }}
                        >
                          {selectedLineData.input_label}
                        </span>
                        <strong style={{ color: HERO_BLACK }}>
                          {identifier}
                        </strong>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div
                        className="p-2 rounded"
                        style={{
                          background: HERO_LIGHT_GRAY,
                          border: `1px solid ${HERO_BORDER}`,
                        }}
                      >
                        <span
                          className="small fw-semibold d-block mb-1"
                          style={{ color: HERO_GRAY }}
                        >
                          Model Name
                        </span>
                        <strong style={{ color: HERO_BLACK }}>
                          {detectedModel.model_name || "-"}
                        </strong>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div
                        className="p-2 rounded"
                        style={{
                          background: HERO_LIGHT_GRAY,
                          border: `1px solid ${HERO_BORDER}`,
                        }}
                      >
                        <span
                          className="small fw-semibold d-block mb-1"
                          style={{ color: HERO_GRAY }}
                        >
                          Model Code
                        </span>
                        <strong style={{ color: HERO_BLACK }}>
                          {detectedModel.model_code || "-"}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      {/* View 3a: Select Rework Stages */}
      {currentView === "STAGE_SELECTION" &&
        detectedModel &&
        ["MANUAL", "INLINE"].includes(reworkType) && (
          <div className="mx-2">
            <div className="card shadow-sm rounded-4">
              <div className="card-header bg-transparent border-0 pt-4 px-4 d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: 40,
                      height: 40,
                      background: `linear-gradient(135deg, ${HERO_RED}, ${HERO_DARK_RED})`,
                    }}
                  >
                    <Layers3 size={20} color={HERO_WHITE} />
                  </div>
                  <div>
                    <h5 className="fw-bold mb-0" style={{ color: HERO_BLACK }}>
                      {reworkType === "INLINE"
  ? "Select Inline Rework Stages"
  : "Select Manual Rework Stages"}
                    </h5>

                    <p className="mb-0 small" style={{ color: HERO_GRAY }}>
                      {reworkType === "INLINE"
  ? "Select the stages where inline rework is required. Select all stages for full remake without any bypass."
  : "Choose the stages where manual rework data needs to be entered."}
                    </p>
                  </div>
                </div>
                <div className="badge-hero badge px-3 py-2 rounded-pill">
                  <FileCheck2 size={14} className="me-1" />
                  {selectedStageIds.length} Selected
                </div>
              </div>
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center gap-3 mb-4 flex-wrap">
                  <div
                    className="position-relative"
                    style={{ maxWidth: 320, flex: 1 }}
                  >
                    <Search
                      size={14}
                      className="position-absolute top-50 start-0 translate-middle-y ms-3"
                      style={{ color: HERO_GRAY }}
                    />
                    <input
                      className="form-control ps-5"
                      placeholder="Search stages..."
                      value={stageSearch}
                      onChange={(e) => setStageSearch(e.target.value)}
                    />
                  </div>
                  <button
                    className="btn btn-hero btn-sm"
                    disabled={
                      !selectedStageIds.length ||
                      loadStageConfigsMutation.isPending ||
                      saveInlineReworkMutation.isPending
                    }
                    onClick={
                      reworkType === "INLINE"
                        ? handleSaveInlineRework
                        : handleLoadStageInputs
                    }
                  >
                    {reworkType === "INLINE" ? (
                      saveInlineReworkMutation.isPending ? (
                        <Loader2 size={14} className="spin me-1" />
                      ) : (
                        <Save size={14} className="me-1" />
                      )
                    ) : loadStageConfigsMutation.isPending ? (
                      <Loader2 size={14} className="spin me-1" />
                    ) : (
                      <SlidersHorizontal size={14} className="me-1" />
                    )}

                    {reworkType === "INLINE"
                      ? "Save Inline Rework Plan"
                      : "Load Stage Inputs"}
                  </button>
                </div>

                {routeStagesQuery.isLoading ? (
                  <div className="text-center py-5">
                    <Loader2
                      size={32}
                      className="spin"
                      style={{ color: HERO_RED }}
                    />
                  </div>
                ) : filteredStages.length === 0 ? (
                  <div className="text-center py-5">
                    <AlertCircle size={48} style={{ color: HERO_GRAY }} />
                    <h6 className="mt-2" style={{ color: HERO_BLACK }}>
                      No Stages Found
                    </h6>
                    <p className="small" style={{ color: HERO_GRAY }}>
                      No stages available for this line and model combination
                    </p>
                  </div>
                ) : (
                  <div className="row g-3">
                    {filteredStages.map((stage) => {
                      const isSelected = selectedStageIds.includes(
                        stage.route_step_id,
                      );
                      return (
                        <div
                          key={stage.route_step_id}
                          className="col-md-6 col-lg-4"
                        >
                          <div
                            className={`card stage-card h-100 ${isSelected ? "selected" : ""}`}
                            style={{
                              cursor: "pointer",
                              borderLeft: isSelected
                                ? `5px solid ${HERO_RED}`
                                : "5px solid #e2e8f0",
                            }}
                            onClick={() => toggleStage(stage)}
                          >
                            <div className="card-body">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span className="badge-hero badge px-2 py-1 rounded-pill">
                                  ST {stage.stage_no}
                                </span>
                                {isSelected && (
                                  <BadgeCheck size={16} color={HERO_RED} />
                                )}
                              </div>
                              <h6
                                className="fw-bold mb-2"
                                style={{ color: HERO_BLACK }}
                              >
                                {stage.stage_name}
                              </h6>
                              <div className="d-flex gap-2 flex-wrap">
                                <span className="badge bg-light text-dark">
                                  <ChevronDown size={10} className="me-1" />
                                  {stage.stage_type}
                                </span>
                                <span className="badge bg-light text-dark">
                                  Seq {stage.seq_no}
                                </span>
                                {stage.allow_repeat && (
                                  <span className="badge bg-light text-dark">
                                    Repeatable
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 text-end">
              <button
                className="btn btn-outline-secondary btn-sm px-4"
                onClick={() => setCurrentView("SCAN_DETECT")}
              >
                <ArrowLeft size={14} className="me-1" />
                Back
              </button>
            </div>
          </div>
        )}

      {/* View 3b: Enter Rework Data */}
      {currentView === "DATA_ENTRY" && loadedConfigList.length > 0 && (
        <div className="mx-2">
          <div
            className="data-entry-card shadow-sm rounded-4"
            style={{ background: HERO_WHITE }}
          >
            <div className="card-header bg-transparent border-0 pt-4 px-4">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: 48,
                    height: 48,
                    background: "linear-gradient(135deg, #10b981, #059669)",
                  }}
                >
                  <ClipboardList size={22} color={HERO_WHITE} />
                </div>
                <div>
                  <h5 className="fw-bold mb-0" style={{ color: HERO_BLACK }}>
                    Enter Rework Data
                  </h5>
                </div>
              </div>
            </div>
            <div className="card-body p-4" style={{ background: HERO_WHITE }}>
              {loadedConfigList.map((config) => {
                const routeStepId = getRouteStepId(config);
                const operationType = getOperationType(config);
                const form = stageForms[routeStepId] || emptyObject;
                const isExpanded = expandedStages.has(routeStepId);
                const status = getStageValidationStatus(config);

                return (
                  <div
                    key={routeStepId}
                    className="card mb-3 shadow-sm"
                    style={{
                      borderLeft: `5px solid ${HERO_RED}`,
                      borderTop: 0,
                      borderRight: 0,
                      borderBottom: 0,
                      background: HERO_WHITE,
                    }}
                  >
                    <div
                      className="card-header bg-transparent d-flex justify-content-between align-items-center"
                      style={{ cursor: "pointer", background: HERO_WHITE }}
                      onClick={() => toggleStageExpand(routeStepId)}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className={`rounded-circle d-flex align-items-center justify-content-center ${status === "completed" ? "bg-success" : "bg-danger"}`}
                          style={{ width: 36, height: 36 }}
                        >
                          {status === "completed" ? (
                            <CheckCircle2 size={16} color={HERO_WHITE} />
                          ) : (
                            <AlertCircle size={16} color={HERO_WHITE} />
                          )}
                        </div>
                        <div>
                          <h6
                            className="fw-bold mb-0"
                            style={{ color: HERO_BLACK }}
                          >
                            ST {getStageNo(config)} - {getStageName(config)}
                          </h6>
                          <p
                            className="mb-0 small"
                            style={{ color: HERO_GRAY }}
                          >
                            {operationType === "PART_SCAN"
                              ? "Part Scan Requirements"
                              : "Process Values"}
                          </p>
                        </div>
                      </div>
                      <ChevronRight
                        size={20}
                        style={{
                          transform: isExpanded
                            ? "rotate(90deg)"
                            : "rotate(0deg)",
                          transition: "transform 0.3s ease",
                        }}
                      />
                    </div>

                    {isExpanded && (
                      <div
                        className="card-body"
                        style={{ background: HERO_WHITE }}
                      >
                        {operationType === "PART_SCAN"
                          ? (() => {
                              const partRequirements = Array.isArray(
                                config?.partRequirements,
                              )
                                ? config.partRequirements
                                : [];
                              if (partRequirements.length === 0) {
                                return (
                                  <div className="text-center py-4">
                                    <ScanLine
                                      size={32}
                                      style={{ color: HERO_GRAY }}
                                    />
                                    <p
                                      className="mt-2 small"
                                      style={{ color: HERO_GRAY }}
                                    >
                                      No part requirements for this stage
                                    </p>
                                  </div>
                                );
                              }
                              return partRequirements.map((req, reqIndex) => {
                                const reqKey = makeReqKey(req, reqIndex);
                                const qty = Number(req.qty_required || 1);
                                const values =
                                  form?.part_scans?.[reqKey] ||
                                  Array.from({ length: qty }, () => "");
                                return (
                                  <div
                                    key={reqKey}
                                    className="card mb-3"
                                    style={{ background: HERO_WHITE }}
                                  >
                                    <div
                                      className="card-body"
                                      style={{ background: HERO_WHITE }}
                                    >
                                      <div className="row g-2 mb-3">
                                        <div className="col-md-3">
                                          <div
                                            className="p-2 rounded"
                                            style={{
                                              background: HERO_WHITE,
                                              border: `1px solid ${HERO_BORDER}`,
                                            }}
                                          >
                                            <span
                                              className="small fw-semibold d-block"
                                              style={{ color: HERO_GRAY }}
                                            >
                                              Part Name
                                            </span>
                                            <strong
                                              style={{ color: HERO_BLACK }}
                                            >
                                              {req.part_name || "-"}
                                            </strong>
                                          </div>
                                        </div>
                                        <div className="col-md-3">
                                          <div
                                            className="p-2 rounded"
                                            style={{
                                              background: HERO_WHITE,
                                              border: `1px solid ${HERO_BORDER}`,
                                            }}
                                          >
                                            <span
                                              className="small fw-semibold d-block"
                                              style={{ color: HERO_GRAY }}
                                            >
                                              Part Number
                                            </span>
                                            <strong
                                              style={{ color: HERO_BLACK }}
                                            >
                                              {req.part_no || "-"}
                                            </strong>
                                          </div>
                                        </div>
                                        <div className="col-md-3">
                                          <div
                                            className="p-2 rounded"
                                            style={{
                                              background: HERO_WHITE,
                                              border: `1px solid ${HERO_BORDER}`,
                                            }}
                                          >
                                            <span
                                              className="small fw-semibold d-block"
                                              style={{ color: HERO_GRAY }}
                                            >
                                              Quantity
                                            </span>
                                            <strong
                                              style={{ color: HERO_BLACK }}
                                            >
                                              {qty}
                                            </strong>
                                          </div>
                                        </div>
                                        <div className="col-md-3">
                                          <div
                                            className="p-2 rounded"
                                            style={{
                                              background: HERO_WHITE,
                                              border: `1px solid ${HERO_BORDER}`,
                                            }}
                                          >
                                            <span
                                              className="small fw-semibold d-block"
                                              style={{ color: HERO_GRAY }}
                                            >
                                              Length Range
                                            </span>
                                            <strong
                                              style={{ color: HERO_BLACK }}
                                            >
                                              {req.min_len || "-"} -{" "}
                                              {req.max_len || "-"}
                                            </strong>
                                          </div>
                                        </div>
                                      </div>
                                      {req.regex_pattern && (
                                        <div
                                          className="mb-3 p-2 rounded"
                                          style={{
                                            background: HERO_WHITE,
                                            border: `1px solid ${HERO_BORDER}`,
                                          }}
                                        >
                                          <span
                                            className="small fw-semibold d-block"
                                            style={{ color: HERO_GRAY }}
                                          >
                                            Regex Pattern
                                          </span>
                                          <strong style={{ color: HERO_BLACK }}>
                                            {buildDisplayRegex(
                                              req.regex_pattern,
                                              req.part_no,
                                            ) || "-"}
                                          </strong>
                                        </div>
                                      )}
                                      <div className="row g-3">
                                        {Array.from({ length: qty }).map(
                                          (_, idx) => {
                                            const value = values[idx] || "";
                                            const validation = validateBarcode(
                                              value,
                                              req,
                                            );
                                            return (
                                              <div
                                                key={idx}
                                                className="col-md-4"
                                              >
                                                <label
                                                  className="form-label fw-semibold small"
                                                  style={{ color: HERO_BLACK }}
                                                >
                                                  Barcode {idx + 1}
                                                </label>
                                                <input
                                                  className={`form-control ${validation.result === "OK" ? "is-valid" : validation.result === "NOK" ? "is-invalid" : ""}`}
                                                  value={value}
                                                  placeholder={`Scan barcode ${idx + 1}`}
                                                  onChange={(e) =>
                                                    updatePartScanValue(
                                                      routeStepId,
                                                      reqKey,
                                                      idx,
                                                      e.target.value,
                                                    )
                                                  }
                                                  onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                      e.preventDefault();
                                                      focusNextInput(
                                                        e.currentTarget,
                                                        ".form-control",
                                                      );
                                                    }
                                                  }}
                                                />
                                                <div className="d-flex justify-content-between align-items-center mt-1">
                                                  <span className="small text-muted">
                                                    {validation.errors.join(
                                                      ", ",
                                                    )}
                                                  </span>
                                                  <ResultPill
                                                    result={validation.result}
                                                  />
                                                </div>
                                              </div>
                                            );
                                          },
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              });
                            })()
                          : (() => {
                              const recipeProcess = Array.isArray(
                                config?.recipeProcess,
                              )
                                ? config.recipeProcess
                                : [];
                              if (recipeProcess.length === 0) {
                                return (
                                  <div className="text-center py-4">
                                    <Wrench
                                      size={32}
                                      style={{ color: HERO_GRAY }}
                                    />
                                    <p
                                      className="mt-2 small"
                                      style={{ color: HERO_GRAY }}
                                    >
                                      No process requirements for this stage
                                    </p>
                                  </div>
                                );
                              }
                              return recipeProcess.map((item, processIndex) => {
                                const processKey = makeProcessKey(
                                  item,
                                  processIndex,
                                );
                                const count = Number(item.tightening_cnt || 1);
                                const values =
                                  form?.process_values?.[processKey] ||
                                  Array.from({ length: count }, () => "");
                                return (
                                  <div
                                    key={processKey}
                                    className="card mb-3"
                                    style={{ background: HERO_WHITE }}
                                  >
                                    <div
                                      className="card-body"
                                      style={{ background: HERO_WHITE }}
                                    >
                                      <div className="row g-2 mb-3">
                                        <div className="col-md-3">
                                          <div
                                            className="p-2 rounded"
                                            style={{
                                              background: HERO_WHITE,
                                              border: `1px solid ${HERO_BORDER}`,
                                            }}
                                          >
                                            <span
                                              className="small fw-semibold d-block"
                                              style={{ color: HERO_GRAY }}
                                            >
                                              Tool Code
                                            </span>
                                            <strong
                                              style={{ color: HERO_BLACK }}
                                            >
                                              {item.tool_code || "-"}
                                            </strong>
                                          </div>
                                        </div>
                                        <div className="col-md-3">
                                          <div
                                            className="p-2 rounded"
                                            style={{
                                              background: HERO_WHITE,
                                              border: `1px solid ${HERO_BORDER}`,
                                            }}
                                          >
                                            <span
                                              className="small fw-semibold d-block"
                                              style={{ color: HERO_GRAY }}
                                            >
                                              Tool Type
                                            </span>
                                            <strong
                                              style={{ color: HERO_BLACK }}
                                            >
                                              {item.tool_type || "-"}
                                            </strong>
                                          </div>
                                        </div>
                                        <div className="col-md-3">
                                          <div
                                            className="p-2 rounded"
                                            style={{
                                              background: HERO_WHITE,
                                              border: `1px solid ${HERO_BORDER}`,
                                            }}
                                          >
                                            <span
                                              className="small fw-semibold d-block"
                                              style={{ color: HERO_GRAY }}
                                            >
                                              Program Number
                                            </span>
                                            <strong
                                              style={{ color: HERO_BLACK }}
                                            >
                                              {item.program_no || "-"}
                                            </strong>
                                          </div>
                                        </div>
                                        <div className="col-md-3">
                                          <div
                                            className="p-2 rounded"
                                            style={{
                                              background: HERO_WHITE,
                                              border: `1px solid ${HERO_BORDER}`,
                                            }}
                                          >
                                            <span
                                              className="small fw-semibold d-block"
                                              style={{ color: HERO_GRAY }}
                                            >
                                              Range
                                            </span>
                                            <strong
                                              style={{ color: HERO_BLACK }}
                                            >
                                              {isEngineGBDGBDNStage30(
                                                config,
                                                selectedLineData,
                                              )
                                                ? "1st: 60 - 70, 2nd: 130 - 140"
                                                : `${item.lsl || "-"} - ${item.usl || "-"} ${item.unit || ""}`}
                                            </strong>
                                          </div>
                                        </div>
                                      </div>
                                      <div
                                        className="mb-3 p-2 rounded"
                                        style={{
                                          background: HERO_WHITE,
                                          border: `1px solid ${HERO_BORDER}`,
                                        }}
                                      >
                                        <span
                                          className="small fw-semibold d-block"
                                          style={{ color: HERO_GRAY }}
                                        >
                                          Program Name
                                        </span>
                                        <strong style={{ color: HERO_BLACK }}>
                                          {item.program_name || "-"}
                                        </strong>
                                      </div>
                                      <div className="row g-3">
                                        {Array.from({ length: count }).map(
                                          (_, idx) => {
                                            const value = values[idx] || "";
                                            const validation =
                                              validateProcessValue(
                                                value,
                                                item,
                                                idx,
                                                config,
                                                selectedLineData,
                                              );
                                            return (
                                              <div
                                                key={idx}
                                                className="col-md-4"
                                              >
                                                <label
                                                  className="form-label fw-semibold small"
                                                  style={{ color: HERO_BLACK }}
                                                >
                                                  Value {idx + 1}{" "}
                                                  {item.unit
                                                    ? `(${item.unit})`
                                                    : ""}
                                                </label>
                                                <input
                                                  type="number"
                                                  step="any"
                                                  className={`form-control ${validation.result === "OK" ? "is-valid" : validation.result === "NOK" ? "is-invalid" : ""}`}
                                                  value={value}
                                                  placeholder={`Enter value ${idx + 1}`}
                                                  onChange={(e) =>
                                                    updateProcessValue(
                                                      routeStepId,
                                                      processKey,
                                                      idx,
                                                      e.target.value,
                                                    )
                                                  }
                                                  onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                      e.preventDefault();
                                                      focusNextInput(
                                                        e.currentTarget,
                                                        ".form-control",
                                                      );
                                                    }
                                                  }}
                                                />
                                                <div className="d-flex justify-content-between align-items-center mt-1">
                                                  <span className="small text-muted">
                                                    {validation.message}
                                                  </span>
                                                  <ResultPill
                                                    result={validation.result}
                                                  />
                                                </div>
                                              </div>
                                            );
                                          },
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                      </div>
                    )}
                  </div>
                );
              })}

              <div
                className="d-flex justify-content-between gap-3 mt-4 pt-3"
                style={{
                  position: "sticky",
                  bottom: 20,
                  background: HERO_WHITE,
                  borderRadius: 14,
                  padding: "16px 24px",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                }}
              >
                <button
                  className="btn btn-outline-secondary btn-sm px-4"
                  onClick={handleBackToStageSelection}
                >
                  <ArrowLeft size={14} className="me-1" />
                  Back to Stages
                </button>
                <button
                  className="btn btn-hero btn-sm px-4"
                  disabled={saveManualReworkMutation.isPending}
                  onClick={handleSave}
                >
                  {saveManualReworkMutation.isPending ? (
                    <Loader2 size={14} className="spin me-1" />
                  ) : (
                    <Save size={14} className="me-1" />
                  )}
                  Save Rework
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={handleCloseSuccessModal}
        onConfirm={handleStartNewRework}
        message={successMessage}
      />
    </div>
  );
};

export default ReworkScreen;
