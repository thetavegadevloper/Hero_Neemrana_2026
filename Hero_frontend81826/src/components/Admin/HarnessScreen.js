
// // HarnessScanScreen.jsx
// import React, { useState, useRef, useEffect } from "react";
// import axios from "axios";
// import API_BASE_URL from "../../config";

// const HarnessScanScreen = () => {
//   const [vinNo, setVinNo] = useState("");
//   const [barcode, setBarcode] = useState("");
//   const [vinData, setVinData] = useState(null);
//   const [requirements, setRequirements] = useState([]);
//   const [selectedRequirement, setSelectedRequirement] = useState(null);
//   const [existingScan, setExistingScan] = useState(null);
//   const [message, setMessage] = useState("");
//   const [status, setStatus] = useState("");
//   const [loadingVin, setLoadingVin] = useState(false);
//   const [loadingScan, setLoadingScan] = useState(false);

//   const vinInputRef = useRef(null);
//   const barcodeInputRef = useRef(null);



//   const focusVinInput = (selectText = false) => {
//     setTimeout(() => {
//       if (vinInputRef.current) {
//         vinInputRef.current.focus();

//         if (selectText) {
//           vinInputRef.current.select();
//         }
//       }
//     }, 120);
//   };

//   const focusBarcodeInput = (selectText = false) => {
//     setTimeout(() => {
//       if (barcodeInputRef.current) {
//         barcodeInputRef.current.focus();

//         if (selectText) {
//           barcodeInputRef.current.select();
//         }
//       }
//     }, 120);
//   };

//   useEffect(() => {
//     focusVinInput();
//   }, []);

//   const getExistingScanBarcode = (scan) => {
//     if (!scan) return "";

//     return (
//       scan.barcode_value ||
//       scan.scanned_barcode ||
//       scan.payload?.scanned_barcode ||
//       scan.payload?.barcode_value ||
//       ""
//     );
//   };

//   const formatDateTime = (value) => {
//     if (!value) return "-";

//     const date = new Date(value);

//     if (Number.isNaN(date.getTime())) return String(value);

//     return date.toLocaleString("en-IN", {
//       day: "2-digit",
//       month: "2-digit",
//       year: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//       second: "2-digit",
//       hour12: true,
//     });
//   };

//   const validateVin = async () => {
//     if (!vinNo.trim()) {
//       setStatus("NOK");
//       setMessage("Please scan VIN / BLANKPITCH");
//       focusVinInput(true);
//       return;
//     }

//     try {
//       setLoadingVin(true);
//       setMessage("");
//       setStatus("");
//       setVinData(null);
//       setRequirements([]);
//       setSelectedRequirement(null);
//       setExistingScan(null);
//       setBarcode("");

//       const vinRes = await axios.post(
//         `${API_BASE_URL}/api/harness-scan/validate-vin`,
//         { vin_no: vinNo }
//       );

//       setVinData(vinRes.data);

//       // ✅ BLANKPITCH CASE
//       // Backend publishes ST2011_StageBypass = 1.
//       // Frontend shows STAGE BYPASSED and stops barcode flow.
//       if (vinRes.data?.isBlankPitch) {
//         setStatus("STAGE BYPASSED");
//         setMessage(
//           vinRes.data.message ||
//             "BLANKPITCH accepted. Stage bypassed successfully."
//         );
//         setRequirements([]);
//         setSelectedRequirement(null);
//         setExistingScan(null);
//         setBarcode("");

//         // BLANKPITCH ke baad next VIN scan direct ho sake
//         focusVinInput(true);
//         return;
//       }

//       const reqRes = await axios.post(
//         `${API_BASE_URL}/api/harness-scan/requirements`,
//         { vin_no: vinNo }
//       );

//       const reqList = reqRes.data.requirements || [];
//       const alreadyScanned = Boolean(
//         reqRes.data.alreadyScanned && reqRes.data.existingScan
//       );
//       const dbScan = reqRes.data.existingScan || null;
//       const dbBarcode = getExistingScanBarcode(dbScan);

//       setRequirements(reqList);
//       setExistingScan(dbScan);

//       // Auto select first requirement because model will have only one option
//       if (reqList.length > 0) {
//         setSelectedRequirement(reqList[0]);

//         if (alreadyScanned) {
//           setBarcode(dbBarcode);
//           setStatus("ALREADY SCANNED");
//           setMessage(
//             `Harness already scanned. Barcode fetched : ${
//               dbBarcode || "-"
//             }`
//           );

//           // Already scanned VIN ke baad next VIN direct scan kar sake
//           focusVinInput(true);
//           return;
//         }

//         setStatus("OK");
//         setMessage(
//           vinRes.data.message ||
//             `VIN accepted. ${reqList[0].part_name || "Requirement"} auto loaded.`
//         );

//         // VIN OK ke baad barcode textbox direct active
//         focusBarcodeInput();
//       } else {
//         setSelectedRequirement(null);
//         setStatus("NOK");
//         setMessage("VIN accepted, but barcode requirement not configured.");
//         focusVinInput(true);
//       }
//     } catch (err) {
//       setStatus("NOK");
//       setMessage(err.response?.data?.message || "VIN validation failed");
//       focusVinInput(true);
//     } finally {
//       setLoadingVin(false);
//     }
//   };

//   const scanHarness = async () => {
//     if (vinData?.isBlankPitch) {
//       setStatus("STAGE BYPASSED");
//       setMessage("BLANKPITCH accepted. Stage is already bypassed.");
//       focusVinInput(true);
//       return;
//     }

//     if (existingScan) {
//       const dbBarcode = getExistingScanBarcode(existingScan);
//       setBarcode(dbBarcode);
//       setStatus("ALREADY SCANNED");
//       setMessage(
//         `Harness already scanned. Barcode fetched : ${
//           dbBarcode || "-"
//         }`
//       );
//       focusVinInput(true);
//       return;
//     }

//     if (!selectedRequirement) {
//       setStatus("NOK");
//       setMessage("Barcode requirement not loaded for this VIN / model");
//       focusVinInput(true);
//       return;
//     }

//     if (!barcode.trim()) {
//       setStatus("NOK");
//       setMessage("Please scan harness barcode");
//       focusBarcodeInput();
//       return;
//     }

//     try {
//       setLoadingScan(true);
//       setMessage("");
//       setStatus("");

//       const res = await axios.post(
//         `${API_BASE_URL}/api/harness-scan/validate-harness`,
//         {
//           vin_no: vinNo,
//           barcode_value: barcode,
//           requirement_id: selectedRequirement.requirement_id,

//           // Added for backend save
//           line_status: "INTERLOCK",
//           route_step_id: selectedRequirement.route_step_id,
//           part_id: selectedRequirement.part_id,
//           stage_no: selectedRequirement.stage_no,
//           model_code: vinData?.model_code || null,
//         }
//       );

//       setStatus(res.data.result || "OK");

//       setMessage(
//         res.data.saved
//           ? res.data.message || "Harness barcode saved in t_part_scan"
//           : res.data.message || "Harness barcode validated"
//       );

//       setBarcode("");

//       // Barcode scan ke baad next scan ke liye barcode box active hi rahega
//       focusBarcodeInput();
//     } catch (err) {
//       setStatus("NOK");
//       setMessage(
//         err.response?.data?.message ||
//           "Harness scan failed / data not saved in t_part_scan"
//       );

//       // Invalid barcode ke baad mouse click ki need nahi
//       focusBarcodeInput(true);
//     } finally {
//       setLoadingScan(false);
//     }
//   };

//   const resetScreen = () => {
//     setVinNo("");
//     setBarcode("");
//     setVinData(null);
//     setRequirements([]);
//     setSelectedRequirement(null);
//     setExistingScan(null);
//     setMessage("");
//     setStatus("");

//     // Reset ke baad VIN scan direct ready
//     focusVinInput();
//   };

//   const isBypassed = status === "STAGE BYPASSED" || status === "BYPASSED";

//   const isAlreadyScanned = Boolean(existingScan) || status === "ALREADY SCANNED";
//   const existingScanBarcode = getExistingScanBarcode(existingScan);

//   const resultClass =
//   status === "OK"
//     ? "result-ok"
//     : status === "NOK" || isAlreadyScanned
//     ? "result-nok"
//     : isBypassed
//     ? "result-bypassed"
//     : "";

//   return (
//     <div className="harness-page">
//       <style>{`
//         :root {
//           --op-bg: #070b14;
//           --op-panel: #101827;
//           --op-panel-soft: #131e31;
//           --op-panel-dark: #090f1d;
//           --op-border: rgba(148, 163, 184, 0.18);
//           --op-border-bright: rgba(56, 189, 248, 0.42);
//           --op-text: #f8fafc;
//           --op-muted: #94a3b8;
//           --op-blue: #38bdf8;
//           --op-blue-dark: #2563eb;
//           --op-orange: #f59e0b;
//           --op-red: #ef4444;
//           --op-green: #22c55e;
//         }

