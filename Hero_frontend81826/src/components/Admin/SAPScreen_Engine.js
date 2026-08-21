// import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import axios from "axios";
// import mqtt from "mqtt";
// import API_BASE_URL, { MQTT_BROKER_URL } from "../../config";

// const STAGE_CODE = "180";
// const PITCH_TOPIC = "PITCH"; // yaha apna actual MQTT topic daalna
// const DELAY_SECONDS = 5;

// const SapStageStatusScreen = () => {
//   const [mqttConnected, setMqttConnected] = useState(false);
//   const [lastMqttMessage, setLastMqttMessage] = useState("-");
//   const [lastPitchAt, setLastPitchAt] = useState(null);

//   const [screenData, setScreenData] = useState(null);
//   const [latestRows, setLatestRows] = useState([]);

//   const [loading, setLoading] = useState(false);
//   const [tableLoading, setTableLoading] = useState(false);
//   const [error, setError] = useState("");

//   const [waitingAfterPitch, setWaitingAfterPitch] = useState(false);
//   const [countdown, setCountdown] = useState(0);

//   const countdownTimerRef = useRef(null);
//   const triggerTimeoutRef = useRef(null);
//   const processingRef = useRef(false);

//   const api = useMemo(() => {
//     return axios.create({
//       baseURL: `${API_BASE_URL}/api/sap-offline-engines`,
//       timeout: 30000,
//     });
//   }, []);

//   const formatDateTime = (value) => {
//     if (!value) return "-";

//     try {
//       return new Date(value).toLocaleString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//         hour: "2-digit",
//         minute: "2-digit",
//         second: "2-digit",
//       });
//     } catch {
//       return "-";
//     }
//   };

//   const getPitchValue = (message) => {
//     const text = String(message || "").trim();

//     if (text === "1") return "1";

//     try {
//       const json = JSON.parse(text);

//       const value =
//         json.PITCH ??
//         json.pitch ??
//         json.Pitch ??
//         json.value ??
//         json.data ??
//         json.status;

//       return String(value ?? "").trim();
//     } catch {
//       return text;
//     }
//   };

//   const getStatusClass = (status) => {
//     if (status === "SAP_OK") return "sap-ok";
//     if (status === "SAP_NOK") return "sap-nok";
//     if (status === "SAP_NOT_CHECKED") return "sap-warning";
//     if (status === "NO_ENGINE") return "sap-neutral";
//     if (status === "STAGE_NOT_FOUND") return "sap-warning";
//     if (status === "PITCH_IGNORED") return "sap-neutral";
//     return "sap-idle";
//   };

//   const fetchCurrentStatus = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await api.get("/current-stage-status", {
//         params: {
//           stageCode: STAGE_CODE,
//         },
//       });

//       setScreenData(response.data);
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to fetch current SAP status"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [api]);

//   const fetchLatestRows = useCallback(async () => {
//     try {
//       setTableLoading(true);

//       const response = await api.get("/latest", {
//         params: {
//           page: 1,
//           limit: 10,
//         },
//       });

//       setLatestRows(response.data?.data || []);
//     } catch (err) {
//       console.error("Latest SAP rows error:", err);
//     } finally {
//       setTableLoading(false);
//     }
//   }, [api]);

//   const callPitchTriggerApi = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await api.post("/pitch-trigger", {
//         pitch: 1,
//         stageCode: STAGE_CODE,
//         delayMs: 0,
//       });

//       setScreenData(response.data);
//       await fetchLatestRows();
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to check SAP status after pitch"
//       );
//     } finally {
//       setLoading(false);
//       setWaitingAfterPitch(false);
//       setCountdown(0);
//       processingRef.current = false;
//     }
//   }, [api, fetchLatestRows]);

//   const startPitchDelay = useCallback(() => {
//     if (processingRef.current) return;

//     processingRef.current = true;
//     setWaitingAfterPitch(true);
//     setCountdown(DELAY_SECONDS);
//     setError("");

//     if (countdownTimerRef.current) {
//       clearInterval(countdownTimerRef.current);
//     }

//     if (triggerTimeoutRef.current) {
//       clearTimeout(triggerTimeoutRef.current);
//     }

//     countdownTimerRef.current = setInterval(() => {
//       setCountdown((prev) => {
//         if (prev <= 1) {
//           clearInterval(countdownTimerRef.current);
//           return 0;
//         }

//         return prev - 1;
//       });
//     }, 1000);

//     triggerTimeoutRef.current = setTimeout(() => {
//       callPitchTriggerApi();
//     }, DELAY_SECONDS * 1000);
//   }, [callPitchTriggerApi]);

//   useEffect(() => {
//     fetchCurrentStatus();
//     fetchLatestRows();

//     const interval = setInterval(() => {
//       fetchCurrentStatus();
//       fetchLatestRows();
//     }, 20000);

//     return () => clearInterval(interval);
//   }, [fetchCurrentStatus, fetchLatestRows]);

//   useEffect(() => {
//     const client = mqtt.connect(MQTT_BROKER_URL, {
//   username: "mqttuser",
//   password: "Theta@123",
//   reconnectPeriod: 3000,
//   connectTimeout: 4000,
//   clean: true,
//   keepalive: 60,
// });

//     client.on("connect", () => {
//       setMqttConnected(true);

//       client.subscribe(PITCH_TOPIC, (err) => {
//         if (err) {
//           setError(`MQTT subscribe failed: ${err.message}`);
//         }
//       });
//     });

//     client.on("reconnect", () => {
//       setMqttConnected(false);
//     });

//     client.on("close", () => {
//       setMqttConnected(false);
//     });

//     client.on("error", (err) => {
//       setMqttConnected(false);
//       setError(`MQTT error: ${err.message}`);
//     });

//     client.on("message", (topic, message) => {
//       if (topic !== PITCH_TOPIC) return;

//       const rawMessage = message.toString();
//       const pitchValue = getPitchValue(rawMessage);

//       setLastMqttMessage(rawMessage);
//       setLastPitchAt(new Date());

//       if (pitchValue === "1") {
//         startPitchDelay();
//       }
//     });

//     return () => {
//       if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
//       if (triggerTimeoutRef.current) clearTimeout(triggerTimeoutRef.current);

//       client.end(true);
//     };
//   }, [startPitchDelay]);

//   const manualCheck = async () => {
//     await fetchCurrentStatus();
//     await fetchLatestRows();
//   };

//   const activeStatusClass = getStatusClass(screenData?.screen_status);

//   const displayStatus = waitingAfterPitch
//     ? `WAIT ${countdown}s`
//     : screenData?.display_status || "WAITING";

//   const displayMessage = waitingAfterPitch
//     ? "Pitch received. Waiting 5 seconds before checking SAP status..."
//     : screenData?.display_message || "Waiting for MQTT pitch or manual check.";

//   const currentEngine = screenData?.engine_no || screenData?.vin || "NO ENGINE";

//   const requiredCount = screenData?.sap?.required_stage_count ?? 0;
//   const okCount = screenData?.sap?.ok_stage_count ?? 0;
//   const nokCount = screenData?.sap?.nok_stage_count ?? 0;
//   const overallStatus = screenData?.sap?.overall_status || "-";

//   return (
//     <>
//       <style>{`
//         .sap-page {
//           min-height: 100vh;
//           background:
//             radial-gradient(circle at top left, rgba(37, 99, 235, 0.14), transparent 35%),
//             linear-gradient(135deg, #f5f7fb 0%, #eef2f7 100%);
//           padding: 24px;
//           font-family: "Segoe UI", Arial, sans-serif;
//         }

//         .sap-main-card {
//           background: rgba(255, 255, 255, 0.96);
//           border-radius: 24px;
//           padding: 24px;
//           box-shadow: 0 18px 45px rgba(15, 23, 42, 0.1);
//           border: 1px solid rgba(226, 232, 240, 0.9);
//         }

//         .sap-header {
//           display: flex;
//           justify-content: space-between;
//           gap: 20px;
//           align-items: flex-start;
//           margin-bottom: 22px;
//         }

//         .sap-kicker {
//           text-transform: uppercase;
//           letter-spacing: 0.12em;
//           font-size: 12px;
//           font-weight: 900;
//           color: #2563eb;
//           margin-bottom: 6px;
//         }

//         .sap-header h2 {
//           margin: 0;
//           color: #0f172a;
//           font-weight: 900;
//           font-size: 30px;
//         }

//         .sap-header p {
//           color: #64748b;
//           margin: 8px 0 0;
//           font-size: 15px;
//         }

//         .sap-header-actions {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           flex-wrap: wrap;
//           justify-content: flex-end;
//         }

//         .sap-mqtt-badge {
//           display: flex;
//           align-items: center;
//           gap: 8px;
//           border-radius: 999px;
//           padding: 10px 15px;
//           font-weight: 900;
//           font-size: 13px;
//           white-space: nowrap;
//         }

//         .sap-mqtt-badge span {
//           height: 10px;
//           width: 10px;
//           border-radius: 50%;
//           display: inline-block;
//         }

//         .sap-mqtt-badge.on {
//           color: #166534;
//           background: #dcfce7;
//         }

//         .sap-mqtt-badge.on span {
//           background: #22c55e;
//           box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.15);
//         }

//         .sap-mqtt-badge.off {
//           color: #991b1b;
//           background: #fee2e2;
//         }

