
// import { useState, useMemo } from "react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { toast } from "react-toastify";
// import { RotateCcw } from "lucide-react";

// const ModelWiseBypassMaster = () => {
//   const queryClient = useQueryClient();

//   const [selectedLineId, setSelectedLineId] = useState("");
//   const [selectedModelCode, setSelectedModelCode] = useState("");
//   const [searchText, setSearchText] = useState("");

//   /* =====================================================
//      FETCH LINES
//   ===================================================== */
//   const { data: lines = [], isLoading: loadingLines } = useQuery({
//     queryKey: ["lines"],
//     queryFn: async () => {
//       const res = await axios.get(`${API_BASE_URL}/api/lines`);
//       return Array.isArray(res.data) ? res.data : res.data?.data || [];
//     },
//   });

//   /* =====================================================
//      FETCH MODELS BY LINE
//   ===================================================== */
//   const { data: models = [], isLoading: loadingModels } = useQuery({
//     queryKey: ["bypass-models", selectedLineId],
//     enabled: !!selectedLineId,
//     queryFn: async () => {
//       const res = await axios.get(
//         `${API_BASE_URL}/api/route-steps/models/by-line/${selectedLineId}`
//       );
//       return Array.isArray(res.data) ? res.data : res.data?.data || [];
//     },
//   });

//   /* =====================================================
//      FETCH ROUTE STEPS BY MODEL
//   ===================================================== */
//   const {
//     data: routeSteps = [],
//     isLoading: loadingSteps,
//   } = useQuery({
//     queryKey: ["bypass-route-steps", selectedLineId, selectedModelCode],
//     enabled: !!selectedLineId && !!selectedModelCode,
//     queryFn: async () => {
//       const res = await axios.get(
//         `${API_BASE_URL}/api/route-steps/bypass/by-model`,
//         {
//           params: {
//             line_id: selectedLineId,
//             model_code: selectedModelCode,
//           },
//         }
//       );
//       return Array.isArray(res.data) ? res.data : res.data?.data || [];
//     },
//   });

//   /* =====================================================
//      FILTERED DATA
//   ===================================================== */
//   const filteredRouteSteps = useMemo(() => {
//     const q = searchText.trim().toLowerCase();

//     const sorted = [...routeSteps].sort((a, b) => {
//       const aSeq = Number(a.seq_no || 0);
//       const bSeq = Number(b.seq_no || 0);
//       if (aSeq !== bSeq) return aSeq - bSeq;
//       return Number(a.stage_no || 0) - Number(b.stage_no || 0);
//     });

//     if (!q) return sorted;

//     return sorted.filter((row) => {
//       return (
//         String(row.seq_no || "").toLowerCase().includes(q) ||
//         String(row.stage_no || "").toLowerCase().includes(q) ||
//         String(row.stage_code || "").toLowerCase().includes(q) ||
//         String(row.stage_name || "").toLowerCase().includes(q) ||
//         String(row.operation_name || "").toLowerCase().includes(q) ||
//         String(row.model_code || "").toLowerCase().includes(q)
//       );
//     });
//   }, [routeSteps, searchText]);

//   /* =====================================================
//      SINGLE TOGGLE MUTATION
//   ===================================================== */
//   const toggleMutation = useMutation({
//     mutationFn: async ({ row, nextValue }) => {
//       const res = await axios.put(
//         `${API_BASE_URL}/api/route-steps/bypass/${row.route_step_id}`,
//         {
//           allow_bypass: nextValue,
//         }
//       );
//       return { data: res.data, row, nextValue };
//     },

//     onMutate: async ({ row, nextValue }) => {
//       const key = ["bypass-route-steps", selectedLineId, selectedModelCode];

//       await queryClient.cancelQueries({ queryKey: key });
//       const previousData = queryClient.getQueryData(key);

//       queryClient.setQueryData(key, (old = []) =>
//         old.map((item) =>
//           item.route_step_id === row.route_step_id
//             ? { ...item, allow_bypass: nextValue }
//             : item
//         )
//       );

//       return { previousData, key };
//     },

//     onSuccess: ({ data, row, nextValue }) => {
//       if (data?.mqtt?.success) {
//         toast.success(
//           `Stage ${row.stage_no} bypass ${
//             nextValue ? "ON" : "OFF"
//           } updated successfully`
//         );
//       } else {
//         toast.warning(
//           `Bypass updated in DB for Stage ${row.stage_no}, but MQTT publish failed`
//         );
//       }
//     },

//     onError: (error, variables, context) => {
//       if (context?.previousData) {
//         queryClient.setQueryData(context.key, context.previousData);
//       }

//       toast.error(
//         error?.response?.data?.message || "Failed to update bypass"
//       );
//     },

//     onSettled: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["bypass-route-steps", selectedLineId, selectedModelCode],
//       });
//     },
//   });

//   /* =====================================================
//      BULK MUTATION
//   ===================================================== */
//   const bulkMutation = useMutation({
//     mutationFn: async (value) => {
//       const res = await axios.put(
//         `${API_BASE_URL}/api/route-steps/bypass/bulk/update`,
//         {
//           line_id: selectedLineId,
//           model_code: selectedModelCode,
//           allow_bypass: value,
//         }
//       );
//       return { data: res.data, value };
//     },

//     onMutate: async (value) => {
//       const key = ["bypass-route-steps", selectedLineId, selectedModelCode];

//       await queryClient.cancelQueries({ queryKey: key });
//       const previousData = queryClient.getQueryData(key);

//       queryClient.setQueryData(key, (old = []) =>
//         old.map((item) => ({
//           ...item,
//           allow_bypass: value,
//         }))
//       );

//       return { previousData, key };
//     },

//     onSuccess: ({ data, value }) => {
//       if (data?.mqtt?.failedCount > 0) {
//         toast.warning(
//           `Bulk update done. DB updated ${data.updatedCount} rows, but ${data.mqtt.failedCount} MQTT publish failed`
//         );
//       } else {
//         toast.success(
//           `All visible route steps set to ${
//             value ? "BYPASS ON" : "BYPASS OFF"
//           } successfully`
//         );
//       }
//     },

//     onError: (error, variables, context) => {
//       if (context?.previousData) {
//         queryClient.setQueryData(context.key, context.previousData);
//       }

//       toast.error(
//         error?.response?.data?.message || "Failed to update bulk bypass"
//       );
//     },

//     onSettled: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["bypass-route-steps", selectedLineId, selectedModelCode],
//       });
//     },
//   });

//   /* =====================================================
//      HANDLERS
//   ===================================================== */
//   const handleToggle = (row) => {
//     const currentValue =
//       row.allow_bypass === true ||
//       row.allow_bypass === 1 ||
//       row.allow_bypass === "1";