//         .harness-page {
//           min-height: 100vh;
//           width: 100%;
//           background:
//             radial-gradient(circle at 12% 10%, rgba(56, 189, 248, 0.16), transparent 32%),
//             radial-gradient(circle at 88% 18%, rgba(245, 158, 11, 0.14), transparent 28%),
//             radial-gradient(circle at 50% 100%, rgba(37, 99, 235, 0.16), transparent 35%),
//             linear-gradient(135deg, #050816 0%, #0b1120 48%, #080b13 100%);
//           padding: 12px;
//           font-family: Montserrat, Arial, sans-serif;
//           color: var(--op-text);
//           overflow-x: hidden;
//           font-size: 16px;
//         }

//         .op-shell {
//           width: 100%;
//           max-width: 1920px;
//           margin: 0 auto;
//         }

//         .op-topbar {
//           min-height: 68px;
//           background: linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(20, 31, 50, 0.96));
//           border: 1px solid rgba(148, 163, 184, 0.25);
//           border-radius: 20px;
//           box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           gap: 16px;
//           padding: 14px 20px;
//           position: sticky;
//           top: 10px;
//           z-index: 20;
//           backdrop-filter: blur(16px);
//         }

//         .brand {
//           color: #f59e0b;
//           font-size: 21px;
//           font-weight: 950;
//           letter-spacing: 2.5px;
//           white-space: nowrap;
//         }

//         .top-title {
//           text-align: center;
//           font-size: clamp(18px, 1.6vw, 28px);
//           font-weight: 950;
//           letter-spacing: 1px;
//           color: #f8fafc;
//           text-transform: uppercase;
//           text-shadow: 0 0 18px rgba(56, 189, 248, 0.25);
//         }

//         .stage-pill {
//           min-width: 140px;
//           text-align: center;
//           border-radius: 14px;
//           padding: 12px 18px;
//           font-size: 15px;
//           font-weight: 950;
//           color: #facc15;
//           background: linear-gradient(135deg, rgba(245, 158, 11, 0.18), rgba(245, 158, 11, 0.06));
//           border: 1px solid rgba(245, 158, 11, 0.52);
//           box-shadow: inset 0 0 20px rgba(245, 158, 11, 0.08);
//           white-space: nowrap;
//         }

//         .op-grid {
//           display: grid;
//           grid-template-columns: 340px minmax(420px, 1fr) 360px;
//           gap: 14px;
//           margin-top: 14px;
//         }

//         .glass-card {
//           background:
//             linear-gradient(145deg, rgba(16, 24, 39, 0.94), rgba(13, 20, 34, 0.94));
//           border: 1px solid var(--op-border);
//           border-radius: 22px;
//           box-shadow:
//             0 22px 60px rgba(0, 0, 0, 0.34),
//             inset 0 1px 0 rgba(255, 255, 255, 0.04);
//           position: relative;
//           overflow: hidden;
//         }

//         .glass-card::before {
//           content: "";
//           position: absolute;
//           inset: 0;
//           background:
//             radial-gradient(circle at top left, rgba(56, 189, 248, 0.08), transparent 34%),
//             radial-gradient(circle at bottom right, rgba(245, 158, 11, 0.06), transparent 32%);
//           pointer-events: none;
//         }

//         .card-inner {
//           position: relative;
//           z-index: 1;
//           padding: 20px;
//         }

//         .scan-card,
//         .main-result-card,
//         .details-card {
//           min-height: 418px;
//         }

//         .main-result-card {
//           display: flex;
//           flex-direction: column;
//         }

//         .section-label {
//           color: #c7d2fe;
//           font-size: 15px;
//           font-weight: 900;
//           letter-spacing: 0.8px;
//           text-transform: uppercase;
//           margin-bottom: 10px;
//         }

//         .scan-input {
//           height: 52px;
//           width: 100%;
//           border-radius: 14px;
//           border: 1px solid rgba(148, 163, 184, 0.24);
//           background: rgba(3, 7, 18, 0.72);
//           color: #f8fafc;
//           padding: 0 16px;
//           font-size: 17px;
//           font-weight: 850;
//           outline: none;
//           transition: all 0.22s ease;
//           box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.4);
//         }

//         .scan-input::placeholder {
//           color: rgba(148, 163, 184, 0.72);
//         }

//         .scan-input:focus {
//           border-color: rgba(56, 189, 248, 0.78);
//           box-shadow:
//             0 0 0 4px rgba(56, 189, 248, 0.11),
//             0 0 28px rgba(56, 189, 248, 0.16);
//           background: rgba(2, 6, 23, 0.92);
//         }

//         .scan-input:disabled {
//           opacity: 0.55;
//           cursor: not-allowed;
//         }

//         .action-btn {
//           width: 100%;
//           height: 54px;
//           border-radius: 14px;
//           border: none;
//           color: white;
//           font-size: 16px;
//           font-weight: 950;
//           letter-spacing: 0.4px;
//           text-transform: uppercase;
//           transition: all 0.22s ease;
//           position: relative;
//           overflow: hidden;
//         }

//         .action-btn::after {
//           content: "";
//           position: absolute;
//           inset: 0;
//           transform: translateX(-100%);
//           background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
//           transition: 0.5s;
//         }

//         .action-btn:hover::after {
//           transform: translateX(100%);
//         }

//         .action-btn:hover {
//           transform: translateY(-1px);
//         }

//         .action-btn:disabled {
//           opacity: 0.55;
//           cursor: not-allowed;
//           transform: none;
//         }

//         .btn-blue {
//           background: linear-gradient(135deg, #2563eb, #38bdf8);
//           box-shadow: 0 14px 28px rgba(37, 99, 235, 0.28);
//         }

//         .btn-orange {
//           background: linear-gradient(135deg, #f59e0b, #f97316);
//           box-shadow: 0 14px 28px rgba(245, 158, 11, 0.25);
//         }

//         .btn-reset {
//           background: linear-gradient(135deg, rgba(239, 68, 68, 0.25), rgba(244, 63, 94, 0.16));
//           border: 1px solid rgba(248, 113, 113, 0.42);
//           box-shadow: none;
//         }

//         .field-block {
//           margin-bottom: 22px;
//         }

//         .result-title {
//           text-align: center;
//           margin-top: 28px;
//           color: #dbeafe;
//           font-size: 25px;
//           font-weight: 950;
//           letter-spacing: 1.2px;
//           text-transform: uppercase;
//         }

//         .result-display {
//           flex: 1;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           flex-direction: column;
//           padding: 24px 20px;
//         }

//         .result-badge {
//           min-width: 180px;
//           min-height: 86px;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           border-radius: 22px;
//           font-size: clamp(32px, 4vw, 62px);
//           font-weight: 1000;
//           letter-spacing: 2px;
//           color: #e0f2fe;
//           background: rgba(2, 6, 23, 0.55);
//           border: 1px solid rgba(56, 189, 248, 0.32);
//           box-shadow:
//             inset 0 0 24px rgba(56, 189, 248, 0.08),
//             0 0 34px rgba(56, 189, 248, 0.12);
//         }

//         .result-badge.result-ok {
//           color: #bbf7d0;
//           border-color: rgba(34, 197, 94, 0.55);
//           background: rgba(20, 83, 45, 0.25);
//           box-shadow: 0 0 38px rgba(34, 197, 94, 0.18);
//         }

//         .result-badge.result-nok {
//           color: #fecaca;
//           border-color: rgba(239, 68, 68, 0.62);
//           background: rgba(127, 29, 29, 0.25);
//           box-shadow: 0 0 38px rgba(239, 68, 68, 0.2);
//         }

//         .result-badge.result-bypassed {
//           color: #fde68a;
//           border-color: rgba(245, 158, 11, 0.72);
//           background: rgba(120, 53, 15, 0.32);
//           box-shadow: 0 0 42px rgba(245, 158, 11, 0.22);
//           font-size: clamp(24px, 3vw, 46px);
//           text-align: center;
//           padding: 12px 22px;
//         }

//         .message-strip {
//           width: 100%;
//           min-height: 60px;
//           border-radius: 16px;
//           border: 1px solid var(--op-border-bright);
//           background: rgba(2, 6, 23, 0.66);
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           text-align: center;
//           padding: 12px 18px;
//           font-size: 16px;
//           font-weight: 850;
//           color: #f8fafc;
//           box-shadow: inset 0 0 30px rgba(56, 189, 248, 0.05);
//         }

//         .message-strip.ok {
//           border-color: rgba(34, 197, 94, 0.55);
//           color: #bbf7d0;
//         }

//         .message-strip.nok {
//           border-color: rgba(239, 68, 68, 0.58);
//           color: #fecaca;
//         }

//         .message-strip.bypassed {
//           border-color: rgba(245, 158, 11, 0.62);
//           color: #fde68a;
//         }

