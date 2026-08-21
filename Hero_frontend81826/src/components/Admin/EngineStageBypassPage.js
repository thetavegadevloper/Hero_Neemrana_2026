



// import React, { useEffect, useMemo, useState } from "react";
// import axios from "axios";
// import {
//   Eye,
//   RotateCcw,
//   Trash2,
//   Search,
//   CheckCircle2,
//   X,
// } from "lucide-react";
// import { toast } from "react-toastify";
// import API_BASE_URL from "../../config";

// const API_BASE = `${API_BASE_URL}/api/engine-stage-bypass`;
// const STAGES_API = `${API_BASE_URL}/api/stages`;

// export default function EngineStageBypassPage() {
//   const [identifier, setIdentifier] = useState("");
//   const [current, setCurrent] = useState(null);

//   const [allStages, setAllStages] = useState([]);
//   const [futureStages, setFutureStages] = useState([]);
//   const [selectedStageIds, setSelectedStageIds] = useState([]);

//   const [plans, setPlans] = useState([]);
//   const [stageSearch, setStageSearch] = useState("");

//   const [loading, setLoading] = useState(false);
//   const [saving, setSaving] = useState(false);

//   const [showStageView, setShowStageView] = useState(false);
//   const [viewPlan, setViewPlan] = useState(null);

//   const [showReasonModal, setShowReasonModal] = useState(false);
//   const [bypassReason, setBypassReason] = useState("");

//   const selectedCount = useMemo(
//     () => selectedStageIds.length,
//     [selectedStageIds]
//   );

//   const normalizeStagesResponse = (data) => {
//     if (Array.isArray(data)) return data;
//     if (Array.isArray(data?.data)) return data.data;
//     if (Array.isArray(data?.stages)) return data.stages;
//     if (Array.isArray(data?.result)) return data.result;
//     return [];
//   };

//   const getStageNo = (stage) => Number(stage.stage_no || stage.stageNo || 0);

//   const getStageId = (stage) => String(stage.stage_id || stage.stageId || "");

//   const getStageType = (stage) =>
//     String(stage.stage_type || stage.stageType || "");

//   const getStageName = (stage) =>
//     stage.stage_name || stage.stageName || stage.name || "-";

//   const getStageCode = (stage) =>
//     stage.stage_code || stage.stageCode || `ST${getStageNo(stage)}`;

//   const safeJsonParse = (value) => {
//     try {
//       return JSON.parse(value);
//     } catch {
//       return null;
//     }
//   };

//   const getLoggedInUser = () => {
//     const possibleKeys = [
//       "user",
//       "authUser",
//       "loggedInUser",
//       "userData",
//       "profile",
//       "employee",
//     ];

//     let userObj = null;

//     for (const key of possibleKeys) {
//       const raw = localStorage.getItem(key) || sessionStorage.getItem(key);
//       if (!raw) continue;

//       const parsed = safeJsonParse(raw);
//       if (parsed) {
//         userObj = parsed;
//         break;
//       }
//     }

//     const directUserId =
//       localStorage.getItem("user_id") ||
//       localStorage.getItem("userId") ||
//       localStorage.getItem("username") ||
//       sessionStorage.getItem("user_id") ||
//       sessionStorage.getItem("userId") ||
//       sessionStorage.getItem("username");

//     const directUserName =
//       localStorage.getItem("user_name") ||
//       localStorage.getItem("userName") ||
//       localStorage.getItem("full_name") ||
//       sessionStorage.getItem("user_name") ||
//       sessionStorage.getItem("userName") ||
//       sessionStorage.getItem("full_name");

//     const bypassedBy =
//       userObj?.user_id ||
//       userObj?.userId ||
//       userObj?.id ||
//       userObj?.employee_id ||
//       userObj?.email ||
//       userObj?.username ||
//       directUserId ||
//       "UNKNOWN";

//     const bypassedByName =
//       userObj?.full_name ||
//       userObj?.name ||
//       userObj?.user_name ||
//       userObj?.userName ||
//       userObj?.employee_name ||
//       userObj?.username ||
//       directUserName ||
//       bypassedBy;

//     return {
//       bypassed_by: String(bypassedBy),
//       bypassed_by_name: String(bypassedByName),
//     };
//   };

//   const selectedStagesForModal = useMemo(() => {
//     const selectedSet = new Set(selectedStageIds.map(String));
//     return futureStages.filter((stage) => selectedSet.has(getStageId(stage)));
//   }, [futureStages, selectedStageIds]);

//   const getReasonModalStageText = () => {
//     if (selectedStagesForModal.length === 1) {
//       const stage = selectedStagesForModal[0];

//       return `Stage: ${getStageNo(stage)} - ${getStageName(stage)}`;
//     }

//     return `Selected Stages: ${selectedStagesForModal.length}`;
//   };

//   const fetchStages = async () => {
//     try {
//       const res = await axios.get(STAGES_API);
//       const stages = normalizeStagesResponse(res.data);
//       setAllStages(stages);
//       return stages;
//     } catch (error) {
//       console.error("fetchStages error:", error);
//       toast.error("Stages API fetch nahi ho paayi");
//       return [];
//     }
//   };

//   const fetchPlans = async () => {
//     try {
//       const res = await axios.get(`${API_BASE}/memory-plans`);
//       setPlans(res.data?.data || []);
//     } catch (error) {
//       console.error("fetchPlans error:", error);
//     }
//   };

//   useEffect(() => {
//     fetchStages();
//     fetchPlans();

//     const interval = setInterval(() => {
//       fetchPlans();
//     }, 2000);

//     return () => clearInterval(interval);
//   }, []);

//   const filterFutureStages = (stages, currentStage) => {
//     if (!currentStage) return [];

//     const currentStageNo = Number(currentStage.stage_no);
//     const currentLineId = String(currentStage.line_id || "");

//     return stages
//       .filter((stage) => {
//         const stageNo = getStageNo(stage);
//         const stageType = getStageType(stage);
//         const lineId = String(stage.line_id || stage.lineId || "");

//         if (!stageNo) return false;
//         if (stageNo < currentStageNo) return false;
//         if (currentLineId && lineId && lineId !== currentLineId) return false;
//         if (stageType.toUpperCase() === "UNRESERVED") return false;

//         return true;
//       })
//       .sort((a, b) => getStageNo(a) - getStageNo(b));
//   };

//   const filteredFutureStages = useMemo(() => {
//     const search = stageSearch.trim().toLowerCase();

//     if (!search) return futureStages;

//     return futureStages.filter((stage) => {
//       const stageNo = String(getStageNo(stage));
//       const stageCode = getStageCode(stage).toLowerCase();
//       const stageName = getStageName(stage).toLowerCase();
//       const stageType = getStageType(stage).toLowerCase();

//       return (
//         stageNo.includes(search) ||
//         stageCode.includes(search) ||
//         stageName.includes(search) ||
//         stageType.includes(search)
//       );
//     });
//   }, [futureStages, stageSearch]);

//   const handleSearch = async () => {
//     const cleanIdentifier = identifier.trim();

//     if (!cleanIdentifier) {
//       toast.error("Please enter Engine No / VIN No");
//       return;
//     }

//     setLoading(true);
//     setCurrent(null);
//     setFutureStages([]);
//     setSelectedStageIds([]);
//     setStageSearch("");

//     try {
//       const currentRes = await axios.post(`${API_BASE}/current-position`, {
//         identifier: cleanIdentifier,
//       });

//       const currentData = currentRes.data?.current;

//       if (!currentData) {
//         toast.error("Current stage not found");
//         return;
//       }