//     const nextValue = !currentValue;
//     toggleMutation.mutate({ row, nextValue });
//   };

//   const handleBulkUpdate = (value) => {
//     bulkMutation.mutate(value);
//   };

//   const resetFilters = () => {
//     setSelectedLineId("");
//     setSelectedModelCode("");
//     setSearchText("");
//   };

//   return (
//     <div className="container-fluid py-3">
//       <style>
//         {`
//           .hero-switch-btn {
//             border: none;
//             background: transparent;
//             padding: 0;
//             cursor: pointer;
//           }

//           .hero-switch {
//             width: 58px;
//             height: 30px;
//             border-radius: 999px;
//             position: relative;
//             display: inline-block;
//             transition: all 0.25s ease;
//             background: #a1a1aa;
//             box-shadow: inset 0 0 0 1px rgba(0,0,0,0.08);
//           }

//           .hero-switch.on {
//             background: #f32c1e;
//           }

//           .hero-switch.saving {
//             opacity: 0.7;
//             cursor: not-allowed;
//           }

//           .hero-switch-knob {
//             width: 26px;
//             height: 26px;
//             background: #fff;
//             border-radius: 50%;
//             position: absolute;
//             top: 2px;
//             left: 2px;
//             transition: all 0.25s ease;
//             box-shadow: 0 2px 8px rgba(0,0,0,0.18);
//           }

//           .hero-switch.on .hero-switch-knob {
//             left: 30px;
//           }

//           .status-pill {
//             padding: 5px 12px;
//             border-radius: 999px;
//             font-size: 12px;
//             font-weight: 600;
//             display: inline-block;
//           }

//           .status-pill.on {
//             background: #fee2e2;
//             color: #b91c1c;
//           }

//           .status-pill.off {
//             background: #dcfce7;
//             color: #166534;
//           }
//         `}
//       </style>

//       {/* ================= HEADER + FILTERS ================= */}
//       <div
//         className="card shadow-sm rounded-4 mb-2 mx-2"
//         style={{
//           borderLeft: "5px solid #dc3545",
//           borderTop: 0,
//           borderRight: 0,
//           borderBottom: 0,
//         }}
//       >
//         <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//           <div>
//             <h4 className="fw-bold mb-1">Interlock Bypass Master</h4>
//           </div>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <select
//               className="form-control"
//               style={{ width: 180 }}
//               value={selectedLineId}
//               onChange={(e) => {
//                 setSelectedLineId(e.target.value);
//                 setSelectedModelCode("");
//               }}
//               disabled={loadingLines}
//             >
//               <option value="">Select Line</option>
//               {lines.map((line) => (
//                 <option key={line.line_id} value={line.line_id}>
//                   {line.line_name || line.line_code || `Line ${line.line_id}`}
//                 </option>
//               ))}
//             </select>

//             <select
//               className="form-control"
//               style={{ width: 220 }}
//               value={selectedModelCode}
//               onChange={(e) => setSelectedModelCode(e.target.value)}
//               disabled={!selectedLineId || loadingModels}
//             >
//               <option value="">Select Model</option>
//               {models.map((model, index) => (
//                 <option
//                   key={model.model_code || index}
//                   value={model.model_code}
//                 >
//                   {model.model_name
//                     ? `${model.model_name} (${model.model_code})`
//                     : model.model_code}
//                 </option>
//               ))}
//             </select>

//             <input
//               className="form-control"
//               placeholder="Search seq / stage / operation"
//               style={{ width: 220 }}
//               value={searchText}
//               onChange={(e) => setSearchText(e.target.value)}
//             />

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={resetFilters}
//             >
//               <RotateCcw size={14} />
//             </button>

//             <button
//               className="btn btn-warning btn-sm"
//               onClick={() => handleBulkUpdate(true)}
//               disabled={
//                 !selectedLineId ||
//                 !selectedModelCode ||
//                 !filteredRouteSteps.length ||
//                 bulkMutation.isPending
//               }
//             >
//               {bulkMutation.isPending ? "Please wait..." : "Bypass All ON"}
//             </button>

//             <button
//               className="btn btn-success btn-sm"
//               onClick={() => handleBulkUpdate(false)}
//               disabled={
//                 !selectedLineId ||
//                 !selectedModelCode ||
//                 !filteredRouteSteps.length ||
//                 bulkMutation.isPending
//               }
//             >
//               {bulkMutation.isPending ? "Please wait..." : "Bypass All OFF"}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ================= TABLE ================= */}
//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//         <table className="table table-bordered align-middle mb-0">
//           <thead className="border-bottom">
//             <tr className="text-muted">
//               <th>Sr</th>
//               <th>Seq No</th>
//               <th>Stage No</th>
//               <th>Stage Code</th>
//               <th>Stage Name</th>
//               <th>Operation</th>
//               <th>Model Code</th>
//               <th>Status</th>
//               <th className="text-center">Toggle</th>
//             </tr>
//           </thead>

//           <tbody>
//             {loadingSteps && (
//               <tr>
//                 <td colSpan="9" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!loadingSteps &&
//               filteredRouteSteps.map((row, i) => {
//                 const isBypassed =
//                   row.allow_bypass === true ||
//                   row.allow_bypass === 1 ||
//                   row.allow_bypass === "1";

//                 const isSaving =
//                   toggleMutation.isPending &&
//                   toggleMutation.variables?.row?.route_step_id ===
//                     row.route_step_id;

//                 return (
//                   <tr key={row.route_step_id}>
//                     <td>{i + 1}</td>
//                     <td>{row.seq_no ?? "-"}</td>
//                     <td>{row.stage_no ?? "-"}</td>
//                     <td>{row.stage_code || "-"}</td>
//                     <td>{row.stage_name || "-"}</td>
//                     <td>{row.operation_name || "-"}</td>
//                     <td>{row.model_code || "-"}</td>

//                     <td>
//                       <span
//                         className={`status-pill ${isBypassed ? "on" : "off"}`}
//                       >
//                         {isBypassed ? "BYPASS ON" : "INTERLOCK ON"}
//                       </span>
//                     </td>

//                     <td className="text-center">
//                       <button
//                         type="button"
//                         className="hero-switch-btn"
//                         onClick={() => handleToggle(row)}
//                         disabled={isSaving}
//                         title={isBypassed ? "Turn bypass off" : "Turn bypass on"}
//                       >
//                         <span
//                           className={`hero-switch ${
//                             isBypassed ? "on" : ""
//                           } ${isSaving ? "saving" : ""}`}
//                         >
//                           <span className="hero-switch-knob" />
//                         </span>
//                       </button>
//                     </td>
//                   </tr>
//                 );
//               })}

