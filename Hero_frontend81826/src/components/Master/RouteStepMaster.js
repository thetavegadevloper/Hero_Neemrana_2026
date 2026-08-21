// import { useMemo, useState, useEffect } from "react";
// import axios from "axios";
// import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
// import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
// import API_BASE_URL from "../../config";
// import { toast } from "react-toastify";

// const ROUTE_STEP_API = `${API_BASE_URL}/api/route-steps`;
// const ROUTES_API = `${API_BASE_URL}/api/routes`;
// const MODELS_API = `${API_BASE_URL}/api/models`;
// const STAGE_API = `${API_BASE_URL}/api/stages`;
// const OP_API = `${API_BASE_URL}/api/operations`;

// const emptyForm = {
//   model_id: "",
//   route_version: "",
//   route_id: "",
//   stage_id: "",
//   operation_id: "",
//   seq_no: "",
//   mandatory: true,
//   allow_bypass: false,
//   allow_repeat: true,
//   max_retries: 0,
// };

// const RouteStepMaster = () => {
//   const queryClient = useQueryClient();

//   const [filters, setFilters] = useState({
//     stage_name: "",
//     operation_name: "",
//   });

//   const [formData, setFormData] = useState(emptyForm);
//   const [isEditing, setIsEditing] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [showView, setShowView] = useState(false);
//   const [viewData, setViewData] = useState(null);
//   const [errors, setErrors] = useState({});

//   /* ================= FETCH ================= */

//   const { data: routeSteps = [] } = useQuery({
//     queryKey: ["route-steps"],
//     queryFn: async () => {
//       const res = await axios.get(ROUTE_STEP_API);
//       return res.data || [];
//     },
//   });

//   const { data: routes = [] } = useQuery({
//     queryKey: ["routes"],
//     queryFn: async () => {
//       const res = await axios.get(ROUTES_API);
//       return res.data || [];
//     },
//   });

//   const { data: models = [] } = useQuery({
//     queryKey: ["models"],
//     queryFn: async () => {
//       const res = await axios.get(MODELS_API);
//       return res.data || [];
//     },
//   });

//   const { data: stages = [] } = useQuery({
//     queryKey: ["stages"],
//     queryFn: async () => {
//       const res = await axios.get(STAGE_API);
//       return res.data || [];
//     },
//   });

//   const { data: operations = [] } = useQuery({
//     queryKey: ["operations"],
//     queryFn: async () => {
//       const res = await axios.get(OP_API);
//       return res.data || [];
//     },
//   });

//   /* ================= HELPERS ================= */

//   const getStageName = (id) =>
//     stages.find((s) => s.stage_id === id)?.stage_name || "-";

//   const getOperationName = (id) =>
//     operations.find((o) => o.operation_id === id)?.operation_name || "-";

//   const getRoute = (route_id) =>
//     routes.find((r) => r.route_id === route_id);

//   const getModelName = (model_id) =>
//     models.find((m) => m.model_id === model_id)?.model_name || "-";

//   /* ================= FILTER ================= */

//   const filteredRouteSteps = useMemo(() => {
//     return routeSteps.filter((r) => {
//       const stageName = getStageName(r.stage_id);
//       const operationName = getOperationName(r.operation_id);

//       const stageMatch = filters.stage_name
//         ? stageName
//             .toLowerCase()
//             .includes(filters.stage_name.toLowerCase())
//         : true;

//       const operationMatch = filters.operation_name
//         ? operationName
//             .toLowerCase()
//             .includes(filters.operation_name.toLowerCase())
//         : true;

//       return stageMatch && operationMatch;
//     });
//   }, [routeSteps, filters, stages, operations]);

//   /* ================= VERSION FILTER BASED ON MODEL ================= */

//   const versionsForModel = useMemo(() => {
//     if (!formData.model_id) return [];
//     return routes.filter((r) => r.model_id === formData.model_id);
//   }, [formData.model_id, routes]);

//   /* ================= AUTO SET ROUTE ID ================= */

//   useEffect(() => {
//     if (formData.model_id && formData.route_version) {
//       const selectedRoute = routes.find(
//         (r) =>
//           r.model_id === formData.model_id &&
//           Number(r.route_version) ===
//             Number(formData.route_version)
//       );

//       if (selectedRoute) {
//         setFormData((prev) => ({
//           ...prev,
//           route_id: selectedRoute.route_id,
//         }));
//       }
//     }
//   }, [formData.model_id, formData.route_version, routes]);

//   /* ================= MUTATIONS ================= */

//   const saveMutation = useMutation({
//     mutationFn: async (payload) => {
//       if (isEditing) {
//         return axios.put(
//           `${ROUTE_STEP_API}/${formData.route_step_id}`,
//           payload
//         );
//       }
//       return axios.post(ROUTE_STEP_API, payload);
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["route-steps"],
//       });
//       setShowModal(false);
//       toast.success(`Route step ${isEditing ? "updated" : "added"} successfully`);
//     },
//   });

