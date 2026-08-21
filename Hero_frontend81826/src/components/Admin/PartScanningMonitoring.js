import React, { useState, useRef, useEffect } from "react";
import API_BASE_URL from "../../config";
import { useParams } from "react-router-dom";
import mqtt from "mqtt";
import { useQuery, useMutation } from "@tanstack/react-query";

const STORAGE_KEY = "skd_part_scan_qty";

const SKDPartScanning = () => {
  const { stageNo } = useParams();
  const stageNumber = Number(stageNo);

  const [vin, setVin] = useState("");
  const [routeData, setRouteData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scannedValue, setScannedValue] = useState("");
  const scanInputRef = useRef(null);

  const [wrongSku, setWrongSku] = useState(false);
  const [lastScannedSku, setLastScannedSku] = useState(null);
  const [lastScanText, setLastScanText] = useState("");
  const [lastMqttVin, setLastMqttVin] = useState(null);
  const [prePitchReceived, setPrePitchReceived] = useState(false);
  const [isInterlocked, setIsInterlocked] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [prePitchValue, setPrePitchValue] = useState(null); // 0 or 1
  /* ================= RESULT STATE ================= */
  const [finalResult, setFinalResult] = useState(null); // null | PASS | FAIL

  const isPass = finalResult === "PASS";
  const isFail = finalResult === "FAIL";
  const [mqttConnected, setMqttConnected] = useState(false);
  const [serverConnected, setServerConnected] = useState(false);

  const isInvalidStage = !stageNumber || isNaN(stageNumber);
  const [mqttSignals, setMqttSignals] = useState([]);

  const VIN_TOPIC = `ST${stageNumber}_EngineNumber`;
  const RESULT_TOPIC = `ST${stageNumber}_Result`;
  const STATIC_PREPITCH_TOPIC = "PrePitch";
  const LINE_STATUS_TOPIC = `ST${stageNumber}_Line_Status`;

  const [lastScannedValue, setLastScannedValue] = useState("");

  const [operationMode, setOperationMode] = useState("AUTO");

  const mqttClientRef = useRef(null);

  const [alert, setAlert] = useState({
    type: null, // "error" | "warning" | "success"
    message: "",
  });

  const showAlert = (type, message, autoClear = true) => {
    setAlert({ type, message });

    if (autoClear) {
      setTimeout(() => {
        setAlert({ type: null, message: "" });
      }, 3000);
    }
  };


  const [scanQtyMap, setScanQtyMap] = useState({});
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

  /* ================= MQTT VIN VIA API (POLLING) -DONE ================= */

  useEffect(() => {
    if (mqttConnected && vin && routeData && finalResult !== "PASS") {
      scanInputRef.current?.focus();
    }
  }, [mqttConnected, vin, routeData, finalResult]);

const mqttQuery = useQuery({
  queryKey: ["mqttSignals", stageNumber],
  queryFn: async () => {
    const res = await fetch(
      `${API_BASE_URL}/api/mqtt-signal/by-stage-no/${stageNumber}`
    );

    const json = await res.json();

    if (!json.success) throw new Error("Failed");

    return json.signals;
  },
  enabled: !!stageNumber,
});

useEffect(() => {
  if (mqttQuery.data) {
    setMqttSignals(mqttQuery.data);
  }
}, [mqttQuery.data]);
  const vinSignal = mqttSignals.find((s) => s.payload_format === "RAW");

  const partScanSignal = mqttSignals.find((s) =>
    s.logical_name.toLowerCase().includes("part"),
  );

  useEffect(() => {
    if (!stageNumber) return;

    const client = mqtt.connect("ws://192.168.1.12:9001", {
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

      client.subscribe(VIN_TOPIC, { qos: 0 });
      client.subscribe(STATIC_PREPITCH_TOPIC, { qos: 0 });

        client.subscribe(LINE_STATUS_TOPIC, { qos: 0 });
    });

    client.on("message", (topic, message) => {
      const value = message.toString().trim();

      // VIN
      if (topic === VIN_TOPIC && value) {
        handleNewVin(value);
      }

      // PREPITCH
      if (topic === STATIC_PREPITCH_TOPIC) {
        setPrePitchValue(Number(value || 0));
      }

        // LINE STATUS
  if (topic === LINE_STATUS_TOPIC) {
    const status = Number(value || 0);

    if (status === 1) {
      setIsInterlocked(true);
    } else {
      setIsInterlocked(false);
    }

    console.log("LINE STATUS:", status);
  }
    });

    

    client.on("offline", () => {
      setMqttConnected(false);
    });

    client.on("error", (err) => {
      console.error("❌ MQTT Error:", err.message);
    });

    return () => {
      client.end(true);
    };
  }, [stageNumber]);

  useEffect(() => {
    if (!routeData) return;

    const parts = routeData?.partRequirements || [];

    const allScanned =
      parts.length > 0 &&
      parts.every((p) => (scanQtyMap[p.part_no] || 0) >= p.qty_required);

    const prepitch = Number(prePitchValue ?? 0); // null → 0

    // ================= PASS LOGIC =================
    if (allScanned) {
      if (finalResult !== "PASS") {
        setFinalResult("PASS");
        setIsInterlocked(false);
        publishPartScanStatus("PASS"); // 🔥 send immediately

        showAlert("success", "WAIT FOR THE NEXT CYCLE 🔄", false);
      }
      return;
    }

    // ================= FAIL LOGIC =================
    // ================= FAIL LOGIC =================
    if (!allScanned && prepitch === 1) {
      if (finalResult !== "FAIL") {
        setFinalResult("FAIL");

        // 🚫 DO NOT INTERLOCK
        // setIsInterlocked(true);

        publishPartScanStatus("FAIL");
      }
      return;
    }

    // ================= DEFAULT =================
    setFinalResult(null);
  }, [scanQtyMap, routeData, prePitchValue]);

  const handleNewVin = (newVin) => {
    if (!newVin || typeof newVin !== "string") return;

    const trimmedVin = newVin.trim();

    if (!trimmedVin) return;

    if (vin === trimmedVin) return;

    console.log("VIN CHANGED → RESETTING STATE:", trimmedVin);

    setLastMqttVin(trimmedVin);
    setVin(trimmedVin);

    // DO NOT clear routeData here (prevents blinking)

    setScannedBarcodes({});
    setScanQtyMap({});
    setLastScanText("");
    setLastScannedSku(null);
    setWrongSku(false);
    setPrePitchReceived(false);
    setPrePitchValue(null);
    setIsInterlocked(false);
    setFinalResult(null);

    localStorage.removeItem(STORAGE_KEY);

    vinMutation.mutate(trimmedVin);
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

 const vinMutation = useMutation({
  mutationFn: async (incomingVin) => {
    const res = await fetch(
      `${API_BASE_URL}/api/vin/get-model-by-vin`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vin_no: incomingVin,
          stage_no: stageNumber,
        }),
      }
    );

    return res.json();
  },

  onSuccess: (json) => {
    setServerConnected(true);

    if (!json?.model) {
      setRouteData(null);
      showAlert("warning", "VIN NOT FOUND ⚠");
      return;
    }

    if (!json?.partRequirements?.length) {
      setRouteData(null);
      showAlert("error", "WRONG VIN ❌");
      return;
    }

    setRouteData(json);
  },

  onError: () => {
    setServerConnected(false);
    showAlert("error", "SERVER FAILED");
  },
});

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