//       let stages = allStages;

//       if (!stages.length) {
//         stages = await fetchStages();
//       }

//       const nextStages = filterFutureStages(stages, currentData);

//       setCurrent(currentData);
//       setFutureStages(nextStages);

//       if (!nextStages.length) {
//         toast.warning("There is no future stages from here");
//       }
//     } catch (error) {
//       console.error("handleSearch error:", error);
//       toast.error(error.response?.data?.message || "EIN/VIN search failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleStage = (stageId) => {
//     setSelectedStageIds((prev) => {
//       if (prev.includes(stageId)) {
//         return prev.filter((id) => id !== stageId);
//       }

//       return [...prev, stageId];
//     });
//   };

//   const handleSelectAllVisible = () => {
//     const visibleIds = filteredFutureStages.map((stage) => getStageId(stage));

//     setSelectedStageIds((prev) => {
//       const merged = new Set([...prev, ...visibleIds]);
//       return Array.from(merged);
//     });
//   };

//   const handleSelectAll = () => {
//     setSelectedStageIds(futureStages.map((stage) => getStageId(stage)));
//   };

//   const handleClearSelection = () => {
//     setSelectedStageIds([]);
//   };

//   const handleReset = () => {
//     setIdentifier("");
//     setCurrent(null);
//     setFutureStages([]);
//     setSelectedStageIds([]);
//     setStageSearch("");
//     setBypassReason("");
//     setShowReasonModal(false);
//   };

//   const openBypassReasonModal = () => {
//     if (!current) {
//       toast.error("First search EIN/VIN");
//       return;
//     }

//     if (!selectedStageIds.length) {
//       toast.error("Please select at least one stage");
//       return;
//     }

//     setBypassReason("");
//     setShowReasonModal(true);
//   };

//   const closeReasonModal = () => {
//     if (saving) return;
//     setShowReasonModal(false);
//     setBypassReason("");
//   };

//   const handleConfirmBypass = async () => {
//     if (!current) {
//       toast.error("First search EIN/VIN");
//       return;
//     }

//     if (!selectedStageIds.length) {
//       toast.error("Please select at least one stage");
//       return;
//     }

//     const cleanReason = bypassReason.trim();

//     if (!cleanReason) {
//       toast.error("Please enter bypass reason");
//       return;
//     }

//     if (cleanReason.length < 3) {
//       toast.error("Reason should be at least of 3 characters");
//       return;
//     }

//     const loggedInUser = getLoggedInUser();

//     setSaving(true);

//     try {
//       await axios.post(`${API_BASE}/memory-plan`, {
//         identifier: identifier.trim(),
//         identifier_type: current.identifier_type,
//         selected_stage_ids: selectedStageIds,
//         reason: cleanReason,
//         bypassed_by: loggedInUser.bypassed_by,
//         bypassed_by_name: loggedInUser.bypassed_by_name,
//         engine_no: identifier.trim(),
//         model_code: current.model_code || current.model_sku || null,
//       });

//       toast.success("Bypass saved with reason");

//       await fetchPlans();

//       setFutureStages([]);
//       setSelectedStageIds([]);
//       setStageSearch("");
//       setBypassReason("");
//       setShowReasonModal(false);
//     } catch (error) {
//       console.error("handleConfirmBypass error:", error);