//   const deleteMutation = useMutation({
//     mutationFn: async (id) =>
//       axios.delete(`${ROUTE_STEP_API}/${id}`),
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["route-steps"],
//       });
//       toast.success("Route step deleted successfully");
//     },
//   });


//   const validateForm = () => {
//   const newErrors = {};

//   if (!formData.model_id)
//     newErrors.model_id = "Model is required";

//   if (!formData.route_version)
//     newErrors.route_version = "Route version is required";

//   if (!formData.stage_id)
//     newErrors.stage_id = "Stage is required";

//   if (!formData.operation_id)
//     newErrors.operation_id = "Operation is required";

//   if (!formData.seq_no)
//     newErrors.seq_no = "Sequence number is required";

//   if (formData.seq_no < 0)
//     newErrors.seq_no = "Sequence must be positive";

//   if (formData.max_retries < 0)
//     newErrors.max_retries = "Retries cannot be negative";

//   /* Duplicate sequence validation */
//   const duplicateSeq = routeSteps.find(
//     (r) =>
//       r.route_id === formData.route_id &&
//       r.seq_no === Number(formData.seq_no) &&
//       (!isEditing || r.route_step_id !== formData.route_step_id)
//   );

//   if (duplicateSeq)
//     newErrors.seq_no = "Sequence already exists for this route";

//   setErrors(newErrors);

//   if (Object.keys(newErrors).length > 0) {
//     toast.error(Object.values(newErrors)[0]);
//     return false;
//   }

//   return true;
// };

//   /* ================= CRUD ================= */

//   const handleAdd = () => {
//     setIsEditing(false);
//     setFormData(emptyForm);
//     setShowModal(true);
//   };

//   const handleEdit = (row) => {
//     const route = getRoute(row.route_id);

//     setIsEditing(true);
//     setFormData({
//       route_step_id: row.route_step_id,
//       model_id: route?.model_id || "",
//       route_version: route?.route_version || "",
//       route_id: row.route_id,
//       stage_id: row.stage_id || "",
//       operation_id: row.operation_id || "",
//       seq_no: row.seq_no ?? "",
//       mandatory: !!row.mandatory,
//       allow_bypass: !!row.allow_bypass,
//       allow_repeat: !!row.allow_repeat,
//       max_retries: row.max_retries ?? 0,
//     });

//     setShowModal(true);
//   };

//  const handleSave = () => {
//   const isValid = validateForm();

//   if (!isValid) return;

//   const payload = {
//     route_id: formData.route_id,
//     stage_id: formData.stage_id,
//     operation_id: formData.operation_id,
//     seq_no: Number(formData.seq_no),
//     mandatory: !!formData.mandatory,
//     allow_bypass: !!formData.allow_bypass,
//     allow_repeat: !!formData.allow_repeat,
//     max_retries: Number(formData.max_retries),
//   };

//   saveMutation.mutate(payload);
// };

//   const handleDelete = (id) => {
//     if (!window.confirm("Delete this route step?")) return;
//     deleteMutation.mutate(id);
//   };

//   const handleView = (row) => {
//     setViewData(row);
//     setShowView(true);
//   };

//   return (
//     <div className="container-fluid py-3">
//       {/* HEADER */}
//       <div className="card shadow-sm rounded-4 mb-2 mx-2"
//                 style={{
//           borderLeft: "5px solid #dc3545",
//           borderTop: 0,
//           borderRight: 0,
//           borderBottom: 0,
//         }}>
//         <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//           <h4 className="fw-bold mb-1">
//             Route Step Master
//           </h4>

//           <div className="d-flex gap-2 flex-wrap align-items-center">

//             <input
//               className="form-control"
//               placeholder="Stage Name"
//               style={{ width: 160 }}
//               value={filters.stage_name}
//               onChange={(e) =>
//                 setFilters({
//                   ...filters,
//                   stage_name: e.target.value,
//                 })
//               }
//             />

