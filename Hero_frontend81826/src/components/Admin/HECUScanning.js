// // code with aaall subassembly validations + Gun Interlock
// import React, { useEffect, useRef, useState } from "react";
// import API_BASE_URL from "../../config";
// import "bootstrap/dist/css/bootstrap.min.css";

// const PART_SCAN_STAGE_NO = 2012;
// const PROCESS_STAGE_NO = 2013;
// const AUTO_RESET_DELAY_MS = 10000; // 10 seconds

// const IDENTIFY_API = `${API_BASE_URL}/api/st2011-hecu/identify-vin`;
// const VALIDATE_API = `${API_BASE_URL}/api/st2011-hecu/validate`;
// const SIGNALS_API = `${API_BASE_URL}/api/st2011-hecu/signals`;
// const PUBLISH_RESULT_API = `${API_BASE_URL}/api/st2011-hecu/publish-result`;

// const BLANKPITCH_TOKEN = "BLANKPITCH";

// const HECUSCANScreen = () => {
//   const vinRef = useRef(null);
//   const hecuRef = useRef(null);

//   const validationPollRef = useRef(null);
//   const signalPollRef = useRef(null);

//   const scanStartedAtRef = useRef(null);
//   const finalHandledRef = useRef(null);
//   const autoResetTimerRef = useRef(null);

//   const currentVinRef = useRef("");
//   const currentHecuRef = useRef("");
//   const acceptedHecuRef = useRef(false);
//   const localPrePitchFailRef = useRef(false);
//   const pitchResetHandledRef = useRef(false);

//   // ✅ New gates
//   const signalDisplayEnabledRef = useRef(false);
//   const finalStatusResetHandledRef = useRef(false);

//   const [vin, setVin] = useState("");
//   const [hecuBarcode, setHecuBarcode] = useState("");

//   const [modelInfo, setModelInfo] = useState(null);
//   const [partScanConfig, setPartScanConfig] = useState(null);
//   const [vinLoaded, setVinLoaded] = useState(false);

//   const [barcodeValidation, setBarcodeValidation] = useState(null);
//   const [validation, setValidation] = useState(null);

//   const [finalResult, setFinalResult] = useState(null);
//   const [screenBlink, setScreenBlink] = useState(false);

//   const [prePitchValue, setPrePitchValue] = useState(0);
//   const [pitchValue, setPitchValue] = useState(0);
//   const [isInterlocked, setIsInterlocked] = useState(true);

//   const [latestSignalData, setLatestSignalData] = useState({
//     latestTorques: {},
//     latestAngles: {},
//     latestFinalStatus: null,
//   });

//   const [loading, setLoading] = useState(false);
//   const [serverConnected, setServerConnected] = useState(false);
//   const [mqttConnected, setMqttConnected] = useState(false);

//   const [alert, setAlert] = useState({
//     type: "info",
//     message: "Scan VIN to start",
//   });

//   const isPass = finalResult === "PASS";
//   const isFail = finalResult === "FAIL";

//   const showAlert = (type, message) => {
//     setAlert({ type, message });
//   };

//   const normalizeScanValue = (value) => {
//     return String(value || "")
//       .replace(/[\r\n\t]/g, "")
//       .trim()
//       .toUpperCase();
//   };

//   const isBlankPitchScan = (value) => {
//     const cleanValue = normalizeScanValue(value).replace(/[^A-Z0-9]/g, "");

//     return (
//       cleanValue === BLANKPITCH_TOKEN ||
//       cleanValue.includes(BLANKPITCH_TOKEN)
//     );
//   };

//   const clearValidationPoll = () => {
//     if (validationPollRef.current) {
//       clearTimeout(validationPollRef.current);
//       validationPollRef.current = null;
//     }
//   };

//   const parseJsonSafe = async (res, apiName) => {
//     const text = await res.text();

//     try {
//       return JSON.parse(text);
//     } catch (error) {
//       console.error(`${apiName} returned non-JSON response:`, text);
//       throw new Error(
//         `${apiName} returned HTML/non-JSON. Check API route or API_BASE_URL.`
//       );
//     }
//   };

//   const getActiveModelCode = () => {
//     return String(modelInfo?.model?.model_code || modelInfo?.modelCode || "")
//       .trim()
//       .toUpperCase();
//   };

//   const isModelIdentified = () => {
//     const modelCode = getActiveModelCode();

//     const identifier = String(modelInfo?.identifier || "")
//       .trim()
//       .toUpperCase();

//     return Boolean(modelCode && identifier);
//   };

//   const getBarcodeRule = () => {
//     return (
//       partScanConfig?.barcodeRule ||
//       validation?.partScanConfig?.barcodeRule ||
//       null
//     );
//   };

//   const clearAutoResetTimer = () => {
//     if (autoResetTimerRef.current) {
//       clearTimeout(autoResetTimerRef.current);
//       autoResetTimerRef.current = null;
//     }
//   };

//   const getEmptySignalData = () => ({
//     latestTorques: {},
//     latestAngles: {},
//     latestFinalStatus: null,
//   });

//   const enableSignalDisplay = () => {
//     signalDisplayEnabledRef.current = true;
//     finalStatusResetHandledRef.current = false;
//   };

//   const disableSignalDisplay = () => {
//     signalDisplayEnabledRef.current = false;
//   };

//   const clearTorqueAngleDisplay = () => {
//     setLatestSignalData(getEmptySignalData());

//     setValidation((prev) => {
//       if (!prev) return prev;

//       return {
//         ...prev,
//         latestTorques: {},
//         latestAngles: {},
//         latestFinalStatus: null,
//       };
//     });
//   };

//   const isSignalDisplayActive = () => {
//     return Boolean(
//       signalDisplayEnabledRef.current &&
//         !finalStatusResetHandledRef.current &&
//         scanStartedAtRef.current &&
//         currentVinRef.current &&
//         currentHecuRef.current
//     );
//   };

//   const isFreshSignalAfterScan = (item) => {
//     if (!item?.receivedAt || !scanStartedAtRef.current) return false;

//     return (
//       new Date(item.receivedAt).getTime() >=
//       new Date(scanStartedAtRef.current).getTime()
//     );
//   };

//   const getSignalDisplayValue = (item) => {
//     if (!isFreshSignalAfterScan(item)) return null;

//     const value = item?.value ?? item?.raw;

//     if (value === null || value === undefined || value === "") return null;

//     return value;
//   };

//   const filterFreshSignals = (signals = {}) => {
//     const fresh = {};

//     [1, 2, 3].forEach((no) => {
//       if (isFreshSignalAfterScan(signals?.[no])) {
//         fresh[no] = signals[no];
//       }
//     });

//     return fresh;
//   };

//   const scheduleAutoReset = () => {
//   clearAutoResetTimer();

//   autoResetTimerRef.current = setTimeout(() => {
//     resetCurrentCycle();
//   }, AUTO_RESET_DELAY_MS);
// };

//   const resetCurrentCycle = () => {
//     clearAutoResetTimer();
//     clearValidationPoll();

//     disableSignalDisplay();
//     clearTorqueAngleDisplay();

//     setVin("");
//     setHecuBarcode("");
//     setModelInfo(null);
//     setPartScanConfig(null);
//     setVinLoaded(false);

//     setBarcodeValidation(null);
//     setValidation(null);
//     setFinalResult(null);
//     setScreenBlink(false);
//     setPrePitchValue(0);

//     scanStartedAtRef.current = null;
//     finalHandledRef.current = null;

//     currentVinRef.current = "";
//     currentHecuRef.current = "";
//     acceptedHecuRef.current = false;
//     localPrePitchFailRef.current = false;
//     pitchResetHandledRef.current = false;
//     finalStatusResetHandledRef.current = false;

//     showAlert("info", "Cycle reset. Scan new VIN.");

//     setTimeout(() => {
//       vinRef.current?.focus();
//     }, 100);
//   };

//   const handleFreshFinalStatusComplete = async () => {
//     if (finalStatusResetHandledRef.current) return;

//     finalStatusResetHandledRef.current = true;

//     disableSignalDisplay();
//     clearValidationPoll();
//     clearAutoResetTimer();
//     clearTorqueAngleDisplay();

//     showAlert(
//       "success",
//       "FinalStatus received. Cycle completed. Ready for next VIN."
//     );

//     try {
//       if (
//         scanStartedAtRef.current &&
//         currentVinRef.current &&
//         currentHecuRef.current
//       ) {
//         await validateHecuBackend({ silent: true });
//       }
//     } catch (error) {
//       console.error("FinalStatus validation trigger failed:", error);
//     } finally {
//       setTimeout(() => {
//   resetCurrentCycle();
// }, AUTO_RESET_DELAY_MS);
//     }
//   };

//   useEffect(() => {
//     vinRef.current?.focus();
//   }, []);

//   useEffect(() => {
//     return () => {
//       clearAutoResetTimer();
//       clearValidationPoll();