const saveScanMutation = useMutation({
  mutationFn: async (payload) => {
    const res = await fetch(
      `${API_BASE_URL}/api/part-scan-results`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    return res.json();
  },
});

  const [scannedBarcodes, setScannedBarcodes] = useState({});



const duplicateMutation = useMutation({
  mutationFn: async (barcode) => {

    const modelCode = routeData?.model?.model_code;

    if (!modelCode) return false;

    const res = await fetch(
      `${API_BASE_URL}/api/part-scan-results/bymodelbarcode?model_code=${modelCode}&barcode_value=${barcode}`
    );

    const json = await res.json();

    return json?.exists === true;
  },
});

  const handleScan = async () => {
    if (isInterlocked) {
  showAlert("error", "STAGE INTERLOCKED ❌", true);
  return;
}
    // 1️⃣ Block if final result already PASS
    if (finalResult === "PASS") {
      showAlert("warning", "SCAN NOT ALLOWED - STATUS PASS ✅", true);
      return;
    }

    if (!scannedValue) return;
    if (!routeData?.partRequirements) return;

    const scannedSku = scannedValue.replace(/[\r\n]/g, "").trim();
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

      const regex = new RegExp(finalPattern);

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
    // ================= WRONG PART =================
    if (!matchedPart) {
      setWrongSku(true);

      showAlert("error", "WRONG PART SCANNED ❌", true);

      // Try to guess closest expected part
      let expectedPart = routeData.partRequirements.find((p) => {
        if (!p.min_len && !p.max_len) return false;

        if (
          (p.min_len && scannedSku.length < p.min_len) ||
          (p.max_len && scannedSku.length > p.max_len)
        ) {
          return false;
        }

        return true;
      });

      // Fallback to first expected part
      if (!expectedPart) {
        expectedPart = routeData.partRequirements[0];
      }

  saveScanMutation.mutate({
        matchedPart: expectedPart,
        barcode: scannedSku,
        status: "NOK",
        reason: "WRONG_PART",
      });

      setScannedValue("");
      return;
    }

    setWrongSku(false);

    // ================= GET CURRENT COUNT =================
    const currentCount = scanQtyMap[matchedPart.part_no] || 0;

    // ================= BLOCK IF QTY COMPLETED =================
    if (currentCount >= matchedPart.qty_required) {
      showAlert("warning", "PART ALREADY COMPLETED ✅", true);

      setScannedValue("");

      return;
    }

    // ================= DUPLICATE BARCODE CHECK =================
    const scannedList = scannedBarcodes[matchedPart.part_no] || [];

    // SERIAL TRACE VALIDATION
// ================= SERIAL TRACE VALIDATION =================
if (matchedPart.traceType === "SERIAL") {

  // 1️⃣ Local duplicate check
  if (scannedList.includes(scannedSku)) {
    showAlert("error", "SERIAL ALREADY SCANNED (LOCAL) ❌", true);
    setScannedValue("");
    return;
  }

  // 2️⃣ Database duplicate check
 const existsInDb =
  await duplicateMutation.mutateAsync(scannedSku);

  if (existsInDb) {
    showAlert("error", "SERIAL ALREADY USED IN DATABASE ❌", true);
    setScannedValue("");
    return;
  }
}

    // GENERAL DUPLICATE VALIDATION
    if (!matchedPart.allow_duplicate && scannedList.includes(scannedSku)) {
      showAlert("error", "DUPLICATE BARCODE NOT ALLOWED ❌", true);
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
      [matchedPart.part_no]: [...(prev[matchedPart.part_no] || []), scannedSku],
    }));

    setLastScannedSku(matchedPart.part_no);

    saveScanMutation.mutate({
      matchedPart,
      barcode: scannedSku,
      status: "OK",
      reason: null,
    });

    setScannedValue("");
  };
 