//         .sap-mqtt-badge.off span {
//           background: #ef4444;
//         }

//         .sap-btn {
//           border: none;
//           outline: none;
//           border-radius: 12px;
//           font-weight: 800;
//           padding: 10px 18px;
//           cursor: pointer;
//           transition: 0.2s ease;
//         }

//         .sap-btn-primary {
//           color: #ffffff;
//           background: #2563eb;
//         }

//         .sap-btn-primary:hover {
//           background: #1d4ed8;
//           transform: translateY(-1px);
//         }

//         .sap-btn-outline {
//           color: #334155;
//           background: #ffffff;
//           border: 1px solid #cbd5e1;
//         }

//         .sap-btn-outline:hover {
//           background: #f8fafc;
//         }

//         .sap-btn:disabled {
//           opacity: 0.65;
//           cursor: not-allowed;
//           transform: none;
//         }

//         .sap-error {
//           background: #fee2e2;
//           color: #991b1b;
//           border: 1px solid #fecaca;
//           padding: 12px 16px;
//           border-radius: 14px;
//           font-weight: 700;
//           margin-bottom: 18px;
//         }

//         .sap-top-grid {
//           display: grid;
//           grid-template-columns: 1.6fr 0.8fr;
//           gap: 20px;
//           margin-bottom: 20px;
//         }

//         .sap-status-panel {
//           border-radius: 24px;
//           padding: 28px;
//           min-height: 340px;
//           color: #ffffff;
//           position: relative;
//           overflow: hidden;
//           box-shadow: 0 16px 35px rgba(15, 23, 42, 0.16);
//         }

//         .sap-status-panel::after {
//           content: "";
//           position: absolute;
//           height: 220px;
//           width: 220px;
//           border-radius: 50%;
//           right: -70px;
//           top: -70px;
//           background: rgba(255, 255, 255, 0.16);
//         }

//         .sap-status-panel::before {
//           content: "";
//           position: absolute;
//           height: 140px;
//           width: 140px;
//           border-radius: 50%;
//           right: 80px;
//           bottom: -65px;
//           background: rgba(255, 255, 255, 0.13);
//         }

//         .sap-ok {
//           background: linear-gradient(135deg, #15803d 0%, #22c55e 100%);
//         }

//         .sap-nok {
//           background: linear-gradient(135deg, #991b1b 0%, #ef4444 100%);
//         }

//         .sap-warning {
//           background: linear-gradient(135deg, #b45309 0%, #f59e0b 100%);
//         }

//         .sap-neutral {
//           background: linear-gradient(135deg, #334155 0%, #64748b 100%);
//         }

//         .sap-idle {
//           background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%);
//         }

//         .sap-stage-label {
//           position: relative;
//           z-index: 1;
//           font-weight: 900;
//           font-size: 15px;
//           opacity: 0.94;
//           text-transform: uppercase;
//           letter-spacing: 0.06em;
//         }

//         .sap-engine-no {
//           position: relative;
//           z-index: 1;
//           margin-top: 20px;
//           font-size: 44px;
//           font-weight: 950;
//           letter-spacing: 0.03em;
//           word-break: break-all;
//         }

//         .sap-big-status {
//           position: relative;
//           z-index: 1;
//           margin-top: 18px;
//           display: inline-block;
//           font-size: 58px;
//           font-weight: 950;
//           line-height: 1;
//           text-shadow: 0 8px 20px rgba(15, 23, 42, 0.2);
//         }

//         .sap-message {
//           position: relative;
//           z-index: 1;
//           margin-top: 16px;
//           font-size: 17px;
//           max-width: 720px;
//           opacity: 0.96;
//         }

//         .sap-status-footer {
//           position: relative;
//           z-index: 1;
//           display: grid;
//           grid-template-columns: repeat(2, 1fr);
//           gap: 12px;
//           margin-top: 30px;
//         }

//         .sap-status-footer div {
//           background: rgba(255, 255, 255, 0.16);
//           border: 1px solid rgba(255, 255, 255, 0.22);
//           border-radius: 16px;
//           padding: 12px 14px;
//           backdrop-filter: blur(10px);
//         }

//         .sap-status-footer span {
//           display: block;
//           font-size: 12px;
//           opacity: 0.86;
//           margin-bottom: 4px;
//           font-weight: 700;
//         }

//         .sap-status-footer strong {
//           font-size: 14px;
//         }

//         .sap-side-panel {
//           display: flex;
//           flex-direction: column;
//           gap: 16px;
//         }

//         .sap-live-box {
//           background: #ffffff;
//           border-radius: 20px;
//           padding: 18px;
//           border: 1px solid #e2e8f0;
//           box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
//         }

//         .sap-live-title {
//           font-weight: 950;
//           color: #0f172a;
//           margin-bottom: 14px;
//           font-size: 18px;
//         }

//         .sap-live-row {
//           display: flex;
//           justify-content: space-between;
//           gap: 14px;
//           border-bottom: 1px dashed #e2e8f0;
//           padding: 11px 0;
//         }

//         .sap-live-row:last-child {
//           border-bottom: none;
//         }

//         .sap-live-row span {
//           color: #64748b;
//           font-weight: 700;
//         }

//         .sap-live-row strong {
//           color: #0f172a;
//           text-align: right;
//           word-break: break-word;
//         }

//         .sap-send-chip {
//           border-radius: 16px;
//           padding: 18px;
//           text-align: center;
//           font-weight: 950;
//           font-size: 22px;
//           margin-bottom: 12px;
//         }

//         .sap-send-chip.sent {
//           background: #dcfce7;
//           color: #166534;
//         }

//         .sap-send-chip.pending {
//           background: #fef3c7;
//           color: #92400e;
//         }

//         .sap-api-status {
//           color: #64748b;
//           font-size: 14px;
//         }

//         .sap-api-status strong {
//           color: #0f172a;
//         }

//         .sap-stats-grid {
//           display: grid;
//           grid-template-columns: repeat(4, 1fr);
//           gap: 16px;
//           margin-bottom: 20px;
//         }

//         .sap-stat-card {
//           background: #ffffff;
//           border-radius: 20px;
//           padding: 18px;
//           border: 1px solid #e2e8f0;
//           box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
//         }

//         .sap-stat-card.ok {
//           border-color: #bbf7d0;
//           background: linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%);
//         }

//         .sap-stat-card.nok {
//           border-color: #fecaca;
//           background: linear-gradient(180deg, #ffffff 0%, #fef2f2 100%);
//         }

//         .sap-stat-title {
//           color: #64748b;
//           font-weight: 900;
//           font-size: 13px;
//           text-transform: uppercase;
//           letter-spacing: 0.06em;
//         }

//         .sap-stat-value {
//           margin-top: 8px;
//           color: #0f172a;
//           font-weight: 950;
//           font-size: 34px;
//         }

//         .sap-detail-card,
//         .sap-table-card {
//           background: #ffffff;
//           border-radius: 22px;
//           padding: 20px;
//           border: 1px solid #e2e8f0;
//           box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
//           margin-bottom: 20px;
//         }

//         .sap-section-title {
//           font-size: 18px;
//           font-weight: 950;
//           color: #0f172a;
//           margin-bottom: 16px;
//         }

//         .sap-detail-grid {
//           display: grid;
//           grid-template-columns: repeat(3, 1fr);
//           gap: 14px;
//         }

//         .sap-detail-grid div {
//           background: #f8fafc;
//           border-radius: 16px;
//           padding: 14px;
//           border: 1px solid #e2e8f0;
//         }

//         .sap-detail-grid span {
//           display: block;
//           color: #64748b;
//           font-weight: 800;
//           font-size: 13px;
//           margin-bottom: 6px;
//         }

//         .sap-detail-grid strong {
//           color: #0f172a;
//           font-size: 15px;
//           word-break: break-word;
//         }

//         .sap-table-header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           gap: 14px;
//           margin-bottom: 14px;
//         }

//         .sap-table-header small {
//           color: #64748b;
//           font-weight: 700;
//         }

//         .sap-table-responsive {
//           width: 100%;
//           overflow-x: auto;
//         }

//         .sap-table {
//           width: 100%;
//           border-collapse: collapse;
//           margin-bottom: 0;
//         }

//         .sap-table thead th {
//           background: #0f172a;
//           color: #ffffff;
//           font-size: 13px;
//           text-transform: uppercase;
//           letter-spacing: 0.05em;
//           border: none;
//           white-space: nowrap;
//           padding: 13px 12px;
//           text-align: left;
//         }

//         .sap-table tbody td {
//           color: #334155;
//           font-size: 14px;
//           vertical-align: middle;
//           white-space: nowrap;
//           padding: 13px 12px;
//           border-bottom: 1px solid #e2e8f0;
//         }

//         .sap-table tbody tr:hover {
//           background: #f8fafc;
//         }

//         .sap-fw-bold {
//           font-weight: 900;
//           color: #0f172a !important;
//         }

//         .sap-text-success {
//           color: #15803d !important;
//           font-weight: 900;
//         }

//         .sap-text-danger {
//           color: #dc2626 !important;
//           font-weight: 900;
//         }

//         .sap-mini-badge {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           border-radius: 999px;
//           padding: 6px 10px;
//           font-weight: 950;
//           font-size: 12px;
//         }