//       if (signalPollRef.current) {
//         clearInterval(signalPollRef.current);
//       }
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   useEffect(() => {
//     signalPollRef.current = setInterval(async () => {
//       try {
//         const res = await fetch(SIGNALS_API);
//         const json = await parseJsonSafe(res, "SIGNALS API");

//         if (!json?.success) {
//           setMqttConnected(false);
//           return;
//         }

//         setMqttConnected(true);

//         const signals = json.lineSignals || {};

//         setPrePitchValue(Number(signals.framePrePitch || 0));
//         setPitchValue(Number(signals.framePitch || 0));
//         setIsInterlocked(signals.isInterlocked !== false);

//         // ✅ Important:
//         // Torque/Angle/FinalStatus should not enter UI unless VIN + HECU scan cycle is active.
//         if (!isSignalDisplayActive()) {
//           return;
//         }

//         const freshTorques = filterFreshSignals(json.latestTorques || {});
//         const freshAngles = filterFreshSignals(json.latestAngles || {});
//         const freshFinalStatus = isFreshSignalAfterScan(json.latestFinalStatus)
//           ? json.latestFinalStatus
//           : null;

//         const finalStatusValue = Number(getSignalDisplayValue(freshFinalStatus));

//         // ✅ Once fresh FinalStatus = 1 comes, clear UI and block later torque/angle.
//         if (finalStatusValue === 1) {
//           await handleFreshFinalStatusComplete();
//           return;
//         }

//         setLatestSignalData({
//           latestTorques: freshTorques,
//           latestAngles: freshAngles,
//           latestFinalStatus: freshFinalStatus,
//         });
//       } catch (error) {
//         console.error("Signals polling error:", error);
//         setMqttConnected(false);
//       }
//     }, 700);

//     return () => {
//       if (signalPollRef.current) {
//         clearInterval(signalPollRef.current);
//       }
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const isFinalStatusOne = () => {
//     if (!isSignalDisplayActive()) return false;

//     const apiStatus = Number(getSignalDisplayValue(validation?.latestFinalStatus));
//     const signalStatus = Number(
//       getSignalDisplayValue(latestSignalData?.latestFinalStatus)
//     );

//     return apiStatus === 1 || signalStatus === 1;
//   };

//   const getDisplayValueFromSignals = (apiItem, signalItem) => {
//     if (!isSignalDisplayActive()) return "-";

//     return (
//       getSignalDisplayValue(apiItem) ??
//       getSignalDisplayValue(signalItem) ??
//       "-"
//     );
//   };

//   const displayTorque = (no) => {
//     return getDisplayValueFromSignals(
//       validation?.latestTorques?.[no],
//       latestSignalData?.latestTorques?.[no]
//     );
//   };

//   const displayAngle = (no) => {
//     return getDisplayValueFromSignals(
//       validation?.latestAngles?.[no],
//       latestSignalData?.latestAngles?.[no]
//     );
//   };

//   const displayFinalStatus = () => {
//     return getDisplayValueFromSignals(
//       validation?.latestFinalStatus,
//       latestSignalData?.latestFinalStatus
//     );
//   };

//   const publishManualResult = async (value, reason = "") => {
//     try {
//       const activeVin = currentVinRef.current || vin;
//       const activeHecu =
//         currentHecuRef.current || hecuBarcode || "NO_HECU_SCANNED";

//       const cycleKey = `${activeVin}|${activeHecu}|${
//         scanStartedAtRef.current || "LOCAL"
//       }`;

//       const res = await fetch(PUBLISH_RESULT_API, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           value,
//           vin: activeVin,
//           hecuBarcode: activeHecu,
//           cycleKey,
//           reason,
//           stage_no: PART_SCAN_STAGE_NO,
//         }),
//       });

//       await parseJsonSafe(res, "PUBLISH RESULT API");
//     } catch (error) {
//       console.error("Manual publish failed:", error);
//     }
//   };

//   const markFinalHandled = (result, data = null, reason = null) => {
//     const activeVin = currentVinRef.current || vin;
//     const activeHecu =
//       currentHecuRef.current || hecuBarcode || "NO_HECU_SCANNED";

//     const key = `${activeVin}|${activeHecu}|${result}|${
//       scanStartedAtRef.current || "NO_SCAN_TIME"
//     }`;

//     if (finalHandledRef.current === key) {
//       return false;
//     }

//     finalHandledRef.current = key;

//     console.log("Final HECU result:", {
//       result,
//       vin: activeVin,
//       hecuBarcode: activeHecu,
//       reason,
//       validationData: data,
//     });

//     return true;
//   };

//   const handleBlankPitchSubmit = async (source = "VIN") => {
//     clearAutoResetTimer();
//     clearValidationPoll();

//     disableSignalDisplay();
//     clearTorqueAngleDisplay();

//     const now = new Date().toISOString();

//     setLoading(true);
//     setServerConnected(false);

//     scanStartedAtRef.current = now;
//     finalHandledRef.current = null;

//     currentVinRef.current = BLANKPITCH_TOKEN;
//     currentHecuRef.current = BLANKPITCH_TOKEN;
//     acceptedHecuRef.current = true;
//     localPrePitchFailRef.current = false;
//     pitchResetHandledRef.current = false;

//     setVin(BLANKPITCH_TOKEN);
//     setHecuBarcode(BLANKPITCH_TOKEN);

//     setModelInfo({
//       success: true,
//       vin_no: BLANKPITCH_TOKEN,
//       identifier: BLANKPITCH_TOKEN,
//       modelCode: BLANKPITCH_TOKEN,
//       model: {
//         model_name: BLANKPITCH_TOKEN,
//         model_code: BLANKPITCH_TOKEN,
//         identifier: BLANKPITCH_TOKEN,
//         source: "BLANKPITCH_SCAN",
//       },
//       isModelIdentified: false,
//       isBlankPitch: true,
//     });

//     setPartScanConfig(null);
//     setVinLoaded(true);

//     setBarcodeValidation({
//       ok: true,
//       barcode: BLANKPITCH_TOKEN,
//       reason: null,
//       isBlankPitch: true,
//     });

//     setValidation({
//       success: true,
//       finalStatus: "WAITING",
//       message: `BLANKPITCH scanned from ${source}. Publishing OK...`,
//       publishedValue: null,
//       isBlankPitch: true,
//       skippedValidation: true,
//       validationIssues: [],
//       lineSignals: {
//         framePrePitch: prePitchValue,
//         framePitch: pitchValue,
//         isInterlocked,
//       },
//       latestTorques: {},
//       latestAngles: {},
//       latestFinalStatus: null,
//     });

//     showAlert("warning", "BLANKPITCH scanned. Publishing OK...");

//     try {
//       const res = await fetch(VALIDATE_API, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           vin: BLANKPITCH_TOKEN,
//           vin_no: BLANKPITCH_TOKEN,
//           hecuBarcode: BLANKPITCH_TOKEN,
//           hecu_barcode: BLANKPITCH_TOKEN,
//           scanStartedAt: now,
//           stage_no: PART_SCAN_STAGE_NO,
//         }),
//       });

//       const data = await parseJsonSafe(res, "VALIDATE API");

//       setValidation(data);
//       setServerConnected(true);
//       setScreenBlink(false);
//       setFinalResult("PASS");

//       showAlert(
//         "success",
//         data.message ||
//           "BLANKPITCH accepted. Validation skipped and OK published."
//       );

//       markFinalHandled("PASS", data, "BLANKPITCH scan");

//       disableSignalDisplay();
//       clearTorqueAngleDisplay();

//       clearValidationPoll();
//       scheduleAutoReset();
//     } catch (error) {
//       console.error("BLANKPITCH submit error:", error);

//       setServerConnected(false);
//       setScreenBlink(true);
//       setFinalResult("FAIL");

//       showAlert("error", error.message || "BLANKPITCH publish failed");

//       setValidation({
//         success: false,
//         finalStatus: "ERROR",
//         message: error.message || "BLANKPITCH publish failed",
//         isBlankPitch: true,
//         skippedValidation: true,
//         validationIssues: [error.message || "BLANKPITCH publish failed"],
//         lineSignals: {
//           framePrePitch: prePitchValue,
//           framePitch: pitchValue,
//           isInterlocked,
//         },
//         latestTorques: {},
//         latestAngles: {},
//         latestFinalStatus: null,
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleVinSubmit = async () => {
//     const cleanVin = normalizeScanValue(vin);

//     if (!cleanVin) {
//       showAlert("error", "Please scan VIN");
//       return;
//     }

//     if (isBlankPitchScan(cleanVin)) {
//       await handleBlankPitchSubmit("VIN");
//       return;
//     }

//     clearAutoResetTimer();
//     clearValidationPoll();

//     // ✅ VIN scan starts a new cycle but torque/angle still disabled until HECU scan.
//     disableSignalDisplay();
//     clearTorqueAngleDisplay();
//     finalStatusResetHandledRef.current = false;

//     setLoading(true);
//     setServerConnected(false);
//     setModelInfo(null);
//     setPartScanConfig(null);
//     setVinLoaded(false);
//     setHecuBarcode("");
//     setBarcodeValidation(null);
//     setValidation(null);
//     setFinalResult(null);
//     setScreenBlink(false);

//     scanStartedAtRef.current = null;
//     finalHandledRef.current = null;

//     currentVinRef.current = cleanVin;
//     currentHecuRef.current = "";
//     acceptedHecuRef.current = false;
//     localPrePitchFailRef.current = false;
//     pitchResetHandledRef.current = false;

//     try {
//       const res = await fetch(IDENTIFY_API, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           vin: cleanVin,
//           vin_no: cleanVin,
//           stage_no: PART_SCAN_STAGE_NO,
//         }),
//       });

//       const data = await parseJsonSafe(res, "IDENTIFY VIN API");

//       if (!res.ok || !data?.success) {
//         throw new Error(
//           data?.message ||
//             "VIN identifier not found. Please check VIN Identifier Master."
//         );
//       }

//       const identifiedModel = data.model || {};
//       const identifiedModelCode = String(
//         data.modelCode || identifiedModel.model_code || ""
//       )
//         .trim()
//         .toUpperCase();

//       const identifiedIdentifier = String(
//         data.identifier || identifiedModel.identifier || ""
//       )
//         .trim()
//         .toUpperCase();

//       if (!identifiedModelCode || !identifiedIdentifier) {
//         throw new Error(
//           "VIN identified, but model code or identifier is missing from response."
//         );
//       }

//       setVin(cleanVin);

//       setModelInfo({
//         success: true,
//         vin_no: data.vin || cleanVin,
//         identifier: identifiedIdentifier,
//         model: {
//           ...identifiedModel,
//           model_code: identifiedModelCode,
//           identifier: identifiedIdentifier,
//         },
//         modelCode: identifiedModelCode,
//         isModelIdentified: true,
//         isBlankPitch: false,
//       });

//       setPartScanConfig(data.partScanConfig || null);

//       setVinLoaded(true);
//       setServerConnected(true);

//       setValidation({
//         success: true,
//         finalStatus: "VIN_OK",
//         message: `VIN identified as ${identifiedModelCode}. Scan HECU barcode.`,
//         validationIssues: [],
//         partScanConfig: data.partScanConfig || null,
//         latestTorques: {},
//         latestAngles: {},
//         latestFinalStatus: null,
//       });

//       showAlert(
//         "success",
//         `VIN OK. Model ${identifiedModelCode} identified. Scan HECU barcode.`
//       );

//       setTimeout(() => {
//         hecuRef.current?.focus();
//         hecuRef.current?.select();
//       }, 150);
//     } catch (error) {
//       console.error("VIN submit error:", error);

//       setServerConnected(false);
//       setVinLoaded(false);
//       setModelInfo(null);
//       setPartScanConfig(null);

//       showAlert("error", error.message || "VIN identification failed");

//       setValidation({
//         success: false,
//         finalStatus: "VIN_IDENTIFIER_NOT_FOUND",
//         message: error.message || "VIN identification failed",
//         validationIssues: [error.message || "VIN identification failed"],
//         latestTorques: {},
//         latestAngles: {},
//         latestFinalStatus: null,
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const validateHecuBarcodeLocal = (barcode) => {
//     const cleanBarcode = normalizeScanValue(barcode);

//     if (!cleanBarcode) {
//       return {
//         ok: false,
//         barcode: cleanBarcode,
//         reason: "HECU barcode is required",
//       };
//     }

//     if (isBlankPitchScan(cleanBarcode)) {
//       return {
//         ok: true,
//         barcode: BLANKPITCH_TOKEN,
//         reason: null,
//         isBlankPitch: true,
//       };
//     }

//     return {
//       ok: true,
//       barcode: cleanBarcode,
//       reason: "Backend will validate model-wise regex/min/max",
//     };
//   };

//   const validateHecuBackend = async ({ silent = false } = {}) => {
//     if (!scanStartedAtRef.current) return;

//     if (!silent) {
//       setLoading(true);
//     }

//     try {
//       const activeVin = currentVinRef.current || vin;
//       const activeHecu = currentHecuRef.current || hecuBarcode;

//       const res = await fetch(VALIDATE_API, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           vin: activeVin,
//           vin_no: activeVin,
//           hecuBarcode: activeHecu,
//           hecu_barcode: activeHecu,
//           scanStartedAt: scanStartedAtRef.current,
//           stage_no: PART_SCAN_STAGE_NO,
//         }),
//       });

//       const data = await parseJsonSafe(res, "VALIDATE API");

//       setValidation(data);
//       setServerConnected(true);

//       if (data.partScanConfig) {
//         setPartScanConfig(data.partScanConfig);
//       }

//       if (data.barcodeValidation) {
//         setBarcodeValidation(data.barcodeValidation);
//       }

//       if (
//         data.finalStatus === "OK" ||
//         data.finalStatus === "LOCKED_OK" ||
//         data.finalStatus === "REWORK_OK" ||
//         data.finalStatus === "BLANKPITCH_OK"
//       ) {
//         setScreenBlink(false);
//         setFinalResult("PASS");

//         showAlert(
//           "success",
//           data.finalStatus === "REWORK_OK"
//             ? data.message || "REWORK PASS - HECU barcode updated successfully."
//             : data.message || "PASS - All validations completed."
//         );

//         markFinalHandled("PASS", data, null);

//         // ✅ PASS complete: block any new torque/angle display.
//         disableSignalDisplay();
//         clearTorqueAngleDisplay();

//         clearValidationPoll();
//         scheduleAutoReset();
//         return;
//       }

//       if (
//         data.finalStatus === "BARCODE_NOK" ||
//         data.finalStatus === "PREPITCH_NOK"
//       ) {
//         setScreenBlink(true);
//         setFinalResult("FAIL");
//         showAlert(
//           "error",
//           data.message || "HECU validation incomplete / barcode NOK."
//         );

//         markFinalHandled(
//           "FAIL",
//           data,
//           data.validationIssues?.join(", ") || data.message
//         );

//         if (data.finalStatus === "PREPITCH_NOK") {
//           validationPollRef.current = setTimeout(() => {
//             validateHecuBackend({ silent: true });
//           }, 1000);
//         } else {
//           clearValidationPoll();
//         }

//         return;
//       }

//       if (data.finalStatus === "LOCKED_NOK") {
//         setScreenBlink(true);
//         setFinalResult("FAIL");
//         showAlert("error", data.message || "LOCKED NOK");

//         markFinalHandled(
//           "FAIL",
//           data,
//           data.validationIssues?.join(", ") || data.message
//         );

//         clearValidationPoll();
//         return;
//       }

//       if (data.finalStatus === "WAITING") {
//         setScreenBlink(false);
//         setFinalResult(null);
//         showAlert(
//           "warning",
//           data.message ||
//             "Waiting for stiffness, HECU bolt, FinalStatus, Torque1-3 and Angle1-3."
//         );

//         validationPollRef.current = setTimeout(() => {
//           validateHecuBackend({ silent: true });
//         }, 1000);

//         return;
//       }

//       if (
//         data.finalStatus === "VIN_IDENTIFIER_NOT_FOUND" ||
//         data.finalStatus === "MODEL_IDENTIFIER_INVALID" ||
//         data.finalStatus === "PART_CONFIG_NOT_FOUND" ||
//         data.finalStatus === "VIN_REQUIRED" ||
//         data.finalStatus === "HECU_REQUIRED" ||
//         data.finalStatus === "ERROR"
//       ) {
//         setScreenBlink(true);
//         setFinalResult("FAIL");
//         showAlert("error", data.message || "Validation error");

//         markFinalHandled(
//           "FAIL",
//           data,
//           data.validationIssues?.join(", ") || data.message
//         );

//         clearValidationPoll();
//         return;
//       }

//       showAlert("error", data.message || "Validation failed");
//     } catch (error) {
//       console.error("Validation API error:", error);

//       setServerConnected(false);
//       setScreenBlink(true);
//       setFinalResult("FAIL");

//       showAlert("error", "Validation server error");

//       setValidation({
//         success: false,
//         finalStatus: "ERROR",
//         message: "Validation server error",
//         validationIssues: [error.message || "Validation server error"],
//         lineSignals: {
//           framePrePitch: prePitchValue,
//           framePitch: pitchValue,
//           isInterlocked,
//         },
//         latestTorques: latestSignalData.latestTorques,
//         latestAngles: latestSignalData.latestAngles,
//         latestFinalStatus: latestSignalData.latestFinalStatus,
//       });
//     } finally {
//       if (!silent) {
//         setLoading(false);
//       }
//     }
//   };

//   const handleHecuSubmit = async () => {
//     const cleanHecu = normalizeScanValue(hecuBarcode);

//     if (isBlankPitchScan(cleanHecu)) {
//       await handleBlankPitchSubmit("HECU");
//       return;
//     }

//     if (!vinLoaded || !modelInfo || !isModelIdentified()) {
//       showAlert("error", "Scan valid VIN first. Model identifier not found.");
//       vinRef.current?.focus();
//       return;
//     }

//     if (!cleanHecu) {
//       showAlert("error", "Scan HECU barcode");
//       hecuRef.current?.focus();
//       return;
//     }

//     if (isPass) {
//       showAlert("warning", "Already PASS. Wait for next cycle.");
//       return;
//     }

//     clearAutoResetTimer();
//     clearValidationPoll();

//     currentHecuRef.current = cleanHecu;

//     const localValidation = validateHecuBarcodeLocal(cleanHecu);
//     setBarcodeValidation(localValidation);
//     setHecuBarcode(cleanHecu);

//     if (!localValidation.ok) {
//       acceptedHecuRef.current = false;

//       setScreenBlink(true);
//       setFinalResult(null);

//       setValidation({
//         success: false,
//         finalStatus: "BARCODE_NOK",
//         message: localValidation.reason,
//         publishedValue: null,
//         validationIssues: [localValidation.reason],
//         lineSignals: {
//           framePrePitch: prePitchValue,
//           framePitch: pitchValue,
//           isInterlocked,
//         },
//         latestTorques: {},
//         latestAngles: {},
//         latestFinalStatus: null,
//       });

//       showAlert("error", `${localValidation.reason}. Scan correct HECU barcode.`);

//       setTimeout(() => {
//         hecuRef.current?.focus();
//         hecuRef.current?.select();
//       }, 100);

//       return;
//     }

//     acceptedHecuRef.current = true;
//     localPrePitchFailRef.current = false;

//     // ✅ Signal cycle starts only here, after VIN + HECU barcode scan.
//     scanStartedAtRef.current = new Date().toISOString();

//     clearTorqueAngleDisplay();
//     enableSignalDisplay();

//     setValidation({
//       success: true,
//       finalStatus: "WAITING",
//       message:
//         "HECU scanned. Checking model-wise barcode rule, stiffness DB, HECU Benjo Bolt DB, ST2013/FinalStatus, ST2013/Torque1-3 and ST2013/Angle1-3.",
//       validationIssues: [],
//       partScanConfig,
//       barcodeValidation: localValidation,
//       lineSignals: {
//         framePrePitch: prePitchValue,
//         framePitch: pitchValue,
//         isInterlocked,
//       },
//       latestTorques: {},
//       latestAngles: {},
//       latestFinalStatus: null,
//     });

//     showAlert(
//       "success",
//       "HECU scanned. Waiting for barcode, DB and MQTT validations."
//     );

//     await validateHecuBackend();
//   };

//   useEffect(() => {
//     const handleLocalPrePitchFail = async () => {
//       if (!vinLoaded || !modelInfo) return;
//       if (Number(prePitchValue || 0) !== 1) return;
//       if (Number(pitchValue || 0) === 1) return;
//       if (isPass) return;
//       if (localPrePitchFailRef.current) return;

//       if (acceptedHecuRef.current) return;

//       localPrePitchFailRef.current = true;

//       const reason =
//         currentHecuRef.current || hecuBarcode
//           ? "Valid HECU barcode not scanned before FramePrePitch"
//           : "HECU barcode not scanned before FramePrePitch";

//       const failData = {
//         success: true,
//         finalStatus: "LOCAL_PREPITCH_NOK",
//         message: reason,
//         publishedValue: 0,
//         validationIssues: [reason],
//         lineSignals: {
//           framePrePitch: prePitchValue,
//           framePitch: pitchValue,
//           isInterlocked,
//         },
//         latestTorques: latestSignalData.latestTorques,
//         latestAngles: latestSignalData.latestAngles,
//         latestFinalStatus: latestSignalData.latestFinalStatus,
//         stiffness: null,
//         benjoBolt: null,
//       };

//       setValidation(failData);
//       setFinalResult("FAIL");
//       setScreenBlink(true);
//       showAlert("error", reason);

//       await publishManualResult(0, reason);
//       markFinalHandled("FAIL", failData, reason);
//     };

//     handleLocalPrePitchFail();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [prePitchValue, pitchValue, vinLoaded, modelInfo, isPass]);

//   useEffect(() => {
//     const handleFramePitchOne = async () => {
//       if (Number(pitchValue || 0) !== 1) {
//         pitchResetHandledRef.current = false;
//         return;
//       }

//       if (pitchResetHandledRef.current) return;

//       pitchResetHandledRef.current = true;

//       clearValidationPoll();

//       if (vinLoaded && !isPass) {
//         const reason = "FramePITCH received before HECU validation PASS";

//         const failData = {
//           success: true,
//           finalStatus: "FRAMEPITCH_NOK",
//           message: reason,
//           publishedValue: 0,
//           validationIssues: [reason],
//           lineSignals: {
//             framePrePitch: prePitchValue,
//             framePitch: pitchValue,
//             isInterlocked,
//           },
//           latestTorques:
//             validation?.latestTorques || latestSignalData.latestTorques,
//           latestAngles:
//             validation?.latestAngles || latestSignalData.latestAngles,
//           latestFinalStatus:
//             validation?.latestFinalStatus || latestSignalData.latestFinalStatus,
//           stiffness: validation?.stiffness || null,
//           benjoBolt: validation?.benjoBolt || null,
//         };

//         setValidation(failData);
//         setFinalResult("FAIL");
//         setScreenBlink(true);
//         showAlert("error", reason);

//         await publishManualResult(0, reason);
//         markFinalHandled("FAIL", failData, reason);
//       }

//       // ✅ Important:
//       // No reset here. Reset/display clear is controlled by fresh FinalStatus
//       // after VIN + HECU scan.
//     };

//     handleFramePitchOne();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [pitchValue]);

//   const statusColor = () => {
//     if (isPass) return "#00ff66";
//     if (isFail) return "#ff0033";
//     return "#38bdf8";
//   };

//   const renderValidationList = () => {
//     const issues = validation?.validationIssues || [];

//     if (issues.length === 0) {
//       return <div style={ui.okText}>No validation issues</div>;
//     }

//     return issues.map((item, index) => (
//       <div key={index} style={ui.errorText}>
//         {index + 1}. {item}
//       </div>
//     ));
//   };

//   const renderStiffnessRows = () => {
//     if (!validation?.stiffness?.rows?.length) {
//       return <div style={ui.muted}>Waiting / Not available</div>;
//     }

//     return validation.stiffness.rows.map((row, index) => {
//       const result = String(row.result_text || "").trim().toUpperCase();
//       const ok = result === "OK";

//       return (
//         <div key={row.station_no || index} style={ui.dataLine}>
//           <span>Station {row.station_no || "-"}</span>
//           <strong style={{ color: ok ? "#00ff66" : "#ff0033" }}>
//             {row.result_text || "-"}
//           </strong>
//         </div>
//       );
//     });
//   };

//   const renderBenjoRows = () => {
//     if (!validation?.benjoBolt?.rows?.length) {
//       return <div style={ui.muted}>Waiting / Not available</div>;
//     }

//     return validation.benjoBolt.rows.map((row, index) => {
//       const result = String(row.overall_status || row.result_text || "")
//         .trim()
//         .toUpperCase();

//       const ok = result === "OK";

//       return (
//         <div key={row.gun_no || index} style={ui.dataLine}>
//           <span>Gun {row.gun_no || "-"}</span>
//           <strong style={{ color: ok ? "#00ff66" : "#ff0033" }}>
//             {row.overall_status || row.result_text || "-"}
//           </strong>
//         </div>
//       );
//     });
//   };

//   const rule = getBarcodeRule();

//   return (
//     <>
//       <style>
//         {`
//           @keyframes blinkScreenRed {
//             0% { background: #0b1220; }
//             50% { background: #2a0008; box-shadow: inset 0 0 70px rgba(255,0,51,0.7); }
//             100% { background: #0b1220; }
//           }

//           @media (max-width: 1200px) {
//             .hecu-main-grid {
//               grid-template-columns: 1fr !important;
//             }
//             .hecu-bottom-grid {
//               grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
//             }
//           }

//           @media (max-width: 700px) {
//             .hecu-bottom-grid {
//               grid-template-columns: 1fr !important;
//             }
//           }
//         `}
//       </style>

//       <div
//         style={{
//           ...ui.root,
//           animation: screenBlink ? "blinkScreenRed 0.9s infinite" : "none",
//         }}
//       >
//         <div style={ui.header}>
//           <div style={ui.logoBox}>
//   <span style={{ color: "#ef4444" }}>O</span>
//   <span style={{ color: "#ffffff" }}>perate</span>
//   <span style={{ color: "#ef4444" }}>X</span>
// </div>

//           <div style={ui.headerTitle}>
//             HECU SCANNING
//           </div>

//           <div style={ui.stageBox}>STAGE {PART_SCAN_STAGE_NO}</div>
//         </div>

//         <div style={ui.masterBox}>
//           <div className="hecu-main-grid" style={ui.mainGrid}>
//             <div style={ui.leftPanel}>
//               <label style={ui.label}>SCAN VIN</label>

//               <input
//                 ref={vinRef}
//                 value={vin}
//                 disabled={loading || isPass}
//                 onChange={(e) => setVin(e.target.value)}
//                 onKeyDown={(e) => {
//                   if (e.key === "Enter") handleVinSubmit();
//                 }}
//                 placeholder="Scan VIN"
//                 style={ui.input}
//               />

//               <button
//                 disabled={loading || isPass}
//                 onClick={handleVinSubmit}
//                 style={ui.button}
//               >
//                 {loading ? "PROCESSING..." : "LOAD VIN"}
//               </button>

//               <label style={{ ...ui.label, marginTop: 25 }}>
//                 SCAN HECU BARCODE
//               </label>

//               <input
//                 ref={hecuRef}
//                 value={hecuBarcode}
//                 disabled={loading || isPass}
//                 onChange={(e) => setHecuBarcode(e.target.value)}
//                 onKeyDown={(e) => {
//                   if (e.key === "Enter") handleHecuSubmit();
//                 }}
//                 placeholder="Scan HECU Barcode"
//                 style={ui.input}
//               />

//               <button
//                 disabled={loading || isPass}
//                 onClick={handleHecuSubmit}
//                 style={{ ...ui.button, background: "#f59e0b" }}
//               >
//                 VALIDATE HECU
//               </button>

//               <button onClick={resetCurrentCycle} style={ui.resetButton}>
//                 RESET
//               </button>
//             </div>

//             <div style={ui.centerPanel}>
//               <div style={ui.finalText}>FINAL RESULT</div>

//               <div
//                 style={{
//                   ...ui.finalResult,
//                   color: statusColor(),
//                   textShadow: isPass
//                     ? "0 0 35px #00ff66"
//                     : isFail
//                     ? "0 0 35px #ff0033"
//                     : "0 0 20px #38bdf8",
//                 }}
//               >
//                 {finalResult || "-"}
//               </div>

//               <div
//                 style={{
//                   ...ui.alertBox,
//                   borderColor:
//                     alert.type === "error"
//                       ? "#ff0033"
//                       : alert.type === "success"
//                       ? "#00ff66"
//                       : alert.type === "warning"
//                       ? "#facc15"
//                       : "#38bdf8",
//                   color:
//                     alert.type === "error"
//                       ? "#ff4d4f"
//                       : alert.type === "success"
//                       ? "#00ff66"
//                       : alert.type === "warning"
//                       ? "#facc15"
//                       : "#e5e7eb",
//                 }}
//               >
//                 {alert.message}
//               </div>

//               <div style={ui.signalGrid}>
//                 <div style={ui.signalBox}>
//                   <div style={ui.signalLabel}>FramePrePitch</div>
//                   <div style={ui.signalValue}>{prePitchValue}</div>
//                 </div>

//                 <div style={ui.signalBox}>
//                   <div style={ui.signalLabel}>FramePITCH</div>
//                   <div style={ui.signalValue}>{pitchValue}</div>
//                 </div>

//                 <div style={ui.signalBox}>
//                   <div style={ui.signalLabel}>Published</div>
//                   <div style={ui.signalValue}>
//                     {validation?.publishedValue ?? "-"}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div style={ui.rightPanel}>
//               <div style={ui.infoRow}>
//                 <span>VIN:</span>
//                 <strong>{vin || "-"}</strong>
//               </div>

//               <div style={ui.infoRow}>
//                 <span>Identifier:</span>
//                 <strong>{modelInfo?.identifier || "-"}</strong>
//               </div>

//               <div style={ui.infoRow}>
//                 <span>Model:</span>
//                 <strong>{modelInfo?.model?.model_name || "-"}</strong>
//               </div>

//               <div style={ui.infoRow}>
//                 <span>Model Code:</span>
//                 <strong>{getActiveModelCode() || "-"}</strong>
//               </div>

//               <div style={ui.infoRow}>
//                 <span>Identifier Match:</span>
//                 <strong>{isModelIdentified() ? "YES" : "NO"}</strong>
//               </div>

//               <div style={ui.infoRow}>
//                 <span>Part:</span>
//                 <strong>{partScanConfig?.part?.part_no || "-"}</strong>
//               </div>

//               <div style={ui.infoRow}>
//                 <span>Min / Max:</span>
//                 <strong>
//                   {rule?.min_len ?? "-"} / {rule?.max_len ?? "-"}
//                 </strong>
//               </div>

//               <div style={ui.infoRow}>
//                 <span>HECU Barcode:</span>
//                 <strong style={{ wordBreak: "break-all" }}>
//                   {hecuBarcode || "-"}
//                 </strong>
//               </div>

//               {validation?.isRework && (
//                 <>
//                   <div style={ui.infoRow}>
//                     <span>Rework:</span>
//                     <strong style={{ color: "#facc15" }}>
//                       {validation?.reworkStatus || "REWORK"}
//                     </strong>
//                   </div>

//                   <div style={ui.infoRow}>
//                     <span>Old HECU:</span>
//                     <strong style={{ wordBreak: "break-all", color: "#ffb020" }}>
//                       {validation?.previousHecuBarcode || "-"}
//                     </strong>
//                   </div>

//                   <div style={ui.infoRow}>
//                     <span>New HECU:</span>
//                     <strong style={{ wordBreak: "break-all", color: "#00ff66" }}>
//                       {validation?.newHecuBarcode || hecuBarcode || "-"}
//                     </strong>
//                   </div>
//                 </>
//               )}

//               <div style={ui.infoRow}>
//                 <span>Barcode:</span>
//                 <strong>
//                   {barcodeValidation
//                     ? barcodeValidation.ok
//                       ? "OK"
//                       : "NOK"
//                     : "-"}
//                 </strong>
//               </div>
//             </div>
//           </div>

//           <div className="hecu-bottom-grid" style={ui.bottomGrid}>
//             <div style={ui.card}>
//               <h4 style={ui.cardTitle}>Barcode Rule</h4>
//               <div style={ui.dataLine}>
//                 <span>Part Name</span>
//                 <strong>{partScanConfig?.part?.part_name || "-"}</strong>
//               </div>
//               <div style={ui.dataLine}>
//                 <span>Part No</span>
//                 <strong>{partScanConfig?.part?.part_no || "-"}</strong>
//               </div>
//               <div style={ui.ruleText}>
//                 {rule?.regex_pattern || "Regex not configured"}
//               </div>
//             </div>

//             <div style={ui.card}>
//               <h4 style={ui.cardTitle}>Stiffness Testing </h4>
//               {renderStiffnessRows()}
//             </div>

//             <div style={ui.card}>
//               <h4 style={ui.cardTitle}>HECU Benjo Bolt </h4>
//               {renderBenjoRows()}
//             </div>

//             <div style={ui.card}>
//               <h4 style={ui.cardTitle}>HECU Torque</h4>

//               {[1, 2, 3].map((no) => (
//                 <div key={`torque-${no}`} style={ui.dataLine}>
//                   <span>Torque{no}</span>
//                   <strong style={{ fontSize: 22, color: "#38bdf8" }}>
//                     {displayTorque(no)}
//                   </strong>
//                 </div>
//               ))}

//               {/* <div style={{ ...ui.muted, marginTop: 10 }}>
//                 {isSignalDisplayActive()
//                   ? "Active after VIN + HECU scan"
//                   : "Waiting for VIN + HECU scan"}
//               </div> */}
//             </div>

//             <div style={ui.card}>
//               <h4 style={ui.cardTitle}>HECU Angle</h4>

//               {[1, 2, 3].map((no) => (
//                 <div key={`angle-${no}`} style={ui.dataLine}>
//                   <span>Angle{no}</span>
//                   <strong style={{ fontSize: 22, color: "#facc15" }}>
//                     {displayAngle(no)}
//                   </strong>
//                 </div>
//               ))}

//               <div style={{ ...ui.muted, marginTop: 10 }}>
//                 FinalStatus: {displayFinalStatus()}
//               </div>
//             </div>

//             <div style={{ ...ui.card, ...ui.statusCard }}>
//               <h4 style={ui.cardTitle}>Status</h4>
//               <div style={ui.statusScroll}>{renderValidationList()}</div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// const ui = {
//   root: {
//     minHeight: "100vh",
//     width: "100%",
//     background: "#0b1220",
//     color: "#e5e7eb",
//     padding: 16,
//     overflowX: "hidden",
//     fontFamily:
//       "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
//   },
//   header: {
//     display: "grid",
//     gridTemplateColumns: "190px 1fr 150px",
//     alignItems: "center",
//     gap: 14,
//     marginBottom: 14,
//   },
//   logoBox: {
//     height: 52,
//     fontSize: '30px',
//     borderRadius: 14,
//     border: "1px solid rgba(56,189,248,0.35)",
//     background: "linear-gradient(135deg, #0f172a, #111827)",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     fontWeight: 900,
//     letterSpacing: 1.6,
//     color: "#38bdf8",
//     boxShadow: "0 16px 40px rgba(0,0,0,0.28)",
//   },
//   headerTitle: {
//     height: 52,
//     borderRadius: 14,
//     border: "1px solid rgba(148,163,184,0.22)",
//     background: "rgba(15,23,42,0.92)",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     textAlign: "center",
//     fontSize: 20,
//     fontWeight: 900,
//     letterSpacing: 1,
//     color: "#f8fafc",
//   },
//   stageBox: {
//     height: 52,
//     borderRadius: 14,
//     border: "1px solid rgba(250,204,21,0.35)",
//     background: "rgba(120,53,15,0.18)",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     fontWeight: 900,
//     color: "#facc15",
//   },
//   masterBox: {
//     borderRadius: 20,
//     border: "1px solid rgba(148,163,184,0.18)",
//     background:
//       "linear-gradient(180deg, rgba(15,23,42,0.94), rgba(2,6,23,0.94))",
//     padding: 14,
//     boxShadow: "0 22px 60px rgba(0,0,0,0.32)",
//   },
//   mainGrid: {
//     display: "grid",
//     gridTemplateColumns: "340px minmax(360px, 1fr) 390px",
//     gap: 14,
//     marginBottom: 14,
//     alignItems: "stretch",
//   },
//   leftPanel: {
//     borderRadius: 18,
//     border: "1px solid rgba(148,163,184,0.2)",
//     background: "rgba(15,23,42,0.82)",
//     padding: 18,
//   },
//   centerPanel: {
//     borderRadius: 18,
//     border: "1px solid rgba(148,163,184,0.2)",
//     background:
//       "radial-gradient(circle at top, rgba(56,189,248,0.11), rgba(15,23,42,0.82) 48%)",
//     padding: 18,
//     display: "flex",
//     flexDirection: "column",
//     justifyContent: "center",
//     alignItems: "center",
//     minHeight: 320,
//   },
//   rightPanel: {
//     borderRadius: 18,
//     border: "1px solid rgba(148,163,184,0.2)",
//     background: "rgba(15,23,42,0.82)",
//     padding: 18,
//   },
//   label: {
//     display: "block",
//     color: "#93c5fd",
//     fontWeight: 900,
//     fontSize: 13,
//     letterSpacing: 0.9,
//     marginBottom: 8,
//   },
//   input: {
//     width: "100%",
//     height: 48,
//     borderRadius: 12,
//     border: "1px solid rgba(148,163,184,0.28)",
//     background: "#020617",
//     color: "#f8fafc",
//     padding: "0 14px",
//     fontSize: 16,
//     fontWeight: 700,
//     outline: "none",
//     marginBottom: 12,
//   },
//   button: {
//     width: "100%",
//     height: 46,
//     borderRadius: 12,
//     border: "none",
//     background: "#2563eb",
//     color: "#fff",
//     fontWeight: 900,
//     letterSpacing: 0.6,
//     cursor: "pointer",
//     marginBottom: 10,
//     boxShadow: "0 12px 25px rgba(37,99,235,0.22)",
//   },
//   resetButton: {
//     width: "100%",
//     height: 44,
//     borderRadius: 12,
//     border: "1px solid rgba(248,113,113,0.36)",
//     background: "rgba(127,29,29,0.38)",
//     color: "#fecaca",
//     fontWeight: 900,
//     cursor: "pointer",
//   },
//   finalText: {
//     fontSize: 18,
//     fontWeight: 900,
//     color: "#cbd5e1",
//     letterSpacing: 1,
//     marginBottom: 8,
//   },
//   finalResult: {
//     fontSize: 92,
//     lineHeight: 1,
//     fontWeight: 1000,
//     letterSpacing: 2,
//     marginBottom: 18,
//   },
//   alertBox: {
//     width: "100%",
//     minHeight: 48,
//     maxHeight: 76,
//     overflowY: "auto",
//     borderRadius: 14,
//     border: "1px solid #38bdf8",
//     background: "rgba(2,6,23,0.7)",
//     padding: "12px 14px",
//     fontWeight: 800,
//     textAlign: "center",
//     marginBottom: 14,
//   },
//   signalGrid: {
//     width: "100%",
//     display: "grid",
//     gridTemplateColumns: "repeat(3, 1fr)",
//     gap: 10,
//   },
//   signalBox: {
//     borderRadius: 14,
//     border: "1px solid rgba(148,163,184,0.18)",
//     background: "rgba(15,23,42,0.78)",
//     padding: 12,
//     textAlign: "center",
//   },
//   signalLabel: {
//     fontSize: 12,
//     color: "#94a3b8",
//     fontWeight: 800,
//     marginBottom: 4,
//   },
//   signalValue: {
//     fontSize: 26,
//     fontWeight: 1000,
//     color: "#38bdf8",
//   },
//   infoRow: {
//     display: "grid",
//     gridTemplateColumns: "130px 1fr",
//     gap: 10,
//     alignItems: "start",
//     padding: "9px 0",
//     borderBottom: "1px solid rgba(148,163,184,0.12)",
//     fontSize: 14,
//   },
//   bottomGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
//     gap: 14,
//     alignItems: "stretch",
//   },
//   card: {
//     borderRadius: 18,
//     border: "1px solid rgba(148,163,184,0.2)",
//     background: "rgba(15,23,42,0.86)",
//     padding: 16,
//     minHeight: 218,
//     maxHeight: 238,
//     overflow: "hidden",
//     boxShadow: "0 12px 30px rgba(0,0,0,0.22)",
//   },
//   statusCard: {
//     display: "flex",
//     flexDirection: "column",
//   },
//   statusScroll: {
//     flex: 1,
//     minHeight: 0,
//     overflowY: "auto",
//     paddingRight: 6,
//   },
//   cardTitle: {
//     color: "#e5e7eb",
//     fontSize: 16,
//     fontWeight: 900,
//     margin: "0 0 12px 0",
//   },
//   dataLine: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "center",
//     gap: 12,
//     padding: "7px 0",
//     borderBottom: "1px solid rgba(148,163,184,0.1)",
//     color: "#cbd5e1",
//     fontSize: 14,
//   },
//   ruleText: {
//     color: "#93c5fd",
//     background: "rgba(2,6,23,0.65)",
//     border: "1px solid rgba(56,189,248,0.15)",
//     borderRadius: 12,
//     padding: 10,
//     fontSize: 12,
//     lineHeight: 1.45,
//     wordBreak: "break-all",
//     maxHeight: 100,
//     overflowY: "auto",
//   },
//   muted: {
//     color: "#94a3b8",
//     fontSize: 13,
//     fontWeight: 700,
//   },
//   okText: {
//     color: "#00ff66",
//     fontWeight: 900,
//     fontSize: 14,
//     lineHeight: 1.5,
//   },
//   errorText: {
//     color: "#ff4d4f",
//     fontWeight: 800,
//     fontSize: 13,
//     lineHeight: 1.45,
//     marginBottom: 8,
//     wordBreak: "break-word",
//   },
// };

// export default HECUSCANScreen;







// code with aaall subassembly validations + Gun Interlock
import React, { useEffect, useRef, useState } from "react";
import API_BASE_URL from "../../config";
import "bootstrap/dist/css/bootstrap.min.css";

const PART_SCAN_STAGE_NO = 2012;
const PROCESS_STAGE_NO = 2013;
const AUTO_RESET_DELAY_MS = 10000; // 10 seconds

const IDENTIFY_API = `${API_BASE_URL}/api/st2011-hecu/identify-vin`;
const VALIDATE_API = `${API_BASE_URL}/api/st2011-hecu/validate`;
const SIGNALS_API = `${API_BASE_URL}/api/st2011-hecu/signals`;
const PUBLISH_RESULT_API = `${API_BASE_URL}/api/st2011-hecu/publish-result`;

const BLANKPITCH_TOKEN = "BLANKPITCH";

const HECUSCANScreen = () => {
  const vinRef = useRef(null);
  const hecuRef = useRef(null);

  const validationPollRef = useRef(null);
  const signalPollRef = useRef(null);

  const scanStartedAtRef = useRef(null);
  const finalHandledRef = useRef(null);
  const autoResetTimerRef = useRef(null);

  const currentVinRef = useRef("");
  const currentHecuRef = useRef("");
  const acceptedHecuRef = useRef(false);
  const localPrePitchFailRef = useRef(false);
  const pitchResetHandledRef = useRef(false);

  // ✅ New gates
  const signalDisplayEnabledRef = useRef(false);
  const finalStatusResetHandledRef = useRef(false);

  const [vin, setVin] = useState("");
  const [hecuBarcode, setHecuBarcode] = useState("");

  const [modelInfo, setModelInfo] = useState(null);
  const [partScanConfig, setPartScanConfig] = useState(null);
  const [vinLoaded, setVinLoaded] = useState(false);

  const [barcodeValidation, setBarcodeValidation] = useState(null);
  const [validation, setValidation] = useState(null);

  const [finalResult, setFinalResult] = useState(null);
  const [screenBlink, setScreenBlink] = useState(false);

  const [prePitchValue, setPrePitchValue] = useState(0);
  const [pitchValue, setPitchValue] = useState(0);
  const [isInterlocked, setIsInterlocked] = useState(true);

  const [latestSignalData, setLatestSignalData] = useState({
    latestTorques: {},
    latestAngles: {},
    latestFinalStatus: null,
  });

  const [loading, setLoading] = useState(false);
  const [serverConnected, setServerConnected] = useState(false);
  const [mqttConnected, setMqttConnected] = useState(false);

  const [alert, setAlert] = useState({
    type: "info",
    message: "Scan VIN to start",
  });

  const isPass = finalResult === "PASS";
  const isFail = finalResult === "FAIL";

  const showAlert = (type, message) => {
    setAlert({ type, message });
  };

  const normalizeScanValue = (value) => {
    return String(value || "")
      .replace(/[\r\n\t]/g, "")
      .trim()
      .toUpperCase();
  };

  const isBlankPitchScan = (value) => {
    const cleanValue = normalizeScanValue(value).replace(/[^A-Z0-9]/g, "");

    return (
      cleanValue === BLANKPITCH_TOKEN ||
      cleanValue.includes(BLANKPITCH_TOKEN)
    );
  };

  const clearValidationPoll = () => {
    if (validationPollRef.current) {
      clearTimeout(validationPollRef.current);
      validationPollRef.current = null;
    }
  };

  const parseJsonSafe = async (res, apiName) => {
    const text = await res.text();

    try {
      return JSON.parse(text);
    } catch (error) {
      console.error(`${apiName} returned non-JSON response:`, text);
      throw new Error(
        `${apiName} returned HTML/non-JSON. Check API route or API_BASE_URL.`
      );
    }
  };

  const getActiveModelCode = () => {
    return String(modelInfo?.model?.model_code || modelInfo?.modelCode || "")
      .trim()
      .toUpperCase();
  };

  const isModelIdentified = () => {
    const modelCode = getActiveModelCode();

    const identifier = String(modelInfo?.identifier || "")
      .trim()
      .toUpperCase();

    return Boolean(modelCode && identifier);
  };

  const getBarcodeRule = () => {
    return (
      partScanConfig?.barcodeRule ||
      validation?.partScanConfig?.barcodeRule ||
      null
    );
  };

  const clearAutoResetTimer = () => {
    if (autoResetTimerRef.current) {
      clearTimeout(autoResetTimerRef.current);
      autoResetTimerRef.current = null;
    }
  };

  const getEmptySignalData = () => ({
    latestTorques: {},
    latestAngles: {},
    latestFinalStatus: null,
  });

  const enableSignalDisplay = () => {
    signalDisplayEnabledRef.current = true;
    finalStatusResetHandledRef.current = false;
  };

  const disableSignalDisplay = () => {
    signalDisplayEnabledRef.current = false;
  };

  const clearTorqueAngleDisplay = () => {
    setLatestSignalData(getEmptySignalData());

    setValidation((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        latestTorques: {},
        latestAngles: {},
        latestFinalStatus: null,
      };
    });
  };

  const isSignalDisplayActive = () => {
    return Boolean(
      signalDisplayEnabledRef.current &&
        !finalStatusResetHandledRef.current &&
        scanStartedAtRef.current &&
        currentVinRef.current &&
        currentHecuRef.current
    );
  };

  const isFreshSignalAfterScan = (item) => {
    if (!item?.receivedAt || !scanStartedAtRef.current) return false;

    return (
      new Date(item.receivedAt).getTime() >=
      new Date(scanStartedAtRef.current).getTime()
    );
  };

  const getSignalDisplayValue = (item) => {
    if (!isFreshSignalAfterScan(item)) return null;

    const value = item?.value ?? item?.raw;

    if (value === null || value === undefined || value === "") return null;

    return value;
  };

  const filterFreshSignals = (signals = {}) => {
    const fresh = {};

    [1, 2, 3].forEach((no) => {
      if (isFreshSignalAfterScan(signals?.[no])) {
        fresh[no] = signals[no];
      }
    });

    return fresh;
  };

  const scheduleAutoReset = () => {
  clearAutoResetTimer();

  autoResetTimerRef.current = setTimeout(() => {
    resetCurrentCycle();
  }, AUTO_RESET_DELAY_MS);
};

  const resetCurrentCycle = () => {
    clearAutoResetTimer();
    clearValidationPoll();

    disableSignalDisplay();
    clearTorqueAngleDisplay();

    setVin("");
    setHecuBarcode("");
    setModelInfo(null);
    setPartScanConfig(null);
    setVinLoaded(false);

    setBarcodeValidation(null);
    setValidation(null);
    setFinalResult(null);
    setScreenBlink(false);
    setPrePitchValue(0);

    scanStartedAtRef.current = null;
    finalHandledRef.current = null;

    currentVinRef.current = "";
    currentHecuRef.current = "";
    acceptedHecuRef.current = false;
    localPrePitchFailRef.current = false;
    pitchResetHandledRef.current = false;
    finalStatusResetHandledRef.current = false;

    showAlert("info", "Cycle reset. Scan new VIN.");

    setTimeout(() => {
      vinRef.current?.focus();
    }, 100);
  };

  const handleFreshFinalStatusComplete = async () => {
    if (finalStatusResetHandledRef.current) return;

    finalStatusResetHandledRef.current = true;

    disableSignalDisplay();
    clearValidationPoll();
    clearAutoResetTimer();
    clearTorqueAngleDisplay();

    showAlert(
      "success",
      "FinalStatus received. Cycle completed. Ready for next VIN."
    );

    try {
      if (
        scanStartedAtRef.current &&
        currentVinRef.current &&
        currentHecuRef.current
      ) {
        await validateHecuBackend({ silent: true });
      }
    } catch (error) {
      console.error("FinalStatus validation trigger failed:", error);
    } finally {
      setTimeout(() => {
  resetCurrentCycle();
}, AUTO_RESET_DELAY_MS);
    }
  };

  useEffect(() => {
    vinRef.current?.focus();
  }, []);

  useEffect(() => {
    return () => {
      clearAutoResetTimer();
      clearValidationPoll();

      if (signalPollRef.current) {
        clearInterval(signalPollRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    signalPollRef.current = setInterval(async () => {
      try {
        const res = await fetch(SIGNALS_API);
        const json = await parseJsonSafe(res, "SIGNALS API");

        if (!json?.success) {
          setMqttConnected(false);
          return;
        }

        setMqttConnected(true);

        const signals = json.lineSignals || {};

        setPrePitchValue(Number(signals.framePrePitch || 0));
        setPitchValue(Number(signals.framePitch || 0));
        setIsInterlocked(signals.isInterlocked !== false);

        // ✅ Important:
        // Torque/Angle/FinalStatus should not enter UI unless VIN + HECU scan cycle is active.
        if (!isSignalDisplayActive()) {
          return;
        }

        const freshTorques = filterFreshSignals(json.latestTorques || {});
        const freshAngles = filterFreshSignals(json.latestAngles || {});
        const freshFinalStatus = isFreshSignalAfterScan(json.latestFinalStatus)
          ? json.latestFinalStatus
          : null;

        const finalStatusValue = Number(getSignalDisplayValue(freshFinalStatus));

        // ✅ Once fresh FinalStatus = 1 comes, clear UI and block later torque/angle.
        if (finalStatusValue === 1) {
          await handleFreshFinalStatusComplete();
          return;
        }

        setLatestSignalData({
          latestTorques: freshTorques,
          latestAngles: freshAngles,
          latestFinalStatus: freshFinalStatus,
        });
      } catch (error) {
        console.error("Signals polling error:", error);
        setMqttConnected(false);
      }
    }, 700);

    return () => {
      if (signalPollRef.current) {
        clearInterval(signalPollRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isFinalStatusOne = () => {
    if (!isSignalDisplayActive()) return false;

    const apiStatus = Number(getSignalDisplayValue(validation?.latestFinalStatus));
    const signalStatus = Number(
      getSignalDisplayValue(latestSignalData?.latestFinalStatus)
    );

    return apiStatus === 1 || signalStatus === 1;
  };

  const getDisplayValueFromSignals = (apiItem, signalItem) => {
    if (!isSignalDisplayActive()) return "-";

    return (
      getSignalDisplayValue(apiItem) ??
      getSignalDisplayValue(signalItem) ??
      "-"
    );
  };

  const displayTorque = (no) => {
    return getDisplayValueFromSignals(
      validation?.latestTorques?.[no],
      latestSignalData?.latestTorques?.[no]
    );
  };

  const displayAngle = (no) => {
    return getDisplayValueFromSignals(
      validation?.latestAngles?.[no],
      latestSignalData?.latestAngles?.[no]
    );
  };

  const displayFinalStatus = () => {
    return getDisplayValueFromSignals(
      validation?.latestFinalStatus,
      latestSignalData?.latestFinalStatus
    );
  };

  const publishManualResult = async (value, reason = "") => {
    try {
      const activeVin = currentVinRef.current || vin;
      const activeHecu =
        currentHecuRef.current || hecuBarcode || "NO_HECU_SCANNED";

      const cycleKey = `${activeVin}|${activeHecu}|${
        scanStartedAtRef.current || "LOCAL"
      }`;

      const res = await fetch(PUBLISH_RESULT_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          value,
          vin: activeVin,
          hecuBarcode: activeHecu,
          cycleKey,
          reason,
          stage_no: PART_SCAN_STAGE_NO,
        }),
      });

      await parseJsonSafe(res, "PUBLISH RESULT API");
    } catch (error) {
      console.error("Manual publish failed:", error);
    }
  };

  const markFinalHandled = (result, data = null, reason = null) => {
    const activeVin = currentVinRef.current || vin;
    const activeHecu =
      currentHecuRef.current || hecuBarcode || "NO_HECU_SCANNED";

    const key = `${activeVin}|${activeHecu}|${result}|${
      scanStartedAtRef.current || "NO_SCAN_TIME"
    }`;

    if (finalHandledRef.current === key) {
      return false;
    }

    finalHandledRef.current = key;

    console.log("Final HECU result:", {
      result,
      vin: activeVin,
      hecuBarcode: activeHecu,
      reason,
      validationData: data,
    });

    return true;
  };

  const handleBlankPitchSubmit = async (source = "VIN") => {
    clearAutoResetTimer();
    clearValidationPoll();

    disableSignalDisplay();
    clearTorqueAngleDisplay();

    const now = new Date().toISOString();

    setLoading(true);
    setServerConnected(false);

    scanStartedAtRef.current = now;
    finalHandledRef.current = null;

    currentVinRef.current = BLANKPITCH_TOKEN;
    currentHecuRef.current = BLANKPITCH_TOKEN;
    acceptedHecuRef.current = true;
    localPrePitchFailRef.current = false;
    pitchResetHandledRef.current = false;

    setVin(BLANKPITCH_TOKEN);
    setHecuBarcode(BLANKPITCH_TOKEN);

    setModelInfo({
      success: true,
      vin_no: BLANKPITCH_TOKEN,
      identifier: BLANKPITCH_TOKEN,
      modelCode: BLANKPITCH_TOKEN,
      model: {
        model_name: BLANKPITCH_TOKEN,
        model_code: BLANKPITCH_TOKEN,
        identifier: BLANKPITCH_TOKEN,
        source: "BLANKPITCH_SCAN",
      },
      isModelIdentified: false,
      isBlankPitch: true,
    });

    setPartScanConfig(null);
    setVinLoaded(true);

    setBarcodeValidation({
      ok: true,
      barcode: BLANKPITCH_TOKEN,
      reason: null,
      isBlankPitch: true,
    });

    setValidation({
      success: true,
      finalStatus: "WAITING",
      message: `BLANKPITCH scanned from ${source}. Publishing OK...`,
      publishedValue: null,
      isBlankPitch: true,
      skippedValidation: true,
      validationIssues: [],
      lineSignals: {
        framePrePitch: prePitchValue,
        framePitch: pitchValue,
        isInterlocked,
      },
      latestTorques: {},
      latestAngles: {},
      latestFinalStatus: null,
    });

    showAlert("warning", "BLANKPITCH scanned. Publishing OK...");

    try {
      const res = await fetch(VALIDATE_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vin: BLANKPITCH_TOKEN,
          vin_no: BLANKPITCH_TOKEN,
          hecuBarcode: BLANKPITCH_TOKEN,
          hecu_barcode: BLANKPITCH_TOKEN,
          scanStartedAt: now,
          stage_no: PART_SCAN_STAGE_NO,
        }),
      });

      const data = await parseJsonSafe(res, "VALIDATE API");

      setValidation(data);
      setServerConnected(true);
      setScreenBlink(false);
      setFinalResult("PASS");

      showAlert(
        "success",
        data.message ||
          "BLANKPITCH accepted. Validation skipped and OK published."
      );

      markFinalHandled("PASS", data, "BLANKPITCH scan");

      disableSignalDisplay();
      clearTorqueAngleDisplay();

      clearValidationPoll();
      scheduleAutoReset();
    } catch (error) {
      console.error("BLANKPITCH submit error:", error);

      setServerConnected(false);
      setScreenBlink(true);
      setFinalResult("FAIL");

      showAlert("error", error.message || "BLANKPITCH publish failed");

      setValidation({
        success: false,
        finalStatus: "ERROR",
        message: error.message || "BLANKPITCH publish failed",
        isBlankPitch: true,
        skippedValidation: true,
        validationIssues: [error.message || "BLANKPITCH publish failed"],
        lineSignals: {
          framePrePitch: prePitchValue,
          framePitch: pitchValue,
          isInterlocked,
        },
        latestTorques: {},
        latestAngles: {},
        latestFinalStatus: null,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVinSubmit = async () => {
    const cleanVin = normalizeScanValue(vin);

    if (!cleanVin) {
      showAlert("error", "Please scan VIN");
      return;
    }

    if (isBlankPitchScan(cleanVin)) {
      await handleBlankPitchSubmit("VIN");
      return;
    }

    clearAutoResetTimer();
    clearValidationPoll();

    // ✅ VIN scan starts a new cycle but torque/angle still disabled until HECU scan.
    disableSignalDisplay();
    clearTorqueAngleDisplay();
    finalStatusResetHandledRef.current = false;

    setLoading(true);
    setServerConnected(false);
    setModelInfo(null);
    setPartScanConfig(null);
    setVinLoaded(false);
    setHecuBarcode("");
    setBarcodeValidation(null);
    setValidation(null);
    setFinalResult(null);
    setScreenBlink(false);

    scanStartedAtRef.current = null;
    finalHandledRef.current = null;

    currentVinRef.current = cleanVin;
    currentHecuRef.current = "";
    acceptedHecuRef.current = false;
    localPrePitchFailRef.current = false;
    pitchResetHandledRef.current = false;

    try {
      const res = await fetch(IDENTIFY_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vin: cleanVin,
          vin_no: cleanVin,
          stage_no: PART_SCAN_STAGE_NO,
        }),
      });

      const data = await parseJsonSafe(res, "IDENTIFY VIN API");

      if (!res.ok || !data?.success) {
        throw new Error(
          data?.message ||
            "VIN identifier not found. Please check VIN Identifier Master."
        );
      }

      const identifiedModel = data.model || {};
      const identifiedModelCode = String(
        data.modelCode || identifiedModel.model_code || ""
      )
        .trim()
        .toUpperCase();

      const identifiedIdentifier = String(
        data.identifier || identifiedModel.identifier || ""
      )
        .trim()
        .toUpperCase();

      if (!identifiedModelCode || !identifiedIdentifier) {
        throw new Error(
          "VIN identified, but model code or identifier is missing from response."
        );
      }

      setVin(cleanVin);

      setModelInfo({
        success: true,
        vin_no: data.vin || cleanVin,
        identifier: identifiedIdentifier,
        model: {
          ...identifiedModel,
          model_code: identifiedModelCode,
          identifier: identifiedIdentifier,
        },
        modelCode: identifiedModelCode,
        isModelIdentified: true,
        isBlankPitch: false,
      });

      setPartScanConfig(data.partScanConfig || null);

      setVinLoaded(true);
      setServerConnected(true);

      setValidation({
        success: true,
        finalStatus: "VIN_OK",
        message: `VIN identified as ${identifiedModelCode}. Scan HECU barcode.`,
        validationIssues: [],
        partScanConfig: data.partScanConfig || null,
        latestTorques: {},
        latestAngles: {},
        latestFinalStatus: null,
      });

      showAlert(
        "success",
        `VIN OK. Model ${identifiedModelCode} identified. Scan HECU barcode.`
      );

      setTimeout(() => {
        hecuRef.current?.focus();
        hecuRef.current?.select();
      }, 150);
    } catch (error) {
      console.error("VIN submit error:", error);

      setServerConnected(false);
      setVinLoaded(false);
      setModelInfo(null);
      setPartScanConfig(null);

      showAlert("error", error.message || "VIN identification failed");

      setValidation({
        success: false,
        finalStatus: "VIN_IDENTIFIER_NOT_FOUND",
        message: error.message || "VIN identification failed",
        validationIssues: [error.message || "VIN identification failed"],
        latestTorques: {},
        latestAngles: {},
        latestFinalStatus: null,
      });
    } finally {
      setLoading(false);
    }
  };

  const validateHecuBarcodeLocal = (barcode) => {
    const cleanBarcode = normalizeScanValue(barcode);

    if (!cleanBarcode) {
      return {
        ok: false,
        barcode: cleanBarcode,
        reason: "HECU barcode is required",
      };
    }

    if (isBlankPitchScan(cleanBarcode)) {
      return {
        ok: true,
        barcode: BLANKPITCH_TOKEN,
        reason: null,
        isBlankPitch: true,
      };
    }

    return {
      ok: true,
      barcode: cleanBarcode,
      reason: "Backend will validate model-wise regex/min/max",
    };
  };

  const validateHecuBackend = async ({ silent = false } = {}) => {
    if (!scanStartedAtRef.current) return;

    if (!silent) {
      setLoading(true);
    }

    try {
      const activeVin = currentVinRef.current || vin;
      const activeHecu = currentHecuRef.current || hecuBarcode;

      const res = await fetch(VALIDATE_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vin: activeVin,
          vin_no: activeVin,
          hecuBarcode: activeHecu,
          hecu_barcode: activeHecu,
          scanStartedAt: scanStartedAtRef.current,
          stage_no: PART_SCAN_STAGE_NO,
        }),
      });

      const data = await parseJsonSafe(res, "VALIDATE API");

      setValidation(data);
      setServerConnected(true);

      if (data.partScanConfig) {
        setPartScanConfig(data.partScanConfig);
      }

      if (data.barcodeValidation) {
        setBarcodeValidation(data.barcodeValidation);
      }

      if (
        data.finalStatus === "OK" ||
        data.finalStatus === "LOCKED_OK" ||
        data.finalStatus === "REWORK_OK" ||
        data.finalStatus === "BLANKPITCH_OK"
      ) {
        setScreenBlink(false);
        setFinalResult("PASS");

        showAlert(
          "success",
          data.finalStatus === "REWORK_OK"
            ? data.message || "REWORK PASS - HECU barcode updated successfully."
            : data.message || "PASS - All validations completed."
        );

        markFinalHandled("PASS", data, null);

        // ✅ PASS complete: block any new torque/angle display.
        disableSignalDisplay();
        clearTorqueAngleDisplay();

        clearValidationPoll();
        scheduleAutoReset();
        return;
      }

      if (
        data.finalStatus === "BARCODE_NOK" ||
        data.finalStatus === "PREPITCH_NOK"
      ) {
        setScreenBlink(true);
        setFinalResult("FAIL");
        showAlert(
          "error",
          data.message || "HECU validation incomplete / barcode NOK."
        );

        markFinalHandled(
          "FAIL",
          data,
          data.validationIssues?.join(", ") || data.message
        );

        if (data.finalStatus === "PREPITCH_NOK") {
          validationPollRef.current = setTimeout(() => {
            validateHecuBackend({ silent: true });
          }, 1000);
        } else {
          clearValidationPoll();
        }

        return;
      }

      if (data.finalStatus === "LOCKED_NOK") {
        setScreenBlink(true);
        setFinalResult("FAIL");
        showAlert("error", data.message || "LOCKED NOK");

        markFinalHandled(
          "FAIL",
          data,
          data.validationIssues?.join(", ") || data.message
        );

        clearValidationPoll();
        return;
      }

      if (data.finalStatus === "WAITING") {
        setScreenBlink(false);
        setFinalResult(null);
        showAlert(
          "warning",
          data.message ||
            "Waiting for stiffness, HECU bolt, FinalStatus, Torque1-3 and Angle1-3."
        );

        validationPollRef.current = setTimeout(() => {
          validateHecuBackend({ silent: true });
        }, 1000);

        return;
      }

      if (
        data.finalStatus === "VIN_IDENTIFIER_NOT_FOUND" ||
        data.finalStatus === "MODEL_IDENTIFIER_INVALID" ||
        data.finalStatus === "PART_CONFIG_NOT_FOUND" ||
        data.finalStatus === "VIN_REQUIRED" ||
        data.finalStatus === "HECU_REQUIRED" ||
        data.finalStatus === "ERROR"
      ) {
        setScreenBlink(true);
        setFinalResult("FAIL");
        showAlert("error", data.message || "Validation error");

        markFinalHandled(
          "FAIL",
          data,
          data.validationIssues?.join(", ") || data.message
        );

        clearValidationPoll();
        return;
      }

      showAlert("error", data.message || "Validation failed");
    } catch (error) {
      console.error("Validation API error:", error);

      setServerConnected(false);
      setScreenBlink(true);
      setFinalResult("FAIL");

      showAlert("error", "Validation server error");

      setValidation({
        success: false,
        finalStatus: "ERROR",
        message: "Validation server error",
        validationIssues: [error.message || "Validation server error"],
        lineSignals: {
          framePrePitch: prePitchValue,
          framePitch: pitchValue,
          isInterlocked,
        },
        latestTorques: latestSignalData.latestTorques,
        latestAngles: latestSignalData.latestAngles,
        latestFinalStatus: latestSignalData.latestFinalStatus,
      });
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const handleHecuSubmit = async () => {
    const cleanHecu = normalizeScanValue(hecuBarcode);

    if (isBlankPitchScan(cleanHecu)) {
      await handleBlankPitchSubmit("HECU");
      return;
    }

    if (!vinLoaded || !modelInfo || !isModelIdentified()) {
      showAlert("error", "Scan valid VIN first. Model identifier not found.");
      vinRef.current?.focus();
      return;
    }

    if (!cleanHecu) {
      showAlert("error", "Scan HECU barcode");
      hecuRef.current?.focus();
      return;
    }

    if (isPass) {
      showAlert("warning", "Already PASS. Wait for next cycle.");
      return;
    }

    clearAutoResetTimer();
    clearValidationPoll();

    currentHecuRef.current = cleanHecu;

    const localValidation = validateHecuBarcodeLocal(cleanHecu);
    setBarcodeValidation(localValidation);
    setHecuBarcode(cleanHecu);

    if (!localValidation.ok) {
      acceptedHecuRef.current = false;

      setScreenBlink(true);
      setFinalResult(null);

      setValidation({
        success: false,
        finalStatus: "BARCODE_NOK",
        message: localValidation.reason,
        publishedValue: null,
        validationIssues: [localValidation.reason],
        lineSignals: {
          framePrePitch: prePitchValue,
          framePitch: pitchValue,
          isInterlocked,
        },
        latestTorques: {},
        latestAngles: {},
        latestFinalStatus: null,
      });

      showAlert("error", `${localValidation.reason}. Scan correct HECU barcode.`);

      setTimeout(() => {
        hecuRef.current?.focus();
        hecuRef.current?.select();
      }, 100);

      return;
    }

    acceptedHecuRef.current = true;
    localPrePitchFailRef.current = false;

    // ✅ Signal cycle starts only here, after VIN + HECU barcode scan.
    scanStartedAtRef.current = new Date().toISOString();

    clearTorqueAngleDisplay();
    enableSignalDisplay();

    setValidation({
      success: true,
      finalStatus: "WAITING",
      message:
        "HECU scanned. Checking model-wise barcode rule, stiffness DB, HECU Benjo Bolt DB, ST2013/FinalStatus, ST2013/Torque1-3 and ST2013/Angle1-3.",
      validationIssues: [],
      partScanConfig,
      barcodeValidation: localValidation,
      lineSignals: {
        framePrePitch: prePitchValue,
        framePitch: pitchValue,
        isInterlocked,
      },
      latestTorques: {},
      latestAngles: {},
      latestFinalStatus: null,
    });

    showAlert(
      "success",
      "HECU scanned. Waiting for barcode, DB and MQTT validations."
    );

    await validateHecuBackend();
  };

  useEffect(() => {
    const handleLocalPrePitchFail = async () => {
      if (!vinLoaded || !modelInfo) return;
      if (Number(prePitchValue || 0) !== 1) return;
      if (Number(pitchValue || 0) === 1) return;
      if (isPass) return;
      if (localPrePitchFailRef.current) return;

      if (acceptedHecuRef.current) return;

      localPrePitchFailRef.current = true;

      const reason =
        currentHecuRef.current || hecuBarcode
          ? "Valid HECU barcode not scanned before FramePrePitch"
          : "HECU barcode not scanned before FramePrePitch";

      const failData = {
        success: true,
        finalStatus: "LOCAL_PREPITCH_NOK",
        message: reason,
        publishedValue: 0,
        validationIssues: [reason],
        lineSignals: {
          framePrePitch: prePitchValue,
          framePitch: pitchValue,
          isInterlocked,
        },
        latestTorques: latestSignalData.latestTorques,
        latestAngles: latestSignalData.latestAngles,
        latestFinalStatus: latestSignalData.latestFinalStatus,
        stiffness: null,
        benjoBolt: null,
      };

      setValidation(failData);
      setFinalResult("FAIL");
      setScreenBlink(true);
      showAlert("error", reason);

      await publishManualResult(0, reason);
      markFinalHandled("FAIL", failData, reason);
    };

    handleLocalPrePitchFail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prePitchValue, pitchValue, vinLoaded, modelInfo, isPass]);

  useEffect(() => {
    const handleFramePitchOne = async () => {
      if (Number(pitchValue || 0) !== 1) {
        pitchResetHandledRef.current = false;
        return;
      }

      if (pitchResetHandledRef.current) return;

      pitchResetHandledRef.current = true;

      clearValidationPoll();

      if (vinLoaded && !isPass) {
        const reason = "FramePITCH received before HECU validation PASS";

        const failData = {
          success: true,
          finalStatus: "FRAMEPITCH_NOK",
          message: reason,
          publishedValue: 0,
          validationIssues: [reason],
          lineSignals: {
            framePrePitch: prePitchValue,
            framePitch: pitchValue,
            isInterlocked,
          },
          latestTorques:
            validation?.latestTorques || latestSignalData.latestTorques,
          latestAngles:
            validation?.latestAngles || latestSignalData.latestAngles,
          latestFinalStatus:
            validation?.latestFinalStatus || latestSignalData.latestFinalStatus,
          stiffness: validation?.stiffness || null,
          benjoBolt: validation?.benjoBolt || null,
        };

        setValidation(failData);
        setFinalResult("FAIL");
        setScreenBlink(true);
        showAlert("error", reason);

        await publishManualResult(0, reason);
        markFinalHandled("FAIL", failData, reason);
      }

      // ✅ Important:
      // No reset here. Reset/display clear is controlled by fresh FinalStatus
      // after VIN + HECU scan.
    };

    handleFramePitchOne();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pitchValue]);

  const statusColor = () => {
    if (isPass) return "#00ff66";
    if (isFail) return "#ff0033";
    return "#38bdf8";
  };

  const renderValidationList = () => {
    const issues = validation?.validationIssues || [];

    if (issues.length === 0) {
      return <div style={ui.okText}>No validation issues</div>;
    }

    return issues.map((item, index) => (
      <div key={index} style={ui.errorText}>
        {index + 1}. {item}
      </div>
    ));
  };

  const renderStiffnessRows = () => {
    if (!validation?.stiffness?.rows?.length) {
      return <div style={ui.muted}>Waiting / Not available</div>;
    }

    return validation.stiffness.rows.map((row, index) => {
      const result = String(row.result_text || "").trim().toUpperCase();
      const ok = result === "OK";

      return (
        <div key={row.station_no || index} style={ui.dataLine}>
          <span>Station {row.station_no || "-"}</span>
          <strong style={{ color: ok ? "#00ff66" : "#ff0033" }}>
            {row.result_text || "-"}
          </strong>
        </div>
      );
    });
  };

  const renderBenjoRows = () => {
    if (!validation?.benjoBolt?.rows?.length) {
      return <div style={ui.muted}>Waiting / Not available</div>;
    }

    return validation.benjoBolt.rows.map((row, index) => {
      const result = String(row.overall_status || row.result_text || "")
        .trim()
        .toUpperCase();

      const ok = result === "OK";

      return (
        <div key={row.gun_no || index} style={ui.dataLine}>
          <span>Gun {row.gun_no || "-"}</span>
          <strong style={{ color: ok ? "#00ff66" : "#ff0033" }}>
            {row.overall_status || row.result_text || "-"}
          </strong>
        </div>
      );
    });
  };

  const rule = getBarcodeRule();

  return (
    <>
      <style>
        {`
          @keyframes blinkScreenRed {
            0% { background: #0b1220; }
            50% { background: #2a0008; box-shadow: inset 0 0 70px rgba(255,0,51,0.7); }
            100% { background: #0b1220; }
          }

          @media (max-width: 1200px) {
            .hecu-main-grid {
              grid-template-columns: 1fr !important;
            }
            .hecu-bottom-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            }
          }

          @media (max-width: 700px) {
            .hecu-bottom-grid {
              grid-template-columns: 1fr !important;
            }
          }
        `}
      </style>

      <div
        style={{
          ...ui.root,
          animation: screenBlink ? "blinkScreenRed 0.9s infinite" : "none",
        }}
      >
        <div style={ui.header}>
          <div style={ui.logoBox}>
  <span style={{ color: "#ef4444" }}>O</span>
  <span style={{ color: "#ffffff" }}>perate</span>
  <span style={{ color: "#ef4444" }}>X</span>
</div>

          <div style={ui.headerTitle}>
            HECU SCANNING
          </div>

          <div style={ui.stageBox}>STAGE {PART_SCAN_STAGE_NO}</div>
        </div>

        <div style={ui.masterBox}>
          <div className="hecu-main-grid" style={ui.mainGrid}>
            <div style={ui.leftPanel}>
              <label style={ui.label}>SCAN VIN</label>

              <input
                ref={vinRef}
                value={vin}
                disabled={loading || isPass}
                onChange={(e) => setVin(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleVinSubmit();
                }}
                placeholder="Scan VIN"
                style={ui.input}
              />

              <button
                disabled={loading || isPass}
                onClick={handleVinSubmit}
                style={ui.button}
              >
                {loading ? "PROCESSING..." : "LOAD VIN"}
              </button>

              <label style={{ ...ui.label, marginTop: 25 }}>
                SCAN HECU BARCODE
              </label>

              <input
                ref={hecuRef}
                value={hecuBarcode}
                disabled={loading || isPass}
                onChange={(e) => setHecuBarcode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleHecuSubmit();
                }}
                placeholder="Scan HECU Barcode"
                style={ui.input}
              />

              <button
                disabled={loading || isPass}
                onClick={handleHecuSubmit}
                style={{ ...ui.button, background: "#f59e0b" }}
              >
                VALIDATE HECU
              </button>

              <button onClick={resetCurrentCycle} style={ui.resetButton}>
                RESET
              </button>
            </div>

            <div style={ui.centerPanel}>
              <div style={ui.finalText}>FINAL RESULT</div>

              <div
                style={{
                  ...ui.finalResult,
                  color: statusColor(),
                  textShadow: isPass
                    ? "0 0 35px #00ff66"
                    : isFail
                    ? "0 0 35px #ff0033"
                    : "0 0 20px #38bdf8",
                }}
              >
                {finalResult || "-"}
              </div>

              <div
                style={{
                  ...ui.alertBox,
                  borderColor:
                    alert.type === "error"
                      ? "#ff0033"
                      : alert.type === "success"
                      ? "#00ff66"
                      : alert.type === "warning"
                      ? "#facc15"
                      : "#38bdf8",
                  color:
                    alert.type === "error"
                      ? "#ff4d4f"
                      : alert.type === "success"
                      ? "#00ff66"
                      : alert.type === "warning"
                      ? "#facc15"
                      : "#e5e7eb",
                }}
              >
                {alert.message}
              </div>

              <div style={ui.signalGrid}>
                <div style={ui.signalBox}>
                  <div style={ui.signalLabel}>FramePrePitch</div>
                  <div style={ui.signalValue}>{prePitchValue}</div>
                </div>

                <div style={ui.signalBox}>
                  <div style={ui.signalLabel}>FramePITCH</div>
                  <div style={ui.signalValue}>{pitchValue}</div>
                </div>

                <div style={ui.signalBox}>
                  <div style={ui.signalLabel}>Published</div>
                  <div style={ui.signalValue}>
                    {validation?.publishedValue ?? "-"}
                  </div>
                </div>
              </div>
            </div>

            <div style={ui.rightPanel}>
              <div style={ui.infoRow}>
                <span>VIN:</span>
                <strong>{vin || "-"}</strong>
              </div>

              <div style={ui.infoRow}>
                <span>Identifier:</span>
                <strong>{modelInfo?.identifier || "-"}</strong>
              </div>

              <div style={ui.infoRow}>
                <span>Model:</span>
                <strong>{modelInfo?.model?.model_name || "-"}</strong>
              </div>

              <div style={ui.infoRow}>
                <span>Model Code:</span>
                <strong>{getActiveModelCode() || "-"}</strong>
              </div>

              <div style={ui.infoRow}>
                <span>Identifier Match:</span>
                <strong>{isModelIdentified() ? "YES" : "NO"}</strong>
              </div>

              <div style={ui.infoRow}>
                <span>Part:</span>
                <strong>{partScanConfig?.part?.part_no || "-"}</strong>
              </div>

              <div style={ui.infoRow}>
                <span>Min / Max:</span>
                <strong>
                  {rule?.min_len ?? "-"} / {rule?.max_len ?? "-"}
                </strong>
              </div>

              <div style={ui.infoRow}>
                <span>HECU Barcode:</span>
                <strong style={{ wordBreak: "break-all" }}>
                  {hecuBarcode || "-"}
                </strong>
              </div>

              {validation?.isRework && (
                <>
                  <div style={ui.infoRow}>
                    <span>Rework:</span>
                    <strong style={{ color: "#facc15" }}>
                      {validation?.reworkStatus || "REWORK"}
                    </strong>
                  </div>

                  <div style={ui.infoRow}>
                    <span>Old HECU:</span>
                    <strong style={{ wordBreak: "break-all", color: "#ffb020" }}>
                      {validation?.previousHecuBarcode || "-"}
                    </strong>
                  </div>

                  <div style={ui.infoRow}>
                    <span>New HECU:</span>
                    <strong style={{ wordBreak: "break-all", color: "#00ff66" }}>
                      {validation?.newHecuBarcode || hecuBarcode || "-"}
                    </strong>
                  </div>
                </>
              )}

              <div style={ui.infoRow}>
                <span>Barcode:</span>
                <strong>
                  {barcodeValidation
                    ? barcodeValidation.ok
                      ? "OK"
                      : "NOK"
                    : "-"}
                </strong>
              </div>
            </div>
          </div>

          <div className="hecu-bottom-grid" style={ui.bottomGrid}>
            <div style={ui.card}>
              <h4 style={ui.cardTitle}>Barcode Rule</h4>
              <div style={ui.dataLine}>
                <span>Part Name</span>
                <strong>{partScanConfig?.part?.part_name || "-"}</strong>
              </div>
              <div style={ui.dataLine}>
                <span>Part No</span>
                <strong>{partScanConfig?.part?.part_no || "-"}</strong>
              </div>
              <div style={ui.ruleText}>
                {rule?.regex_pattern || "Regex not configured"}
              </div>
            </div>

            <div style={ui.card}>
              <h4 style={ui.cardTitle}>Stiffness Testing </h4>
              {renderStiffnessRows()}
            </div>

            <div style={ui.card}>
              <h4 style={ui.cardTitle}>HECU Benjo Bolt </h4>
              {renderBenjoRows()}
            </div>

            <div style={ui.card}>
              <h4 style={ui.cardTitle}>HECU Torque</h4>

              {[1, 2, 3].map((no) => (
                <div key={`torque-${no}`} style={ui.dataLine}>
                  <span>Torque{no}</span>
                  <strong style={{ fontSize: 22, color: "#38bdf8" }}>
                    {displayTorque(no)}
                  </strong>
                </div>
              ))}

              {/* <div style={{ ...ui.muted, marginTop: 10 }}>
                {isSignalDisplayActive()
                  ? "Active after VIN + HECU scan"
                  : "Waiting for VIN + HECU scan"}
              </div> */}
            </div>

            <div style={ui.card}>
              <h4 style={ui.cardTitle}>HECU Angle</h4>

              {[1, 2, 3].map((no) => (
                <div key={`angle-${no}`} style={ui.dataLine}>
                  <span>Angle{no}</span>
                  <strong style={{ fontSize: 22, color: "#facc15" }}>
                    {displayAngle(no)}
                  </strong>
                </div>
              ))}

              <div style={{ ...ui.muted, marginTop: 10 }}>
                FinalStatus: {displayFinalStatus()}
              </div>
            </div>

            <div style={{ ...ui.card, ...ui.statusCard }}>
              <h4 style={ui.cardTitle}>Status</h4>
              <div style={ui.statusScroll}>{renderValidationList()}</div>
            </div>
          </div>
                </div>

        <div style={ui.footer}>
          <span>Powered by</span>

          <span style={ui.footerBrand}>
            <span style={{ color: "#ef4444" }}>O</span>
            <span>perate</span>
            <span style={{ color: "#ef4444" }}>X</span>
          </span>

      

          <span style={ui.footerCompany}>
            Thetavega 
          </span>
        </div>
      </div>
    </>
  );
};

const ui = {
  root: {
    minHeight: "100vh",
    width: "100%",
    background: "#0b1220",
    color: "#e5e7eb",
    padding: 16,
    overflowX: "hidden",
    fontFamily:
      "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  header: {
    display: "grid",
    gridTemplateColumns: "190px 1fr 150px",
    alignItems: "center",
    gap: 14,
    marginBottom: 14,
  },
  logoBox: {
    height: 52,
    fontSize: '30px',
    borderRadius: 14,
    border: "1px solid rgba(56,189,248,0.35)",
    background: "linear-gradient(135deg, #0f172a, #111827)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 900,
    letterSpacing: 1.6,
    color: "#38bdf8",
    boxShadow: "0 16px 40px rgba(0,0,0,0.28)",
  },
  headerTitle: {
    height: 52,
    borderRadius: 14,
    border: "1px solid rgba(148,163,184,0.22)",
    background: "rgba(15,23,42,0.92)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    fontSize: 20,
    fontWeight: 900,
    letterSpacing: 1,
    color: "#f8fafc",
  },
  stageBox: {
    height: 52,
    borderRadius: 14,
    border: "1px solid rgba(250,204,21,0.35)",
    background: "rgba(120,53,15,0.18)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 900,
    color: "#facc15",
  },
  masterBox: {
    borderRadius: 20,
    border: "1px solid rgba(148,163,184,0.18)",
    background:
      "linear-gradient(180deg, rgba(15,23,42,0.94), rgba(2,6,23,0.94))",
    padding: 14,
    boxShadow: "0 22px 60px rgba(0,0,0,0.32)",
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "340px minmax(360px, 1fr) 390px",
    gap: 14,
    marginBottom: 14,
    alignItems: "stretch",
  },
  leftPanel: {
    borderRadius: 18,
    border: "1px solid rgba(148,163,184,0.2)",
    background: "rgba(15,23,42,0.82)",
    padding: 18,
  },
  centerPanel: {
    borderRadius: 18,
    border: "1px solid rgba(148,163,184,0.2)",
    background:
      "radial-gradient(circle at top, rgba(56,189,248,0.11), rgba(15,23,42,0.82) 48%)",
    padding: 18,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 320,
  },
  rightPanel: {
    borderRadius: 18,
    border: "1px solid rgba(148,163,184,0.2)",
    background: "rgba(15,23,42,0.82)",
    padding: 18,
  },
  label: {
    display: "block",
    color: "#93c5fd",
    fontWeight: 900,
    fontSize: 13,
    letterSpacing: 0.9,
    marginBottom: 8,
  },
  input: {
    width: "100%",
    height: 48,
    borderRadius: 12,
    border: "1px solid rgba(148,163,184,0.28)",
    background: "#020617",
    color: "#f8fafc",
    padding: "0 14px",
    fontSize: 16,
    fontWeight: 700,
    outline: "none",
    marginBottom: 12,
  },
  button: {
    width: "100%",
    height: 46,
    borderRadius: 12,
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontWeight: 900,
    letterSpacing: 0.6,
    cursor: "pointer",
    marginBottom: 10,
    boxShadow: "0 12px 25px rgba(37,99,235,0.22)",
  },
  resetButton: {
    width: "100%",
    height: 44,
    borderRadius: 12,
    border: "1px solid rgba(248,113,113,0.36)",
    background: "rgba(127,29,29,0.38)",
    color: "#fecaca",
    fontWeight: 900,
    cursor: "pointer",
  },
  finalText: {
    fontSize: 18,
    fontWeight: 900,
    color: "#cbd5e1",
    letterSpacing: 1,
    marginBottom: 8,
  },
  finalResult: {
    fontSize: 92,
    lineHeight: 1,
    fontWeight: 1000,
    letterSpacing: 2,
    marginBottom: 18,
  },
  alertBox: {
    width: "100%",
    minHeight: 48,
    maxHeight: 76,
    overflowY: "auto",
    borderRadius: 14,
    border: "1px solid #38bdf8",
    background: "rgba(2,6,23,0.7)",
    padding: "12px 14px",
    fontWeight: 800,
    textAlign: "center",
    marginBottom: 14,
  },
  signalGrid: {
    width: "100%",
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 10,
  },
  signalBox: {
    borderRadius: 14,
    border: "1px solid rgba(148,163,184,0.18)",
    background: "rgba(15,23,42,0.78)",
    padding: 12,
    textAlign: "center",
  },
  signalLabel: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: 800,
    marginBottom: 4,
  },
  signalValue: {
    fontSize: 26,
    fontWeight: 1000,
    color: "#38bdf8",
  },
  infoRow: {
    display: "grid",
    gridTemplateColumns: "130px 1fr",
    gap: 10,
    alignItems: "start",
    padding: "9px 0",
    borderBottom: "1px solid rgba(148,163,184,0.12)",
    fontSize: 14,
  },
  bottomGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
    gap: 14,
    alignItems: "stretch",
  },
  card: {
    borderRadius: 18,
    border: "1px solid rgba(148,163,184,0.2)",
    background: "rgba(15,23,42,0.86)",
    padding: 16,
    minHeight: 218,
    maxHeight: 238,
    overflow: "hidden",
    boxShadow: "0 12px 30px rgba(0,0,0,0.22)",
  },
  statusCard: {
    display: "flex",
    flexDirection: "column",
  },
  statusScroll: {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    paddingRight: 6,
  },
  cardTitle: {
    color: "#e5e7eb",
    fontSize: 16,
    fontWeight: 900,
    margin: "0 0 12px 0",
  },
  dataLine: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "7px 0",
    borderBottom: "1px solid rgba(148,163,184,0.1)",
    color: "#cbd5e1",
    fontSize: 14,
  },
  ruleText: {
    color: "#93c5fd",
    background: "rgba(2,6,23,0.65)",
    border: "1px solid rgba(56,189,248,0.15)",
    borderRadius: 12,
    padding: 10,
    fontSize: 12,
    lineHeight: 1.45,
    wordBreak: "break-all",
    maxHeight: 100,
    overflowY: "auto",
  },
  muted: {
    color: "#94a3b8",
    fontSize: 13,
    fontWeight: 700,
  },
  okText: {
    color: "#00ff66",
    fontWeight: 900,
    fontSize: 14,
    lineHeight: 1.5,
  },
  errorText: {
    color: "#ff4d4f",
    fontWeight: 800,
    fontSize: 13,
    lineHeight: 1.45,
    marginBottom: 8,
    wordBreak: "break-word",
  },
  footer: {
  width: "100%",
  minHeight: 42,
  marginTop: 14,
  padding: "10px 16px",
  borderRadius: 14,
  border: "1px solid rgba(148,163,184,0.18)",
  background: "rgba(15,23,42,0.88)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  color: "#94a3b8",
  fontSize: 18,
  fontWeight: 700,
  letterSpacing: 0.4,
  boxShadow: "0 10px 28px rgba(0,0,0,0.2)",
},

footerBrand: {
  color: "#ffffff",
  fontSize: 18,
  fontWeight: 900,
  letterSpacing: 0.8,
},


footerCompany: {
  color: "#e2e8f0",
  fontSize: 18,
  fontWeight: 900,
  letterSpacing: 0.8,
},
};

export default HECUSCANScreen;