// const handleScan = async () => {

//   if (isInterlocked) {
//     showAlert("error", "STAGE INTERLOCKED ❌", true);
//     return;
//   }

//   // Block if final result already PASS
//   if (finalResult === "PASS") {
//     showAlert("warning", "SCAN NOT ALLOWED - STATUS PASS ✅", true);
//     return;
//   }

//   if (!scannedValue) return;
//   if (!routeData?.partRequirements) return;

//  const scannedSku = scannedValue
//   .replace(/[\r\n]/g, "")   // remove line breaks
//   .replace(/\s+/g, "")      // remove spaces
//   .trim();
//   setLastScanText(scannedSku);

//   if (!scannedSku) return;

//   let matchedPart = null;

//   // ================= FIND MATCH USING REGEX =================
//   for (const part of routeData.partRequirements) {

//     if (!part.regex_pattern) continue;

//     try {
//       const regex = new RegExp(part.regex_pattern.trim(), "i");

//       if (!regex.test(scannedSku)) continue;

//       if (
//         (part.min_len && scannedSku.length < part.min_len) ||
//         (part.max_len && scannedSku.length > part.max_len)
//       ) {
//         continue;
//       }

//       matchedPart = part;
//       break;

//     } catch (err) {
//       console.error("Invalid regex:", part.regex_pattern, err);
//     }
//   }

//   // ================= WRONG PART =================
//   if (!matchedPart) {

//     setWrongSku(true);

//     showAlert("error", "WRONG PART SCANNED ❌", true);

//     // Guess closest expected part (based on length)
//     let expectedPart = routeData.partRequirements.find((p) => {

//       if (!p.min_len && !p.max_len) return false;