//         .metric-grid {
//           display: grid;
//           grid-template-columns: repeat(3, 1fr);
//           gap: 10px;
//           margin-top: 16px;
//         }

//         .metric-box {
//           border-radius: 14px;
//           padding: 14px 12px;
//           background: rgba(3, 7, 18, 0.56);
//           border: 1px solid rgba(148, 163, 184, 0.16);
//           text-align: center;
//         }

//         .metric-label {
//           color: #93c5fd;
//           font-size: 13px;
//           font-weight: 850;
//           margin-bottom: 8px;
//         }

//         .metric-value {
//           font-size: 26px;
//           font-weight: 1000;
//           color: #fff;
//         }

//         .details-row {
//           display: grid;
//           grid-template-columns: 125px 1fr;
//           gap: 12px;
//           padding: 12px 0;
//           border-bottom: 1px solid rgba(148, 163, 184, 0.16);
//           align-items: center;
//         }

//         .details-key {
//           color: #dbeafe;
//           font-size: 15px;
//           font-weight: 850;
//         }

//         .details-value {
//           color: #f8fafc;
//           font-size: 15px;
//           font-weight: 900;
//           text-align: right;
//           word-break: break-word;
//         }

//         .details-value.muted {
//           color: var(--op-muted);
//         }

//         .bottom-grid {
//           display: grid;
//           grid-template-columns: repeat(4, minmax(260px, 1fr));
//           gap: 14px;
//           margin-top: 14px;
//         }

//         .info-card {
//           min-height: 178px;
//         }

//         .info-title {
//           color: #dbeafe;
//           font-size: 16px;
//           font-weight: 950;
//           margin-bottom: 16px;
//         }

//         .mini-row {
//           display: flex;
//           justify-content: space-between;
//           align-items: flex-start;
//           gap: 12px;
//           padding: 10px 0;
//           border-bottom: 1px solid rgba(148, 163, 184, 0.12);
//         }

//         .mini-key {
//           color: #f8fafc;
//           font-size: 15px;
//           font-weight: 750;
//         }

//         .mini-val {
//           color: #f8fafc;
//           font-size: 15px;
//           font-weight: 900;
//           text-align: right;
//           word-break: break-word;
//         }

//         .regex-chip {
//           margin-top: 12px;
//           border-radius: 13px;
//           padding: 12px 14px;
//           font-size: 14px;
//           font-weight: 800;
//           color: #facc15;
//           background: rgba(245, 158, 11, 0.1);
//           border: 1px solid rgba(245, 158, 11, 0.32);
//           word-break: break-all;
//           font-family: Consolas, monospace;
//         }

//         .status-pill {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           min-height: 32px;
//           padding: 7px 13px;
//           border-radius: 999px;
//           font-size: 13px;
//           font-weight: 950;
//           letter-spacing: 0.4px;
//           text-transform: uppercase;
//           border: 1px solid rgba(148, 163, 184, 0.18);
//           background: rgba(148, 163, 184, 0.1);
//           color: #e2e8f0;
//         }

//         .status-pill.ok {
//           color: #bbf7d0;
//           background: rgba(34, 197, 94, 0.12);
//           border-color: rgba(34, 197, 94, 0.38);
//         }

//         .status-pill.nok {
//           color: #fecaca;
//           background: rgba(239, 68, 68, 0.13);
//           border-color: rgba(239, 68, 68, 0.38);
//         }

//         .status-pill.bypassed {
//           color: #fde68a;
//           background: rgba(245, 158, 11, 0.13);
//           border-color: rgba(245, 158, 11, 0.42);
//         }

//         .empty-state {
//           color: var(--op-muted);
//           font-size: 15px;
//           font-weight: 750;
//           line-height: 1.55;
//         }

//         .auto-banner {
//           margin-top: 14px;
//           border-radius: 16px;
//           padding: 14px;
//           background: rgba(34, 197, 94, 0.09);
//           border: 1px solid rgba(34, 197, 94, 0.28);
//           color: #bbf7d0;
//           font-size: 15px;
//           font-weight: 850;
//         }

//         .already-scanned-banner {
//   margin-top: 14px;
//   border-radius: 16px;
//   padding: 14px;
//   background: rgba(239, 68, 68, 0.13);
//   border: 1px solid rgba(239, 68, 68, 0.45);
//   color: #fecaca;
//   font-size: 15px;
//   font-weight: 900;
// }

//         .bypass-banner {
//           margin-top: 14px;
//           border-radius: 16px;
//           padding: 14px;
//           background: rgba(245, 158, 11, 0.12);
//           border: 1px solid rgba(245, 158, 11, 0.42);
//           color: #fde68a;
//           font-size: 15px;
//           font-weight: 900;
//           text-align: center;
//         }

//         @media (max-width: 1400px) {
//           .op-grid {
//             grid-template-columns: 320px 1fr;
//           }

//           .details-card {
//             grid-column: 1 / -1;
//             min-height: auto;
//           }

//           .details-row {
//             grid-template-columns: 160px 1fr;
//           }

//           .bottom-grid {
//             grid-template-columns: repeat(2, minmax(260px, 1fr));
//           }
//         }

//         @media (max-width: 900px) {
//           .harness-page {
//             padding: 10px;
//           }

//           .op-topbar {
//             position: relative;
//             top: 0;
//             flex-direction: column;
//             align-items: stretch;
//             text-align: center;
//           }

//           .brand,
//           .stage-pill {
//             align-self: center;
//           }

//           .op-grid {
//             grid-template-columns: 1fr;
//           }

//           .bottom-grid {
//             grid-template-columns: 1fr;
//           }

//           .metric-grid {
//             grid-template-columns: 1fr;
//           }

//           .scan-card,
//           .main-result-card,
//           .details-card {
//             min-height: auto;
//           }
//         }
//       `}</style>

//       <div className="op-shell">
//         <div className="op-topbar">
//           <div className="brand">OPERATEX</div>
//           <div className="top-title">Harness Scanning</div>
//           <div className="stage-pill">
//             {vinData?.isBlankPitch
//               ? "STAGE BYPASSED"
//               : isAlreadyScanned
//               ? "ALREADY SCANNED"
//               : selectedRequirement?.stage_no
//               ? `STAGE ${selectedRequirement.stage_no}`
//               : "HARNESS SCAN"}
//           </div>
//         </div>

//         <div className="op-grid">
//           <div className="glass-card scan-card">
//             <div className="card-inner">
//               <div className="field-block">
//                 <div className="section-label">Scan VIN</div>
//                 <input
//                   ref={vinInputRef}
//                   className="scan-input"
//                   value={vinNo}
//                   autoFocus
//                   autoComplete="off"
//                   onChange={(e) => setVinNo(e.target.value.toUpperCase())}
//                   onKeyDown={(e) => {
//                     if (e.key === "Enter") {
//                       e.preventDefault();
//                       validateVin();
//                     }
//                   }}
//                   placeholder="Scan VIN / BLANKPITCH"
//                 />
//               </div>

//               <button
//                 className="action-btn btn-blue"
//                 onClick={validateVin}
//                 onMouseDown={(e) => e.preventDefault()}
//                 disabled={loadingVin || !vinNo.trim()}
//               >
//                 {loadingVin ? "Loading VIN..." : "Load VIN"}
//               </button>

//               <div className="field-block" style={{ marginTop: 24 }}>
//                 <div className="section-label">Scan Harness Barcode</div>
//                 <input
//                   ref={barcodeInputRef}
//                   className="scan-input"
//                   value={barcode}
//                   disabled={
//                     !vinData ||
//                     !selectedRequirement ||
//                     vinData?.isBlankPitch ||
//                     isAlreadyScanned
//                   }
//                   autoComplete="off"
//                   onChange={(e) => setBarcode(e.target.value.toUpperCase())}
//                   onKeyDown={(e) => {
//                     if (e.key === "Enter") {
//                       e.preventDefault();
//                       scanHarness();
//                     }
//                   }}
//                   placeholder={
//                     vinData?.isBlankPitch
//                       ? "Stage bypassed - barcode not required"
//                       : isAlreadyScanned
//                       ? "Already scanned - barcode fetched from DB"
//                       : "Scan Harness Barcode"
//                   }
//                 />
//               </div>

//               <button
//                 className="action-btn btn-orange"
//                 onClick={scanHarness}
//                 onMouseDown={(e) => e.preventDefault()}
//                 disabled={
//                   !vinData ||
//                   !selectedRequirement ||
//                   loadingScan ||
//                   vinData?.isBlankPitch ||
//                   isAlreadyScanned
//                 }
//               >
//                 {vinData?.isBlankPitch
//                   ? "Stage Bypassed"
//                   : isAlreadyScanned
//                   ? "Already Scanned"
//                   : loadingScan
//                   ? "Validating..."
//                   : "Validate Harness"}
//               </button>