//         .sap-mini-badge.ok {
//           color: #166534;
//           background: #dcfce7;
//         }

//         .sap-mini-badge.nok {
//           color: #991b1b;
//           background: #fee2e2;
//         }

//         .sap-mini-badge.sent {
//           color: #166534;
//           background: #dcfce7;
//         }

//         .sap-mini-badge.pending {
//           color: #92400e;
//           background: #fef3c7;
//         }

//         .sap-empty-row {
//           text-align: center;
//           padding: 28px !important;
//           color: #64748b !important;
//           font-weight: 700;
//         }

//         @media (max-width: 1100px) {
//           .sap-top-grid {
//             grid-template-columns: 1fr;
//           }

//           .sap-stats-grid {
//             grid-template-columns: repeat(2, 1fr);
//           }

//           .sap-detail-grid {
//             grid-template-columns: repeat(2, 1fr);
//           }
//         }

//         @media (max-width: 768px) {
//           .sap-page {
//             padding: 12px;
//           }

//           .sap-main-card {
//             padding: 16px;
//             border-radius: 18px;
//           }

//           .sap-header {
//             flex-direction: column;
//           }

//           .sap-header-actions {
//             width: 100%;
//             flex-direction: column;
//             align-items: stretch;
//           }

//           .sap-mqtt-badge,
//           .sap-btn {
//             justify-content: center;
//             width: 100%;
//           }

//           .sap-engine-no {
//             font-size: 30px;
//           }

//           .sap-big-status {
//             font-size: 38px;
//           }

//           .sap-status-footer {
//             grid-template-columns: 1fr;
//           }

//           .sap-stats-grid,
//           .sap-detail-grid {
//             grid-template-columns: 1fr;
//           }

//           .sap-table-header {
//             flex-direction: column;
//             align-items: flex-start;
//           }
//         }
//       `}</style>

//       <div className="sap-page">
//         <div className="sap-main-card">
//           <div className="sap-header">
//             <div>
//               <div className="sap-kicker">SAP Offline Engine Verification</div>
//               <h2>SAP Status Screen - Engine</h2>

//             </div>

//             <div className="sap-header-actions">
//               <div className={`sap-mqtt-badge ${mqttConnected ? "on" : "off"}`}>
//                 <span></span>
//                 {mqttConnected ? "MQTT Connected" : "MQTT Disconnected"}
//               </div>

              
//             </div>
//           </div>

//           {error ? <div className="sap-error">{error}</div> : null}

//           <div className="sap-top-grid">
//             <div className={`sap-status-panel ${activeStatusClass}`}>
//               <div className="sap-stage-label">
//                 Current Engine At Stage {STAGE_CODE}
//               </div>

//               <div className="sap-engine-no">{currentEngine}</div>

//               <div className="sap-big-status">{displayStatus}</div>

//               <div className="sap-message">{displayMessage}</div>

//               <div className="sap-status-footer">
//                 <div>
//                   <span>Stage Updated</span>
//                   <strong>{formatDateTime(screenData?.stage_updated_at)}</strong>
//                 </div>

//                 <div>
//                   <span>SAP Checked</span>
//                   <strong>{formatDateTime(screenData?.sap?.checked_at)}</strong>
//                 </div>
//               </div>
//             </div>

//             <div className="sap-side-panel">
//               <div className="sap-live-box">
//                 <div className="sap-live-title">Live MQTT</div>

//                 <div className="sap-live-row">
//                   <span>Topic</span>
//                   <strong>{PITCH_TOPIC}</strong>
//                 </div>

//                 <div className="sap-live-row">
//                   <span>Last Message</span>
//                   <strong>{lastMqttMessage}</strong>
//                 </div>

//                 <div className="sap-live-row">
//                   <span>Last Pitch Time</span>
//                   <strong>{lastPitchAt ? formatDateTime(lastPitchAt) : "-"}</strong>
//                 </div>

//                 <div className="sap-live-row">
//                   <span>Trigger Status</span>
//                   <strong>
//                     {loading
//                       ? "Checking SAP..."
//                       : waitingAfterPitch
//                       ? `Waiting ${countdown}s`
//                       : "Ready"}
//                   </strong>
//                 </div>
//               </div>

//               <div className="sap-live-box">
//                 <div className="sap-live-title">SAP Send Status</div>

//                 <div
//                   className={`sap-send-chip ${
//                     screenData?.sap_sent_to_sap ? "sent" : "pending"
//                   }`}
//                 >
//                   {screenData?.sap_send_status || "NOT SENT TO SAP"}
//                 </div>

//                 <div className="sap-api-status">
//                   API Status:{" "}
//                   <strong>{screenData?.sap?.sap_api_status || "-"}</strong>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="sap-stats-grid">
//             <div className="sap-stat-card">
//               <div className="sap-stat-title">Required Stages</div>
//               <div className="sap-stat-value">{requiredCount}</div>
//             </div>

//             <div className="sap-stat-card ok">
//               <div className="sap-stat-title">OK Stages</div>
//               <div className="sap-stat-value">{okCount}</div>
//             </div>

//             <div className="sap-stat-card nok">
//               <div className="sap-stat-title">NOK Stages</div>
//               <div className="sap-stat-value">{nokCount}</div>
//             </div>

//             <div
//               className={`sap-stat-card ${
//                 overallStatus === "OK" ? "ok" : overallStatus === "NOK" ? "nok" : ""
//               }`}
//             >
//               <div className="sap-stat-title">Overall</div>
//               <div className="sap-stat-value">{overallStatus}</div>
//             </div>
//           </div>

//           <div className="sap-detail-card">
//             <div className="sap-section-title">Current Engine Details</div>

//             <div className="sap-detail-grid">
//               <div>
//                 <span>Engine</span>
//                 <strong>{screenData?.engine_no || screenData?.vin || "-"}</strong>
//               </div>

//               <div>
//                 <span>Model Code</span>
//                 <strong>{screenData?.sap?.model_code || "-"}</strong>
//               </div>

//               <div>
//                 <span>Line Code</span>
//                 <strong>{screenData?.sap?.line_code || "-"}</strong>
//               </div>

//               <div>
//                 <span>SAP Stage No</span>
//                 <strong>{screenData?.sap?.sap_stage_no || "-"}</strong>
//               </div>


//               <div>
//                 <span>Skip Reason</span>
//                 <strong>{screenData?.sap?.skip_reason || "-"}</strong>
//               </div>
//             </div>
//           </div>

          
//         </div>
//       </div>
//     </>
//   );
// };

// export default SapStageStatusScreen;



// import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import axios from "axios";
// import mqtt from "mqtt";
// import API_BASE_URL, { MQTT_BROKER_URL } from "../../config";

// const STAGE_CODE = "180";
// const PITCH_TOPIC = "PITCH"; // yaha apna actual MQTT topic daalna
// const DELAY_SECONDS = 5;

// const SapStageStatusScreen = () => {
//   const [mqttConnected, setMqttConnected] = useState(false);
//   const [lastMqttMessage, setLastMqttMessage] = useState("-");
//   const [lastPitchAt, setLastPitchAt] = useState(null);

//   const [screenData, setScreenData] = useState(null);
//   const [latestRows, setLatestRows] = useState([]);

//   const [loading, setLoading] = useState(false);
//   const [tableLoading, setTableLoading] = useState(false);
//   const [error, setError] = useState("");

//   const [waitingAfterPitch, setWaitingAfterPitch] = useState(false);
//   const [countdown, setCountdown] = useState(0);

//   const countdownTimerRef = useRef(null);
//   const triggerTimeoutRef = useRef(null);
//   const processingRef = useRef(false);

//   const api = useMemo(() => {
//     return axios.create({
//       baseURL: `${API_BASE_URL}/api/sap-offline-engines`,
//       timeout: 30000,
//     });
//   }, []);

//   const formatDateTime = (value) => {
//     if (!value) return "-";

//     try {
//       return new Date(value).toLocaleString("en-IN", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//         hour: "2-digit",
//         minute: "2-digit",
//         second: "2-digit",
//       });
//     } catch {
//       return "-";
//     }
//   };

//   const getPitchValue = (message) => {
//     const text = String(message || "").trim();

//     if (text === "1") return "1";

//     try {
//       const json = JSON.parse(text);

//       const value =
//         json.PITCH ??
//         json.pitch ??
//         json.Pitch ??
//         json.value ??
//         json.data ??
//         json.status;

//       return String(value ?? "").trim();
//     } catch {
//       return text;
//     }
//   };

//   const getStatusClass = (status, isWaiting = false) => {
//     if (isWaiting) return "sap-waiting-orange";

//     if (status === "SAP_OK") return "sap-ok";
//     if (status === "SAP_NOK") return "sap-nok";
//     if (status === "SAP_NOT_CHECKED") return "sap-warning";
//     if (status === "NO_ENGINE") return "sap-neutral";
//     if (status === "STAGE_NOT_FOUND") return "sap-warning";
//     if (status === "PITCH_IGNORED") return "sap-neutral";
//     return "sap-idle";
//   };

//   const fetchCurrentStatus = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await api.get("/current-stage-status", {
//         params: {
//           stageCode: STAGE_CODE,
//         },
//       });

//       setScreenData(response.data);
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to fetch current SAP status"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [api]);