//       if (
//         (p.min_len && scannedSku.length < p.min_len) ||
//         (p.max_len && scannedSku.length > p.max_len)
//       ) {
//         return false;
//       }

//       return true;
//     });

//     if (!expectedPart) {
//       expectedPart = routeData.partRequirements[0];
//     }

//     await savePartScanToDb({
//       matchedPart: expectedPart,
//       barcode: scannedSku,
//       status: "NOK",
//       reason: "WRONG_PART",
//     });

//     setScannedValue("");
//     return;
//   }

//   setWrongSku(false);

//   // ================= GET CURRENT COUNT =================
//   const currentCount = scanQtyMap[matchedPart.part_no] || 0;

//   // ================= BLOCK IF QTY COMPLETED =================
//   if (currentCount >= matchedPart.qty_required) {

//     showAlert("warning", "PART ALREADY COMPLETED ✅", true);
//     setScannedValue("");
//     return;

//   }

//   // ================= DUPLICATE BARCODE CHECK =================
//   const scannedList = scannedBarcodes[matchedPart.part_no] || [];

//   // SERIAL TRACE VALIDATION
//   if (matchedPart.traceType === "SERIAL") {

//     // Local duplicate
//     if (scannedList.includes(scannedSku)) {
//       showAlert("error", "SERIAL ALREADY SCANNED (LOCAL) ❌", true);
//       setScannedValue("");
//       return;
//     }

//     // Database duplicate
//     const existsInDb = await checkBarcodeInDatabase(scannedSku);

//     if (existsInDb) {
//       showAlert("error", "SERIAL ALREADY USED IN DATABASE ❌", true);
//       setScannedValue("");
//       return;
//     }
//   }

//   // GENERAL DUPLICATE VALIDATION
//   if (!matchedPart.allow_duplicate && scannedList.includes(scannedSku)) {
//     showAlert("error", "DUPLICATE BARCODE NOT ALLOWED ❌", true);
//     setScannedValue("");
//     return;
//   }

//   // ================= VALID SCAN =================

//   setScanQtyMap((prev) => ({
//     ...prev,
//     [matchedPart.part_no]: currentCount + 1,
//   }));

//   setScannedBarcodes((prev) => ({
//     ...prev,
//     [matchedPart.part_no]: [
//       ...(prev[matchedPart.part_no] || []),
//       scannedSku,
//     ],
//   }));

//   setLastScannedSku(matchedPart.part_no);

//   await savePartScanToDb({
//     matchedPart,
//     barcode: scannedSku,
//     status: "OK",
//     reason: null,
//   });