//               <button
//                 className="action-btn btn-reset"
//                 onClick={resetScreen}
//                 onMouseDown={(e) => e.preventDefault()}
//                 style={{ marginTop: 12 }}
//               >
//                 Reset
//               </button>

//               {vinData?.isBlankPitch && (
//                 <div className="bypass-banner">
//                   BLANKPITCH detected. STAGE BYPASSED.
//                 </div>
//               )}

//               {isAlreadyScanned && (
//   <div className="already-scanned-banner">
//     Already Scanned from DB: {existingScanBarcode || "-"}
//     {existingScan?.event_ts
//       ? ` | Time: ${formatDateTime(existingScan.event_ts)}`
//       : ""}
//   </div>
// )}

//               {!vinData?.isBlankPitch && selectedRequirement && !isAlreadyScanned && (
//                 <div className="auto-banner">
//                   Auto Loaded: {selectedRequirement.part_name} | Part No:{" "}
//                   {selectedRequirement.part_no} | Qty:{" "}
//                   {selectedRequirement.required_qty}
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="glass-card main-result-card">
//             <div className="card-inner" style={{ height: "100%" }}>
//               <div className="result-title">Final Result</div>

//               <div className="result-display">
//                 <div className={`result-badge ${resultClass}`}>
//                   {status || "-"}
//                 </div>
//               </div>

//               <div
//                 className={`message-strip ${
//                   status === "OK"
//   ? "ok"
//   : status === "NOK" || isAlreadyScanned
//   ? "nok"
//                     : status === "NOK"
//                     ? "nok"
//                     : isBypassed
//                     ? "bypassed"
//                     : ""
//                 }`}
//               >
//                 {message || "Scan VIN to start"}
//               </div>

//               <div className="metric-grid">
//                 <div className="metric-box">
//                   <div className="metric-label">VIN Status</div>
//                   <div className="metric-value">{vinData ? "1" : "0"}</div>
//                 </div>

//                 <div className="metric-box">
//                   <div className="metric-label">Requirement</div>
//                   <div className="metric-value">
//                     {vinData?.isBlankPitch
//                       ? "BYPASS"
//                       : isAlreadyScanned
//                       ? "DONE"
//                       : selectedRequirement
//                       ? "1"
//                       : "0"}
//                   </div>
//                 </div>

//                 <div className="metric-box">
//                   <div className="metric-label">Scan Ready</div>
//                   <div className="metric-value">
//                     {vinData?.isBlankPitch
//                       ? "BYPASS"
//                       : isAlreadyScanned
//                       ? "DONE"
//                       : vinData && selectedRequirement
//                       ? "1"
//                       : "0"}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="glass-card details-card">
//             <div className="card-inner">
//               <div className="details-row">
//                 <div className="details-key">VIN:</div>
//                 <div className={`details-value ${!vinData ? "muted" : ""}`}>
//                   {vinData?.vin_no || vinNo || "-"}
//                 </div>
//               </div>

//               <div className="details-row">
//                 <div className="details-key">Model:</div>
//                 <div className={`details-value ${!vinData ? "muted" : ""}`}>
//                   {vinData?.model || vinData?.model_name || "-"}
//                 </div>
//               </div>

//               <div className="details-row">
//                 <div className="details-key">Model Code:</div>
//                 <div className={`details-value ${!vinData ? "muted" : ""}`}>
//                   {vinData?.model_code || "-"}
//                 </div>
//               </div>

//               <div className="details-row">
//                 <div className="details-key">VIN Type:</div>
//                 <div className="details-value">
//                   {vinData?.isBlankPitch ? "BLANKPITCH" : vinData ? "VIN" : "-"}
//                 </div>
//               </div>

//               <div className="details-row">
//                 <div className="details-key">Part:</div>
//                 <div
//                   className={`details-value ${
//                     !selectedRequirement ? "muted" : ""
//                   }`}
//                 >
//                   {vinData?.isBlankPitch
//                     ? "STAGE BYPASSED"
//                     : selectedRequirement?.part_name || "-"}
//                 </div>
//               </div>

//               <div className="details-row">
//                 <div className="details-key">Part No:</div>
//                 <div
//                   className={`details-value ${
//                     !selectedRequirement ? "muted" : ""
//                   }`}
//                 >
//                   {vinData?.isBlankPitch
//                     ? "BYPASS"
//                     : selectedRequirement?.part_no || "-"}
//                 </div>
//               </div>

//               <div className="details-row">
//                 <div className="details-key">Qty:</div>
//                 <div
//                   className={`details-value ${
//                     !selectedRequirement ? "muted" : ""
//                   }`}
//                 >
//                   {vinData?.isBlankPitch
//                     ? "BYPASS"
//                     : selectedRequirement?.required_qty || "-"}
//                 </div>
//               </div>

//               <div className="details-row">
//                 <div className="details-key">Barcode:</div>
//                 <div className={`details-value ${!barcode ? "muted" : ""}`}>
//                   {vinData?.isBlankPitch
//                     ? "NOT REQUIRED"
//                     : existingScanBarcode || barcode || "-"}
//                 </div>
//               </div>

//               <div style={{ marginTop: 16 }}>
//                 <span
//                   className={`status-pill ${
//   status === "OK"
//     ? "ok"
//     : status === "NOK" || isAlreadyScanned
//     ? "nok"
//     : isBypassed
//     ? "bypassed"
//     : ""
// }`}
//                 >
//                   {status ? `Current Status: ${status}` : "Waiting for Scan"}
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="bottom-grid">
//           <div className="glass-card info-card">
//             <div className="card-inner">
//               <div className="info-title">Barcode Rule</div>

//               <div className="mini-row">
//                 <div className="mini-key">Part Name</div>
//                 <div className="mini-val">
//                   {vinData?.isBlankPitch
//                     ? "STAGE BYPASSED"
//                     : selectedRequirement?.part_name || "-"}
//                 </div>
//               </div>

//               <div className="mini-row">
//                 <div className="mini-key">Part No</div>
//                 <div className="mini-val">
//                   {vinData?.isBlankPitch
//                     ? "BYPASS"
//                     : selectedRequirement?.part_no || "-"}
//                 </div>
//               </div>

//               <div className="regex-chip">
//                 {vinData?.isBlankPitch
//                   ? "BLANKPITCH - Barcode validation skipped"
//                   : selectedRequirement?.regex_pattern || "Regex not configured"}
//               </div>
//             </div>
//           </div>

//           <div className="glass-card info-card">
//             <div className="card-inner">
//               <div className="info-title">VIN Validation DB</div>

//               {vinData ? (
//                 <>
//                   <div className="mini-row">
//                     <div className="mini-key">VIN</div>
//                     <div className="mini-val">{vinData.vin_no || vinNo}</div>
//                   </div>

//                   <div className="mini-row">
//                     <div className="mini-key">Model Code</div>
//                     <div className="mini-val">{vinData.model_code || "-"}</div>
//                   </div>

//                   <div style={{ marginTop: 14 }}>
//                     <span
//                       className={`status-pill ${
//                         vinData?.isBlankPitch ? "bypassed" : "ok"
//                       }`}
//                     >
//                       {vinData?.isBlankPitch ? "STAGE BYPASSED" : "VIN Loaded"}
//                     </span>
//                   </div>
//                 </>
//               ) : (
//                 <div className="empty-state">Waiting / Not available</div>
//               )}
//             </div>
//           </div>

//           <div className="glass-card info-card">
//             <div className="card-inner">
//               <div className="info-title">Auto Loaded Requirement</div>

//               {vinData?.isBlankPitch ? (
//                 <>
//                   <div className="mini-row">
//                     <div className="mini-key">Stage No</div>
//                     <div className="mini-val">2011</div>
//                   </div>

//                   <div className="mini-row">
//                     <div className="mini-key">Status</div>
//                     <div className="mini-val">STAGE BYPASSED</div>
//                   </div>

//                   <div className="mini-row">
//                     <div className="mini-key">Barcode</div>
//                     <div className="mini-val">Not Required</div>
//                   </div>
//                 </>
//               ) : selectedRequirement ? (
//                 <>
//                   <div className="mini-row">
//                     <div className="mini-key">Stage No</div>
//                     <div className="mini-val">{selectedRequirement.stage_no}</div>
//                   </div>

//                   <div className="mini-row">
//                     <div className="mini-key">Stage Name</div>
//                     <div className="mini-val">
//                       {selectedRequirement.stage_name || "-"}
//                     </div>
//                   </div>

//                   <div className="mini-row">
//                     <div className="mini-key">Required Qty</div>
//                     <div className="mini-val">
//                       {selectedRequirement.required_qty || "-"}
//                     </div>
//                   </div>

//                   {isAlreadyScanned && (
//                     <>
//                       <div className="mini-row">
//                         <div className="mini-key">Scanned Barcode</div>
//                         <div className="mini-val">{existingScanBarcode || "-"}</div>
//                       </div>