//   const fetchLatestRows = useCallback(async () => {
//     try {
//       setTableLoading(true);

//       const response = await api.get("/latest", {
//         params: {
//           page: 1,
//           limit: 10,
//         },
//       });

//       setLatestRows(response.data?.data || []);
//     } catch (err) {
//       console.error("Latest SAP rows error:", err);
//     } finally {
//       setTableLoading(false);
//     }
//   }, [api]);

//   const callPitchTriggerApi = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await api.post("/pitch-trigger", {
//         pitch: 1,
//         stageCode: STAGE_CODE,
//         delayMs: 0,
//       });

//       setScreenData(response.data);
//       await fetchLatestRows();
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to check SAP status after pitch"
//       );
//     } finally {
//       setLoading(false);
//       setWaitingAfterPitch(false);
//       setCountdown(0);
//       processingRef.current = false;
//     }
//   }, [api, fetchLatestRows]);

//   const startPitchDelay = useCallback(() => {
//     if (processingRef.current) return;

//     processingRef.current = true;

//     // Clear previous EINS / engine / SAP data immediately when pitch comes
//     setScreenData(null);
//     setLatestRows([]);

//     setWaitingAfterPitch(true);
//     setCountdown(DELAY_SECONDS);
//     setError("");

//     if (countdownTimerRef.current) {
//       clearInterval(countdownTimerRef.current);
//     }

//     if (triggerTimeoutRef.current) {
//       clearTimeout(triggerTimeoutRef.current);
//     }

//     countdownTimerRef.current = setInterval(() => {
//       setCountdown((prev) => {
//         if (prev <= 1) {
//           clearInterval(countdownTimerRef.current);
//           return 0;
//         }

//         return prev - 1;
//       });
//     }, 1000);

//     triggerTimeoutRef.current = setTimeout(() => {
//       callPitchTriggerApi();
//     }, DELAY_SECONDS * 1000);
//   }, [callPitchTriggerApi]);

//   useEffect(() => {
//     fetchCurrentStatus();
//     fetchLatestRows();

//     const interval = setInterval(() => {
//       // Do not refresh old/current data while 5-sec timer is running
//       if (!processingRef.current) {
//         fetchCurrentStatus();
//         fetchLatestRows();
//       }
//     }, 20000);

//     return () => clearInterval(interval);
//   }, [fetchCurrentStatus, fetchLatestRows]);

//   useEffect(() => {
//     const client = mqtt.connect(MQTT_BROKER_URL, {
//       username: "mqttuser",
//       password: "Theta@123",
//       reconnectPeriod: 3000,
//       connectTimeout: 4000,
//       clean: true,
//       keepalive: 60,
//     });

//     client.on("connect", () => {
//       setMqttConnected(true);

//       client.subscribe(PITCH_TOPIC, (err) => {
//         if (err) {
//           setError(`MQTT subscribe failed: ${err.message}`);
//         }
//       });
//     });

//     client.on("reconnect", () => {
//       setMqttConnected(false);
//     });

//     client.on("close", () => {
//       setMqttConnected(false);
//     });

//     client.on("error", (err) => {
//       setMqttConnected(false);
//       setError(`MQTT error: ${err.message}`);
//     });

//     client.on("message", (topic, message) => {
//       if (topic !== PITCH_TOPIC) return;

//       const rawMessage = message.toString();
//       const pitchValue = getPitchValue(rawMessage);

//       setLastMqttMessage(rawMessage);
//       setLastPitchAt(new Date());

//       if (pitchValue === "1") {
//         startPitchDelay();
//       }
//     });

//     return () => {
//       if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
//       if (triggerTimeoutRef.current) clearTimeout(triggerTimeoutRef.current);

//       client.end(true);
//     };
//   }, [startPitchDelay]);

//   const manualCheck = async () => {
//     await fetchCurrentStatus();
//     await fetchLatestRows();
//   };

//   const activeStatusClass = getStatusClass(
//     screenData?.screen_status,
//     waitingAfterPitch
//   );

//   const displayStatus = waitingAfterPitch
//     ? `WAIT ${countdown}s`
//     : screenData?.display_status || "WAITING";

//   const displayMessage = waitingAfterPitch
//     ? "Pitch received. Waiting 5 seconds before checking SAP status..."
//     : screenData?.display_message || "Waiting for MQTT pitch or manual check.";

//   const currentEngine = waitingAfterPitch
//     ? "-"
//     : screenData?.engine_no || screenData?.vin || "NO ENGINE";

//   const requiredCount = waitingAfterPitch
//     ? "-"
//     : screenData?.sap?.required_stage_count ?? 0;

//   const okCount = waitingAfterPitch ? "-" : screenData?.sap?.ok_stage_count ?? 0;

//   const nokCount = waitingAfterPitch
//     ? "-"
//     : screenData?.sap?.nok_stage_count ?? 0;

//   const overallStatus = waitingAfterPitch
//     ? "-"
//     : screenData?.sap?.overall_status || "-";

//   return (
//     <>
//       <style>{`
//         .sap-page {
//           min-height: 100vh;
//           background:
//             radial-gradient(circle at top left, rgba(37, 99, 235, 0.14), transparent 35%),
//             linear-gradient(135deg, #f5f7fb 0%, #eef2f7 100%);
//           padding: 24px;
//           font-family: "Segoe UI", Arial, sans-serif;
//         }

//         .sap-main-card {
//           background: rgba(255, 255, 255, 0.96);
//           border-radius: 24px;
//           padding: 24px;
//           box-shadow: 0 18px 45px rgba(15, 23, 42, 0.1);
//           border: 1px solid rgba(226, 232, 240, 0.9);
//         }

//         .sap-header {
//           display: flex;
//           justify-content: space-between;
//           gap: 20px;
//           align-items: flex-start;
//           margin-bottom: 22px;
//         }

//         .sap-kicker {
//           text-transform: uppercase;
//           letter-spacing: 0.12em;
//           font-size: 12px;
//           font-weight: 900;
//           color: #2563eb;
//           margin-bottom: 6px;
//         }

//         .sap-header h2 {
//           margin: 0;
//           color: #0f172a;
//           font-weight: 900;
//           font-size: 30px;
//         }

//         .sap-header p {
//           color: #64748b;
//           margin: 8px 0 0;
//           font-size: 15px;
//         }

//         .sap-header-actions {
//           display: flex;
//           align-items: center;
//           gap: 12px;
//           flex-wrap: wrap;
//           justify-content: flex-end;
//         }

//         .sap-mqtt-badge {
//           display: flex;
//           align-items: center;
//           gap: 8px;
//           border-radius: 999px;
//           padding: 10px 15px;
//           font-weight: 900;
//           font-size: 13px;
//           white-space: nowrap;
//         }

//         .sap-mqtt-badge span {
//           height: 10px;
//           width: 10px;
//           border-radius: 50%;
//           display: inline-block;
//         }

//         .sap-mqtt-badge.on {
//           color: #166534;
//           background: #dcfce7;
//         }

//         .sap-mqtt-badge.on span {
//           background: #22c55e;
//           box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.15);
//         }

//         .sap-mqtt-badge.off {
//           color: #991b1b;
//           background: #fee2e2;
//         }

//         .sap-mqtt-badge.off span {
//           background: #ef4444;
//         }

//         .sap-btn {
//           border: none;
//           outline: none;
//           border-radius: 12px;
//           font-weight: 800;
//           padding: 10px 18px;
//           cursor: pointer;
//           transition: 0.2s ease;
//         }

//         .sap-btn-primary {
//           color: #ffffff;
//           background: #2563eb;
//         }

//         .sap-btn-primary:hover {
//           background: #1d4ed8;
//           transform: translateY(-1px);
//         }

//         .sap-btn-outline {
//           color: #334155;
//           background: #ffffff;
//           border: 1px solid #cbd5e1;
//         }

//         .sap-btn-outline:hover {
//           background: #f8fafc;
//         }

//         .sap-btn:disabled {
//           opacity: 0.65;
//           cursor: not-allowed;
//           transform: none;
//         }

//         .sap-error {
//           background: #fee2e2;
//           color: #991b1b;
//           border: 1px solid #fecaca;
//           padding: 12px 16px;
//           border-radius: 14px;
//           font-weight: 700;
//           margin-bottom: 18px;
//         }

//         .sap-top-grid {
//           display: grid;
//           grid-template-columns: 1.6fr 0.8fr;
//           gap: 20px;
//           margin-bottom: 20px;
//         }

//         .sap-status-panel {
//           border-radius: 24px;
//           padding: 28px;
//           min-height: 340px;
//           color: #ffffff;
//           position: relative;
//           overflow: hidden;
//           box-shadow: 0 16px 35px rgba(15, 23, 42, 0.16);
//         }

//         .sap-status-panel::after {
//           content: "";
//           position: absolute;
//           height: 220px;
//           width: 220px;
//           border-radius: 50%;
//           right: -70px;
//           top: -70px;
//           background: rgba(255, 255, 255, 0.16);
//         }

//         .sap-status-panel::before {
//           content: "";
//           position: absolute;
//           height: 140px;
//           width: 140px;
//           border-radius: 50%;
//           right: 80px;
//           bottom: -65px;
//           background: rgba(255, 255, 255, 0.13);
//         }