//             <input
//               className="form-control"
//               placeholder="Operation Name"
//               style={{ width: 160 }}
//               value={filters.operation_name}
//               onChange={(e) =>
//                 setFilters({
//                   ...filters,
//                   operation_name: e.target.value,
//                 })
//               }
//             />

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={() =>
//                 setFilters({
//                   stage_name: "",
//                   operation_name: "",
//                 })
//               }
//             >
//               <RotateCcw size={14} />
//             </button>

//             <button
//               className="btn btn-danger btn-sm d-flex align-items-center gap-1"
//               onClick={handleAdd}
//             >
//               <Plus size={14} />
//               Add Route Step
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* TABLE */}
//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//         <table className="table table-bordered align-middle mb-0">
//           <thead>
//             <tr className="text-muted">
//               <th>Sr</th>
//               <th>Model</th>
//               <th>Version</th>
//               <th>Stage</th>
//               <th>Operation</th>
//               <th>Seq</th>
//               <th>Mandatory</th>
//               <th>Bypass</th>
//               <th>Repeat</th>
//               <th>Max Retries</th>
//               <th className="text-end">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredRouteSteps.map((row, i) => {
//               const route = getRoute(row.route_id);
//               return (
//                 <tr key={row.route_step_id}>
//                   <td>{i + 1}</td>
//                   <td>
//                     {getModelName(route?.model_id)}
//                   </td>
//                   <td>
//                     {route?.route_version || "-"}
//                   </td>
//                   <td>{getStageName(row.stage_id)}</td>
//                   <td>
//                     {getOperationName(row.operation_id)}
//                   </td>
//                   <td>{row.seq_no}</td>
//                   <td>
//                     {row.mandatory ? "Yes" : "No"}
//                   </td>
//                   <td>
//                     {row.allow_bypass ? "Yes" : "No"}
//                   </td>
//                   <td>
//                     {row.allow_repeat ? "Yes" : "No"}
//                   </td>
//                   <td>{row.max_retries ?? 0}</td>
//                   <td className="text-end">
//                     <button
//                       className="btn btn-outline-secondary btn-sm me-2"
//                       onClick={() => handleView(row)}
//                     >
//                       <Eye size={14} />
//                     </button>
//                     <button
//                       className="btn btn-outline-primary btn-sm me-2"
//                       onClick={() => handleEdit(row)}
//                     >
//                       <Pencil size={14} />
//                     </button>
//                     <button
//                       className="btn btn-outline-danger btn-sm"
//                       onClick={() =>
//                         handleDelete(row.route_step_id)
//                       }
//                     >
//                       <Trash2 size={14} />
//                     </button>
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>

//       {/* MODAL CODE REMAINS SAME BUT WITH MODEL + VERSION DROPDOWN */}

//     {showModal && (
//   <div style={{
//     position: "fixed",
//     inset: 0,
//     background: "rgba(0,0,0,0.5)",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     zIndex: 1050,
//   }}>
//     <div className="bg-white rounded-4 shadow p-4"
//       style={{ width: 520 }}>
//       <h5 className="mb-3">
//         {isEditing ? "Edit Route Step" : "Add Route Step"}
//       </h5>

// {/* MODEL */}
// <div className="mb-3">
//   <label className="form-label fw-semibold">Model</label>

//   <select
//     className={`form-control ${errors.model_id ? "is-invalid" : ""}`}
//     value={formData.model_id}
//     onChange={(e) =>
//       setFormData({
//         ...formData,
//         model_id: e.target.value,
//         route_version: "",
//         route_id: "",
//       })
//     }
//     disabled={isEditing}
//   >
//     <option value="">Select Model</option>

//     {models.map((m) => (
//       <option key={m.model_id} value={m.model_id}>
//         {m.model_name}
//       </option>
//     ))}
//   </select>

//   {errors.model_id && (
//     <div className="invalid-feedback">{errors.model_id}</div>
//   )}
// </div>


// {/* ROUTE VERSION */}
// <div className="mb-3">
//   <label className="form-label fw-semibold">Route Version</label>

//   <select
//     className={`form-control ${errors.route_version ? "is-invalid" : ""}`}
//     value={formData.route_version}
//     onChange={(e) =>
//       setFormData({
//         ...formData,
//         route_version: e.target.value,
//       })
//     }
//     disabled={!formData.model_id}
//   >
//     <option value="">Select Version</option>

//     {versionsForModel.map((r) => (
//       <option key={r.route_id} value={r.route_version}>
//         Version {r.route_version}
//       </option>
//     ))}
//   </select>

//   {errors.route_version && (
//     <div className="invalid-feedback">{errors.route_version}</div>
//   )}
// </div>


// {/* STAGE */}
// <div className="mb-3">
//   <label className="form-label fw-semibold">Stage</label>

//   <select
//     className={`form-control ${errors.stage_id ? "is-invalid" : ""}`}
//     value={formData.stage_id}
//     onChange={(e) =>
//       setFormData({
//         ...formData,
//         stage_id: e.target.value,
//       })
//     }
//   >
//     <option value="">Select Stage</option>

//     {stages.map((s) => (
//       <option key={s.stage_id} value={s.stage_id}>
//         Stage {s.stage_no}
//       </option>
//     ))}
//   </select>

//   {errors.stage_id && (
//     <div className="invalid-feedback">{errors.stage_id}</div>
//   )}
// </div>


// {/* OPERATION */}
// <div className="mb-3">
//   <label className="form-label fw-semibold">Operation</label>

//   <select
//     className={`form-control ${errors.operation_id ? "is-invalid" : ""}`}
//     value={formData.operation_id}
//     onChange={(e) =>
//       setFormData({
//         ...formData,
//         operation_id: e.target.value,
//       })
//     }
//   >
//     <option value="">Select Operation</option>

//     {operations.map((o) => (
//       <option key={o.operation_id} value={o.operation_id}>
//         {o.operation_name}
//       </option>
//     ))}
//   </select>

//   {errors.operation_id && (
//     <div className="invalid-feedback">{errors.operation_id}</div>
//   )}
// </div>