//       toast.error(
//         error.response?.data?.message ||
//           error.response?.data?.error ||
//           "Memory bypass save failed"
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleDeletePlan = async (planId) => {
//     if (!window.confirm("Remove this memory bypass plan?")) return;

//     try {
//       await axios.delete(`${API_BASE}/memory-plan/${planId}`);
//       toast.success("Memory bypass removed");
//       await fetchPlans();
//     } catch (error) {
//       console.error("handleDeletePlan error:", error);
//       toast.error("Plan is not removed");
//     }
//   };

//   const handleClearAllPlans = async () => {
//     if (!window.confirm("Clear all memory bypass plans?")) return;

//     try {
//       await axios.delete(`${API_BASE}/memory-plans`);
//       toast.success("All memory bypass plans cleared");
//       await fetchPlans();
//     } catch (error) {
//       console.error("handleClearAllPlans error:", error);
//       toast.error("Clear failed");
//     }
//   };

//   const handleForceCheck = async () => {
//     try {
//       await axios.post(`${API_BASE}/force-check`);
//       toast.success("Force check completed");
//       await fetchPlans();
//     } catch (error) {
//       console.error("handleForceCheck error:", error);
//       toast.error("Force check failed");
//     }
//   };

//   const openStageView = (plan) => {
//     setViewPlan(plan);
//     setShowStageView(true);
//   };

//   return (
//     <div className="container-fluid py-3">
//       <style>
//         {`
//           .auto-bypass-wrapper {
//             font-family: "Montserrat", system-ui, sans-serif;
//           }

//           .theme-header-card {
//             border-left: 5px solid #dc3545;
//             border-top: 0;
//             border-right: 0;
//             border-bottom: 0;
//           }

//           .theme-title {
//             font-weight: 800;
//             color: #07111D;
//             margin-bottom: 3px;
//           }

//           .theme-subtitle {
//             font-size: 13px;
//             color: #64748b;
//             margin: 0;
//           }

//           .theme-filter-input {
//             height: 38px;
//             border-radius: 8px;
//             font-size: 14px;
//           }

//           .theme-filter-input:focus {
//             border-color: #dc3545;
//             box-shadow: 0 0 0 0.16rem rgba(220, 53, 69, 0.14);
//           }

//           .theme-action-btn {
//             border-radius: 8px;
//             font-weight: 600;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             gap: 6px;
//           }

//           .theme-table-card {
//             border-radius: 18px;
//             overflow: hidden;
//           }

//           .theme-table {
//             font-size: 13px;
//           }

//           .theme-table thead tr {
//             background: #f8fafc;
//           }

//           .theme-table thead th {
//             color: #64748b;
//             font-weight: 800;
//             white-space: nowrap;
//             border-bottom: 1px solid #e5e7eb;
//             padding: 12px;
//           }

//           .theme-table tbody td {
//             vertical-align: middle;
//             padding: 11px 12px;
//           }

//           .theme-table tbody tr:hover {
//             background: #fff8f8;
//           }

//           .stage-check {
//             width: 17px;
//             height: 17px;
//             cursor: pointer;
//             accent-color: #dc3545;
//           }

//           .stage-pill-dark {
//             display: inline-flex;
//             min-width: 68px;
//             justify-content: center;
//             padding: 5px 10px;
//             border-radius: 999px;
//             background: #07111D;
//             color: #fff;
//             font-size: 12px;
//             font-weight: 800;
//           }

//           .stage-type-badge {
//             display: inline-flex;
//             padding: 5px 10px;
//             border-radius: 999px;
//             background: #eaf3f8;
//             color: #1e3a4c;
//             font-size: 12px;
//             font-weight: 700;
//           }

//           .publish-chip {
//             display: inline-flex;
//             padding: 4px 9px;
//             border-radius: 999px;
//             font-size: 12px;
//             font-weight: 700;
//             margin: 2px;
//           }

//           .publish-chip.done {
//             background: #dcfce7;
//             color: #166534;
//           }

//           .publish-chip.pending {
//             background: #fee2e2;
//             color: #991b1b;
//           }

//           .selected-row {
//             background: #fff1f2 !important;
//           }

//           .current-info-box {
//             border-radius: 12px;
//             background: #f8fafc;
//             padding: 12px 14px;
//             height: 100%;
//             border: 1px solid #eef2f7;
//           }

//           .current-info-label {
//             font-size: 12px;
//             color: #64748b;
//             font-weight: 700;
//             margin-bottom: 5px;
//           }

//           .current-info-value {
//             font-size: 14px;
//             color: #07111D;
//             font-weight: 800;
//           }

//           .modal-overlay-custom {
//             position: fixed;
//             inset: 0;
//             background: rgba(15, 23, 42, 0.45);
//             backdrop-filter: blur(4px);
//             display: flex;
//             align-items: center;
//             justify-content: center;
//             z-index: 1050;
//             padding: 16px;
//           }

//           .view-modal-box {
//             width: min(980px, 96vw);
//             max-height: 90vh;
//             border-radius: 16px;
//             background: #ffffff;
//             box-shadow: 0 20px 50px rgba(0,0,0,0.15);
//             overflow: hidden;
//             animation: fadeInScale 0.2s ease-out;
//           }

//           .view-modal-header {
//             padding: 16px 20px;
//             background: #f8fafc;
//             border-bottom: 3px solid #f32c1e;
//           }

//           .view-modal-body {
//             padding: 18px 20px;
//             max-height: 72vh;
//             overflow: auto;
//           }

//           .small-muted {
//             font-size: 12px;
//             color: #64748b;
//           }

//           .reason-modal-backdrop {
//             position: fixed;
//             inset: 0;
//             background: rgba(0, 0, 0, 0.42);
//             display: flex;
//             align-items: center;
//             justify-content: center;
//             z-index: 2000;
//             padding: 16px;
//           }

//           .reason-modal-card {
//             width: min(375px, 94vw);
//             background: #ffffff;
//             border-radius: 12px;
//             box-shadow: 0 18px 45px rgba(0, 0, 0, 0.22);
//             overflow: hidden;
//             animation: fadeInScale 0.18s ease-out;
//           }

//           .reason-modal-header {
//             padding: 13px 12px;
//             border-bottom: 1px solid #e5e7eb;
//             display: flex;
//             justify-content: space-between;
//             align-items: center;
//           }

//           .reason-modal-title {
//             font-size: 16px;
//             font-weight: 700;
//             color: #212529;
//             margin: 0;
//           }

//           .reason-modal-close {
//             border: none;
//             background: transparent;
//             padding: 3px;
//             color: #6c757d;
//             line-height: 1;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//           }

//           .reason-modal-body {
//             padding: 13px 12px;
//           }

//           .reason-question {
//             font-size: 13px;
//             color: #495057;
//             margin-bottom: 8px;
//           }

//           .reason-stage-info {
//             font-size: 12px;
//             color: #6c757d;
//             margin-bottom: 4px;
//           }

//           .reason-stage-info b {
//             color: #212529;
//           }

//           .reason-textarea {
//             resize: vertical;
//             min-height: 82px;
//             font-size: 13px;
//             border-radius: 5px;
//           }

//           .reason-textarea:focus {
//             border-color: #dc3545;
//             box-shadow: 0 0 0 0.14rem rgba(220, 53, 69, 0.14);
//           }

//           .reason-modal-footer {
//             padding: 12px;
//             border-top: 1px solid #e5e7eb;
//             display: flex;
//             justify-content: flex-end;
//             gap: 8px;
//           }

//           .reason-cancel-btn {
//             background: #6c757d;
//             color: #ffffff;
//             border: none;
//             border-radius: 5px;
//             font-size: 13px;
//             font-weight: 700;
//             padding: 7px 13px;
//           }

//           .reason-confirm-btn {
//             background: #dc3545;
//             color: #ffffff;
//             border: none;
//             border-radius: 5px;
//             font-size: 13px;
//             font-weight: 700;
//             padding: 7px 13px;
//           }

//           .reason-cancel-btn:disabled,
//           .reason-confirm-btn:disabled {
//             opacity: 0.7;
//             cursor: not-allowed;
//           }

//           @keyframes fadeInScale {
//             from {
//               opacity: 0;
//               transform: scale(0.96);
//             }
//             to {
//               opacity: 1;
//               transform: scale(1);
//             }
//           }
//         `}
//       </style>

//       <div className="auto-bypass-wrapper">
//         <div className="card shadow-sm rounded-4 mb-2 mx-2 theme-header-card">
//           <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//             <div>
//               <h4 className="theme-title">EIN/VIN Auto Stage Bypass</h4>
//             </div>

//             <div className="d-flex gap-2 flex-wrap align-items-center">
//               <input
//                 className="form-control theme-filter-input"
//                 placeholder="Engine No / VIN No"
//                 style={{ width: 260 }}
//                 value={identifier}
//                 onChange={(e) => setIdentifier(e.target.value)}
//                 onKeyDown={(e) => {
//                   if (e.key === "Enter") handleSearch();
//                 }}
//               />

//               <button
//                 className="btn btn-dark btn-sm theme-action-btn"
//                 onClick={handleSearch}
//                 disabled={loading}
//               >
//                 <Search size={14} />
//                 {loading ? "Searching..." : "Search"}
//               </button>

//               <button
//                 className="btn btn-sm theme-action-btn"
//                 style={{ background: "#d3e7f3" }}
//                 onClick={handleReset}
//               >
//                 <RotateCcw size={14} />
//               </button>

//               {/* <button
//                 className="btn btn-outline-secondary btn-sm theme-action-btn"
//                 onClick={handleForceCheck}
//               >
//                 Force Check
//               </button> */}
//             </div>
//           </div>
//         </div>

//         {current && (
//           <div className="card shadow-sm border-0 rounded-4 my-3 mx-2">
//             <div className="card-body">
//               <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
//                 <div>
//                   <h5 className="fw-bold mb-1">Current Position</h5>
//                 </div>

//                 <span className="badge bg-danger px-3 py-2">
//                   {current.identifier_type}
//                 </span>
//               </div>

//               <div className="row g-3">
//                 <div className="col-xl-3 col-md-6">
//                   <div className="current-info-box">
//                     <div className="current-info-label">Detected Type</div>
//                     <div className="current-info-value">
//                       {current.identifier_type}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="col-xl-3 col-md-6">
//                   <div className="current-info-box">
//                     <div className="current-info-label">Current Stage</div>
//                     <div className="current-info-value">
//                       ST{current.stage_no} - {current.stage_name}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="col-xl-3 col-md-6">
//                   <div className="current-info-box">
//                     <div className="current-info-label">Stage Type</div>
//                     <div className="current-info-value">
//                       {current.stage_type || "-"}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="col-xl-3 col-md-6">
//                   <div className="current-info-box">
//                     <div className="current-info-label">Last Updated</div>
//                     <div className="current-info-value">
//                       {current.updated_at
//                         ? new Date(current.updated_at).toLocaleString()
//                         : "-"}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {futureStages.length > 0 && (
//           <div className="card shadow-sm border-0 rounded-4 my-4 mx-2">
//             <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//               <div>
//                 <h5 className="fw-bold mb-1">Select Future Stages</h5>
//                 <p className="theme-subtitle">
//                   Selected: <b>{selectedCount}</b> / {futureStages.length}
//                 </p>
//               </div>

//               <div className="d-flex gap-2 flex-wrap align-items-center">
//                 <input
//                   className="form-control theme-filter-input"
//                   placeholder="Search stage..."
//                   style={{ width: 220 }}
//                   value={stageSearch}
//                   onChange={(e) => setStageSearch(e.target.value)}
//                 />

//                 <button
//                   className="btn btn-outline-secondary btn-sm theme-action-btn"
//                   onClick={handleSelectAll}
//                 >
//                   Select All
//                 </button>

//                 <button
//                   className="btn btn-sm theme-action-btn"
//                   style={{ background: "#d3e7f3" }}
//                   onClick={handleClearSelection}
//                 >
//                   Clear
//                 </button>

//                 <button
//                   className="btn btn-danger btn-sm theme-action-btn"
//                   onClick={openBypassReasonModal}
//                   disabled={saving}
//                 >
//                   <CheckCircle2 size={14} />
//                   {saving ? "Setting..." : "Set Bypass"}
//                 </button>
//               </div>
//             </div>

//             <div className="table-responsive theme-table-card">
//               <table className="table table-bordered align-middle mb-0 theme-table">
//                 <thead>
//                   <tr>
//                     <th style={{ width: 70 }}>Select</th>
//                     <th>Sr</th>
//                     <th>Stage No</th>
                  
//                     <th>Stage Name</th>
//                     <th>Stage Type</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {filteredFutureStages.length === 0 ? (
//                     <tr>
//                       <td colSpan="6" className="text-center text-muted py-4">
//                         No stages found
//                       </td>
//                     </tr>
//                   ) : (
//                     filteredFutureStages.map((stage, index) => {
//                       const stageId = getStageId(stage);
//                       const stageNo = getStageNo(stage);
//                       const selected = selectedStageIds.includes(stageId);

//                       return (
//                         <tr
//                           key={stageId}
//                           className={selected ? "selected-row" : ""}
//                         >
//                           <td className="text-center">
//                             <input
//                               type="checkbox"
//                               className="stage-check"
//                               checked={selected}
//                               onChange={() => toggleStage(stageId)}
//                             />
//                           </td>
//                           <td>{index + 1}</td>
//                           <td>
//                             <span className="stage-pill-dark">ST{stageNo}</span>
//                           </td>
                          
//                           <td className="fw-bold">{getStageName(stage)}</td>
//                           <td>
//                             <span className="stage-type-badge">
//                               {getStageType(stage) || "-"}
//                             </span>
//                           </td>
//                         </tr>
//                       );
//                     })
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         )}