//         .sap-ok {
//           background: linear-gradient(135deg, #15803d 0%, #22c55e 100%);
//         }

//         .sap-nok {
//           background: linear-gradient(135deg, #991b1b 0%, #ef4444 100%);
//         }

//         .sap-warning {
//           background: linear-gradient(135deg, #b45309 0%, #f59e0b 100%);
//         }

//         .sap-neutral {
//           background: linear-gradient(135deg, #334155 0%, #64748b 100%);
//         }

//         .sap-idle {
//           background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%);
//         }

//         .sap-waiting-orange {
//           background: linear-gradient(135deg, #c2410c 0%, #f97316 55%, #fb923c 100%);
//           animation: sapWaitingPulse 1s ease-in-out infinite alternate;
//         }

//         @keyframes sapWaitingPulse {
//           from {
//             box-shadow: 0 16px 35px rgba(249, 115, 22, 0.25);
//           }

//           to {
//             box-shadow: 0 16px 45px rgba(249, 115, 22, 0.55);
//           }
//         }

//         .sap-stage-label {
//           position: relative;
//           z-index: 1;
//           font-weight: 900;
//           font-size: 15px;
//           opacity: 0.94;
//           text-transform: uppercase;
//           letter-spacing: 0.06em;
//         }

//         .sap-engine-no {
//           position: relative;
//           z-index: 1;
//           margin-top: 20px;
//           font-size: 44px;
//           font-weight: 950;
//           letter-spacing: 0.03em;
//           word-break: break-all;
//         }

//         .sap-big-status {
//           position: relative;
//           z-index: 1;
//           margin-top: 18px;
//           display: inline-block;
//           font-size: 58px;
//           font-weight: 950;
//           line-height: 1;
//           text-shadow: 0 8px 20px rgba(15, 23, 42, 0.2);
//         }

//         .sap-message {
//           position: relative;
//           z-index: 1;
//           margin-top: 16px;
//           font-size: 17px;
//           max-width: 720px;
//           opacity: 0.96;
//         }

//         .sap-status-footer {
//           position: relative;
//           z-index: 1;
//           display: grid;
//           grid-template-columns: repeat(2, 1fr);
//           gap: 12px;
//           margin-top: 30px;
//         }

//         .sap-status-footer div {
//           background: rgba(255, 255, 255, 0.16);
//           border: 1px solid rgba(255, 255, 255, 0.22);
//           border-radius: 16px;
//           padding: 12px 14px;
//           backdrop-filter: blur(10px);
//         }

//         .sap-status-footer span {
//           display: block;
//           font-size: 12px;
//           opacity: 0.86;
//           margin-bottom: 4px;
//           font-weight: 700;
//         }

//         .sap-status-footer strong {
//           font-size: 14px;
//         }

//         .sap-side-panel {
//           display: flex;
//           flex-direction: column;
//           gap: 16px;
//         }

//         .sap-live-box {
//           background: #ffffff;
//           border-radius: 20px;
//           padding: 18px;
//           border: 1px solid #e2e8f0;
//           box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
//         }

//         .sap-live-title {
//           font-weight: 950;
//           color: #0f172a;
//           margin-bottom: 14px;
//           font-size: 18px;
//         }

//         .sap-live-row {
//           display: flex;
//           justify-content: space-between;
//           gap: 14px;
//           border-bottom: 1px dashed #e2e8f0;
//           padding: 11px 0;
//         }

//         .sap-live-row:last-child {
//           border-bottom: none;
//         }

//         .sap-live-row span {
//           color: #64748b;
//           font-weight: 700;
//         }

//         .sap-live-row strong {
//           color: #0f172a;
//           text-align: right;
//           word-break: break-word;
//         }

//         .sap-send-chip {
//           border-radius: 16px;
//           padding: 18px;
//           text-align: center;
//           font-weight: 950;
//           font-size: 22px;
//           margin-bottom: 12px;
//         }

//         .sap-send-chip.sent {
//           background: #dcfce7;
//           color: #166534;
//         }

//         .sap-send-chip.pending {
//           background: #fef3c7;
//           color: #92400e;
//         }

//         .sap-api-status {
//           color: #64748b;
//           font-size: 14px;
//         }

//         .sap-api-status strong {
//           color: #0f172a;
//         }

//         .sap-stats-grid {
//           display: grid;
//           grid-template-columns: repeat(4, 1fr);
//           gap: 16px;
//           margin-bottom: 20px;
//         }

//         .sap-stat-card {
//           background: #ffffff;
//           border-radius: 20px;
//           padding: 18px;
//           border: 1px solid #e2e8f0;
//           box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
//         }

//         .sap-stat-card.ok {
//           border-color: #bbf7d0;
//           background: linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%);
//         }

//         .sap-stat-card.nok {
//           border-color: #fecaca;
//           background: linear-gradient(180deg, #ffffff 0%, #fef2f2 100%);
//         }

//         .sap-stat-title {
//           color: #64748b;
//           font-weight: 900;
//           font-size: 13px;
//           text-transform: uppercase;
//           letter-spacing: 0.06em;
//         }

//         .sap-stat-value {
//           margin-top: 8px;
//           color: #0f172a;
//           font-weight: 950;
//           font-size: 34px;
//         }

//         .sap-detail-card,
//         .sap-table-card {
//           background: #ffffff;
//           border-radius: 22px;
//           padding: 20px;
//           border: 1px solid #e2e8f0;
//           box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
//           margin-bottom: 20px;
//         }

//         .sap-section-title {
//           font-size: 18px;
//           font-weight: 950;
//           color: #0f172a;
//           margin-bottom: 16px;
//         }

//         .sap-detail-grid {
//           display: grid;
//           grid-template-columns: repeat(3, 1fr);
//           gap: 14px;
//         }

//         .sap-detail-grid div {
//           background: #f8fafc;
//           border-radius: 16px;
//           padding: 14px;
//           border: 1px solid #e2e8f0;
//         }

//         .sap-detail-grid span {
//           display: block;
//           color: #64748b;
//           font-weight: 800;
//           font-size: 13px;
//           margin-bottom: 6px;
//         }

//         .sap-detail-grid strong {
//           color: #0f172a;
//           font-size: 15px;
//           word-break: break-word;
//         }

//         .sap-table-header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           gap: 14px;
//           margin-bottom: 14px;
//         }

//         .sap-table-header small {
//           color: #64748b;
//           font-weight: 700;
//         }

//         .sap-table-responsive {
//           width: 100%;
//           overflow-x: auto;
//         }

//         .sap-table {
//           width: 100%;
//           border-collapse: collapse;
//           margin-bottom: 0;
//         }

//         .sap-table thead th {
//           background: #0f172a;
//           color: #ffffff;
//           font-size: 13px;
//           text-transform: uppercase;
//           letter-spacing: 0.05em;
//           border: none;
//           white-space: nowrap;
//           padding: 13px 12px;
//           text-align: left;
//         }

//         .sap-table tbody td {
//           color: #334155;
//           font-size: 14px;
//           vertical-align: middle;
//           white-space: nowrap;
//           padding: 13px 12px;
//           border-bottom: 1px solid #e2e8f0;
//         }

//         .sap-table tbody tr:hover {
//           background: #f8fafc;
//         }

//         .sap-fw-bold {
//           font-weight: 900;
//           color: #0f172a !important;
//         }

//         .sap-text-success {
//           color: #15803d !important;
//           font-weight: 900;
//         }

//         .sap-text-danger {
//           color: #dc2626 !important;
//           font-weight: 900;
//         }

//         .sap-mini-badge {
//           display: inline-flex;
//           align-items: center;
//           justify-content: center;
//           border-radius: 999px;
//           padding: 6px 10px;
//           font-weight: 950;
//           font-size: 12px;
//         }

//         .sap-mini-badge.ok {
//           color: #166534;
//           background: #dcfce7;
//         }

//         .sap-mini-badge.nok {
//           color: #991b1b;
//           background: #fee2e2;
//         }

//         .sap-mini-badge.sent {
//           color: #166534;
//           background: #dcfce7;
//         }

//         .sap-mini-badge.pending {
//           color: #92400e;
//           background: #fef3c7;
//         }

//         .sap-empty-row {
//           text-align: center;
//           padding: 28px !important;
//           color: #64748b !important;
//           font-weight: 700;
//         }

//         @media (max-width: 1100px) {
//           .sap-top-grid {
//             grid-template-columns: 1fr;
//           }

//           .sap-stats-grid {
//             grid-template-columns: repeat(2, 1fr);
//           }

//           .sap-detail-grid {
//             grid-template-columns: repeat(2, 1fr);
//           }
//         }

//         @media (max-width: 768px) {
//           .sap-page {
//             padding: 12px;
//           }

//           .sap-main-card {
//             padding: 16px;
//             border-radius: 18px;
//           }

//           .sap-header {
//             flex-direction: column;
//           }

//           .sap-header-actions {
//             width: 100%;
//             flex-direction: column;
//             align-items: stretch;
//           }

//           .sap-mqtt-badge,
//           .sap-btn {
//             justify-content: center;
//             width: 100%;
//           }

//           .sap-engine-no {
//             font-size: 30px;
//           }

//           .sap-big-status {
//             font-size: 38px;
//           }

//           .sap-status-footer {
//             grid-template-columns: 1fr;
//           }