// {/* SEQUENCE NUMBER */}
// <div className="mb-3">
//   <label className="form-label fw-semibold">Sequence Number</label>

//   <input
//     type="number"
//     className={`form-control ${errors.seq_no ? "is-invalid" : ""}`}
//     value={formData.seq_no}
//     onChange={(e) =>
//       setFormData({
//         ...formData,
//         seq_no: e.target.value,
//       })
//     }
//   />

//   {errors.seq_no && (
//     <div className="invalid-feedback">{errors.seq_no}</div>
//   )}
// </div>


// {/* MAX RETRIES */}
// <div className="mb-3">
//   <label className="form-label fw-semibold">Max Retries</label>

//   <input
//     type="number"
//     className={`form-control ${errors.max_retries ? "is-invalid" : ""}`}
//     value={formData.max_retries}
//     onChange={(e) =>
//       setFormData({
//         ...formData,
//         max_retries: e.target.value,
//       })
//     }
//   />

//   {errors.max_retries && (
//     <div className="invalid-feedback">{errors.max_retries}</div>
//   )}
// </div>

// {/* FLAGS */}
// <div className="mb-3">
//   <label className="form-label fw-semibold">Options</label>

//   <div className="d-flex gap-4 flex-wrap">

//     {/* MANDATORY */}
//     <div className="form-check">
//       <input
//         className="form-check-input"
//         type="checkbox"
//         checked={formData.mandatory}
//         onChange={(e) =>
//           setFormData({
//             ...formData,
//             mandatory: e.target.checked,
//           })
//         }
//       />
//       <label className="form-check-label">
//         Mandatory
//       </label>
//     </div>

//     {/* BYPASS */}
//     <div className="form-check">
//       <input
//         className="form-check-input"
//         type="checkbox"
//         checked={formData.allow_bypass}
//         onChange={(e) =>
//           setFormData({
//             ...formData,
//             allow_bypass: e.target.checked,
//           })
//         }
//       />
//       <label className="form-check-label">
//         Allow Bypass
//       </label>
//     </div>

//     {/* REPEAT */}
//     <div className="form-check">
//       <input
//         className="form-check-input"
//         type="checkbox"
//         checked={formData.allow_repeat}
//         onChange={(e) =>
//           setFormData({
//             ...formData,
//             allow_repeat: e.target.checked,
//           })
//         }
//       />
//       <label className="form-check-label">
//         Allow Repeat
//       </label>
//     </div>

//   </div>
// </div>


//       <div className="d-flex justify-content-end gap-2">
//         <button
//           className="btn btn-secondary"
//           onClick={() => setShowModal(false)}>
//           Cancel
//         </button>
//         <button
//           className="btn btn-danger"
//           onClick={handleSave}>
//           Save
//         </button>
//       </div>
//     </div>
//   </div>
// )}

// {showView && viewData && (
//   <div
//     style={{
//       position: "fixed",
//       inset: 0,
//       background: "rgba(15, 23, 42, 0.45)",
//       backdropFilter: "blur(4px)",
//       display: "flex",
//       alignItems: "center",
//       justifyContent: "center",
//       zIndex: 1050,
//     }}
//   >
//     <div
//       style={{
//         width: "auto",
//         minWidth: 450,
//         maxWidth: 650,
//         maxHeight: 420,
//         borderRadius: 16,
//         background: "#ffffff",
//         boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
//         overflow: "hidden",
//         animation: "fadeInScale 0.2s ease-out",
//         display: "flex",
//         flexDirection: "column",
//       }}
//     >

//       {/* HEADER */}
//       <div
//         style={{
//           padding: "16px 20px",
//           background: "#f8fafc",
//           borderBottom: "3px solid #f32c1e",
//         }}
//       >
//         <h5
//           style={{
//             margin: 0,
//             fontWeight: 600,
//             color: "#1e293b",
//             letterSpacing: "0.3px",
//           }}
//         >
//           Route Step Details
//         </h5>
//       </div>

//       {/* BODY */}
//       <div
//         style={{
//           padding: "20px",
//           overflowY: "auto",
//         }}
//       >
//         {(() => {
//           const route = routes.find(
//             (r) => r.route_id === viewData.route_id
//           );

//           const modelName = models.find(
//             (m) => m.model_id === route?.model_id
//           )?.model_name;

//           const data = [
//             { label: "Model", value: modelName || "-" },
//             { label: "Version", value: route?.route_version || "-" },
//             { label: "Stage", value: getStageName(viewData.stage_id) },
//             { label: "Operation", value: getOperationName(viewData.operation_id) },
//             { label: "Sequence", value: viewData.seq_no },
//             { label: "Mandatory", value: viewData.mandatory ? "Yes" : "No" },
//             { label: "Allow Bypass", value: viewData.allow_bypass ? "Yes" : "No" },
//             { label: "Allow Repeat", value: viewData.allow_repeat ? "Yes" : "No" },
//             { label: "Max Retries", value: viewData.max_retries ?? 0 },
//           ];