//             {!loadingSteps &&
//               selectedLineId &&
//               selectedModelCode &&
//               filteredRouteSteps.length === 0 && (
//                 <tr>
//                   <td colSpan="9" className="text-center text-muted py-4">
//                     No records found
//                   </td>
//                 </tr>
//               )}

//             {!loadingSteps && (!selectedLineId || !selectedModelCode) && (
//               <tr>
//                 <td colSpan="9" className="text-center text-muted py-4">
//                   Please select line and model to view bypass controls
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default ModelWiseBypassMaster;





// import { useState, useMemo } from "react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { toast } from "react-toastify";
// import { RotateCcw } from "lucide-react";

// const ModelWiseBypassMaster = () => {
//   const queryClient = useQueryClient();

//   const [selectedLineId, setSelectedLineId] = useState("");
//   const [selectedModelCode, setSelectedModelCode] = useState("");
//   const [searchText, setSearchText] = useState("");
// const [showReasonModal, setShowReasonModal] = useState(false);
// const [selectedBypassRow, setSelectedBypassRow] = useState(null);
// const [bypassReason, setBypassReason] = useState("");
// const [showEngineModal, setShowEngineModal] = useState(false);
// const [engineData, setEngineData] = useState(null);
// const [loadingEngine, setLoadingEngine] = useState(false);
// const [manualEngine, setManualEngine] = useState("");

//   /* =====================================================
//      FETCH LINES
//   ===================================================== */
//   const { data: lines = [], isLoading: loadingLines } = useQuery({
//     queryKey: ["lines"],
//     queryFn: async () => {
//       const res = await axios.get(`${API_BASE_URL}/api/lines`);
//       return Array.isArray(res.data) ? res.data : res.data?.data || [];
//     },
//   });

//   /* =====================================================
//      FETCH MODELS BY LINE
//   ===================================================== */
//   const { data: models = [], isLoading: loadingModels } = useQuery({
//     queryKey: ["bypass-models", selectedLineId],
//     enabled: !!selectedLineId,
//     queryFn: async () => {
//       const res = await axios.get(
//         `${API_BASE_URL}/api/route-steps/models/by-line/${selectedLineId}`
//       );
//       return Array.isArray(res.data) ? res.data : res.data?.data || [];
//     },
//   });

//   /* =====================================================
//      FETCH ROUTE STEPS BY MODEL
//   ===================================================== */
//   const {
//     data: routeSteps = [],
//     isLoading: loadingSteps,
//   } = useQuery({
//     queryKey: ["bypass-route-steps", selectedLineId, selectedModelCode],
//     enabled: !!selectedLineId && !!selectedModelCode,
//     queryFn: async () => {
//       const res = await axios.get(
//         `${API_BASE_URL}/api/route-steps/bypass/by-model`,
//         {
//           params: {
//             line_id: selectedLineId,
//             model_code: selectedModelCode,
//           },
//         }
//       );
//       return Array.isArray(res.data) ? res.data : res.data?.data || [];
//     },
//   });


//   const submitBypassReason = () => {
//   if (!bypassReason.trim()) {
//     toast.error("Please enter bypass reason");
//     return;
//   }

//   toggleMutation.mutate({
//     row: selectedBypassRow,
//     nextValue: true,
//     reason: bypassReason.trim(),
//        engine_no: selectedBypassRow?.engine_no, 
//   });

//   setShowReasonModal(false);
//   setSelectedBypassRow(null);
//   setBypassReason("");
// };

//   /* =====================================================
//      FILTERED DATA
//   ===================================================== */
//   const filteredRouteSteps = useMemo(() => {
//     const q = searchText.trim().toLowerCase();

//     const sorted = [...routeSteps].sort((a, b) => {
//       const aSeq = Number(a.seq_no || 0);
//       const bSeq = Number(b.seq_no || 0);
//       if (aSeq !== bSeq) return aSeq - bSeq;
//       return Number(a.stage_no || 0) - Number(b.stage_no || 0);
//     });

//     if (!q) return sorted;

//     return sorted.filter((row) => {
//       return (
//         String(row.seq_no || "").toLowerCase().includes(q) ||
//         String(row.stage_no || "").toLowerCase().includes(q) ||
//         String(row.stage_code || "").toLowerCase().includes(q) ||
//         String(row.stage_name || "").toLowerCase().includes(q) ||
//         String(row.operation_name || "").toLowerCase().includes(q) ||
//         String(row.model_code || "").toLowerCase().includes(q)
//       );
//     });
//   }, [routeSteps, searchText]);

//   /* =====================================================
//      SINGLE TOGGLE MUTATION
//   ===================================================== */
// const toggleMutation = useMutation({
//   mutationFn: async ({ row, nextValue, reason, engine_no }) => {
//     const user = JSON.parse(localStorage.getItem("user") || "{}");

//     // 1️⃣ Update bypass
//     const res = await axios.put(
//       `${API_BASE_URL}/api/route-steps/bypass/${row.route_step_id}`,
//       {
//         allow_bypass: nextValue,
//       }
//     );

//     // 2️⃣ Save log with correct engine
//    await axios.post(`${API_BASE_URL}/api/stage-events/bypass-logs`, {
//   route_step_id: row.route_step_id,
//   line_id: selectedLineId,
//   model_code: selectedModelCode,

//   stage_no: row.stage_no,
//   stage_code: row.stage_code,
//   stage_name: row.stage_name,
//   operation_name: row.operation_name,

//   engine_no: engine_no || null, // ✅ ONLY THIS

//   allow_bypass: nextValue,
//   reason,

//   bypassed_by: user.user_id || user.id || user.employee_id || null,
//   bypassed_by_name:
//     user.name || user.username || user.full_name || "Unknown User",
// });

//     return { data: res.data, row, nextValue };
//   },

//   onMutate: async ({ row, nextValue }) => {
//     const key = ["bypass-route-steps", selectedLineId, selectedModelCode];

//     await queryClient.cancelQueries({ queryKey: key });
//     const previousData = queryClient.getQueryData(key);

//     queryClient.setQueryData(key, (old = []) =>
//       old.map((item) =>
//         item.route_step_id === row.route_step_id
//           ? { ...item, allow_bypass: nextValue }
//           : item
//       )
//     );

//     return { previousData, key };
//   },

//   onSuccess: ({ data, row, nextValue }) => {
//     if (data?.mqtt?.success) {
//       toast.success(
//         `Stage ${row.stage_no} bypass ${
//           nextValue ? "ON" : "OFF"
//         } updated successfully`
//       );
//     } else {
//       toast.warning(
//         `Bypass updated in DB for Stage ${row.stage_no}, but MQTT publish failed`
//       );
//     }
//   },

//   onError: (error, variables, context) => {
//     if (context?.previousData) {
//       queryClient.setQueryData(context.key, context.previousData);
//     }