//   setScannedValue("");
// };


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
      backgroundColor: "#00ff00",
      color: "#000",
      fontWeight: "bold",
    };
  }

  return {};
};

  const dynamicBorderColor = isPass ? "#00ff00" : isFail ? "#ff0033" : null;

  return (
    <>
      {isInvalidStage ? (
        <div style={{ background: "black", color: "white", padding: 40 }}>
          Invalid Stage Number
        </div>
      ) : (
        <div
          style={{
            ...ui.root
          }}
        >
          {/* HEADER */}
        {/* ================= HEADER ================= */}
<div style={ui.header}>
  <img src="/Hero.svg" alt="Hero Logo" style={ui.heroLogo} />

  <div style={ui.headerPill}>
    <div style={ui.headerTitle}>SKD PART SCANNING</div>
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
              {/* FIRST ROW → LINE STATUS + MODE */}
              {/* FIRST ROW → LINE STATUS + MODE */}
              <div style={ui.lineRow}>
                {/* LINE STATUS */}
                <div style={ui.lineStatus}>
                  LINE STATUS :
                <span
  style={{
    color: isInterlocked ? "#00ff00" : "#ff0000",
    marginLeft: 10,
    fontWeight: "bold"
  }}
>
  {isInterlocked ? " INTERLOCKED" : " BYPASS"}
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
                          : "#1faff1", // default grey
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

                {/* RIGHT → SCANNED DATA INPUT (HEADER STYLE) */}
                <div style={ui.scanTopContainer}>
                  {/* INPUT FIELD */}
                  <input
                    ref={scanInputRef}
                    value={scannedValue}
                    disabled={finalResult === "PASS" || !vin || !routeData}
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

                  {/* ALERT / RESULT BELOW INPUT */}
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
                {/* Stage Row */}
                <div style={ui.stageTopRow}>
                  {/* LEFT SIDE */}
                  <div style={ui.stageNoContainer}>
                    <div style={ui.stageHeader}>Stage No.</div>

                    <div style={ui.stageCircleOuter}>
                      <div style={ui.stageCircleInner}>{stageNumber}</div>
                    </div>
                  </div>

                  {/* RIGHT SIDE */}
                  <div style={ui.stageNameContainer}>
                    <div style={ui.stageHeader}>Stage :</div>

                    <div style={ui.stageName}>
                      {routeData?.routeStep?.stage_name || "-"}
                    </div>
                  </div>
                </div>

                {/* Date + Time */}
                <div style={ui.dateTimeContainer}>
                  <div style={ui.dateTimeRow}>
                    <span style={ui.dateTag}>Date:</span>
                    <span style={ui.dateValue}>
                      {currentTime.toLocaleDateString("en-GB")}
                    </span>
                  </div>

                  <div style={ui.dateTimeRow}>
                    <span style={ui.dateTag}>Time:</span>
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
  <div style={ui.countLabel}>REQUIRED QUANTITY</div>
  <div style={ui.countValue}>
    {parts.reduce((sum, p) => sum + p.qty, 0)}
  </div>
</div>
              </div>

              {/* RIGHT BOX → VIN + TABLE (BLANK PANEL IN IMAGE) */}
              <div
                style={{
                  ...ui.rightBox,
                  border: `3px solid ${dynamicBorderColor || "#3e3f3f"}`,
                }}
              >
                <div style={ui.vinContainer}>
                  <span style={ui.vinLabel}>VIN :</span>
                  <span style={ui.vinValue}>{vin || "-"}</span>
                </div>

                {/* <div
                style={{
                  ...ui.resultBox,
                  background:
                    finalResult === "PASS"
                      ? "#00ff00"
                      : finalResult === "FAIL"
                      ? "#ff0033"
                      : "#000",
                  color: finalResult === "PASS" ? "#000" : "#fff"
                }}
              >
                {finalResult || "-"}
              </div> */}

                <div style={ui.tableContainer}>
                  <table style={ui.table}>
                    <thead>
                      <tr style={{ background: "#111" }}>
<th style={ui.th}>PART NAME</th>
<th style={ui.th}>PART CODE</th>
<th style={ui.th}>REQ</th>
<th style={ui.th}>SCAN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parts.map((row, i) => (
                        <tr key={i} style={getRowStyle(row)}>
                        <td style={ui.td}>{row.name}</td>
<td style={ui.td}>{row.partCode}</td>
<td style={ui.td}>{row.qty}</td>
<td style={ui.td}>{scanQtyMap[row.partCode] || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            {/* SYSTEM STATUS BAR */}
            <div style={ui.systemStatusBar}>
              {/* SERVER STATUS */}
              <div style={ui.systemStatusItem}>
                <span style={ui.systemStatusLabel}>Server :</span>

                <span
                  style={{
                    ...ui.systemStatusValue,
                    color: serverConnected ? "#00ff66" : "#ff3333",
                  }}
                >
                  {serverConnected ? "CONNECTED" : "DISCONNECTED"}
                </span>
              </div>

              {/* DIVIDER */}
              <div style={ui.systemDivider}></div>

              {/* MQTT STATUS */}
              <div style={ui.systemStatusItem}>
                <span style={ui.systemStatusLabel}>Data Logger : </span>

                <span
                  style={{
                    ...ui.systemStatusValue,
                    color: mqttConnected ? "#00ff66" : "#ff3333",
                  }}
                >
                  {mqttConnected ? "CONNECTED" : "DISCONNECTED"}
                </span>
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div style={ui.footer}>Powered by Opertex Thetavega</div>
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
  },

  /* ===== Top Layout ===== */

  stageTopRow: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 60,
  },

  stageHeader: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#ffc107",
    marginBottom: 10,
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
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "CENTER ",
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
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffe600",
  },

  countValue: {
    fontSize: 66,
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
    fontSize: 30,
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
  padding: 14,
  border: "1px solid #333",
  fontWeight: "bold",
  fontSize: 22,
  background: "#111",
  color: "#00c3ff",
},

td: {
  padding: 2,
  border: "1px solid #333",
  fontSize: 20,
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
};