//           return (
//             <div
//               style={{
//                 display: "grid",
//                 gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
//                 gap: "14px 24px",
//               }}
//             >
//               {data.map((item, i) => (
//                 <div
//                   key={i}
//                   style={{
//                     display: "flex",
//                     justifyContent: "space-between",
//                     borderBottom: "1px solid #f1f5f9",
//                     paddingBottom: 6,
//                   }}
//                 >
//                   <span
//                     style={{
//                       fontSize: 14,
//                       color: "#64748b",
//                       fontWeight: 600,
//                     }}
//                   >
//                     {item.label}
//                   </span>

//                   <span
//                     style={{
//                       fontSize: 15,
//                       fontWeight: 500,
//                       color: "#0f172a",
//                     }}
//                   >
//                     {item.value}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           );
//         })()}
//       </div>

//       {/* FOOTER */}
//       <div
//         style={{
//           padding: "14px 20px",
//           borderTop: "1px solid #f1f5f9",
//           textAlign: "right",
//         }}
//       >
//         <button
//           className="btn btn-outline-secondary btn-sm px-4"
//           onClick={() => setShowView(false)}
//           style={{
//             borderRadius: 8,
//             fontWeight: 500,
//           }}
//         >
//           Close
//         </button>
//       </div>
//     </div>

//     {/* Animation */}
//     <style>
//       {`
//         @keyframes fadeInScale {
//           from {
//             opacity: 0;
//             transform: scale(0.96);
//           }
//           to {
//             opacity: 1;
//             transform: scale(1);
//           }
//         }
//       `}
//     </style>
//   </div>
// )}


//     </div>
//   );
// };

// export default RouteStepMaster;



import { useMemo, useState, useEffect } from "react";
import axios from "axios";
import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import API_BASE_URL from "../../config";
import { toast } from "react-toastify";

const ROUTE_STEP_API = `${API_BASE_URL}/api/route-steps`;
const ROUTES_API = `${API_BASE_URL}/api/routes`;
const MODELS_API = `${API_BASE_URL}/api/models`;
const STAGE_API = `${API_BASE_URL}/api/stages`;
const OP_API = `${API_BASE_URL}/api/operations`;

const emptyForm = {
  model_id: "",
  route_version: "",
  route_id: "",
  stage_id: "",
  operation_id: "",
  seq_no: "",
  mandatory: true,
  allow_bypass: false,
  allow_repeat: true,
  max_retries: 0,
};

const RouteStepMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    stage_name: "",
    model_name: "",
    operation_name: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [errors, setErrors] = useState({});

  /* ================= FETCH ================= */

  const { data: routeSteps = [] } = useQuery({
    queryKey: ["route-steps"],
    queryFn: async () => {
      const res = await axios.get(ROUTE_STEP_API);
      return res.data || [];
    },
  });

  const { data: routes = [] } = useQuery({
    queryKey: ["routes"],
    queryFn: async () => {
      const res = await axios.get(ROUTES_API);
      return res.data || [];
    },
  });

  const { data: models = [] } = useQuery({
    queryKey: ["models"],
    queryFn: async () => {
      const res = await axios.get(MODELS_API);
      return res.data || [];
    },
  });

  const { data: stages = [] } = useQuery({
    queryKey: ["stages"],
    queryFn: async () => {
      const res = await axios.get(STAGE_API);
      return res.data || [];
    },
  });

  const { data: operations = [] } = useQuery({
    queryKey: ["operations"],
    queryFn: async () => {
      const res = await axios.get(OP_API);
      return res.data || [];
    },
  });

  /* ================= HELPERS ================= */

  const getStageName = (id) =>
    stages.find((s) => s.stage_id === id)?.stage_name || "-";

  const getOperationName = (id) =>
    operations.find((o) => o.operation_id === id)?.operation_name || "-";

  const getRoute = (route_id) =>
    routes.find((r) => r.route_id === route_id);

  const getModelName = (model_id) =>
    models.find((m) => m.model_id === model_id)?.model_name || "-";

  /* ================= FILTER ================= */

  const filteredRouteSteps = useMemo(() => {
  return routeSteps.filter((r) => {
    const route = getRoute(r.route_id);

    const stageName = getStageName(r.stage_id);
    const modelName = getModelName(route?.model_id);
    const operationName = getOperationName(r.operation_id);

    const stageMatch = filters.stage_name
      ? stageName.toLowerCase().includes(filters.stage_name.toLowerCase())
      : true;

    const modelMatch = filters.model_name
      ? modelName.toLowerCase().includes(filters.model_name.toLowerCase())
      : true;

    const operationMatch = filters.operation_name
      ? operationName.toLowerCase().includes(filters.operation_name.toLowerCase())
      : true;

    return stageMatch && modelMatch && operationMatch;
  });
}, [routeSteps, filters, stages, operations, routes, models]);

  /* ================= VERSION FILTER BASED ON MODEL ================= */

  const versionsForModel = useMemo(() => {
    if (!formData.model_id) return [];
    return routes.filter((r) => r.model_id === formData.model_id);
  }, [formData.model_id, routes]);

  /* ================= AUTO SET ROUTE ID ================= */

  useEffect(() => {
    if (formData.model_id && formData.route_version) {
      const selectedRoute = routes.find(
        (r) =>
          r.model_id === formData.model_id &&
          Number(r.route_version) ===
            Number(formData.route_version)
      );

      if (selectedRoute) {
        setFormData((prev) => ({
          ...prev,
          route_id: selectedRoute.route_id,
        }));
      }
    }
  }, [formData.model_id, formData.route_version, routes]);

  /* ================= MUTATIONS ================= */

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (isEditing) {
        return axios.put(
          `${ROUTE_STEP_API}/${formData.route_step_id}`,
          payload
        );
      }
      return axios.post(ROUTE_STEP_API, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["route-steps"],
      });
      setShowModal(false);
      toast.success(`Route step ${isEditing ? "updated" : "added"} successfully`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) =>
      axios.delete(`${ROUTE_STEP_API}/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["route-steps"],
      });
      toast.success("Route step deleted successfully");
    },
  });


  const validateForm = () => {
  const newErrors = {};

  if (!formData.model_id)
    newErrors.model_id = "Model is required";

  if (!formData.route_version)
    newErrors.route_version = "Route version is required";

  if (!formData.stage_id)
    newErrors.stage_id = "Stage is required";

  if (!formData.operation_id)
    newErrors.operation_id = "Operation is required";

  if (!formData.seq_no)
    newErrors.seq_no = "Sequence number is required";

  if (formData.seq_no < 0)
    newErrors.seq_no = "Sequence must be positive";

  if (formData.max_retries < 0)
    newErrors.max_retries = "Retries cannot be negative";

  /* Duplicate sequence validation */
  const duplicateSeq = routeSteps.find(
    (r) =>
      r.route_id === formData.route_id &&
      r.seq_no === Number(formData.seq_no) &&
      (!isEditing || r.route_step_id !== formData.route_step_id)
  );

  if (duplicateSeq)
    newErrors.seq_no = "Sequence already exists for this route";

  setErrors(newErrors);

  if (Object.keys(newErrors).length > 0) {
    toast.error(Object.values(newErrors)[0]);
    return false;
  }

  return true;
};

  /* ================= CRUD ================= */

  const handleAdd = () => {
    setIsEditing(false);
    setFormData(emptyForm);
    setShowModal(true);
  };

  const handleEdit = (row) => {
    const route = getRoute(row.route_id);

    setIsEditing(true);
    setFormData({
      route_step_id: row.route_step_id,
      model_id: route?.model_id || "",
      route_version: route?.route_version || "",
      route_id: row.route_id,
      stage_id: row.stage_id || "",
      operation_id: row.operation_id || "",
      seq_no: row.seq_no ?? "",
      mandatory: !!row.mandatory,
      allow_bypass: !!row.allow_bypass,
      allow_repeat: !!row.allow_repeat,
      max_retries: row.max_retries ?? 0,
    });

    setShowModal(true);
  };

 const handleSave = () => {
  const isValid = validateForm();

  if (!isValid) return;

  const payload = {
    route_id: formData.route_id,
    stage_id: formData.stage_id,
    operation_id: formData.operation_id,
    seq_no: Number(formData.seq_no),
    mandatory: !!formData.mandatory,
    allow_bypass: !!formData.allow_bypass,
    allow_repeat: !!formData.allow_repeat,
    max_retries: Number(formData.max_retries),
  };

  saveMutation.mutate(payload);
};

  const handleDelete = (id) => {
    if (!window.confirm("Delete this route step?")) return;
    deleteMutation.mutate(id);
  };

  const handleView = (row) => {
    setViewData(row);
    setShowView(true);
  };

  return (
    <div className="container-fluid py-3">
      {/* HEADER */}
      <div className="card shadow-sm rounded-4 mb-2 mx-2"
                style={{
          borderLeft: "5px solid #dc3545",
          borderTop: 0,
          borderRight: 0,
          borderBottom: 0,
        }}>
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
          <h4 className="fw-bold mb-1">
            Route Step Master
          </h4>

          <div className="d-flex gap-2 flex-wrap align-items-center">

            <input
              className="form-control"
              placeholder="Stage Name"
              style={{ width: 160 }}
              value={filters.stage_name}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  stage_name: e.target.value,
                })
              }
            />

            <input
              className="form-control"
              placeholder="Model Name"
              style={{ width: 160 }}
              value={filters.model_name}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  model_name: e.target.value,
                })
              }
            />

            <input
              className="form-control"
              placeholder="Operation Name"
              style={{ width: 160 }}
              value={filters.operation_name}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  operation_name: e.target.value,
                })
              }
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({
                  stage_name: "",
                  model_name: "",
                  operation_name: "",
                })
              }
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={handleAdd}
            >
              <Plus size={14} />
              Add Route Step
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
        <table className="table table-bordered align-middle mb-0">
          <thead>
            <tr className="text-muted">
              <th>Sr</th>
              <th>Model</th>
              <th>Version</th>
              <th>Stage</th>
              <th>Operation</th>
              <th>Seq</th>
              <th>Mandatory</th>
              <th>Bypass</th>
              <th>Repeat</th>
              <th>Max Retries</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRouteSteps.map((row, i) => {
              const route = getRoute(row.route_id);
              return (
                <tr key={row.route_step_id}>
                  <td>{i + 1}</td>
                  <td>
                    {getModelName(route?.model_id)}
                  </td>
                  <td>
                    {route?.route_version || "-"}
                  </td>
                  <td>{getStageName(row.stage_id)}</td>
                  <td>
                    {getOperationName(row.operation_id)}
                  </td>
                  <td>{row.seq_no}</td>
                  <td>
                    {row.mandatory ? "Yes" : "No"}
                  </td>
                  <td>
                    {row.allow_bypass ? "Yes" : "No"}
                  </td>
                  <td>
                    {row.allow_repeat ? "Yes" : "No"}
                  </td>
                  <td>{row.max_retries ?? 0}</td>
                  <td className="text-end">
                    <button
                      className="btn btn-outline-secondary btn-sm me-2"
                      onClick={() => handleView(row)}
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      className="btn btn-outline-primary btn-sm me-2"
                      onClick={() => handleEdit(row)}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() =>
                        handleDelete(row.route_step_id)
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL CODE REMAINS SAME BUT WITH MODEL + VERSION DROPDOWN */}

    {showModal && (
  <div style={{
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1050,
  }}>
    <div className="bg-white rounded-4 shadow p-4"
      style={{ width: 520 }}>
      <h5 className="mb-3">
        {isEditing ? "Edit Route Step" : "Add Route Step"}
      </h5>

{/* MODEL */}
<div className="mb-3">
  <label className="form-label fw-semibold">Model</label>

  <select
    className={`form-control ${errors.model_id ? "is-invalid" : ""}`}
    value={formData.model_id}
    onChange={(e) =>
      setFormData({
        ...formData,
        model_id: e.target.value,
        route_version: "",
        route_id: "",
      })
    }
    disabled={isEditing}
  >
    <option value="">Select Model</option>

    {models.map((m) => (
      <option key={m.model_id} value={m.model_id}>
        {m.model_name}
      </option>
    ))}
  </select>

  {errors.model_id && (
    <div className="invalid-feedback">{errors.model_id}</div>
  )}
</div>


{/* ROUTE VERSION */}
<div className="mb-3">
  <label className="form-label fw-semibold">Route Version</label>

  <select
    className={`form-control ${errors.route_version ? "is-invalid" : ""}`}
    value={formData.route_version}
    onChange={(e) =>
      setFormData({
        ...formData,
        route_version: e.target.value,
      })
    }
    disabled={!formData.model_id}
  >
    <option value="">Select Version</option>

    {versionsForModel.map((r) => (
      <option key={r.route_id} value={r.route_version}>
        Version {r.route_version}
      </option>
    ))}
  </select>

  {errors.route_version && (
    <div className="invalid-feedback">{errors.route_version}</div>
  )}
</div>


{/* STAGE */}
<div className="mb-3">
  <label className="form-label fw-semibold">Stage</label>

  <select
    className={`form-control ${errors.stage_id ? "is-invalid" : ""}`}
    value={formData.stage_id}
    onChange={(e) =>
      setFormData({
        ...formData,
        stage_id: e.target.value,
      })
    }
  >
    <option value="">Select Stage</option>

    {stages
  .filter((s) => s.stage_type !== "UNRESERVED")
  .map((s) => (
    <option key={s.stage_id} value={s.stage_id}>
      {s.stage_name}
    </option>
  ))}
  </select>

  {errors.stage_id && (
    <div className="invalid-feedback">{errors.stage_id}</div>
  )}
</div>


{/* OPERATION */}
<div className="mb-3">
  <label className="form-label fw-semibold">Operation</label>

  <select
    className={`form-control ${errors.operation_id ? "is-invalid" : ""}`}
    value={formData.operation_id}
    onChange={(e) =>
      setFormData({
        ...formData,
        operation_id: e.target.value,
      })
    }
  >
    <option value="">Select Operation</option>

    {operations.map((o) => (
      <option key={o.operation_id} value={o.operation_id}>
        {o.operation_name}
      </option>
    ))}
  </select>

  {errors.operation_id && (
    <div className="invalid-feedback">{errors.operation_id}</div>
  )}
</div>


{/* SEQUENCE NUMBER */}
<div className="mb-3">
  <label className="form-label fw-semibold">Sequence Number</label>

  <input
    type="number"
    className={`form-control ${errors.seq_no ? "is-invalid" : ""}`}
    value={formData.seq_no}
    onChange={(e) =>
      setFormData({
        ...formData,
        seq_no: e.target.value,
      })
    }
  />

  {errors.seq_no && (
    <div className="invalid-feedback">{errors.seq_no}</div>
  )}
</div>


{/* MAX RETRIES */}
<div className="mb-3">
  <label className="form-label fw-semibold">Max Retries</label>

  <input
    type="number"
    className={`form-control ${errors.max_retries ? "is-invalid" : ""}`}
    value={formData.max_retries}
    onChange={(e) =>
      setFormData({
        ...formData,
        max_retries: e.target.value,
      })
    }
  />

  {errors.max_retries && (
    <div className="invalid-feedback">{errors.max_retries}</div>
  )}
</div>

{/* FLAGS */}
<div className="mb-3">
  <label className="form-label fw-semibold">Options</label>

  <div className="d-flex gap-4 flex-wrap">

    {/* MANDATORY */}
    <div className="form-check">
      <input
        className="form-check-input"
        type="checkbox"
        checked={formData.mandatory}
        onChange={(e) =>
          setFormData({
            ...formData,
            mandatory: e.target.checked,
          })
        }
      />
      <label className="form-check-label">
        Mandatory
      </label>
    </div>

    {/* BYPASS */}
    <div className="form-check">
      <input
        className="form-check-input"
        type="checkbox"
        checked={formData.allow_bypass}
        onChange={(e) =>
          setFormData({
            ...formData,
            allow_bypass: e.target.checked,
          })
        }
      />
      <label className="form-check-label">
        Allow Bypass
      </label>
    </div>

    {/* REPEAT */}
    <div className="form-check">
      <input
        className="form-check-input"
        type="checkbox"
        checked={formData.allow_repeat}
        onChange={(e) =>
          setFormData({
            ...formData,
            allow_repeat: e.target.checked,
          })
        }
      />
      <label className="form-check-label">
        Allow Repeat
      </label>
    </div>

  </div>
</div>


      <div className="d-flex justify-content-end gap-2">
        <button
          className="btn btn-secondary"
          onClick={() => setShowModal(false)}>
          Cancel
        </button>
        <button
          className="btn btn-danger"
          onClick={handleSave}>
          Save
        </button>
      </div>
    </div>
  </div>
)}

{showView && viewData && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(15, 23, 42, 0.45)",
      backdropFilter: "blur(4px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1050,
    }}
  >
    <div
      style={{
        width: "auto",
        minWidth: 450,
        maxWidth: 650,
        maxHeight: 420,
        borderRadius: 16,
        background: "#ffffff",
        boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
        overflow: "hidden",
        animation: "fadeInScale 0.2s ease-out",
        display: "flex",
        flexDirection: "column",
      }}
    >

      {/* HEADER */}
      <div
        style={{
          padding: "16px 20px",
          background: "#f8fafc",
          borderBottom: "3px solid #f32c1e",
        }}
      >
        <h5
          style={{
            margin: 0,
            fontWeight: 600,
            color: "#1e293b",
            letterSpacing: "0.3px",
          }}
        >
          Route Step Details
        </h5>
      </div>

      {/* BODY */}
      <div
        style={{
          padding: "20px",
          overflowY: "auto",
        }}
      >
        {(() => {
          const route = routes.find(
            (r) => r.route_id === viewData.route_id
          );

          const modelName = models.find(
            (m) => m.model_id === route?.model_id
          )?.model_name;

          const data = [
            { label: "Model", value: modelName || "-" },
            { label: "Version", value: route?.route_version || "-" },
            { label: "Stage", value: getStageName(viewData.stage_id) },
            { label: "Operation", value: getOperationName(viewData.operation_id) },
            { label: "Sequence", value: viewData.seq_no },
            { label: "Mandatory", value: viewData.mandatory ? "Yes" : "No" },
            { label: "Allow Bypass", value: viewData.allow_bypass ? "Yes" : "No" },
            { label: "Allow Repeat", value: viewData.allow_repeat ? "Yes" : "No" },
            { label: "Max Retries", value: viewData.max_retries ?? 0 },
          ];

          return (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "14px 24px",
              }}
            >
              {data.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    borderBottom: "1px solid #f1f5f9",
                    paddingBottom: 6,
                  }}
                >
                  <span
                    style={{
                      fontSize: 14,
                      color: "#64748b",
                      fontWeight: 600,
                    }}
                  >
                    {item.label}
                  </span>

                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 500,
                      color: "#0f172a",
                    }}
                  >
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          );
        })()}
      </div>

      {/* FOOTER */}
      <div
        style={{
          padding: "14px 20px",
          borderTop: "1px solid #f1f5f9",
          textAlign: "right",
        }}
      >
        <button
          className="btn btn-outline-secondary btn-sm px-4"
          onClick={() => setShowView(false)}
          style={{
            borderRadius: 8,
            fontWeight: 500,
          }}
        >
          Close
        </button>
      </div>
    </div>

    {/* Animation */}
    <style>
      {`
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
  </div>
)}


    </div>
  );
};

export default RouteStepMaster;