//     toast.error(
//       error?.response?.data?.message || "Failed to update bypass"
//     );
//   },

//   onSettled: () => {
//     queryClient.invalidateQueries({
//       queryKey: ["bypass-route-steps", selectedLineId, selectedModelCode],
//     });
//   },
// });
//   /* =====================================================
//      BULK MUTATION
//   ===================================================== */
//   const bulkMutation = useMutation({
//     mutationFn: async (value) => {
//       const res = await axios.put(
//         `${API_BASE_URL}/api/route-steps/bypass/bulk/update`,
//         {
//           line_id: selectedLineId,
//           model_code: selectedModelCode,
//           allow_bypass: value,
//         }
//       );
//       return { data: res.data, value };
//     },

//     onMutate: async (value) => {
//       const key = ["bypass-route-steps", selectedLineId, selectedModelCode];

//       await queryClient.cancelQueries({ queryKey: key });
//       const previousData = queryClient.getQueryData(key);

//       queryClient.setQueryData(key, (old = []) =>
//         old.map((item) => ({
//           ...item,
//           allow_bypass: value,
//         }))
//       );

//       return { previousData, key };
//     },

//     onSuccess: ({ data, value }) => {
//       if (data?.mqtt?.failedCount > 0) {
//         toast.warning(
//           `Bulk update done. DB updated ${data.updatedCount} rows, but ${data.mqtt.failedCount} MQTT publish failed`
//         );
//       } else {
//         toast.success(
//           `All visible route steps set to ${
//             value ? "BYPASS ON" : "BYPASS OFF"
//           } successfully`
//         );
//       }
//     },

//     onError: (error, variables, context) => {
//       if (context?.previousData) {
//         queryClient.setQueryData(context.key, context.previousData);
//       }

//       toast.error(
//         error?.response?.data?.message || "Failed to update bulk bypass"
//       );
//     },

//     onSettled: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["bypass-route-steps", selectedLineId, selectedModelCode],
//       });
//     },
//   });

//   /* =====================================================
//      HANDLERS
//   ===================================================== */
// const handleToggle = async (row) => {
//   const currentValue =
//     row.allow_bypass === true ||
//     row.allow_bypass === 1 ||
//     row.allow_bypass === "1";

//   const nextValue = !currentValue;

//   // ✅ TURN OFF (capture engine also)
//   if (nextValue === false) {
//     try {
//       setLoadingEngine(true);

//       const res = await axios.get(
//         `${API_BASE_URL}/api/stage-events/current-engine-by-stage/${row.stage_id}`
//       );

//       const engine_no = res.data?.engine_no || null;

//       toggleMutation.mutate({
//         row,
//         nextValue,
//         reason: "Bypass disabled",
//         engine_no, // ✅ PASS ENGINE HERE
//       });

//     } catch (error) {
//       toast.error(
//         error?.response?.data?.message || "Failed to fetch engine"
//       );
//     } finally {
//       setLoadingEngine(false);
//     }

//     return;
//   }

//   // ✅ TURN ON (existing logic)
//   try {
//     setLoadingEngine(true);

//     const res = await axios.get(
//       `${API_BASE_URL}/api/stage-events/current-engine-by-stage/${row.stage_id}`
//     );

//     setEngineData(res.data);
//     setSelectedBypassRow(row);
//     setShowEngineModal(true);

//   } catch (error) {
//     toast.error(
//       error?.response?.data?.message || "Failed to fetch engine"
//     );
//   } finally {
//     setLoadingEngine(false);
//   }
// };

//   const handleBulkUpdate = (value) => {
//     bulkMutation.mutate(value);
//   };

//   const resetFilters = () => {
//     setSelectedLineId("");
//     setSelectedModelCode("");
//     setSearchText("");
//   };

//   return (
//     <div className="container-fluid py-3">
//       <style>
//         {`
//           .hero-switch-btn {
//             border: none;
//             background: transparent;
//             padding: 0;
//             cursor: pointer;
//           }

//           .hero-switch {
//             width: 58px;
//             height: 30px;
//             border-radius: 999px;
//             position: relative;
//             display: inline-block;
//             transition: all 0.25s ease;
//             background: #a1a1aa;
//             box-shadow: inset 0 0 0 1px rgba(0,0,0,0.08);
//           }

//           .hero-switch.on {
//             background: #f32c1e;
//           }

//           .hero-switch.saving {
//             opacity: 0.7;
//             cursor: not-allowed;
//           }

//           .hero-switch-knob {
//             width: 26px;
//             height: 26px;
//             background: #fff;
//             border-radius: 50%;
//             position: absolute;
//             top: 2px;
//             left: 2px;
//             transition: all 0.25s ease;
//             box-shadow: 0 2px 8px rgba(0,0,0,0.18);
//           }

//           .hero-switch.on .hero-switch-knob {
//             left: 30px;
//           }

//           .status-pill {
//             padding: 5px 12px;
//             border-radius: 999px;
//             font-size: 12px;
//             font-weight: 600;
//             display: inline-block;
//           }

//           .status-pill.on {
//             background: #fee2e2;
//             color: #b91c1c;
//           }

//           .status-pill.off {
//             background: #dcfce7;
//             color: #166534;
//           }
//         `}
//       </style>

//       {/* ================= HEADER + FILTERS ================= */}
//       <div
//         className="card shadow-sm rounded-4 mb-2 mx-2"
//         style={{
//           borderLeft: "5px solid #dc3545",
//           borderTop: 0,
//           borderRight: 0,
//           borderBottom: 0,
//         }}
//       >
//         <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//           <div>
//             <h4 className="fw-bold mb-1">Interlock Bypass Master</h4>
//           </div>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <select
//               className="form-control"
//               style={{ width: 180 }}
//               value={selectedLineId}
//               onChange={(e) => {
//                 setSelectedLineId(e.target.value);
//                 setSelectedModelCode("");
//               }}
//               disabled={loadingLines}
//             >
//               <option value="">Select Line</option>
//               {lines.map((line) => (
//                 <option key={line.line_id} value={line.line_id}>
//                   {line.line_name || line.line_code || `Line ${line.line_id}`}
//                 </option>
//               ))}
//             </select>

//             <select
//               className="form-control"
//               style={{ width: 220 }}
//               value={selectedModelCode}
//               onChange={(e) => setSelectedModelCode(e.target.value)}
//               disabled={!selectedLineId || loadingModels}
//             >
//               <option value="">Select Model</option>
//               {models.map((model, index) => (
//                 <option
//                   key={model.model_code || index}
//                   value={model.model_code}
//                 >
//                   {model.model_name
//                     ? `${model.model_name} (${model.model_code})`
//                     : model.model_code}
//                 </option>
//               ))}
//             </select>