//         <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2 theme-table-card">
//           <table className="table table-bordered align-middle mb-0 theme-table">
//             <thead>
//               <tr>
//                 <th>Sr</th>
//                 <th>Type</th>
//                 <th>EIN/VIN</th>
//                 <th>From Stage</th>
//                 <th>Total Stages</th>
//                 <th>Published</th>
//                 <th>Pending</th>
//                 <th>Reason</th>
//                 <th>Bypassed By</th>
//                 <th>Last Publish</th>
//                 <th className="text-end">Actions</th>
//               </tr>
//             </thead>

//             <tbody>
//               {plans.length === 0 ? (
//                 <tr>
//                   <td colSpan="11" className="text-center text-muted py-4">
//                     No active memory bypass plans
//                   </td>
//                 </tr>
//               ) : (
//                 plans.map((plan, index) => {
//                   const totalStages = plan.selected_stages?.length || 0;
//                   const publishedCount = plan.published_stage_ids?.length || 0;
//                   const pendingCount = totalStages - publishedCount;

//                   return (
//                     <tr key={plan.plan_id}>
//                       <td>{index + 1}</td>

//                       <td>
//                         <span className="badge bg-secondary">
//                           {plan.identifier_type}
//                         </span>
//                       </td>

//                       <td className="fw-bold">{plan.identifier_value}</td>

//                       <td>
//                         <span className="stage-pill-dark">
//                           ST{plan.from_stage_no}
//                         </span>
//                         <div className="small-muted mt-1">
//                           {plan.from_stage_name}
//                         </div>
//                       </td>

//                       <td>
//                         <span className="badge bg-dark">{totalStages}</span>
//                       </td>

//                       <td>
//                         <span className="badge bg-success">
//                           {publishedCount}
//                         </span>
//                       </td>

//                       <td>
//                         <span className="badge bg-danger">{pendingCount}</span>
//                       </td>

//                       <td style={{ minWidth: 160 }}>
//                         <div className="fw-semibold">
//                           {plan.reason || "-"}
//                         </div>
//                       </td>

//                       <td style={{ minWidth: 150 }}>
//                         <div className="fw-semibold">
//                           {plan.bypassed_by_name || "-"}
//                         </div>
//                         {plan.bypassed_by && (
//                           <div className="small-muted">{plan.bypassed_by}</div>
//                         )}
//                       </td>

//                       <td>
//                         {plan.last_publish ? (
//                           <>
//                             <div className="fw-bold">
//                               {plan.last_publish.topic}=1
//                             </div>
//                             <div className="small-muted">
//                               {new Date(
//                                 plan.last_publish.published_at
//                               ).toLocaleString()}
//                             </div>
//                           </>
//                         ) : (
//                           "-"
//                         )}
//                       </td>

//                       <td className="text-end">
//                         <button
//                           className="btn btn-outline-secondary btn-sm me-2"
//                           onClick={() => openStageView(plan)}
//                           title="View stages"
//                         >
//                           <Eye size={14} />
//                         </button>

//                         <button
//                           className="btn btn-outline-danger btn-sm"
//                           onClick={() => handleDeletePlan(plan.plan_id)}
//                           title="Remove"
//                         >
//                           <Trash2 size={14} />
//                         </button>
//                       </td>
//                     </tr>
//                   );
//                 })
//               )}
//             </tbody>
//           </table>
//         </div>

//         {showReasonModal && (
//           <div className="reason-modal-backdrop">
//             <div className="reason-modal-card">
//               <div className="reason-modal-header">
//                 <h5 className="reason-modal-title">Bypass Reason Required</h5>

//                 <button
//                   className="reason-modal-close"
//                   onClick={closeReasonModal}
//                   disabled={saving}
//                   type="button"
//                 >
//                   <X size={20} />
//                 </button>
//               </div>

//               <div className="reason-modal-body">
//                 <div className="reason-question">
//                   Why do you want to bypass this stage?
//                 </div>

//                 <div className="reason-stage-info">
//                   {getReasonModalStageText()}
//                 </div>

//                 <div className="reason-stage-info mb-3">
//                   EIN/VIN: <b>{identifier.trim()}</b>
//                 </div>

//                 <textarea
//                   className="form-control reason-textarea"
//                   placeholder="Enter bypass reason"
//                   value={bypassReason}
//                   onChange={(e) => setBypassReason(e.target.value)}
//                   autoFocus
//                 />
//               </div>

//               <div className="reason-modal-footer">
//                 <button
//                   className="reason-cancel-btn"
//                   onClick={closeReasonModal}
//                   disabled={saving}
//                   type="button"
//                 >
//                   Cancel
//                 </button>

//                 <button
//                   className="reason-confirm-btn"
//                   onClick={handleConfirmBypass}
//                   disabled={saving}
//                   type="button"
//                 >
//                   {saving ? "Saving..." : "Confirm Bypass"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {showStageView && viewPlan && (
//           <div className="modal-overlay-custom">
//             <div className="view-modal-box">
//               <div className="view-modal-header d-flex justify-content-between align-items-center gap-2">
//                 <div>
//                   <h5
//                     style={{
//                       margin: 0,
//                       fontWeight: 700,
//                       color: "#1e293b",
//                     }}
//                   >
//                     Selected Bypass Stages
//                   </h5>
//                   <div className="small-muted mt-1">
//                     {viewPlan.identifier_type}:{" "}
//                     <b>{viewPlan.identifier_value}</b>
//                   </div>
//                 </div>