//                       <div className="mini-row">
//                         <div className="mini-key">Scanned At</div>
//                         <div className="mini-val">
//                           {formatDateTime(existingScan?.event_ts)}
//                         </div>
//                       </div>
//                     </>
//                   )}
//                 </>
//               ) : (
//                 <div className="empty-state">
//                   Load VIN. Requirement will auto load based on model.
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="glass-card info-card">
//             <div className="card-inner">
//               <div className="info-title">Scan Status</div>

//               <div
//                 className={`result-badge ${resultClass}`}
//                 style={{ minHeight: 56, fontSize: isBypassed ? 22 : 30 }}
//               >
//                 {status || "-"}
//               </div>

//               <div className="empty-state" style={{ marginTop: 14 }}>
//                 {message || "Waiting for harness barcode validation"}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default HarnessScanScreen;






// HarnessScanScreen.jsx
import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import API_BASE_URL from "../../config";

const AUTO_RESET_SECONDS = 5;

const HarnessScanScreen = () => {
  const [vinNo, setVinNo] = useState("");
  const [barcode, setBarcode] = useState("");
  const [vinData, setVinData] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [selectedRequirement, setSelectedRequirement] = useState(null);
  const [existingScan, setExistingScan] = useState(null);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [loadingVin, setLoadingVin] = useState(false);
  const [loadingScan, setLoadingScan] = useState(false);
  const [scanCompleted, setScanCompleted] = useState(false);
  const [autoResetSeconds, setAutoResetSeconds] = useState(0);

  const vinInputRef = useRef(null);
  const barcodeInputRef = useRef(null);
  const autoResetTimerRef = useRef(null);
  const autoResetIntervalRef = useRef(null);

  const focusVinInput = (selectText = false) => {
    setTimeout(() => {
      if (vinInputRef.current) {
        vinInputRef.current.focus();

        if (selectText) {
          vinInputRef.current.select();
        }
      }
    }, 120);
  };

  const focusBarcodeInput = (selectText = false) => {
    setTimeout(() => {
      if (barcodeInputRef.current) {
        barcodeInputRef.current.focus();

        if (selectText) {
          barcodeInputRef.current.select();
        }
      }
    }, 120);
  };

  const clearAutoResetTimer = () => {
    if (autoResetTimerRef.current) {
      clearTimeout(autoResetTimerRef.current);
      autoResetTimerRef.current = null;
    }

    if (autoResetIntervalRef.current) {
      clearInterval(autoResetIntervalRef.current);
      autoResetIntervalRef.current = null;
    }

    setAutoResetSeconds(0);
  };

  const resetScreen = () => {
    clearAutoResetTimer();

    setVinNo("");
    setBarcode("");
    setVinData(null);
    setRequirements([]);
    setSelectedRequirement(null);
    setExistingScan(null);
    setMessage("");
    setStatus("");
    setLoadingVin(false);
    setLoadingScan(false);
    setScanCompleted(false);

    focusVinInput();
  };

  const scheduleAutoReset = () => {
    clearAutoResetTimer();

    setAutoResetSeconds(AUTO_RESET_SECONDS);

    autoResetIntervalRef.current = setInterval(() => {
      setAutoResetSeconds((prev) => {
        if (prev <= 1) {
          if (autoResetIntervalRef.current) {
            clearInterval(autoResetIntervalRef.current);
            autoResetIntervalRef.current = null;
          }

          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    autoResetTimerRef.current = setTimeout(() => {
      resetScreen();
    }, AUTO_RESET_SECONDS * 1000);
  };

  useEffect(() => {
    focusVinInput();

    return () => {
      clearAutoResetTimer();
    };
  }, []);

  const getExistingScanBarcode = (scan) => {
    if (!scan) return "";

    return (
      scan.barcode_value ||
      scan.scanned_barcode ||
      scan.payload?.scanned_barcode ||
      scan.payload?.barcode_value ||
      ""
    );
  };

  const formatDateTime = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return String(value);

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const validateVin = async () => {
    const cleanVin = String(vinNo || "").trim().toUpperCase();

    if (!cleanVin) {
      setStatus("NOK");
      setMessage("Please scan VIN / BLANKPITCH first.");
      focusVinInput(true);
      return;
    }

    try {
      clearAutoResetTimer();

      setLoadingVin(true);
      setMessage("");
      setStatus("");
      setVinData(null);
      setRequirements([]);
      setSelectedRequirement(null);
      setExistingScan(null);
      setBarcode("");
      setScanCompleted(false);

      const vinRes = await axios.post(
        `${API_BASE_URL}/api/harness-scan/validate-vin`,
        { vin_no: cleanVin }
      );

      setVinData(vinRes.data);

      if (vinRes.data?.isBlankPitch) {
        setStatus("STAGE BYPASSED");
        setMessage(
          vinRes.data.message ||
          "BLANKPITCH accepted. Harness barcode scan skipped. Please scan next VIN."
        );

        setRequirements([]);
        setSelectedRequirement(null);
        setExistingScan(null);
        setBarcode("");
        setScanCompleted(true);

        focusVinInput(true);
        return;
      }

      const reqRes = await axios.post(
        `${API_BASE_URL}/api/harness-scan/requirements`,
        { vin_no: cleanVin }
      );

      const reqList = reqRes.data.requirements || [];
      const alreadyScanned = Boolean(
        reqRes.data.alreadyScanned && reqRes.data.existingScan
      );

      const dbScan = reqRes.data.existingScan || null;
      const dbBarcode = getExistingScanBarcode(dbScan);

      setRequirements(reqList);
      setExistingScan(dbScan);

      if (reqList.length > 0) {
        setSelectedRequirement(reqList[0]);

        if (alreadyScanned) {
          setBarcode(dbBarcode);
          setStatus("ALREADY SCANNED");
          setMessage(
            `This VIN already has harness scan in DB. Barcode: ${dbBarcode || "-"
            }. Please scan next VIN.`
          );

          setScanCompleted(true);
          focusVinInput(true);
          return;
        }

        setStatus("READY");
        setMessage(
          `VIN accepted. ${reqList[0].part_name || "Harness requirement"
          } loaded. Please scan harness barcode.`
        );

        focusBarcodeInput();
      } else {
        setSelectedRequirement(null);
        setStatus("NOK");
        setMessage(
          "VIN accepted, but harness barcode requirement is not configured for this model."
        );
        focusVinInput(true);
      }
    } catch (err) {
      setStatus("NOK");
      setMessage(
        err.response?.data?.message ||
        "VIN validation failed. Please check VIN and scan again."
      );
      focusVinInput(true);
    } finally {
      setLoadingVin(false);
    }
  };

  const scanHarness = async () => {
    if (scanCompleted) {
      setMessage(
        autoResetSeconds > 0
          ? `Harness scan completed. Screen will reset in ${autoResetSeconds} second(s).`
          : "Scan already completed. Please scan next VIN."
      );
      focusVinInput(true);
      return;
    }

    if (vinData?.isBlankPitch) {
      setStatus("STAGE BYPASSED");
      setMessage("BLANKPITCH accepted. Barcode scan is not required.");
      focusVinInput(true);
      return;
    }

    if (existingScan) {
      const dbBarcode = getExistingScanBarcode(existingScan);

      setBarcode(dbBarcode);
      setStatus("ALREADY SCANNED");
      setMessage(
        `This VIN is already scanned. Barcode fetched from DB: ${dbBarcode || "-"
        }. Please scan next VIN.`
      );

      setScanCompleted(true);
      focusVinInput(true);
      return;
    }

    if (!selectedRequirement) {
      setStatus("NOK");
      setMessage(
        "Barcode requirement is not loaded for this VIN / model. Please scan VIN again."
      );
      focusVinInput(true);
      return;
    }

    if (!barcode.trim()) {
      setStatus("NOK");
      setMessage("Please scan harness barcode.");
      focusBarcodeInput();
      return;
    }

    try {
      setLoadingScan(true);
      setMessage("");
      setStatus("");

      const cleanBarcode = String(barcode || "").trim().toUpperCase();

      const res = await axios.post(
        `${API_BASE_URL}/api/harness-scan/validate-harness`,
        {
          vin_no: vinNo,
          barcode_value: cleanBarcode,
          requirement_id: selectedRequirement.requirement_id,

          line_status: "INTERLOCK",
          route_step_id: selectedRequirement.route_step_id,
          part_id: selectedRequirement.part_id,
          stage_no: selectedRequirement.stage_no,
          model_code: vinData?.model_code || null,
        }
      );

      const finalResult = String(res.data.result || "OK").toUpperCase();
      const isSaved = Boolean(res.data.saved);

      setStatus(finalResult);

      if (finalResult === "OK" && isSaved) {
        setBarcode(cleanBarcode);
        setScanCompleted(true);

        setMessage(
          res.data.message ||
          `Harness barcode accepted and saved successfully. Screen will reset in ${AUTO_RESET_SECONDS} seconds.`
        );

        scheduleAutoReset();
        return;
      }

      if (finalResult === "OK" && !isSaved) {
        setStatus("NOK");
        setMessage(
          res.data.message ||
          "Harness barcode is valid, but data was not saved. Please check backend save response."
        );
        focusBarcodeInput(true);
        return;
      }

      setStatus("NOK");
      setMessage(
        res.data.message ||
        "Harness barcode rejected. Data not saved. Please scan correct harness barcode."
      );

      focusBarcodeInput(true);
    } catch (err) {
      setStatus("NOK");
      setMessage(
        err.response?.data?.message ||
        "Harness barcode rejected. Data not saved. Please scan correct harness barcode."
      );

      focusBarcodeInput(true);
    } finally {
      setLoadingScan(false);
    }
  };

  const isBypassed = status === "STAGE BYPASSED" || status === "BYPASSED";
  const isAlreadyScanned = Boolean(existingScan) || status === "ALREADY SCANNED";
  const existingScanBarcode = getExistingScanBarcode(existingScan);

  const resultClass =
    status === "OK"
      ? "result-ok"
      : status === "NOK" || isAlreadyScanned
        ? "result-nok"
        : isBypassed
          ? "result-bypassed"
          : "";

  const messageClass =
    status === "OK"
      ? "ok"
      : status === "NOK" || isAlreadyScanned
        ? "nok"
        : isBypassed
          ? "bypassed"
          : "";

  return (
    <div className="harness-page">
      <style>{`
        :root {
          --op-bg: #070b14;
          --op-panel: #101827;
          --op-panel-soft: #131e31;
          --op-panel-dark: #090f1d;
          --op-border: rgba(148, 163, 184, 0.18);
          --op-border-bright: rgba(56, 189, 248, 0.42);
          --op-text: #f8fafc;
          --op-muted: #94a3b8;
          --op-blue: #38bdf8;
          --op-blue-dark: #2563eb;
          --op-orange: #f59e0b;
          --op-red: #ef4444;
          --op-green: #22c55e;
        }

        .harness-page {
          min-height: 100vh;
          width: 100%;
          background:
            radial-gradient(circle at 12% 10%, rgba(56, 189, 248, 0.16), transparent 32%),
            radial-gradient(circle at 88% 18%, rgba(245, 158, 11, 0.14), transparent 28%),
            radial-gradient(circle at 50% 100%, rgba(37, 99, 235, 0.16), transparent 35%),
            linear-gradient(135deg, #050816 0%, #0b1120 48%, #080b13 100%);
          padding: 12px;
          font-family: Montserrat, Arial, sans-serif;
          color: var(--op-text);
          overflow-x: hidden;
          font-size: 16px;
        }

        .op-shell {
          width: 100%;
          max-width: 1920px;
          margin: 0 auto;
        }

        .op-topbar {
          min-height: 68px;
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(20, 31, 50, 0.96));
          border: 1px solid rgba(148, 163, 184, 0.25);
          border-radius: 20px;
          box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 14px 20px;
          position: sticky;
          top: 10px;
          z-index: 20;
          backdrop-filter: blur(16px);
        }

        .brand {
  font-size: 26px;
  font-weight: 950;
  letter-spacing: 2.5px;
  white-space: nowrap;
}

.brand-red {
  color: #ef4444;
}

.brand-white {
  color: #ffffff;
}

        .top-title {
          text-align: center;
          font-size: clamp(18px, 1.6vw, 28px);
          font-weight: 950;
          letter-spacing: 1px;
          color: #f8fafc;
          text-transform: uppercase;
          text-shadow: 0 0 18px rgba(56, 189, 248, 0.25);
        }

        .stage-pill {
          min-width: 140px;
          text-align: center;
          border-radius: 14px;
          padding: 12px 18px;
          font-size: 15px;
          font-weight: 950;
          color: #facc15;
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.18), rgba(245, 158, 11, 0.06));
          border: 1px solid rgba(245, 158, 11, 0.52);
          box-shadow: inset 0 0 20px rgba(245, 158, 11, 0.08);
          white-space: nowrap;
        }

        .op-grid {
          display: grid;
          grid-template-columns: 340px minmax(420px, 1fr) 360px;
          gap: 14px;
          margin-top: 14px;
        }

        .glass-card {
          background:
            linear-gradient(145deg, rgba(16, 24, 39, 0.94), rgba(13, 20, 34, 0.94));
          border: 1px solid var(--op-border);
          border-radius: 22px;
          box-shadow:
            0 22px 60px rgba(0, 0, 0, 0.34),
            inset 0 1px 0 rgba(255, 255, 255, 0.04);
          position: relative;
          overflow: hidden;
        }

        .glass-card::before {
          content: "";
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at top left, rgba(56, 189, 248, 0.08), transparent 34%),
            radial-gradient(circle at bottom right, rgba(245, 158, 11, 0.06), transparent 32%);
          pointer-events: none;
        }

        .card-inner {
          position: relative;
          z-index: 1;
          padding: 20px;
        }

        .scan-card,
        .main-result-card,
        .details-card {
          min-height: 418px;
        }

        .main-result-card {
          display: flex;
          flex-direction: column;
        }

        .section-label {
          color: #c7d2fe;
          font-size: 15px;
          font-weight: 900;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .scan-input {
          height: 52px;
          width: 100%;
          border-radius: 14px;
          border: 1px solid rgba(148, 163, 184, 0.24);
          background: rgba(3, 7, 18, 0.72);
          color: #f8fafc;
          padding: 0 16px;
          font-size: 17px;
          font-weight: 850;
          outline: none;
          transition: all 0.22s ease;
          box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.4);
        }

        .scan-input::placeholder {
          color: rgba(148, 163, 184, 0.72);
        }

        .scan-input:focus {
          border-color: rgba(56, 189, 248, 0.78);
          box-shadow:
            0 0 0 4px rgba(56, 189, 248, 0.11),
            0 0 28px rgba(56, 189, 248, 0.16);
          background: rgba(2, 6, 23, 0.92);
        }

        .scan-input:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .action-btn {
          width: 100%;
          height: 54px;
          border-radius: 14px;
          border: none;
          color: white;
          font-size: 16px;
          font-weight: 950;
          letter-spacing: 0.4px;
          text-transform: uppercase;
          transition: all 0.22s ease;
          position: relative;
          overflow: hidden;
        }

        .action-btn::after {
          content: "";
          position: absolute;
          inset: 0;
          transform: translateX(-100%);
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
          transition: 0.5s;
        }

        .action-btn:hover::after {
          transform: translateX(100%);
        }

        .action-btn:hover {
          transform: translateY(-1px);
        }

        .action-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
          transform: none;
        }

        .btn-blue {
          background: linear-gradient(135deg, #2563eb, #38bdf8);
          box-shadow: 0 14px 28px rgba(37, 99, 235, 0.28);
        }

        .btn-orange {
          background: linear-gradient(135deg, #f59e0b, #f97316);
          box-shadow: 0 14px 28px rgba(245, 158, 11, 0.25);
        }

        .btn-reset {
          background: linear-gradient(135deg, rgba(239, 68, 68, 0.25), rgba(244, 63, 94, 0.16));
          border: 1px solid rgba(248, 113, 113, 0.42);
          box-shadow: none;
        }

        .field-block {
          margin-bottom: 22px;
        }

        .result-title {
          text-align: center;
          margin-top: 28px;
          color: #dbeafe;
          font-size: 25px;
          font-weight: 950;
          letter-spacing: 1.2px;
          text-transform: uppercase;
        }

        .result-display {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 24px 20px;
        }

        .result-badge {
          min-width: 180px;
          min-height: 86px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 22px;
          font-size: clamp(32px, 4vw, 62px);
          font-weight: 1000;
          letter-spacing: 2px;
          color: #e0f2fe;
          background: rgba(2, 6, 23, 0.55);
          border: 1px solid rgba(56, 189, 248, 0.32);
          box-shadow:
            inset 0 0 24px rgba(56, 189, 248, 0.08),
            0 0 34px rgba(56, 189, 248, 0.12);
        }

        .result-badge.result-ok {
          color: #bbf7d0;
          border-color: rgba(34, 197, 94, 0.55);
          background: rgba(20, 83, 45, 0.25);
          box-shadow: 0 0 38px rgba(34, 197, 94, 0.18);
        }

        .result-badge.result-nok {
          color: #fecaca;
          border-color: rgba(239, 68, 68, 0.62);
          background: rgba(127, 29, 29, 0.25);
          box-shadow: 0 0 38px rgba(239, 68, 68, 0.2);
        }

        .result-badge.result-bypassed {
          color: #fde68a;
          border-color: rgba(245, 158, 11, 0.72);
          background: rgba(120, 53, 15, 0.32);
          box-shadow: 0 0 42px rgba(245, 158, 11, 0.22);
          font-size: clamp(24px, 3vw, 46px);
          text-align: center;
          padding: 12px 22px;
        }

        .message-strip {
          width: 100%;
          min-height: 60px;
          border-radius: 16px;
          border: 1px solid var(--op-border-bright);
          background: rgba(2, 6, 23, 0.66);
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 12px 18px;
          font-size: 16px;
          font-weight: 850;
          color: #f8fafc;
          box-shadow: inset 0 0 30px rgba(56, 189, 248, 0.05);
        }

        .message-strip.ok {
          border-color: rgba(34, 197, 94, 0.55);
          color: #bbf7d0;
        }

        .message-strip.nok {
          border-color: rgba(239, 68, 68, 0.58);
          color: #fecaca;
        }

        .message-strip.bypassed {
          border-color: rgba(245, 158, 11, 0.62);
          color: #fde68a;
        }

        .auto-reset-banner {
          margin-top: 12px;
          border-radius: 16px;
          padding: 12px 14px;
          background: rgba(34, 197, 94, 0.12);
          border: 1px solid rgba(34, 197, 94, 0.38);
          color: #bbf7d0;
          text-align: center;
          font-size: 15px;
          font-weight: 950;
        }

        .metric-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-top: 16px;
        }

        .metric-box {
          border-radius: 14px;
          padding: 14px 12px;
          background: rgba(3, 7, 18, 0.56);
          border: 1px solid rgba(148, 163, 184, 0.16);
          text-align: center;
        }

        .metric-label {
          color: #93c5fd;
          font-size: 13px;
          font-weight: 850;
          margin-bottom: 8px;
        }

        .metric-value {
          font-size: 26px;
          font-weight: 1000;
          color: #fff;
        }

        .details-row {
          display: grid;
          grid-template-columns: 125px 1fr;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid rgba(148, 163, 184, 0.16);
          align-items: center;
        }

        .details-key {
          color: #dbeafe;
          font-size: 15px;
          font-weight: 850;
        }

        .details-value {
          color: #f8fafc;
          font-size: 15px;
          font-weight: 900;
          text-align: right;
          word-break: break-word;
        }

        .details-value.muted {
          color: var(--op-muted);
        }

        .bottom-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(260px, 1fr));
          gap: 14px;
          margin-top: 14px;
        }

        .info-card {
          min-height: 178px;
        }

        .info-title {
          color: #dbeafe;
          font-size: 16px;
          font-weight: 950;
          margin-bottom: 16px;
        }

        .mini-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          padding: 10px 0;
          border-bottom: 1px solid rgba(148, 163, 184, 0.12);
        }

        .mini-key {
          color: #f8fafc;
          font-size: 15px;
          font-weight: 750;
        }

        .mini-val {
          color: #f8fafc;
          font-size: 15px;
          font-weight: 900;
          text-align: right;
          word-break: break-word;
        }

        .regex-chip {
          margin-top: 12px;
          border-radius: 13px;
          padding: 12px 14px;
          font-size: 14px;
          font-weight: 800;
          color: #facc15;
          background: rgba(245, 158, 11, 0.1);
          border: 1px solid rgba(245, 158, 11, 0.32);
          word-break: break-all;
          font-family: Consolas, monospace;
        }

        .status-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 32px;
          padding: 7px 13px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 950;
          letter-spacing: 0.4px;
          text-transform: uppercase;
          border: 1px solid rgba(148, 163, 184, 0.18);
          background: rgba(148, 163, 184, 0.1);
          color: #e2e8f0;
        }

        .status-pill.ok {
          color: #bbf7d0;
          background: rgba(34, 197, 94, 0.12);
          border-color: rgba(34, 197, 94, 0.38);
        }

        .status-pill.nok {
          color: #fecaca;
          background: rgba(239, 68, 68, 0.13);
          border-color: rgba(239, 68, 68, 0.38);
        }

        .status-pill.bypassed {
          color: #fde68a;
          background: rgba(245, 158, 11, 0.13);
          border-color: rgba(245, 158, 11, 0.42);
        }

        .empty-state {
          color: var(--op-muted);
          font-size: 15px;
          font-weight: 750;
          line-height: 1.55;
        }

        .auto-banner {
          margin-top: 14px;
          border-radius: 16px;
          padding: 14px;
          background: rgba(34, 197, 94, 0.09);
          border: 1px solid rgba(34, 197, 94, 0.28);
          color: #bbf7d0;
          font-size: 15px;
          font-weight: 850;
        }

        .already-scanned-banner {
          margin-top: 14px;
          border-radius: 16px;
          padding: 14px;
          background: rgba(239, 68, 68, 0.13);
          border: 1px solid rgba(239, 68, 68, 0.45);
          color: #fecaca;
          font-size: 15px;
          font-weight: 900;
        }

        .bypass-banner {
          margin-top: 14px;
          border-radius: 16px;
          padding: 14px;
          background: rgba(245, 158, 11, 0.12);
          border: 1px solid rgba(245, 158, 11, 0.42);
          color: #fde68a;
          font-size: 15px;
          font-weight: 900;
          text-align: center;
        }

        @media (max-width: 1400px) {
          .op-grid {
            grid-template-columns: 320px 1fr;
          }

          .details-card {
            grid-column: 1 / -1;
            min-height: auto;
          }

          .details-row {
            grid-template-columns: 160px 1fr;
          }

          .bottom-grid {
            grid-template-columns: repeat(2, minmax(260px, 1fr));
          }
        }

        @media (max-width: 900px) {
          .harness-page {
            padding: 10px;
          }

          .op-topbar {
            position: relative;
            top: 0;
            flex-direction: column;
            align-items: stretch;
            text-align: center;
          }

          .brand,
          .stage-pill {
            align-self: center;
          }

          .op-grid {
            grid-template-columns: 1fr;
          }

          .bottom-grid {
            grid-template-columns: 1fr;
          }

          .metric-grid {
            grid-template-columns: 1fr;
          }

          .scan-card,
          .main-result-card,
          .details-card {
            min-height: auto;
          }
        }
      `}</style>

      <div className="op-shell">
        <div className="op-topbar">
          <div className="brand">
            <span className="brand-red">O</span>
            <span className="brand-white">perate</span>
            <span className="brand-red">X</span>
          </div>
          <div className="top-title">Harness Scanning</div>
          <div className="stage-pill">
            {vinData?.isBlankPitch
              ? "STAGE BYPASSED"
              : isAlreadyScanned
                ? "ALREADY SCANNED"
                : scanCompleted
                  ? "SCAN COMPLETED"
                  : selectedRequirement?.stage_no
                    ? `STAGE ${selectedRequirement.stage_no}`
                    : "HARNESS SCAN"}
          </div>
        </div>

        <div className="op-grid">
          <div className="glass-card scan-card">
            <div className="card-inner">
              <div className="field-block">
                <div className="section-label">Scan VIN</div>
                <input
                  ref={vinInputRef}
                  className="scan-input"
                  value={vinNo}
                  autoFocus
                  autoComplete="off"
                  onChange={(e) => setVinNo(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      validateVin();
                    }
                  }}
                  placeholder="Scan VIN / BLANKPITCH"
                />
              </div>

              <button
                className="action-btn btn-blue"
                onClick={validateVin}
                onMouseDown={(e) => e.preventDefault()}
                disabled={loadingVin || !vinNo.trim()}
              >
                {loadingVin ? "Loading VIN..." : "Load VIN"}
              </button>

              <div className="field-block" style={{ marginTop: 24 }}>
                <div className="section-label">Scan Harness Barcode</div>
                <input
                  ref={barcodeInputRef}
                  className="scan-input"
                  value={barcode}
                  disabled={
                    !vinData ||
                    !selectedRequirement ||
                    vinData?.isBlankPitch ||
                    isAlreadyScanned ||
                    scanCompleted
                  }
                  autoComplete="off"
                  onChange={(e) => setBarcode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      scanHarness();
                    }
                  }}
                  placeholder={
                    vinData?.isBlankPitch
                      ? "Stage bypassed - barcode not required"
                      : isAlreadyScanned
                        ? "Already scanned - barcode fetched "
                        : scanCompleted
                          ? "Scan completed - waiting for auto reset"
                          : "Scan Harness Barcode"
                  }
                />
              </div>

              <button
                className="action-btn btn-orange"
                onClick={scanHarness}
                onMouseDown={(e) => e.preventDefault()}
                disabled={
                  !vinData ||
                  !selectedRequirement ||
                  loadingScan ||
                  vinData?.isBlankPitch ||
                  isAlreadyScanned ||
                  scanCompleted
                }
              >
                {vinData?.isBlankPitch
                  ? "Stage Bypassed"
                  : isAlreadyScanned
                    ? "Already Scanned"
                    : scanCompleted
                      ? "Scan Completed"
                      : loadingScan
                        ? "Validating..."
                        : "Validate Harness"}
              </button>

              <button
                className="action-btn btn-reset"
                onClick={resetScreen}
                onMouseDown={(e) => e.preventDefault()}
                style={{ marginTop: 12 }}
              >
                Reset
              </button>

              {vinData?.isBlankPitch && (
                <div className="bypass-banner">
                  BLANKPITCH detected. Harness barcode scan skipped.
                </div>
              )}

              {isAlreadyScanned && (
                <div className="already-scanned-banner">
                  Already Scanned : {existingScanBarcode || "-"}
                  {existingScan?.event_ts
                    ? ` | Time: ${formatDateTime(existingScan.event_ts)}`
                    : ""}
                </div>
              )}

              {scanCompleted && autoResetSeconds > 0 && (
                <div className="auto-reset-banner">
                  OK saved successfully.
                </div>
              )}

              {!vinData?.isBlankPitch &&
                selectedRequirement &&
                !isAlreadyScanned &&
                !scanCompleted && (
                  <div className="auto-banner">
                    Auto Loaded: {selectedRequirement.part_name} | Part No:{" "}
                    {selectedRequirement.part_no} | Qty:{" "}
                    {selectedRequirement.required_qty}
                  </div>
                )}
            </div>
          </div>

          <div className="glass-card main-result-card">
            <div className="card-inner" style={{ height: "100%" }}>
              <div className="result-title">Final Result</div>

              <div className="result-display">
                <div className={`result-badge ${resultClass}`}>
                  {status || "-"}
                </div>
              </div>

              <div className={`message-strip ${messageClass}`}>
                {message || "Scan VIN to start"}
              </div>



              <div className="metric-grid">
                <div className="metric-box">
                  <div className="metric-label">VIN Status</div>
                  <div className="metric-value">{vinData ? "1" : "0"}</div>
                </div>

                <div className="metric-box">
                  <div className="metric-label">Requirement</div>
                  <div className="metric-value">
                    {vinData?.isBlankPitch
                      ? "BYPASS"
                      : isAlreadyScanned
                        ? "DONE"
                        : selectedRequirement
                          ? "1"
                          : "0"}
                  </div>
                </div>

                <div className="metric-box">
                  <div className="metric-label">Scan Ready</div>
                  <div className="metric-value">
                    {vinData?.isBlankPitch
                      ? "BYPASS"
                      : isAlreadyScanned || scanCompleted
                        ? "DONE"
                        : vinData && selectedRequirement
                          ? "1"
                          : "0"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card details-card">
            <div className="card-inner">
              <div className="details-row">
                <div className="details-key">VIN:</div>
                <div className={`details-value ${!vinData ? "muted" : ""}`}>
                  {vinData?.vin_no || vinNo || "-"}
                </div>
              </div>

              <div className="details-row">
                <div className="details-key">Model:</div>
                <div className={`details-value ${!vinData ? "muted" : ""}`}>
                  {vinData?.model || vinData?.model_name || "-"}
                </div>
              </div>

              <div className="details-row">
                <div className="details-key">Model Code:</div>
                <div className={`details-value ${!vinData ? "muted" : ""}`}>
                  {vinData?.model_code || "-"}
                </div>
              </div>

              <div className="details-row">
                <div className="details-key">VIN Type:</div>
                <div className="details-value">
                  {vinData?.isBlankPitch ? "BLANKPITCH" : vinData ? "VIN" : "-"}
                </div>
              </div>

              <div className="details-row">
                <div className="details-key">Part:</div>
                <div
                  className={`details-value ${!selectedRequirement ? "muted" : ""
                    }`}
                >
                  {vinData?.isBlankPitch
                    ? "STAGE BYPASSED"
                    : selectedRequirement?.part_name || "-"}
                </div>
              </div>

              <div className="details-row">
                <div className="details-key">Part No:</div>
                <div
                  className={`details-value ${!selectedRequirement ? "muted" : ""
                    }`}
                >
                  {vinData?.isBlankPitch
                    ? "BYPASS"
                    : selectedRequirement?.part_no || "-"}
                </div>
              </div>

              <div className="details-row">
                <div className="details-key">Qty:</div>
                <div
                  className={`details-value ${!selectedRequirement ? "muted" : ""
                    }`}
                >
                  {vinData?.isBlankPitch
                    ? "BYPASS"
                    : selectedRequirement?.required_qty || "-"}
                </div>
              </div>

              <div className="details-row">
                <div className="details-key">Barcode:</div>
                <div className={`details-value ${!barcode ? "muted" : ""}`}>
                  {vinData?.isBlankPitch
                    ? "NOT REQUIRED"
                    : existingScanBarcode || barcode || "-"}
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <span
                  className={`status-pill ${status === "OK"
                      ? "ok"
                      : status === "NOK" || isAlreadyScanned
                        ? "nok"
                        : isBypassed
                          ? "bypassed"
                          : ""
                    }`}
                >
                  {status ? `Current Status: ${status}` : "Waiting for Scan"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bottom-grid">
          <div className="glass-card info-card">
            <div className="card-inner">
              <div className="info-title">Barcode Rule</div>

              <div className="mini-row">
                <div className="mini-key">Part Name</div>
                <div className="mini-val">
                  {vinData?.isBlankPitch
                    ? "STAGE BYPASSED"
                    : selectedRequirement?.part_name || "-"}
                </div>
              </div>

              <div className="mini-row">
                <div className="mini-key">Part No</div>
                <div className="mini-val">
                  {vinData?.isBlankPitch
                    ? "BYPASS"
                    : selectedRequirement?.part_no || "-"}
                </div>
              </div>

              <div className="regex-chip">
                {vinData?.isBlankPitch
                  ? "BLANKPITCH - Barcode validation skipped"
                  : selectedRequirement?.regex_pattern || "Regex not configured"}
              </div>
            </div>
          </div>

          <div className="glass-card info-card">
            <div className="card-inner">
              <div className="info-title">VIN Validation DB</div>

              {vinData ? (
                <>
                  <div className="mini-row">
                    <div className="mini-key">VIN</div>
                    <div className="mini-val">{vinData.vin_no || vinNo}</div>
                  </div>

                  <div className="mini-row">
                    <div className="mini-key">Model Code</div>
                    <div className="mini-val">{vinData.model_code || "-"}</div>
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <span
                      className={`status-pill ${vinData?.isBlankPitch ? "bypassed" : "ok"
                        }`}
                    >
                      {vinData?.isBlankPitch ? "STAGE BYPASSED" : "VIN Loaded"}
                    </span>
                  </div>
                </>
              ) : (
                <div className="empty-state">Waiting / Not available</div>
              )}
            </div>
          </div>

          <div className="glass-card info-card">
            <div className="card-inner">
              <div className="info-title">Auto Loaded Requirement</div>

              {vinData?.isBlankPitch ? (
                <>
                  <div className="mini-row">
                    <div className="mini-key">Stage No</div>
                    <div className="mini-val">2011</div>
                  </div>

                  <div className="mini-row">
                    <div className="mini-key">Status</div>
                    <div className="mini-val">STAGE BYPASSED</div>
                  </div>

                  <div className="mini-row">
                    <div className="mini-key">Barcode</div>
                    <div className="mini-val">Not Required</div>
                  </div>
                </>
              ) : selectedRequirement ? (
                <>
                  <div className="mini-row">
                    <div className="mini-key">Stage No</div>
                    <div className="mini-val">{selectedRequirement.stage_no}</div>
                  </div>

                  <div className="mini-row">
                    <div className="mini-key">Stage Name</div>
                    <div className="mini-val">
                      {selectedRequirement.stage_name || "-"}
                    </div>
                  </div>

                  <div className="mini-row">
                    <div className="mini-key">Required Qty</div>
                    <div className="mini-val">
                      {selectedRequirement.required_qty || "-"}
                    </div>
                  </div>

                  {isAlreadyScanned && (
                    <>
                      <div className="mini-row">
                        <div className="mini-key">Scanned Barcode</div>
                        <div className="mini-val">{existingScanBarcode || "-"}</div>
                      </div>

                      <div className="mini-row">
                        <div className="mini-key">Scanned At</div>
                        <div className="mini-val">
                          {formatDateTime(existingScan?.event_ts)}
                        </div>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="empty-state">
                  Load VIN. Requirement will auto load based on model.
                </div>
              )}
            </div>
          </div>

          <div className="glass-card info-card">
            <div className="card-inner">
              <div className="info-title">Scan Status</div>

              <div
                className={`result-badge ${resultClass}`}
                style={{ minHeight: 56, fontSize: isBypassed ? 22 : 30 }}
              >
                {status || "-"}
              </div>

              <div className="empty-state" style={{ marginTop: 14 }}>
                {message || "Waiting for harness barcode validation"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HarnessScanScreen;