//             <input
//               className="form-control"
//               placeholder="Search seq / stage / operation"
//               style={{ width: 220 }}
//               value={searchText}
//               onChange={(e) => setSearchText(e.target.value)}
//             />

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={resetFilters}
//             >
//               <RotateCcw size={14} />
//             </button>

//             <button
//               className="btn btn-warning btn-sm"
//               onClick={() => handleBulkUpdate(true)}
//               disabled={
//                 !selectedLineId ||
//                 !selectedModelCode ||
//                 !filteredRouteSteps.length ||
//                 bulkMutation.isPending
//               }
//             >
//               {bulkMutation.isPending ? "Please wait..." : "Bypass All ON"}
//             </button>

//             <button
//               className="btn btn-success btn-sm"
//               onClick={() => handleBulkUpdate(false)}
//               disabled={
//                 !selectedLineId ||
//                 !selectedModelCode ||
//                 !filteredRouteSteps.length ||
//                 bulkMutation.isPending
//               }
//             >
//               {bulkMutation.isPending ? "Please wait..." : "Bypass All OFF"}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ================= TABLE ================= */}
//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//         <table className="table table-bordered align-middle mb-0">
//           <thead className="border-bottom">
//             <tr className="text-muted">
//               <th>Sr</th>
//               <th>Seq No</th>
//               <th>Stage No</th>
//               <th>Stage Code</th>
//               <th>Stage Name</th>
//               <th>Operation</th>
//               <th>Model Code</th>
//               <th>Status</th>
//               <th className="text-center">Toggle</th>
//             </tr>
//           </thead>

//           <tbody>
//             {loadingSteps && (
//               <tr>
//                 <td colSpan="9" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!loadingSteps &&
//               filteredRouteSteps.map((row, i) => {
//                 const isBypassed =
//                   row.allow_bypass === true ||
//                   row.allow_bypass === 1 ||
//                   row.allow_bypass === "1";

//                 const isSaving =
//                   toggleMutation.isPending &&
//                   toggleMutation.variables?.row?.route_step_id ===
//                     row.route_step_id;

//                 return (
//                   <tr key={row.route_step_id}>
//                     <td>{i + 1}</td>
//                     <td>{row.seq_no ?? "-"}</td>
//                     <td>{row.stage_no ?? "-"}</td>
//                     <td>{row.stage_code || "-"}</td>
//                     <td>{row.stage_name || "-"}</td>
//                     <td>{row.operation_name || "-"}</td>
//                     <td>{row.model_code || "-"}</td>

//                     <td>
//                       <span
//                         className={`status-pill ${isBypassed ? "on" : "off"}`}
//                       >
//                         {isBypassed ? "BYPASS ON" : "INTERLOCK ON"}
//                       </span>
//                     </td>

//                     <td className="text-center">
//                       <button
//                         type="button"
//                         className="hero-switch-btn"
//                         onClick={() => handleToggle(row)}
//                         disabled={isSaving}
//                         title={isBypassed ? "Turn bypass off" : "Turn bypass on"}
//                       >
//                         <span
//                           className={`hero-switch ${
//                             isBypassed ? "on" : ""
//                           } ${isSaving ? "saving" : ""}`}
//                         >
//                           <span className="hero-switch-knob" />
//                         </span>
//                       </button>
//                     </td>
//                   </tr>
//                 );
//               })}

//             {!loadingSteps &&
//               selectedLineId &&
//               selectedModelCode &&
//               filteredRouteSteps.length === 0 && (
//                 <tr>
//                   <td colSpan="9" className="text-center text-muted py-4">
//                     No records found
//                   </td>
//                 </tr>
//               )}

//             {!loadingSteps && (!selectedLineId || !selectedModelCode) && (
//               <tr>
//                 <td colSpan="9" className="text-center text-muted py-4">
//                   Please select line and model to view bypass controls
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//       {showReasonModal && (
//   <div
//     className="modal fade show"
//     style={{ display: "block", background: "rgba(0,0,0,0.45)" }}
//   >
//     <div className="modal-dialog modal-dialog-centered">
//       <div className="modal-content rounded-4">
//         <div className="modal-header">
//           <h5 className="modal-title">Bypass Reason Required</h5>
//           <button
//             type="button"
//             className="btn-close"
//             onClick={() => setShowReasonModal(false)}
//           />
//         </div>

//         <div className="modal-body">
//           <p className="mb-2">
//             Why do you want to bypass this stage?
//           </p>

//           <div className="small text-muted mb-2">
//             Stage: {selectedBypassRow?.stage_no} -{" "}
//             {selectedBypassRow?.operation_name || selectedBypassRow?.stage_name}
//           </div>

//           <textarea
//             className="form-control"
//             rows="4"
//             value={bypassReason}
//             onChange={(e) => setBypassReason(e.target.value)}
//             placeholder="Enter bypass reason"
//           />
//         </div>

//         <div className="modal-footer">
//           <button
//             className="btn btn-secondary"
//             onClick={() => setShowReasonModal(false)}
//           >
//             Cancel
//           </button>

//           <button
//             className="btn btn-danger"
//             onClick={submitBypassReason}
//             disabled={toggleMutation.isPending}
//           >
//             {toggleMutation.isPending ? "Saving..." : "Confirm Bypass"}
//           </button>
//         </div>
//       </div>
//     </div>
//   </div>
// )}

// {showEngineModal && (
//   <div
//     className="modal fade show"
//     style={{ display: "block", background: "rgba(0,0,0,0.45)" }}
//   >
//     <div className="modal-dialog modal-dialog-centered">
//       <div className="modal-content rounded-4">

//         <div className="modal-header">
//           <h5 className="modal-title">Engine Validation</h5>
//           <button
//             type="button"
//             className="btn-close"
//             onClick={() => setShowEngineModal(false)}
//           />
//         </div>

//         <div className="modal-body">
//   {loadingEngine ? (
//     <p>Loading engine...</p>
//   ) : (
//     <>
//       <p className="mb-2">
//         Please confirm the engine before bypass:
//       </p>

//       <div className="mb-2">
//         <strong>Stage:</strong>{" "}
//         {engineData?.stage_name} ({engineData?.stage_code})
//       </div>

//       <div className="mb-2">
//         <strong>Detected Engine No:</strong>{" "}
//         <span className="text-danger fw-bold">
//           {engineData?.engine_no || "N/A"}
//         </span>
//       </div>

//       {/* 🔥 Manual Engine Input */}
//       <div className="mt-3">
//         <label className="form-label fw-semibold">
//           Enter Engine (if incorrect):
//         </label>
//         <input
//           type="text"
//           className="form-control"
//           placeholder="Enter correct engine number"
//           value={manualEngine}
//           onChange={(e) => setManualEngine(e.target.value)}
//         />
//       </div>
//     </>
//   )}
// </div>