//                 <button
//                   className="btn btn-outline-secondary btn-sm"
//                   onClick={() => setShowStageView(false)}
//                 >
//                   Close
//                 </button>
//               </div>

//               <div className="view-modal-body">
//                 <div className="row g-3 mb-3">
//                   <div className="col-md-3">
//                     <div className="current-info-box">
//                       <div className="current-info-label">From Stage</div>
//                       <div className="current-info-value">
//                         ST{viewPlan.from_stage_no} -{" "}
//                         {viewPlan.from_stage_name}
//                       </div>
//                     </div>
//                   </div>

//                   <div className="col-md-3">
//                     <div className="current-info-box">
//                       <div className="current-info-label">Total Selected</div>
//                       <div className="current-info-value">
//                         {viewPlan.selected_stages?.length || 0}
//                       </div>
//                     </div>
//                   </div>

//                   <div className="col-md-3">
//                     <div className="current-info-box">
//                       <div className="current-info-label">Reason</div>
//                       <div className="current-info-value">
//                         {viewPlan.reason || "-"}
//                       </div>
//                     </div>
//                   </div>

//                   <div className="col-md-3">
//                     <div className="current-info-box">
//                       <div className="current-info-label">Bypassed By</div>
//                       <div className="current-info-value">
//                         {viewPlan.bypassed_by_name || "-"}
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="table-responsive rounded-4 border">
//                   <table className="table table-bordered align-middle mb-0 theme-table">
//                     <thead>
//                       <tr>
//                         <th>Sr</th>
//                         <th>Stage No</th>
//                         <th>Stage Name</th>
//                         <th>Stage Type</th>
//                         <th>Status</th>
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {(viewPlan.selected_stages || []).map((stage, index) => {
//                         const done = (
//                           viewPlan.published_stage_ids || []
//                         ).includes(String(stage.stage_id));

//                         return (
//                           <tr key={stage.stage_id}>
//                             <td>{index + 1}</td>
//                             <td>
//                               <span className="stage-pill-dark">
//                                 ST{stage.stage_no}
//                               </span>
//                             </td>
                            
//                             <td className="fw-bold">{stage.stage_name}</td>
//                             <td>
//                               <span className="stage-type-badge">
//                                 {stage.stage_type || "-"}
//                               </span>
//                             </td>

//                             <td>
//                               <span
//                                 className={`publish-chip ${
//                                   done ? "done" : "pending"
//                                 }`}
//                               >
//                                 {done ? "Published" : "Pending"}
//                               </span>
//                             </td>
//                           </tr>
//                         );
//                       })}

//                       {(!viewPlan.selected_stages ||
//                         viewPlan.selected_stages.length === 0) && (
//                         <tr>
//                           <td
//                             colSpan="6"
//                             className="text-center text-muted py-4"
//                           >
//                             No stages selected
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }








import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Eye,
  RotateCcw,
  Trash2,
  Search,
  CheckCircle2,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import API_BASE_URL from "../../config";

const API_BASE = `${API_BASE_URL}/api/engine-stage-bypass`;
const STAGES_API = `${API_BASE_URL}/api/stages`;

export default function EngineStageBypassPage() {
  const [identifier, setIdentifier] = useState("");
  const [current, setCurrent] = useState(null);

  const [allStages, setAllStages] = useState([]);
  const [futureStages, setFutureStages] = useState([]);
  const [selectedStageIds, setSelectedStageIds] = useState([]);

  const [plans, setPlans] = useState([]);
  const [stageSearch, setStageSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showStageView, setShowStageView] = useState(false);
  const [viewPlan, setViewPlan] = useState(null);

  const [showReasonModal, setShowReasonModal] = useState(false);
  const [bypassReason, setBypassReason] = useState("");

  const selectedCount = useMemo(
    () => selectedStageIds.length,
    [selectedStageIds]
  );

  const normalizeStagesResponse = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.stages)) return data.stages;
    if (Array.isArray(data?.result)) return data.result;
    return [];
  };

  const getStageNo = (stage) => Number(stage.stage_no || stage.stageNo || 0);

  const getStageId = (stage) => String(stage.stage_id || stage.stageId || "");

  const getStageType = (stage) =>
    String(stage.stage_type || stage.stageType || "");

  const getStageName = (stage) =>
    stage.stage_name || stage.stageName || stage.name || "-";

  const getStageCode = (stage) =>
    stage.stage_code || stage.stageCode || `ST${getStageNo(stage)}`;

  const safeJsonParse = (value) => {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  };

  const getLoggedInUser = () => {
  try {
    const rawUser = localStorage.getItem("user");

    console.log("[AUTO-BYPASS] Raw stored user:", rawUser);

    if (!rawUser) {
      return null;
    }

    const user = JSON.parse(rawUser);

    console.log("[AUTO-BYPASS] Parsed stored user:", user);

    const userId =
      user?.user_id ||
      user?.id ||
      user?.userId ||
      user?.username;

    const userName =
      user?.full_name ||
      user?.fullName ||
      user?.username ||
      user?.name;

    if (!userId || !userName) {
      console.error("[AUTO-BYPASS] User ID/name missing:", user);
      return null;
    }

    return {
      bypassed_by: String(userId),
      bypassed_by_name: String(userName),
    };
  } catch (error) {
    console.error("[AUTO-BYPASS] User parse failed:", error);
    return null;
  }
};

  const selectedStagesForModal = useMemo(() => {
    const selectedSet = new Set(selectedStageIds.map(String));
    return futureStages.filter((stage) => selectedSet.has(getStageId(stage)));
  }, [futureStages, selectedStageIds]);

  const getReasonModalStageText = () => {
    if (selectedStagesForModal.length === 1) {
      const stage = selectedStagesForModal[0];

      return `Stage: ${getStageNo(stage)} - ${getStageName(stage)}`;
    }

    return `Selected Stages: ${selectedStagesForModal.length}`;
  };

  const fetchStages = async () => {
    try {
      const res = await axios.get(STAGES_API);
      const stages = normalizeStagesResponse(res.data);
      setAllStages(stages);
      return stages;
    } catch (error) {
      console.error("fetchStages error:", error);
      toast.error("Stages API fetch nahi ho paayi");
      return [];
    }
  };

  const fetchPlans = async () => {
    try {
      const res = await axios.get(`${API_BASE}/memory-plans`);
      setPlans(res.data?.data || []);
    } catch (error) {
      console.error("fetchPlans error:", error);
    }
  };

  useEffect(() => {
    fetchStages();
    fetchPlans();

    const interval = setInterval(() => {
      fetchPlans();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const filterFutureStages = (stages, currentStage) => {
    if (!currentStage) return [];

    const currentStageNo = Number(currentStage.stage_no);
    const currentLineId = String(currentStage.line_id || "");

    return stages
      .filter((stage) => {
        const stageNo = getStageNo(stage);
        const stageType = getStageType(stage);
        const lineId = String(stage.line_id || stage.lineId || "");

        if (!stageNo) return false;
        if (stageNo < currentStageNo) return false;
        if (currentLineId && lineId && lineId !== currentLineId) return false;
        if (stageType.toUpperCase() === "UNRESERVED") return false;

        return true;
      })
      .sort((a, b) => getStageNo(a) - getStageNo(b));
  };

  const filteredFutureStages = useMemo(() => {
    const search = stageSearch.trim().toLowerCase();

    if (!search) return futureStages;

    return futureStages.filter((stage) => {
      const stageNo = String(getStageNo(stage));
      const stageCode = getStageCode(stage).toLowerCase();
      const stageName = getStageName(stage).toLowerCase();
      const stageType = getStageType(stage).toLowerCase();

      return (
        stageNo.includes(search) ||
        stageCode.includes(search) ||
        stageName.includes(search) ||
        stageType.includes(search)
      );
    });
  }, [futureStages, stageSearch]);

  const handleSearch = async () => {
    const cleanIdentifier = identifier.trim();

    if (!cleanIdentifier) {
      toast.error("Please enter EIN No / VIN No");
      return;
    }

    setLoading(true);
    setCurrent(null);
    setFutureStages([]);
    setSelectedStageIds([]);
    setStageSearch("");

    try {
      const currentRes = await axios.post(`${API_BASE}/current-position`, {
        identifier: cleanIdentifier,
      });

      const currentData = currentRes.data?.current;

      if (!currentData) {
        toast.error("Current stage not found");
        return;
      }

      let stages = allStages;

      if (!stages.length) {
        stages = await fetchStages();
      }

      const nextStages = filterFutureStages(stages, currentData);

      setCurrent(currentData);
      setFutureStages(nextStages);

      if (!nextStages.length) {
        toast.warning("There is no future stages from here");
      }
    } catch (error) {
      console.error("handleSearch error:", error);
      toast.error(error.response?.data?.message || "EIN/VIN search failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleStage = (stageId) => {
    setSelectedStageIds((prev) => {
      if (prev.includes(stageId)) {
        return prev.filter((id) => id !== stageId);
      }

      return [...prev, stageId];
    });
  };

  const handleSelectAllVisible = () => {
    const visibleIds = filteredFutureStages.map((stage) => getStageId(stage));

    setSelectedStageIds((prev) => {
      const merged = new Set([...prev, ...visibleIds]);
      return Array.from(merged);
    });
  };

  const handleSelectAll = () => {
    setSelectedStageIds(futureStages.map((stage) => getStageId(stage)));
  };

  const handleClearSelection = () => {
    setSelectedStageIds([]);
  };

  const handleReset = () => {
    setIdentifier("");
    setCurrent(null);
    setFutureStages([]);
    setSelectedStageIds([]);
    setStageSearch("");
    setBypassReason("");
    setShowReasonModal(false);
  };

  const openBypassReasonModal = () => {
    if (!current) {
      toast.error("First search EIN/VIN");
      return;
    }

    if (!selectedStageIds.length) {
      toast.error("Please select at least one stage");
      return;
    }

    setBypassReason("");
    setShowReasonModal(true);
  };

  const closeReasonModal = () => {
    if (saving) return;
    setShowReasonModal(false);
    setBypassReason("");
  };

  const handleConfirmBypass = async () => {
  if (!current) {
    toast.error("First search EIN/VIN");
    return;
  }

  if (!selectedStageIds.length) {
    toast.error("Please select at least one stage");
    return;
  }

  const cleanReason = bypassReason.trim();

  if (!cleanReason) {
    toast.error("Please enter bypass reason");
    return;
  }

  if (cleanReason.length < 3) {
    toast.error("Reason should be at least 3 characters");
    return;
  }

  const loggedInUser = getLoggedInUser();

  if (!loggedInUser) {
    toast.error("Logged-in user details not found. Please login again.");
    return;
  }

  const token = localStorage.getItem("token");

  if (!token) {
    toast.error("Token not found. Please login again.");
    return;
  }

  console.log("[AUTO-BYPASS] Sending user:", loggedInUser);

  setSaving(true);

  try {
    const response = await axios.post(
      `${API_BASE}/memory-plan`,
      {
        identifier: identifier.trim(),
        identifier_type: current.identifier_type,
        selected_stage_ids: selectedStageIds,
        reason: cleanReason,

        bypassed_by: loggedInUser.bypassed_by,
        bypassed_by_name: loggedInUser.bypassed_by_name,

        engine_no: identifier.trim(),
        model_code:
          current.model_code ||
          current.model_sku ||
          null,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("[AUTO-BYPASS] Plan response:", response.data);

    toast.success("Bypass saved with reason");

    await fetchPlans();

    setFutureStages([]);
    setSelectedStageIds([]);
    setStageSearch("");
    setBypassReason("");
    setShowReasonModal(false);
  } catch (error) {
    console.error("handleConfirmBypass error:", error);

    toast.error(
      error.response?.data?.message ||
        error.response?.data?.error ||
        "Memory bypass save failed"
    );
  } finally {
    setSaving(false);
  }
};

  const handleDeletePlan = async (planId) => {
    if (!window.confirm("Remove this memory bypass plan?")) return;

    try {
      await axios.delete(`${API_BASE}/memory-plan/${planId}`);
      toast.success("Memory bypass removed");
      await fetchPlans();
    } catch (error) {
      console.error("handleDeletePlan error:", error);
      toast.error("Plan is not removed");
    }
  };

  const handleClearAllPlans = async () => {
    if (!window.confirm("Clear all memory bypass plans?")) return;

    try {
      await axios.delete(`${API_BASE}/memory-plans`);
      toast.success("All memory bypass plans cleared");
      await fetchPlans();
    } catch (error) {
      console.error("handleClearAllPlans error:", error);
      toast.error("Clear failed");
    }
  };

  const handleForceCheck = async () => {
    try {
      await axios.post(`${API_BASE}/force-check`);
      toast.success("Force check completed");
      await fetchPlans();
    } catch (error) {
      console.error("handleForceCheck error:", error);
      toast.error("Force check failed");
    }
  };

  const openStageView = (plan) => {
    setViewPlan(plan);
    setShowStageView(true);
  };

  return (
    <div className="container-fluid py-3">
      <style>
        {`
          .auto-bypass-wrapper {
            font-family: "Montserrat", system-ui, sans-serif;
          }

          .theme-header-card {
            border-left: 5px solid #dc3545;
            border-top: 0;
            border-right: 0;
            border-bottom: 0;
          }

          .theme-title {
            font-weight: 800;
            color: #07111D;
            margin-bottom: 3px;
          }

          .theme-subtitle {
            font-size: 13px;
            color: #64748b;
            margin: 0;
          }

          .theme-filter-input {
            height: 38px;
            border-radius: 8px;
            font-size: 14px;
          }

          .theme-filter-input:focus {
            border-color: #dc3545;
            box-shadow: 0 0 0 0.16rem rgba(220, 53, 69, 0.14);
          }

          .theme-action-btn {
            border-radius: 8px;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
          }

          .theme-table-card {
            border-radius: 18px;
            overflow: hidden;
          }

          .theme-table {
            font-size: 13px;
          }

          .theme-table thead tr {
            background: #f8fafc;
          }

          .theme-table thead th {
            color: #64748b;
            font-weight: 800;
            white-space: nowrap;
            border-bottom: 1px solid #e5e7eb;
            padding: 12px;
          }

          .theme-table tbody td {
            vertical-align: middle;
            padding: 11px 12px;
          }

          .theme-table tbody tr:hover {
            background: #fff8f8;
          }

          .stage-check {
            width: 17px;
            height: 17px;
            cursor: pointer;
            accent-color: #dc3545;
          }

          .stage-pill-dark {
            display: inline-flex;
            min-width: 68px;
            justify-content: center;
            padding: 5px 10px;
            border-radius: 999px;
            background: #07111D;
            color: #fff;
            font-size: 12px;
            font-weight: 800;
          }

          .stage-type-badge {
            display: inline-flex;
            padding: 5px 10px;
            border-radius: 999px;
            background: #eaf3f8;
            color: #1e3a4c;
            font-size: 12px;
            font-weight: 700;
          }

          .publish-chip {
            display: inline-flex;
            padding: 4px 9px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 700;
            margin: 2px;
          }

          .publish-chip.done {
            background: #dcfce7;
            color: #166534;
          }

          .publish-chip.pending {
            background: #fee2e2;
            color: #991b1b;
          }

          .selected-row {
            background: #fff1f2 !important;
          }

          .current-info-box {
            border-radius: 12px;
            background: #f8fafc;
            padding: 12px 14px;
            height: 100%;
            border: 1px solid #eef2f7;
          }

          .current-info-label {
            font-size: 12px;
            color: #64748b;
            font-weight: 700;
            margin-bottom: 5px;
          }

          .current-info-value {
            font-size: 14px;
            color: #07111D;
            font-weight: 800;
          }

          .modal-overlay-custom {
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, 0.45);
            backdrop-filter: blur(4px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1050;
            padding: 16px;
          }

          .view-modal-box {
            width: min(980px, 96vw);
            max-height: 90vh;
            border-radius: 16px;
            background: #ffffff;
            box-shadow: 0 20px 50px rgba(0,0,0,0.15);
            overflow: hidden;
            animation: fadeInScale 0.2s ease-out;
          }

          .view-modal-header {
            padding: 16px 20px;
            background: #f8fafc;
            border-bottom: 3px solid #f32c1e;
          }

          .view-modal-body {
            padding: 18px 20px;
            max-height: 72vh;
            overflow: auto;
          }

          .small-muted {
            font-size: 12px;
            color: #64748b;
          }

          .reason-modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.42);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2000;
            padding: 16px;
          }

          .reason-modal-card {
            width: min(375px, 94vw);
            background: #ffffff;
            border-radius: 12px;
            box-shadow: 0 18px 45px rgba(0, 0, 0, 0.22);
            overflow: hidden;
            animation: fadeInScale 0.18s ease-out;
          }

          .reason-modal-header {
            padding: 13px 12px;
            border-bottom: 1px solid #e5e7eb;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .reason-modal-title {
            font-size: 16px;
            font-weight: 700;
            color: #212529;
            margin: 0;
          }

          .reason-modal-close {
            border: none;
            background: transparent;
            padding: 3px;
            color: #6c757d;
            line-height: 1;
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }

          .reason-modal-body {
            padding: 13px 12px;
          }

          .reason-question {
            font-size: 13px;
            color: #495057;
            margin-bottom: 8px;
          }

          .reason-stage-info {
            font-size: 12px;
            color: #6c757d;
            margin-bottom: 4px;
          }

          .reason-stage-info b {
            color: #212529;
          }

          .reason-textarea {
            resize: vertical;
            min-height: 82px;
            font-size: 13px;
            border-radius: 5px;
          }

          .reason-textarea:focus {
            border-color: #dc3545;
            box-shadow: 0 0 0 0.14rem rgba(220, 53, 69, 0.14);
          }

          .reason-modal-footer {
            padding: 12px;
            border-top: 1px solid #e5e7eb;
            display: flex;
            justify-content: flex-end;
            gap: 8px;
          }

          .reason-cancel-btn {
            background: #6c757d;
            color: #ffffff;
            border: none;
            border-radius: 5px;
            font-size: 13px;
            font-weight: 700;
            padding: 7px 13px;
          }

          .reason-confirm-btn {
            background: #dc3545;
            color: #ffffff;
            border: none;
            border-radius: 5px;
            font-size: 13px;
            font-weight: 700;
            padding: 7px 13px;
          }

          .reason-cancel-btn:disabled,
          .reason-confirm-btn:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }

          @keyframes fadeInScale {
            from {
              opacity: 0;
              transform: scale(0.96);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}
      </style>

      <div className="auto-bypass-wrapper">
        <div className="card shadow-sm rounded-4 mb-2 mx-2 theme-header-card">
          <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h4 className="theme-title">EIN/VIN Auto Stage Bypass</h4>
            </div>

            <div className="d-flex gap-2 flex-wrap align-items-center">
              <input
                className="form-control theme-filter-input"
                placeholder="Engine No / VIN No"
                style={{ width: 260 }}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
              />

              <button
                className="btn btn-dark btn-sm theme-action-btn"
                onClick={handleSearch}
                disabled={loading}
              >
                <Search size={14} />
                {loading ? "Searching..." : "Search"}
              </button>

              <button
                className="btn btn-sm theme-action-btn"
                style={{ background: "#d3e7f3" }}
                onClick={handleReset}
              >
                <RotateCcw size={14} />
              </button>

              {/* <button
                className="btn btn-outline-secondary btn-sm theme-action-btn"
                onClick={handleForceCheck}
              >
                Force Check
              </button> */}
            </div>
          </div>
        </div>

        {current && (
          <div className="card shadow-sm border-0 rounded-4 my-3 mx-2">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div>
                  <h5 className="fw-bold mb-1">Current Position</h5>
                </div>

                <span className="badge bg-danger px-3 py-2">
                  {current.identifier_type}
                </span>
              </div>

              <div className="row g-3">
                <div className="col-xl-3 col-md-6">
                  <div className="current-info-box">
                    <div className="current-info-label">Detected Type</div>
                    <div className="current-info-value">
                      {current.identifier_type}
                    </div>
                  </div>
                </div>

                <div className="col-xl-3 col-md-6">
                  <div className="current-info-box">
                    <div className="current-info-label">Current Stage</div>
                    <div className="current-info-value">
                      ST{current.stage_no} - {current.stage_name}
                    </div>
                  </div>
                </div>

                <div className="col-xl-3 col-md-6">
                  <div className="current-info-box">
                    <div className="current-info-label">Stage Type</div>
                    <div className="current-info-value">
                      {current.stage_type || "-"}
                    </div>
                  </div>
                </div>

                <div className="col-xl-3 col-md-6">
                  <div className="current-info-box">
                    <div className="current-info-label">Last Updated</div>
                    <div className="current-info-value">
                      {current.updated_at
                        ? new Date(current.updated_at).toLocaleString()
                        : "-"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {futureStages.length > 0 && (
          <div className="card shadow-sm border-0 rounded-4 my-4 mx-2">
            <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div>
                <h5 className="fw-bold mb-1">Select Future Stages</h5>
                <p className="theme-subtitle">
                  Selected: <b>{selectedCount}</b> / {futureStages.length}
                </p>
              </div>

              <div className="d-flex gap-2 flex-wrap align-items-center">
                <input
                  className="form-control theme-filter-input"
                  placeholder="Search stage..."
                  style={{ width: 220 }}
                  value={stageSearch}
                  onChange={(e) => setStageSearch(e.target.value)}
                />

                <button
                  className="btn btn-outline-secondary btn-sm theme-action-btn"
                  onClick={handleSelectAll}
                >
                  Select All
                </button>

                <button
                  className="btn btn-sm theme-action-btn"
                  style={{ background: "#d3e7f3" }}
                  onClick={handleClearSelection}
                >
                  Clear
                </button>

                <button
                  className="btn btn-danger btn-sm theme-action-btn"
                  onClick={openBypassReasonModal}
                  disabled={saving}
                >
                  <CheckCircle2 size={14} />
                  {saving ? "Setting..." : "Set Bypass"}
                </button>
              </div>
            </div>

            <div className="table-responsive theme-table-card">
              <table className="table table-bordered align-middle mb-0 theme-table">
                <thead>
                  <tr>
                    <th style={{ width: 70 }}>Select</th>
                    <th>Sr</th>
                    <th>Stage No</th>
                  
                    <th>Stage Name</th>
                    <th>Stage Type</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredFutureStages.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-4">
                        No stages found
                      </td>
                    </tr>
                  ) : (
                    filteredFutureStages.map((stage, index) => {
                      const stageId = getStageId(stage);
                      const stageNo = getStageNo(stage);
                      const selected = selectedStageIds.includes(stageId);

                      return (
                        <tr
                          key={stageId}
                          className={selected ? "selected-row" : ""}
                        >
                          <td className="text-center">
                            <input
                              type="checkbox"
                              className="stage-check"
                              checked={selected}
                              onChange={() => toggleStage(stageId)}
                            />
                          </td>
                          <td>{index + 1}</td>
                          <td>
                            <span className="stage-pill-dark">ST{stageNo}</span>
                          </td>
                          
                          <td className="fw-bold">{getStageName(stage)}</td>
                          <td>
                            <span className="stage-type-badge">
                              {getStageType(stage) || "-"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2 theme-table-card">
          <table className="table table-bordered align-middle mb-0 theme-table">
            <thead>
              <tr>
                <th>Sr</th>
                <th>Type</th>
                <th>EIN/VIN</th>
                <th>From Stage</th>
                <th>Total Stages</th>
                <th>Published</th>
                <th>Pending</th>
                <th>Reason</th>
                <th>Bypassed By</th>
                <th>Last Publish</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {plans.length === 0 ? (
                <tr>
                  <td colSpan="11" className="text-center text-muted py-4">
                    No active memory bypass plans
                  </td>
                </tr>
              ) : (
                plans.map((plan, index) => {
                  const totalStages = plan.selected_stages?.length || 0;
                  const publishedCount = plan.published_stage_ids?.length || 0;
                  const pendingCount = totalStages - publishedCount;

                  return (
                    <tr key={plan.plan_id}>
                      <td>{index + 1}</td>

                      <td>
                        <span className="badge bg-secondary">
                          {plan.identifier_type}
                        </span>
                      </td>

                      <td className="fw-bold">{plan.identifier_value}</td>

                      <td>
                        <span className="stage-pill-dark">
                          ST{plan.from_stage_no}
                        </span>
                        <div className="small-muted mt-1">
                          {plan.from_stage_name}
                        </div>
                      </td>

                      <td>
                        <span className="badge bg-dark">{totalStages}</span>
                      </td>

                      <td>
                        <span className="badge bg-success">
                          {publishedCount}
                        </span>
                      </td>

                      <td>
                        <span className="badge bg-danger">{pendingCount}</span>
                      </td>

                      <td style={{ minWidth: 160 }}>
                        <div className="fw-semibold">
                          {plan.reason || "-"}
                        </div>
                      </td>

                      <td style={{ minWidth: 150 }}>
                        <div className="fw-semibold">
                          {plan.bypassed_by_name || "-"}
                        </div>
                        {plan.bypassed_by && (
                          <div className="small-muted">{plan.bypassed_by}</div>
                        )}
                      </td>

                      <td>
                        {plan.last_publish ? (
                          <>
                            <div className="fw-bold">
                              {plan.last_publish.topic}=1
                            </div>
                            <div className="small-muted">
                              {new Date(
                                plan.last_publish.published_at
                              ).toLocaleString()}
                            </div>
                          </>
                        ) : (
                          "-"
                        )}
                      </td>

                      <td className="text-end">
                        <button
                          className="btn btn-outline-secondary btn-sm me-2"
                          onClick={() => openStageView(plan)}
                          title="View stages"
                        >
                          <Eye size={14} />
                        </button>

                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeletePlan(plan.plan_id)}
                          title="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {showReasonModal && (
          <div className="reason-modal-backdrop">
            <div className="reason-modal-card">
              <div className="reason-modal-header">
                <h5 className="reason-modal-title">Bypass Reason Required</h5>

                <button
                  className="reason-modal-close"
                  onClick={closeReasonModal}
                  disabled={saving}
                  type="button"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="reason-modal-body">
                <div className="reason-question">
                  Why do you want to bypass this stage?
                </div>

                <div className="reason-stage-info">
                  {getReasonModalStageText()}
                </div>

                <div className="reason-stage-info mb-3">
                  EIN/VIN: <b>{identifier.trim()}</b>
                </div>

                <textarea
                  className="form-control reason-textarea"
                  placeholder="Enter bypass reason"
                  value={bypassReason}
                  onChange={(e) => setBypassReason(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="reason-modal-footer">
                <button
                  className="reason-cancel-btn"
                  onClick={closeReasonModal}
                  disabled={saving}
                  type="button"
                >
                  Cancel
                </button>

                <button
                  className="reason-confirm-btn"
                  onClick={handleConfirmBypass}
                  disabled={saving}
                  type="button"
                >
                  {saving ? "Saving..." : "Confirm Bypass"}
                </button>
              </div>
            </div>
          </div>
        )}

        {showStageView && viewPlan && (
          <div className="modal-overlay-custom">
            <div className="view-modal-box">
              <div className="view-modal-header d-flex justify-content-between align-items-center gap-2">
                <div>
                  <h5
                    style={{
                      margin: 0,
                      fontWeight: 700,
                      color: "#1e293b",
                    }}
                  >
                    Selected Bypass Stages
                  </h5>
                  <div className="small-muted mt-1">
                    {viewPlan.identifier_type}:{" "}
                    <b>{viewPlan.identifier_value}</b>
                  </div>
                </div>

                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setShowStageView(false)}
                >
                  Close
                </button>
              </div>

              <div className="view-modal-body">
                <div className="row g-3 mb-3">
                  <div className="col-md-3">
                    <div className="current-info-box">
                      <div className="current-info-label">From Stage</div>
                      <div className="current-info-value">
                        ST{viewPlan.from_stage_no} -{" "}
                        {viewPlan.from_stage_name}
                      </div>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <div className="current-info-box">
                      <div className="current-info-label">Total Selected</div>
                      <div className="current-info-value">
                        {viewPlan.selected_stages?.length || 0}
                      </div>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <div className="current-info-box">
                      <div className="current-info-label">Reason</div>
                      <div className="current-info-value">
                        {viewPlan.reason || "-"}
                      </div>
                    </div>
                  </div>

                  <div className="col-md-3">
                    <div className="current-info-box">
                      <div className="current-info-label">Bypassed By</div>
                      <div className="current-info-value">
                        {viewPlan.bypassed_by_name || "-"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="table-responsive rounded-4 border">
                  <table className="table table-bordered align-middle mb-0 theme-table">
                    <thead>
                      <tr>
                        <th>Sr</th>
                        <th>Stage No</th>
                        <th>Stage Name</th>
                        <th>Stage Type</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {(viewPlan.selected_stages || []).map((stage, index) => {
                        const done = (
                          viewPlan.published_stage_ids || []
                        ).includes(String(stage.stage_id));

                        return (
                          <tr key={stage.stage_id}>
                            <td>{index + 1}</td>
                            <td>
                              <span className="stage-pill-dark">
                                ST{stage.stage_no}
                              </span>
                            </td>
                            
                            <td className="fw-bold">{stage.stage_name}</td>
                            <td>
                              <span className="stage-type-badge">
                                {stage.stage_type || "-"}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`publish-chip ${
                                  done ? "done" : "pending"
                                }`}
                              >
                                {done ? "Published" : "Pending"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}

                      {(!viewPlan.selected_stages ||
                        viewPlan.selected_stages.length === 0) && (
                        <tr>
                          <td
                            colSpan="6"
                            className="text-center text-muted py-4"
                          >
                            No stages selected
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}