//           .sap-stats-grid,
//           .sap-detail-grid {
//             grid-template-columns: 1fr;
//           }

//           .sap-table-header {
//             flex-direction: column;
//             align-items: flex-start;
//           }
//         }
//       `}</style>

//       <div className="sap-page">
//         <div className="sap-main-card">
//           <div className="sap-header">
//             <div>
//               <div className="sap-kicker">SAP Offline Engine Verification</div>
//               <h2>SAP Status Screen - Engine Line 1</h2>
//             </div>

//             <div className="sap-header-actions">
//               <div className={`sap-mqtt-badge ${mqttConnected ? "on" : "off"}`}>
//                 <span></span>
//                 {mqttConnected ? "MQTT Connected" : "MQTT Disconnected"}
//               </div>
//             </div>
//           </div>

//           {error ? <div className="sap-error">{error}</div> : null}

//           <div className="sap-top-grid">
//             <div className={`sap-status-panel ${activeStatusClass}`}>
//               <div className="sap-stage-label">
//                 Current Engine at SAP Stage
//               </div>

//               <div className="sap-engine-no">{currentEngine}</div>

//               <div className="sap-big-status">{displayStatus}</div>

//               <div className="sap-message">{displayMessage}</div>

//               <div className="sap-status-footer">
//                 <div>
//                   <span>Stage Updated</span>
//                   <strong>
//                     {waitingAfterPitch
//                       ? "-"
//                       : formatDateTime(screenData?.stage_updated_at)}
//                   </strong>
//                 </div>

//                 <div>
//                   <span>SAP Checked</span>
//                   <strong>
//                     {waitingAfterPitch
//                       ? "-"
//                       : formatDateTime(screenData?.sap?.checked_at)}
//                   </strong>
//                 </div>
//               </div>
//             </div>

//             <div className="sap-side-panel">
//               <div className="sap-live-box">
//                 <div className="sap-live-title">Live MQTT</div>

                

//                 <div className="sap-live-row">
//                   <span>Last Pitch Time</span>
//                   <strong>{lastPitchAt ? formatDateTime(lastPitchAt) : "-"}</strong>
//                 </div>

//                 <div className="sap-live-row">
//                   <span>Trigger Status</span>
//                   <strong>
//                     {loading
//                       ? "Checking SAP..."
//                       : waitingAfterPitch
//                       ? `Waiting ${countdown}s`
//                       : "Ready"}
//                   </strong>
//                 </div>
//               </div>

//               <div className="sap-live-box">
//                 <div className="sap-live-title">SAP Send Status</div>

//                 <div
//                   className={`sap-send-chip ${
//                     !waitingAfterPitch && screenData?.sap_sent_to_sap
//                       ? "sent"
//                       : "pending"
//                   }`}
//                 >
//                   {waitingAfterPitch
//                     ? "WAITING"
//                     : screenData?.sap_send_status || "NOT SENT TO SAP"}
//                 </div>

//                 <div className="sap-api-status">
//                   Status:{" "}
//                   <strong>
//                     {waitingAfterPitch ? "-" : screenData?.sap?.sap_api_status || "-"}
//                   </strong>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="sap-stats-grid">
//             <div className="sap-stat-card">
//               <div className="sap-stat-title">Required Stages</div>
//               <div className="sap-stat-value">{requiredCount}</div>
//             </div>

//             <div className="sap-stat-card ok">
//               <div className="sap-stat-title">OK Stages</div>
//               <div className="sap-stat-value">{okCount}</div>
//             </div>

//             <div className="sap-stat-card nok">
//               <div className="sap-stat-title">NOK Stages</div>
//               <div className="sap-stat-value">{nokCount}</div>
//             </div>

//             <div
//               className={`sap-stat-card ${
//                 overallStatus === "OK" ? "ok" : overallStatus === "NOK" ? "nok" : ""
//               }`}
//             >
//               <div className="sap-stat-title">Overall</div>
//               <div className="sap-stat-value">{overallStatus}</div>
//             </div>
//           </div>

//           <div className="sap-detail-card">
//             <div className="sap-section-title">Current Engine Details</div>

//             <div className="sap-detail-grid">
//               <div>
//                 <span>Engine</span>
//                 <strong>
//                   {waitingAfterPitch
//                     ? "-"
//                     : screenData?.engine_no || screenData?.vin || "-"}
//                 </strong>
//               </div>

//               <div>
//                 <span>Model Code</span>
//                 <strong>
//                   {waitingAfterPitch ? "-" : screenData?.sap?.model_code || "-"}
//                 </strong>
//               </div>

//               <div>
//                 <span>Skip Reason</span>
//                 <strong>
//                   {waitingAfterPitch ? "-" : screenData?.sap?.skip_reason || "-"}
//                 </strong>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default SapStageStatusScreen;





import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import mqtt from "mqtt";
import API_BASE_URL, { MQTT_BROKER_URL } from "../../config";

const STAGE_CODE = "180";
const PITCH_TOPIC = "PITCH";
const DELAY_SECONDS = 5;

const SapStageStatusScreen = () => {
  const [mqttConnected, setMqttConnected] = useState(false);
  const [lastMqttMessage, setLastMqttMessage] = useState("-");
  const [lastPitchAt, setLastPitchAt] = useState(null);

  const [screenData, setScreenData] = useState(null);
  const [latestRows, setLatestRows] = useState([]);

  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState("");

  const [waitingAfterPitch, setWaitingAfterPitch] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const countdownTimerRef = useRef(null);
  const triggerTimeoutRef = useRef(null);
  const processingRef = useRef(false);

  const api = useMemo(() => {
    return axios.create({
      baseURL: `${API_BASE_URL}/api/sap-offline-engines`,
      timeout: 30000,
    });
  }, []);

  const formatDateTime = (value) => {
    if (!value) return "-";

    try {
      return new Date(value).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return "-";
    }
  };

  const getPitchValue = (message) => {
    const text = String(message || "").trim();

    if (text === "1") return "1";

    try {
      const json = JSON.parse(text);

      const value =
        json.PITCH ??
        json.pitch ??
        json.Pitch ??
        json.value ??
        json.data ??
        json.status;

      return String(value ?? "").trim();
    } catch {
      return text;
    }
  };

  const getStatusClass = (status, isWaiting = false) => {
    if (isWaiting) return "sap-waiting-orange";

    if (status === "SAP_OK") return "sap-ok";
    if (status === "SAP_NOK") return "sap-nok";
    if (status === "SAP_NOT_CHECKED") return "sap-warning";
    if (status === "NO_ENGINE") return "sap-neutral";
    if (status === "STAGE_NOT_FOUND") return "sap-warning";
    if (status === "PITCH_IGNORED") return "sap-neutral";

    return "sap-idle";
  };

  const fetchCurrentStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/current-stage-status", {
        params: {
          stageCode: STAGE_CODE,
        },
      });

      setScreenData(response.data);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch current SAP status"
      );
    } finally {
      setLoading(false);
    }
  }, [api]);

  const fetchLatestRows = useCallback(async () => {
    try {
      setTableLoading(true);

      const response = await api.get("/latest", {
        params: {
          page: 1,
          limit: 10,
        },
      });

      setLatestRows(response.data?.data || []);
    } catch (err) {
      console.error("Latest SAP rows error:", err);
    } finally {
      setTableLoading(false);
    }
  }, [api]);

  const callPitchTriggerApi = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.post("/pitch-trigger", {
        pitch: 1,
        stageCode: STAGE_CODE,
        delayMs: 0,
      });

      setScreenData(response.data);
      await fetchLatestRows();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to check SAP status after pitch"
      );
    } finally {
      setLoading(false);
      setWaitingAfterPitch(false);
      setCountdown(0);
      processingRef.current = false;
    }
  }, [api, fetchLatestRows]);

  const startPitchDelay = useCallback(() => {
    if (processingRef.current) return;

    processingRef.current = true;

    setScreenData(null);
    setLatestRows([]);

    setWaitingAfterPitch(true);
    setCountdown(DELAY_SECONDS);
    setError("");

    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
    }

    if (triggerTimeoutRef.current) {
      clearTimeout(triggerTimeoutRef.current);
    }

    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownTimerRef.current);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    triggerTimeoutRef.current = setTimeout(() => {
      callPitchTriggerApi();
    }, DELAY_SECONDS * 1000);
  }, [callPitchTriggerApi]);

  useEffect(() => {
    fetchCurrentStatus();
    fetchLatestRows();

    const interval = setInterval(() => {
      if (!processingRef.current) {
        fetchCurrentStatus();
        fetchLatestRows();
      }
    }, 20000);

    return () => clearInterval(interval);
  }, [fetchCurrentStatus, fetchLatestRows]);

  useEffect(() => {
    const client = mqtt.connect(MQTT_BROKER_URL, {
      username: "mqttuser",
      password: "Theta@123",
      reconnectPeriod: 3000,
      connectTimeout: 4000,
      clean: true,
      keepalive: 60,
    });

    client.on("connect", () => {
      setMqttConnected(true);

      client.subscribe(PITCH_TOPIC, (err) => {
        if (err) {
          setError(`MQTT subscribe failed: ${err.message}`);
        }
      });
    });

    client.on("reconnect", () => {
      setMqttConnected(false);
    });

    client.on("close", () => {
      setMqttConnected(false);
    });

    client.on("error", (err) => {
      setMqttConnected(false);
      setError(`MQTT error: ${err.message}`);
    });

    client.on("message", (topic, message) => {
      if (topic !== PITCH_TOPIC) return;

      const rawMessage = message.toString();
      const pitchValue = getPitchValue(rawMessage);

      setLastMqttMessage(rawMessage);
      setLastPitchAt(new Date());

      if (pitchValue === "1") {
        startPitchDelay();
      }
    });

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (triggerTimeoutRef.current) clearTimeout(triggerTimeoutRef.current);

      client.end(true);
    };
  }, [startPitchDelay]);

  const manualCheck = async () => {
    await fetchCurrentStatus();
    await fetchLatestRows();
  };

  const activeStatusClass = getStatusClass(
    screenData?.screen_status,
    waitingAfterPitch
  );

  const displayStatus = waitingAfterPitch
    ? `WAIT ${countdown}s`
    : screenData?.display_status || "WAITING";

  const displayMessage = waitingAfterPitch
    ? "Pitch received. Waiting 5 seconds before checking SAP status..."
    : screenData?.display_message || "Waiting for MQTT pitch or manual check.";

  const currentEngine = waitingAfterPitch
    ? "-"
    : screenData?.engine_no || screenData?.vin || "NO ENGINE";

  const requiredCount = waitingAfterPitch
    ? "-"
    : screenData?.sap?.required_stage_count ?? 0;

  const okCount = waitingAfterPitch ? "-" : screenData?.sap?.ok_stage_count ?? 0;

  const nokCount = waitingAfterPitch
    ? "-"
    : screenData?.sap?.nok_stage_count ?? 0;

  const overallStatus = waitingAfterPitch
    ? "-"
    : screenData?.sap?.overall_status || "-";

  return (
    <>
      <style>{`
        .sap-page {
          min-height: 100vh;
          padding: 18px;
          background:
            radial-gradient(circle at 10% 0%, rgba(220, 38, 38, 0.17), transparent 30%),
            radial-gradient(circle at 90% 10%, rgba(245, 158, 11, 0.12), transparent 28%),
            linear-gradient(135deg, #fff7f7 0%, #f8eeee 45%, #f1f5f9 100%);
          font-family: Inter, "Segoe UI", Arial, sans-serif;
          color: #0f172a;
        }

        .sap-main-card {
          min-height: calc(100vh - 36px);
          background:
            linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(248, 250, 252, 0.96));
          border-radius: 22px;
          padding: 18px;
          border: 1px solid rgba(226, 232, 240, 0.95);
          box-shadow:
            0 24px 60px rgba(127, 29, 29, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          position: relative;
          overflow: hidden;
        }

        .sap-main-card::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(220, 38, 38, 0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(220, 38, 38, 0.035) 1px, transparent 1px);
          background-size: 42px 42px;
          opacity: 0.48;
          pointer-events: none;
        }

        .sap-main-card::after {
          content: "";
          position: absolute;
          right: -120px;
          top: -120px;
          width: 320px;
          height: 320px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(220, 38, 38, 0.13), transparent 66%);
          pointer-events: none;
        }

        .sap-main-card > * {
          position: relative;
          z-index: 1;
        }

        .sap-header {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          align-items: center;
          margin-bottom: 16px;
          padding: 2px 2px 14px;
          border-bottom: 1px solid #e2e8f0;
        }

        .sap-kicker {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-transform: uppercase;
          letter-spacing: 0.16em;
          font-size: 11px;
          font-weight: 950;
          color: #dc2626;
          margin-bottom: 6px;
        }

        .sap-kicker::before {
          content: "";
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #dc2626;
          box-shadow: 0 0 14px rgba(220, 38, 38, 0.55);
        }

        .sap-header h2 {
          margin: 0;
          color: #0f172a;
          font-weight: 950;
          font-size: 26px;
          letter-spacing: -0.5px;
        }

        .sap-header p {
          color: #64748b;
          margin: 5px 0 0;
          font-size: 13px;
          font-weight: 650;
        }

        .sap-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        .sap-mqtt-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          border-radius: 999px;
          padding: 10px 14px;
          font-weight: 950;
          font-size: 12px;
          white-space: nowrap;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          box-shadow: 0 8px 20px rgba(127, 29, 29, 0.07);
        }

        .sap-mqtt-badge span {
          height: 9px;
          width: 9px;
          border-radius: 50%;
          display: inline-block;
        }

        .sap-mqtt-badge.on {
          color: #166534;
          background: #f0fdf4;
          border-color: #bbf7d0;
        }

        .sap-mqtt-badge.on span {
          background: #22c55e;
          box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.14);
          animation: sapDotPulse 1.4s ease-in-out infinite;
        }

        .sap-mqtt-badge.off {
          color: #991b1b;
          background: #fef2f2;
          border-color: #fecaca;
        }

        .sap-mqtt-badge.off span {
          background: #ef4444;
        }

        .sap-btn {
          border: none;
          outline: none;
          border-radius: 12px;
          font-weight: 850;
          padding: 10px 16px;
          cursor: pointer;
          transition: 0.22s ease;
        }

        .sap-btn-primary {
          color: #ffffff;
          background: linear-gradient(135deg, #b91c1c, #ef4444);
          box-shadow: 0 12px 24px rgba(220, 38, 38, 0.18);
        }

        .sap-btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 16px 30px rgba(220, 38, 38, 0.28);
        }

        .sap-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .sap-error {
          background: #fef2f2;
          color: #991b1b;
          border: 1px solid #fecaca;
          padding: 12px 14px;
          border-radius: 14px;
          font-weight: 800;
          margin-bottom: 16px;
          box-shadow: 0 12px 28px rgba(127, 29, 29, 0.08);
        }

        .sap-top-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.55fr) minmax(310px, 0.75fr);
          gap: 14px;
          margin-bottom: 14px;
        }

        .sap-status-panel {
          border-radius: 22px;
          padding: 24px;
          min-height: 320px;
          color: #ffffff;
          position: relative;
          overflow: hidden;
          box-shadow: 0 18px 42px rgba(127, 29, 29, 0.18);
          border: 1px solid rgba(255, 255, 255, 0.42);
        }

        .sap-status-panel::after {
          content: "";
          position: absolute;
          height: 230px;
          width: 230px;
          border-radius: 50%;
          right: -76px;
          top: -76px;
          background: rgba(255, 255, 255, 0.16);
        }

        .sap-status-panel::before {
          content: "";
          position: absolute;
          inset: 0;
          background:
            linear-gradient(115deg, rgba(255,255,255,0.18), transparent 32%),
            repeating-linear-gradient(
              120deg,
              transparent 0px,
              transparent 30px,
              rgba(255,255,255,0.045) 32px,
              transparent 34px
            );
          pointer-events: none;
        }

        .sap-ok {
          background: linear-gradient(135deg, #15803d 0%, #22c55e 100%);
        }

        .sap-nok {
          background: linear-gradient(135deg, #991b1b 0%, #ef4444 100%);
        }

        .sap-warning {
          background: linear-gradient(135deg, #b45309 0%, #f59e0b 100%);
        }

        .sap-neutral {
          background: linear-gradient(135deg, #475569 0%, #94a3b8 100%);
        }

        .sap-idle {
          background: linear-gradient(135deg, #7f1d1d 0%, #dc2626 60%, #ef4444 100%);
        }

        .sap-waiting-orange {
          background: linear-gradient(135deg, #c2410c 0%, #f97316 55%, #fb923c 100%);
          animation: sapWaitingPulse 0.9s ease-in-out infinite alternate;
        }

        .sap-stage-label {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          gap: 9px;
          font-weight: 950;
          font-size: 13px;
          opacity: 0.96;
          text-transform: uppercase;
          letter-spacing: 0.09em;
          background: rgba(255,255,255,0.18);
          border: 1px solid rgba(255,255,255,0.24);
          border-radius: 999px;
          padding: 8px 12px;
          backdrop-filter: blur(12px);
        }

        .sap-stage-label::before {
          content: "";
          height: 8px;
          width: 8px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 14px currentColor;
        }

        .sap-engine-no {
          position: relative;
          z-index: 1;
          margin-top: 22px;
          font-size: clamp(34px, 4vw, 58px);
          font-weight: 950;
          letter-spacing: 0.02em;
          word-break: break-all;
          line-height: 1.02;
          text-shadow: 0 14px 28px rgba(0, 0, 0, 0.18);
        }

        .sap-big-status {
          position: relative;
          z-index: 1;
          margin-top: 14px;
          display: inline-block;
          font-size: clamp(42px, 5vw, 76px);
          font-weight: 950;
          line-height: 0.95;
          text-transform: uppercase;
          letter-spacing: -1.5px;
          text-shadow: 0 12px 28px rgba(0, 0, 0, 0.2);
        }

        .sap-message {
          position: relative;
          z-index: 1;
          margin-top: 16px;
          font-size: 16px;
          max-width: 760px;
          opacity: 0.96;
          font-weight: 650;
        }

        .sap-status-footer {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-top: 26px;
        }

        .sap-status-footer div {
          background: rgba(255, 255, 255, 0.18);
          border: 1px solid rgba(255, 255, 255, 0.24);
          border-radius: 16px;
          padding: 12px 13px;
          backdrop-filter: blur(12px);
        }

        .sap-status-footer span {
          display: block;
          font-size: 11px;
          opacity: 0.86;
          margin-bottom: 4px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .sap-status-footer strong {
          font-size: 13px;
          font-weight: 900;
        }

        .sap-side-panel {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sap-live-box {
          background: #ffffff;
          border-radius: 20px;
          padding: 16px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 14px 32px rgba(127, 29, 29, 0.08);
        }

        .sap-live-title {
          font-weight: 950;
          color: #0f172a;
          margin-bottom: 12px;
          font-size: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .sap-live-title::before {
          content: "";
          width: 4px;
          height: 18px;
          border-radius: 99px;
          background: #dc2626;
          box-shadow: 0 0 14px rgba(220, 38, 38, 0.45);
        }

        .sap-live-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          border-bottom: 1px dashed #cbd5e1;
          padding: 10px 0;
        }

        .sap-live-row:last-child {
          border-bottom: none;
        }

        .sap-live-row span {
          color: #64748b;
          font-weight: 750;
          font-size: 13px;
        }

        .sap-live-row strong {
          color: #0f172a;
          text-align: right;
          word-break: break-word;
          font-size: 13px;
          font-weight: 900;
        }

        .sap-send-chip {
          border-radius: 16px;
          padding: 17px;
          text-align: center;
          font-weight: 950;
          font-size: 23px;
          margin-bottom: 12px;
          letter-spacing: -0.5px;
        }

        .sap-send-chip.sent {
          background: #dcfce7;
          color: #166534;
          border: 1px solid #bbf7d0;
        }

        .sap-send-chip.pending {
          background: #fef3c7;
          color: #92400e;
          border: 1px solid #fde68a;
        }

        .sap-api-status {
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
        }

        .sap-api-status strong {
          color: #0f172a;
        }

        .sap-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 14px;
        }

        .sap-stat-card {
          background: #ffffff;
          border-radius: 18px;
          padding: 16px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 12px 30px rgba(127, 29, 29, 0.07);
          transition: 0.22s ease;
          position: relative;
          overflow: hidden;
        }

        .sap-stat-card::after {
          content: "";
          position: absolute;
          right: -36px;
          top: -36px;
          width: 86px;
          height: 86px;
          border-radius: 50%;
          background: rgba(220, 38, 38, 0.065);
        }

        .sap-stat-card:hover {
          transform: translateY(-2px);
          border-color: rgba(220, 38, 38, 0.35);
        }

        .sap-stat-card.ok {
          border-color: #bbf7d0;
          background:
            radial-gradient(circle at top right, rgba(34, 197, 94, 0.12), transparent 35%),
            #ffffff;
        }

        .sap-stat-card.nok {
          border-color: #fecaca;
          background:
            radial-gradient(circle at top right, rgba(239, 68, 68, 0.13), transparent 35%),
            #ffffff;
        }

        .sap-stat-title {
          color: #64748b;
          font-weight: 900;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .sap-stat-value {
          margin-top: 8px;
          color: #0f172a;
          font-weight: 950;
          font-size: 34px;
          letter-spacing: -1px;
        }

        .sap-detail-card {
          background: #ffffff;
          border-radius: 20px;
          padding: 17px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 12px 30px rgba(127, 29, 29, 0.07);
        }

        .sap-section-title {
          font-size: 17px;
          font-weight: 950;
          color: #0f172a;
          margin-bottom: 13px;
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .sap-section-title::before {
          content: "";
          width: 5px;
          height: 20px;
          border-radius: 99px;
          background: #dc2626;
        }

        .sap-detail-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .sap-detail-grid div {
          background: #f8fafc;
          border-radius: 15px;
          padding: 13px;
          border: 1px solid #e2e8f0;
        }

        .sap-detail-grid span {
          display: block;
          color: #64748b;
          font-weight: 850;
          font-size: 12px;
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.07em;
        }

        .sap-detail-grid strong {
          color: #0f172a;
          font-size: 15px;
          word-break: break-word;
          font-weight: 900;
        }

        @keyframes sapWaitingPulse {
          from {
            box-shadow: 0 18px 42px rgba(249, 115, 22, 0.22);
          }

          to {
            box-shadow: 0 18px 58px rgba(249, 115, 22, 0.46);
          }
        }

        @keyframes sapDotPulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }

          50% {
            opacity: 0.55;
            transform: scale(0.78);
          }
        }

        @media (max-width: 1100px) {
          .sap-top-grid {
            grid-template-columns: 1fr;
          }

          .sap-stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .sap-detail-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .sap-page {
            padding: 10px;
          }

          .sap-main-card {
            padding: 14px;
            border-radius: 18px;
          }

          .sap-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .sap-header-actions {
            width: 100%;
            flex-direction: column;
            align-items: stretch;
          }

          .sap-mqtt-badge,
          .sap-btn {
            justify-content: center;
            width: 100%;
          }

          .sap-status-panel {
            padding: 18px;
            min-height: 300px;
          }

          .sap-status-footer {
            grid-template-columns: 1fr;
          }

          .sap-stats-grid,
          .sap-detail-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="sap-page">
        <div className="sap-main-card">
          <div className="sap-header">
            <div>
              <div className="sap-kicker">SAP Offline Engine Verification</div>
              <h2>SAP Status Screen - Engine Line 1</h2>
              <p>
                Stage Code {STAGE_CODE} · MQTT Topic {PITCH_TOPIC}
              </p>
            </div>

            <div className="sap-header-actions">
              <div className={`sap-mqtt-badge ${mqttConnected ? "on" : "off"}`}>
                <span></span>
                {mqttConnected ? "MQTT Connected" : "MQTT Disconnected"}
              </div>

            </div>
          </div>

          {error ? <div className="sap-error">{error}</div> : null}

          <div className="sap-top-grid">
            <div className={`sap-status-panel ${activeStatusClass}`}>
              <div className="sap-stage-label">Current Engine at SAP Stage</div>

              <div className="sap-engine-no">{currentEngine}</div>

              <div className="sap-big-status">{displayStatus}</div>

              <div className="sap-message">{displayMessage}</div>

              <div className="sap-status-footer">
                <div>
                  <span>Stage Updated</span>
                  <strong>
                    {waitingAfterPitch
                      ? "-"
                      : formatDateTime(screenData?.stage_updated_at)}
                  </strong>
                </div>

                <div>
                  <span>SAP Checked</span>
                  <strong>
                    {waitingAfterPitch
                      ? "-"
                      : formatDateTime(screenData?.sap?.checked_at)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="sap-side-panel">
              <div className="sap-live-box">
                <div className="sap-live-title">Live MQTT</div>

                

                <div className="sap-live-row">
                  <span>Last Pitch Time</span>
                  <strong>{lastPitchAt ? formatDateTime(lastPitchAt) : "-"}</strong>
                </div>

                <div className="sap-live-row">
                  <span>Trigger Status</span>
                  <strong>
                    {loading
                      ? "Checking SAP..."
                      : waitingAfterPitch
                      ? `Waiting ${countdown}s`
                      : "Ready"}
                  </strong>
                </div>
              </div>

              <div className="sap-live-box">
                <div className="sap-live-title">SAP Send Status</div>

                <div
                  className={`sap-send-chip ${
                    !waitingAfterPitch && screenData?.sap_sent_to_sap
                      ? "sent"
                      : "pending"
                  }`}
                >
                  {waitingAfterPitch
                    ? "WAITING"
                    : screenData?.sap_send_status || "NOT SENT TO SAP"}
                </div>

                <div className="sap-api-status">
                  Status:{" "}
                  <strong>
                    {waitingAfterPitch
                      ? "-"
                      : screenData?.sap?.sap_api_status || "-"}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div className="sap-stats-grid">
            <div className="sap-stat-card">
              <div className="sap-stat-title">Required Stages</div>
              <div className="sap-stat-value">{requiredCount}</div>
            </div>

            <div className="sap-stat-card ok">
              <div className="sap-stat-title">OK Stages</div>
              <div className="sap-stat-value">{okCount}</div>
            </div>

            <div className="sap-stat-card nok">
              <div className="sap-stat-title">NOK Stages</div>
              <div className="sap-stat-value">{nokCount}</div>
            </div>

            <div
              className={`sap-stat-card ${
                overallStatus === "OK" ? "ok" : overallStatus === "NOK" ? "nok" : ""
              }`}
            >
              <div className="sap-stat-title">Overall</div>
              <div className="sap-stat-value">{overallStatus}</div>
            </div>
          </div>

          <div className="sap-detail-card">
            <div className="sap-section-title">Current Engine Details</div>

            <div className="sap-detail-grid">
              <div>
                <span>Engine / VIN</span>
                <strong>
                  {waitingAfterPitch
                    ? "-"
                    : screenData?.engine_no || screenData?.vin || "-"}
                </strong>
              </div>

              <div>
                <span>Model Code</span>
                <strong>
                  {waitingAfterPitch ? "-" : screenData?.sap?.model_code || "-"}
                </strong>
              </div>

              <div>
                <span>Skip Reason</span>
                <strong>
                  {waitingAfterPitch ? "-" : screenData?.sap?.skip_reason || "-"}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SapStageStatusScreen;