//      <div className="modal-footer">
//   <button
//     className="btn btn-secondary"
//     onClick={() => {
//       setShowEngineModal(false);
//       setManualEngine("");
//     }}
//   >
//     Cancel
//   </button>

//   {/* ✅ Use detected engine */}
//   <button
//     className="btn btn-success"
//     onClick={() => {
//       setShowEngineModal(false);

//       setSelectedBypassRow({
//         ...selectedBypassRow,
//         engine_no: engineData?.engine_no || null,
//       });

//       setShowReasonModal(true);
//     }}
//   >
//     Use Detected
//   </button>

//   {/* 🔥 Manual engine button */}
//   <button
//     className="btn btn-primary"
//     disabled={!manualEngine.trim()}
//     onClick={() => {
//       setShowEngineModal(false);

//       setSelectedBypassRow({
//         ...selectedBypassRow,
//         engine_no: manualEngine.trim(),
//       });

//       setShowReasonModal(true);
//       setManualEngine("");
//     }}
//   >
//     Add Engine
//   </button>
// </div>

//       </div>
//     </div>
//   </div>
// )}

//     </div>
//   );
// };

// export default ModelWiseBypassMaster;





import { useMemo, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { RotateCcw } from "lucide-react";

const ModelWiseBypassMaster = () => {
  const queryClient = useQueryClient();

  const [selectedLineId, setSelectedLineId] = useState("");
  const [searchText, setSearchText] = useState("");

  const [showReasonModal, setShowReasonModal] = useState(false);
  const [selectedBypassRow, setSelectedBypassRow] = useState(null);
  const [bypassReason, setBypassReason] = useState("");

  const [showEngineModal, setShowEngineModal] = useState(false);
  const [engineData, setEngineData] = useState(null);
  const [loadingEngine, setLoadingEngine] = useState(false);
  const [manualEngine, setManualEngine] = useState("");

  const [showBulkReasonModal, setShowBulkReasonModal] = useState(false);
  const [bulkNextValue, setBulkNextValue] = useState(null);
  const [bulkReason, setBulkReason] = useState("");

  /* =====================================================
     FETCH LINES
  ===================================================== */
  const { data: lines = [], isLoading: loadingLines } = useQuery({
    queryKey: ["lines"],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/api/lines`);
      return Array.isArray(res.data) ? res.data : res.data?.data || [];
    },
  });

  /* =====================================================
     FETCH STAGES BY LINE
     New flow:
     Line select -> stages show
  ===================================================== */
  const { data: stages = [], isLoading: loadingStages } = useQuery({
    queryKey: ["bypass-stages-by-line", selectedLineId],
    enabled: !!selectedLineId,
    queryFn: async () => {
      const res = await axios.get(
        `${API_BASE_URL}/api/route-steps/bypass/stages/by-line/${selectedLineId}`
      );

      return Array.isArray(res.data) ? res.data : res.data?.data || [];
    },
  });

  /* =====================================================
     FILTERED DATA
  ===================================================== */
  const filteredStages = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    const sorted = [...stages].sort((a, b) => {
      return Number(a.stage_no || 0) - Number(b.stage_no || 0);
    });

    if (!q) return sorted;

    return sorted.filter((row) => {
      return (
        String(row.stage_no || "").toLowerCase().includes(q) ||
        String(row.stage_code || "").toLowerCase().includes(q) ||
        String(row.stage_name || "").toLowerCase().includes(q) ||
        String(row.operation_name || "").toLowerCase().includes(q) ||
        String(row.line_name || "").toLowerCase().includes(q) ||
        String(row.line_code || "").toLowerCase().includes(q)
      );
    });
  }, [stages, searchText]);

  /* =====================================================
     SINGLE STAGE TOGGLE MUTATION
     Backend will:
     1. update stage_bypass_status
     2. update m_route_step for all models
     3. insert bypass logs for affected route_steps
     4. publish MQTT
  ===================================================== */
  const toggleMutation = useMutation({
    mutationFn: async ({ row, nextValue, reason, engine_no }) => {
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      const res = await axios.put(
        `${API_BASE_URL}/api/route-steps/bypass/stage/${row.stage_id}`,
        {
          line_id: selectedLineId,
          allow_bypass: nextValue,
          reason: reason || (nextValue ? "" : "Bypass disabled"),
          engine_no: engine_no || null,

          bypassed_by: user.user_id || user.id || user.employee_id || null,
          bypassed_by_name:
            user.name || user.username || user.full_name || "Unknown User",
        }
      );

      return { data: res.data, row, nextValue };
    },

    onMutate: async ({ row, nextValue }) => {
      const key = ["bypass-stages-by-line", selectedLineId];

      await queryClient.cancelQueries({ queryKey: key });
      const previousData = queryClient.getQueryData(key);

      queryClient.setQueryData(key, (old = []) =>
        old.map((item) =>
          item.stage_id === row.stage_id
            ? { ...item, allow_bypass: nextValue }
            : item
        )
      );

      return { previousData, key };
    },

    onSuccess: ({ data, row, nextValue }) => {
      if (data?.mqtt?.success) {
        toast.success(
          `Stage ${row.stage_no} ${
            nextValue ? "bypass ON" : "interlock ON"
          } updated for all models`
        );
      } else {
        toast.warning(
          `DB updated for Stage ${row.stage_no}, but MQTT publish failed`
        );
      }
    },

    onError: (error, variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(context.key, context.previousData);
      }

      toast.error(
        error?.response?.data?.message || "Failed to update stage bypass"
      );
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["bypass-stages-by-line", selectedLineId],
      });
    },
  });

  /* =====================================================
     BULK STAGE TOGGLE MUTATION
  ===================================================== */
  const bulkMutation = useMutation({
    mutationFn: async ({ value, reason }) => {
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      const res = await axios.put(
        `${API_BASE_URL}/api/route-steps/bypass/stages/bulk/update`,
        {
          line_id: selectedLineId,
          allow_bypass: value,
          reason: reason || (value ? "" : "Bulk bypass disabled"),
          engine_no: null,

          bypassed_by: user.user_id || user.id || user.employee_id || null,
          bypassed_by_name:
            user.name || user.username || user.full_name || "Unknown User",
        }
      );

      return { data: res.data, value };
    },

    onMutate: async ({ value }) => {
      const key = ["bypass-stages-by-line", selectedLineId];

      await queryClient.cancelQueries({ queryKey: key });
      const previousData = queryClient.getQueryData(key);

      queryClient.setQueryData(key, (old = []) =>
        old.map((item) => ({
          ...item,
          allow_bypass: value,
        }))
      );

      return { previousData, key };
    },

    onSuccess: ({ data, value }) => {
      if (data?.mqtt?.failedCount > 0) {
        toast.warning(
          `Bulk update done. DB updated ${data.updatedCount || 0} route steps, but ${
            data.mqtt.failedCount
          } MQTT publish failed`
        );
      } else {
        toast.success(
          `All stages set to ${value ? "BYPASS ON" : "INTERLOCK ON"}`
        );
      }
    },

    onError: (error, variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(context.key, context.previousData);
      }

      toast.error(
        error?.response?.data?.message || "Failed to update bulk bypass"
      );
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["bypass-stages-by-line", selectedLineId],
      });
    },
  });

  /* =====================================================
     HANDLERS
  ===================================================== */
  const handleToggle = async (row) => {
    const currentValue =
      row.allow_bypass === true ||
      row.allow_bypass === 1 ||
      row.allow_bypass === "1";

    const nextValue = !currentValue;

    /*
      If turning OFF:
      No reason modal required.
      Still fetch engine so log gets engine number properly.
    */
    if (nextValue === false) {
      try {
        setLoadingEngine(true);

        const res = await axios.get(
          `${API_BASE_URL}/api/stage-events/current-engine-by-stage/${row.stage_id}`
        );

        const engine_no = res.data?.engine_no || null;

        toggleMutation.mutate({
          row,
          nextValue,
          reason: "Bypass disabled",
          engine_no,
        });
      } catch (error) {
        toast.error(
          error?.response?.data?.message || "Failed to fetch current engine"
        );
      } finally {
        setLoadingEngine(false);
      }

      return;
    }

    /*
      If turning ON:
      Fetch current engine first.
      Then ask user to confirm detected/manual engine.
      Then ask reason.
    */
    try {
      setLoadingEngine(true);

      const res = await axios.get(
        `${API_BASE_URL}/api/stage-events/current-engine-by-stage/${row.stage_id}`
      );

      setEngineData(res.data);
      setSelectedBypassRow(row);
      setShowEngineModal(true);
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to fetch current engine"
      );
    } finally {
      setLoadingEngine(false);
    }
  };

  const submitBypassReason = () => {
    if (!bypassReason.trim()) {
      toast.error("Please enter bypass reason");
      return;
    }

    toggleMutation.mutate({
      row: selectedBypassRow,
      nextValue: true,
      reason: bypassReason.trim(),
      engine_no: selectedBypassRow?.engine_no || null,
    });

    setShowReasonModal(false);
    setSelectedBypassRow(null);
    setBypassReason("");
    setEngineData(null);
    setManualEngine("");
  };

  const handleBulkUpdate = (value) => {
    if (!selectedLineId) {
      toast.error("Please select line");
      return;
    }

    if (!filteredStages.length) {
      toast.error("No stages found for selected line");
      return;
    }

    if (value === true) {
      setBulkNextValue(true);
      setBulkReason("");
      setShowBulkReasonModal(true);
      return;
    }

    bulkMutation.mutate({
      value: false,
      reason: "Bulk bypass disabled",
    });
  };

  const submitBulkReason = () => {
    if (bulkNextValue === true && !bulkReason.trim()) {
      toast.error("Please enter bulk bypass reason");
      return;
    }

    bulkMutation.mutate({
      value: bulkNextValue,
      reason: bulkNextValue ? bulkReason.trim() : "Bulk bypass disabled",
    });

    setShowBulkReasonModal(false);
    setBulkNextValue(null);
    setBulkReason("");
  };

  const resetFilters = () => {
    setSelectedLineId("");
    setSearchText("");
    setSelectedBypassRow(null);
    setBypassReason("");
    setEngineData(null);
    setManualEngine("");
  };

  return (
    <div className="container-fluid py-3">
      <style>
        {`
          .hero-switch-btn {
            border: none;
            background: transparent;
            padding: 0;
            cursor: pointer;
          }

          .hero-switch {
            width: 58px;
            height: 30px;
            border-radius: 999px;
            position: relative;
            display: inline-block;
            transition: all 0.25s ease;
            background: #a1a1aa;
            box-shadow: inset 0 0 0 1px rgba(0,0,0,0.08);
          }

          .hero-switch.on {
            background: #f32c1e;
          }

          .hero-switch.saving {
            opacity: 0.7;
            cursor: not-allowed;
          }

          .hero-switch-knob {
            width: 26px;
            height: 26px;
            background: #fff;
            border-radius: 50%;
            position: absolute;
            top: 2px;
            left: 2px;
            transition: all 0.25s ease;
            box-shadow: 0 2px 8px rgba(0,0,0,0.18);
          }

          .hero-switch.on .hero-switch-knob {
            left: 30px;
          }

          .status-pill {
            padding: 5px 12px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 600;
            display: inline-block;
          }

          .status-pill.on {
            background: #fee2e2;
            color: #b91c1c;
          }

          .status-pill.off {
            background: #dcfce7;
            color: #166534;
          }

          .small-info-pill {
            padding: 4px 10px;
            border-radius: 999px;
            background: #eef2ff;
            color: #3730a3;
            font-size: 12px;
            font-weight: 700;
            display: inline-block;
          }

          .table th {
            white-space: nowrap;
            font-size: 13px;
            font-weight: 700;
          }

          .table td {
            font-size: 13px;
            vertical-align: middle;
          }
        `}
      </style>

      {/* ================= HEADER + FILTERS ================= */}
      <div
        className="card shadow-sm rounded-4 mb-2 mx-2"
        style={{
          borderLeft: "5px solid #dc3545",
          borderTop: 0,
          borderRight: 0,
          borderBottom: 0,
        }}
      >
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h4 className="fw-bold mb-1">Stage Interlock Bypass </h4>
            
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <select
              className="form-control"
              style={{ width: 220 }}
              value={selectedLineId}
              onChange={(e) => {
                setSelectedLineId(e.target.value);
                setSearchText("");
              }}
              disabled={loadingLines}
            >
              <option value="">Select Line</option>
              {lines.map((line) => (
                <option key={line.line_id} value={line.line_id}>
                  {line.line_name || line.line_code || `Line ${line.line_id}`}
                </option>
              ))}
            </select>

            <input
              className="form-control"
              placeholder="Search stage / operation"
              style={{ width: 240 }}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              disabled={!selectedLineId}
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={resetFilters}
              title="Reset"
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-warning btn-sm"
              onClick={() => handleBulkUpdate(true)}
              disabled={
                !selectedLineId ||
                !filteredStages.length ||
                bulkMutation.isPending
              }
            >
              {bulkMutation.isPending ? "Please wait..." : "Bypass All ON"}
            </button>

            <button
              className="btn btn-success btn-sm"
              onClick={() => handleBulkUpdate(false)}
              disabled={
                !selectedLineId ||
                !filteredStages.length ||
                bulkMutation.isPending
              }
            >
              {bulkMutation.isPending ? "Please wait..." : "Bypass All OFF"}
            </button>
          </div>
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
        <table className="table table-bordered align-middle mb-0">
          <thead className="border-bottom">
            <tr className="text-muted">
              <th>Sr</th>
              <th>Stage Number</th>
            
              <th>Stage Name</th>
             
              
              <th>Status</th>
              <th className="text-center">Toggle</th>
            </tr>
          </thead>

          <tbody>
            {loadingStages && (
              <tr>
                <td colSpan="9" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!loadingStages &&
              filteredStages.map((row, i) => {
                const isBypassed =
                  row.allow_bypass === true ||
                  row.allow_bypass === 1 ||
                  row.allow_bypass === "1";

                const isSaving =
                  toggleMutation.isPending &&
                  toggleMutation.variables?.row?.stage_id === row.stage_id;

                return (
                  <tr key={row.stage_id}>
                    <td>{i + 1}</td>
                    <td>{row.stage_no ?? "-"}</td>
                   
                    <td>{row.stage_name || "-"}</td>
                    
                    
                   

                    <td>
                      <span
                        className={`status-pill ${isBypassed ? "on" : "off"}`}
                      >
                        {isBypassed ? "BYPASS ON" : "INTERLOCK ON"}
                      </span>
                    </td>

                    <td className="text-center">
                      <button
                        type="button"
                        className="hero-switch-btn"
                        onClick={() => handleToggle(row)}
                        disabled={isSaving || loadingEngine}
                        title={isBypassed ? "Turn bypass off" : "Turn bypass on"}
                      >
                        <span
                          className={`hero-switch ${isBypassed ? "on" : ""} ${
                            isSaving ? "saving" : ""
                          }`}
                        >
                          <span className="hero-switch-knob" />
                        </span>
                      </button>
                    </td>
                  </tr>
                );
              })}

            {!loadingStages && selectedLineId && filteredStages.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center text-muted py-4">
                  No stages found
                </td>
              </tr>
            )}

            {!loadingStages && !selectedLineId && (
              <tr>
                <td colSpan="9" className="text-center text-muted py-4">
                  Please select line to view stage bypass controls
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= ENGINE MODAL ================= */}
      {showEngineModal && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,0.45)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4">
              <div className="modal-header">
                <h5 className="modal-title">Engine Validation</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowEngineModal(false);
                    setManualEngine("");
                    setEngineData(null);
                  }}
                />
              </div>

              <div className="modal-body">
                {loadingEngine ? (
                  <p>Loading engine...</p>
                ) : (
                  <>
                    <p className="mb-2">
                      Please confirm the engine before bypass:
                    </p>

                    <div className="mb-2">
                      <strong>Stage:</strong>{" "}
                      {engineData?.stage_name ||
                        selectedBypassRow?.stage_name ||
                        "-"}{" "}
                      (
                      {engineData?.stage_code ||
                        selectedBypassRow?.stage_code ||
                        "-"}
                      )
                    </div>

                    <div className="mb-2">
                      <strong>Detected EIN/VIN No:</strong>{" "}
                      <span className="text-danger fw-bold">
                        {engineData?.engine_no || "N/A"}
                      </span>
                    </div>

                    <div className="mt-3">
                      <label className="form-label fw-semibold">
                        Enter EIN/VIN if detected value is incorrect:
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter correct engine number"
                        value={manualEngine}
                        onChange={(e) => setManualEngine(e.target.value)}
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowEngineModal(false);
                    setManualEngine("");
                    setEngineData(null);
                  }}
                >
                  Cancel
                </button>

                <button
                  className="btn btn-success"
                  onClick={() => {
                    setShowEngineModal(false);

                    setSelectedBypassRow({
                      ...selectedBypassRow,
                      engine_no: engineData?.engine_no || null,
                    });

                    setShowReasonModal(true);
                  }}
                >
                  Use Detected
                </button>

                <button
                  className="btn btn-primary"
                  disabled={!manualEngine.trim()}
                  onClick={() => {
                    setShowEngineModal(false);

                    setSelectedBypassRow({
                      ...selectedBypassRow,
                      engine_no: manualEngine.trim(),
                    });

                    setShowReasonModal(true);
                    setManualEngine("");
                  }}
                >
                  Add Engine
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SINGLE BYPASS REASON MODAL ================= */}
      {showReasonModal && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,0.45)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4">
              <div className="modal-header">
                <h5 className="modal-title">Bypass Reason Required</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowReasonModal(false);
                    setSelectedBypassRow(null);
                    setBypassReason("");
                    setManualEngine("");
                    setEngineData(null);
                  }}
                />
              </div>

              <div className="modal-body">
                <p className="mb-2">Why do you want to bypass this stage?</p>

                <div className="small text-muted mb-2">
                  Stage: {selectedBypassRow?.stage_no} -{" "}
                  {selectedBypassRow?.operation_name ||
                    selectedBypassRow?.stage_name}
                </div>

                <div className="small text-muted mb-3">
                  EIN/VIN:{" "}
                  <strong>{selectedBypassRow?.engine_no || "-"}</strong>
                </div>

                <textarea
                  className="form-control"
                  rows="4"
                  value={bypassReason}
                  onChange={(e) => setBypassReason(e.target.value)}
                  placeholder="Enter bypass reason"
                />
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowReasonModal(false);
                    setSelectedBypassRow(null);
                    setBypassReason("");
                  }}
                >
                  Cancel
                </button>

                <button
                  className="btn btn-danger"
                  onClick={submitBypassReason}
                  disabled={toggleMutation.isPending}
                >
                  {toggleMutation.isPending ? "Saving..." : "Confirm Bypass"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= BULK BYPASS REASON MODAL ================= */}
      {showBulkReasonModal && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,0.45)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4">
              <div className="modal-header">
                <h5 className="modal-title">Bulk Bypass Reason Required</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowBulkReasonModal(false);
                    setBulkNextValue(null);
                    setBulkReason("");
                  }}
                />
              </div>

              <div className="modal-body">
                <p className="mb-2">
                  This will turn bypass ON for all visible stages of selected
                  line.
                </p>

                <textarea
                  className="form-control"
                  rows="4"
                  value={bulkReason}
                  onChange={(e) => setBulkReason(e.target.value)}
                  placeholder="Enter bulk bypass reason"
                />
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowBulkReasonModal(false);
                    setBulkNextValue(null);
                    setBulkReason("");
                  }}
                >
                  Cancel
                </button>

                <button
                  className="btn btn-danger"
                  onClick={submitBulkReason}
                  disabled={bulkMutation.isPending}
                >
                  {bulkMutation.isPending ? "Saving..." : "Confirm Bulk Bypass"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModelWiseBypassMaster;