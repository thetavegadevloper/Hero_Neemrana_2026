

// import { useState, useMemo } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { Pencil, Trash2, Plus, Eye , RotateCcw} from "lucide-react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import { toast } from "react-toastify";

// const emptyForm = {
//   part_id: "",
//   regex_pattern: "",
//   min_len: "",
//   max_len: "",
//   allow_duplicate: false,
//   model_pos_start: "",
//   model_pos_end: "",
//   partno_pos_start: "",
//   partno_pos_end: "",
//   is_active: true,
// };

// /* ================= API ================= */

// const fetchRules = async () => {
//   const { data } = await axios.get(
//     `${API_BASE_URL}/api/part-barcode-rules`
//   );
//   return data;
// };

// const fetchParts = async () => {
//   const { data } = await axios.get(`${API_BASE_URL}/api/parts`);
//   return data;
// };

// const PartBarcodeRuleMaster = () => {
//   const queryClient = useQueryClient();

//   const [filters, setFilters] = useState({
//     regex_pattern: "",
//      part_id: "",
//   });

//   const [formData, setFormData] = useState(emptyForm);
//   const [isEditing, setIsEditing] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [showView, setShowView] = useState(false);
// const [viewData, setViewData] = useState(null);
// const [errors, setErrors] = useState({});


//   /* ================= FETCH ================= */

//   const { data: rules = [], isLoading } = useQuery({
//     queryKey: ["partBarcodeRules"],
//     queryFn: fetchRules,
//   });

//   const { data: parts = [] } = useQuery({
//     queryKey: ["parts"],
//     queryFn: fetchParts,
//   });

//   /* ================= HELPERS ================= */

//   const getPartName = (id) => {
//     const part = parts.find((p) => p.part_id === id);
//     return part
//       ? `${part.part_no} - ${part.part_name}`
//       : "-";
//   };

//   /* ================= MUTATIONS ================= */

// const createMutation = useMutation({
//   mutationFn: (newData) =>
//     axios.post(`${API_BASE_URL}/api/part-barcode-rules`, newData),

//   onSuccess: () => {
//     queryClient.invalidateQueries(["partBarcodeRules"]);
//     toast.success("Rule added successfully ");
//     setShowModal(false);
//     setFormData(emptyForm);
//   },

//   onError: (err) => {
//     toast.error(err.response?.data?.message || "Insert failed ");
//   },
// });

// const updateMutation = useMutation({
//   mutationFn: (updatedData) =>
//     axios.put(
//       `${API_BASE_URL}/api/part-barcode-rules/${updatedData.rule_id}`,
//       updatedData
//     ),

//   onSuccess: () => {
//     queryClient.invalidateQueries(["partBarcodeRules"]);
//     toast.success("Rule updated successfully ");
//     setShowModal(false);
//     setFormData(emptyForm);
//   },
// });

// const deleteMutation = useMutation({
//   mutationFn: (id) =>
//     axios.delete(`${API_BASE_URL}/api/part-barcode-rules/${id}`),

//   onSuccess: () => {
//     queryClient.invalidateQueries(["partBarcodeRules"]);
//     toast.success("Rule deleted successfully ");
//   },
//    onError: (err) => {
//     toast.error(err.response?.data?.message || "Delete failed ");
//   },
// });
//   /* ================= FILTER ================= */

// const filteredData = useMemo(() => {
//   return rules.filter((row) => {
//     const regexMatch = filters.regex_pattern
//       ? row.regex_pattern
//           ?.toLowerCase()
//           .includes(filters.regex_pattern.toLowerCase())
//       : true;

//     const partMatch = filters.part_id
//       ? row.part_id === filters.part_id
//       : true;

//     return regexMatch && partMatch;
//   });
// }, [rules, filters]);


//   /* ================= HANDLERS ================= */

//   const handleAdd = () => {
//     setFormData(emptyForm);
//     setIsEditing(false);
//     setShowModal(true);
//   };

//   const handleEdit = (row) => {
//     setFormData(row);
//     setIsEditing(true);
//     setShowModal(true);
//   };

//   const handleDelete = (id) => {
//     if (!window.confirm("Delete this rule?")) return;
//     deleteMutation.mutate(id);
//   };

// const handleSave = () => {
//   let newErrors = {};

//   // 1. Required
//   if (!formData.part_id) {
//     newErrors.part_id = "Part is required";
//   }

//   if (!formData.regex_pattern.trim()) {
//     newErrors.regex_pattern = "Regex is required";
//   }

//   // 2. Min Max mandatory
//   if (!formData.min_len) {
//     newErrors.min_len = "Min length required";
//   }

//   if (!formData.max_len) {
//     newErrors.max_len = "Max length required";
//   }

//   // 3. Integer validation
//   if (
//     formData.min_len &&
//     isNaN(formData.min_len)
//   ) {
//     newErrors.min_len = "Must be number";
//   }

//   if (
//     formData.max_len &&
//     isNaN(formData.max_len)
//   ) {
//     newErrors.max_len = "Must be number";
//   }

//   // 4. Logical validation
//   if (
//     !newErrors.min_len &&
//     !newErrors.max_len &&
//     Number(formData.min_len) > Number(formData.max_len)
//   ) {
//     newErrors.max_len = "Max must be greater than Min";
//   }

//   // 5. Position validations
//   if (
//     formData.model_pos_start &&
//     formData.model_pos_end &&
//     Number(formData.model_pos_start) >
//       Number(formData.model_pos_end)
//   ) {
//     newErrors.model_pos_end = "Invalid range";
//   }

//   if (
//     formData.partno_pos_start &&
//     formData.partno_pos_end &&
//     Number(formData.partno_pos_start) >
//       Number(formData.partno_pos_end)
//   ) {
//     newErrors.partno_pos_end = "Invalid range";
//   }

//   // 6. UNIQUE RULE (ONE PER PART)
//   const exists = rules.some(
//     (r) =>
//       String(r.part_id) === String(formData.part_id) &&
//       (!isEditing || r.rule_id !== formData.rule_id)
//   );

//   if (exists) {
//     newErrors.part_id = "Rule already exists for this part";
//   }

//   // 7. REGEX VALIDATION (🔥 important)
//   try {
//     new RegExp(formData.regex_pattern);
//   } catch {
//     newErrors.regex_pattern = "Invalid regex format";
//   }

//   // 🚫 STOP IF ERRORS
//   if (Object.keys(newErrors).length > 0) {
//     setErrors(newErrors);
//     return;
//   }

//   // ✅ CLEAR ERRORS
//   setErrors({});

//   // payload
//   const payload = {
//     ...formData,
//     min_len: Number(formData.min_len),
//     max_len: Number(formData.max_len),
//     model_pos_start: formData.model_pos_start
//       ? Number(formData.model_pos_start)
//       : null,
//     model_pos_end: formData.model_pos_end
//       ? Number(formData.model_pos_end)
//       : null,
//     partno_pos_start: formData.partno_pos_start
//       ? Number(formData.partno_pos_start)
//       : null,
//     partno_pos_end: formData.partno_pos_end
//       ? Number(formData.partno_pos_end)
//       : null,
//   };

//   if (isEditing) {
//     updateMutation.mutate(payload);
//   } else {
//     createMutation.mutate(payload);
//   }
// };

//   /* ================= UI ================= */

//   return (
//     <div className="container-fluid py-3">

//       {/* HEADER */}
//       <div
//         className="card shadow-sm rounded-4 mb-2 mx-2"
//                 style={{
//           borderLeft: "5px solid #dc3545",
//           borderTop: 0,
//           borderRight: 0,
//           borderBottom: 0,
//         }}
//       >
//         <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//           <h4 className="fw-bold mb-1">
//             Part Barcode Rule Master
//           </h4>

//           <div className="d-flex gap-2 align-items-center">
//             <input
//               className="form-control"
//               placeholder="Search Regex"
//               style={{ width: 200 }}
//               value={filters.regex_pattern}
//               onChange={(e) =>
//                 setFilters({
//                   regex_pattern: e.target.value,
//                 })
//               }
//             />
// <select
//   className="form-control"
//   style={{ width: 220 }}
//   value={filters.part_id}
//   onChange={(e) =>
//     setFilters({
//       ...filters,
//       part_id: e.target.value,
//     })
//   }
// >
//   <option value="">All Parts</option>
//   {parts.map((p) => (
//     <option key={p.part_id} value={p.part_id}>
//       {p.part_no} - {p.part_name}
//     </option>
//   ))}
// </select>
// <button
//   className="btn btn-sm"
//   style={{ background: "#d3e7f3" }}
//   onClick={() =>
//     setFilters({
//       regex_pattern: "",
//       part_id: "",
//     })
//   }
// >
//   <RotateCcw size={14} />
// </button>

//             <button
//               className="btn btn-danger btn-sm"
//               onClick={handleAdd}
//             >
//               <Plus size={14} /> Add Rule
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* TABLE */}
//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//         <table className="table table-bordered align-middle mb-0">
//           <thead>
//             <tr>
//               <th>Sr</th>
//               <th>Part</th>
//               <th>Regex</th>
//               <th>Min</th>
//               <th>Max</th>
//               <th>Duplicate</th>
//               <th>Status</th>
//               <th className="text-end">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {isLoading && (
//               <tr>
//                 <td colSpan="8" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!isLoading &&
//               filteredData.map((row, i) => (
//                 <tr key={row.rule_id}>
//                   <td>{i + 1}</td>
//                   <td>{getPartName(row.part_id)}</td>
//                   <td>{row.regex_pattern}</td>
//                   <td>{row.min_len}</td>
//                   <td>{row.max_len}</td>
//                   <td>
//                     {row.allow_duplicate ? (
//                       <span className="badge bg-warning text-dark">
//                         Allowed
//                       </span>
//                     ) : (
//                       <span className="badge bg-danger">
//                         Not Allowed
//                       </span>
//                     )}
//                   </td>
//                   <td>
//                     {row.is_active ? (
//                       <span className="badge bg-success">
//                         Active
//                       </span>
//                     ) : (
//                       <span className="badge bg-secondary">
//                         Inactive
//                       </span>
//                     )}
//                   </td>
//                  <td className="text-end">
//   <button
//     className="btn btn-outline-secondary btn-sm me-2"
//     onClick={() => {
//       setViewData(row);
//       setShowView(true);
//     }}
//   >
//     <Eye size={14} />
//   </button>

//   <button
//     className="btn btn-outline-primary btn-sm me-2"
//     onClick={() => handleEdit(row)}
//   >
//     <Pencil size={14} />
//   </button>

//   <button
//     className="btn btn-outline-danger btn-sm"
//     onClick={() => handleDelete(row.rule_id)}
//   >
//     <Trash2 size={14} />
//   </button>
// </td>

//                 </tr>
//               ))}
//           </tbody>
//         </table>
//       </div>

//       {/* MODAL */}
// {showModal && (
//   <div
//     style={{
//       position: "fixed",
//       inset: 0,
//       background: "rgba(0,0,0,0.5)",
//       display: "flex",
//       justifyContent: "center",
//       alignItems: "center",
//       zIndex: 1050,
//     }}
//   >
//     <div
//       className="bg-white rounded-4 shadow p-4"
//       style={{ width: 600 }}
//     >
//       <h5 className="mb-3">
//         {isEditing ? "Edit Rule" : "Add Rule"}
//       </h5>

//       {/* PART */}
//       <div className="mb-2">
//         <label className="form-label fw-semibold">Part</label>
//         <select
//           className={`form-control ${
//             errors.part_id ? "is-invalid" : ""
//           }`}
//           value={formData.part_id}
//           onChange={(e) => {
//             const selectedPart = parts.find(
//               (p) => p.part_id === e.target.value
//             );

//             setFormData({
//               ...formData,
//               part_id: e.target.value,
//               allow_duplicate:
//                 selectedPart?.trace_type === "BATCH",
//             });

//             setErrors((prev) => ({ ...prev, part_id: "" }));
//           }}
//         >
//           <option value="">Select Part</option>
//           {parts.map((p) => (
//             <option key={p.part_id} value={p.part_id}>
//               {p.part_no} - {p.part_name}
//             </option>
//           ))}
//         </select>
//         {errors.part_id && (
//           <div className="invalid-feedback">{errors.part_id}</div>
//         )}
//       </div>

//       {/* REGEX */}
//       <div className="mb-2">
//         <label className="form-label fw-semibold">
//           Regex Pattern
//         </label>
//         <input
//           className={`form-control ${
//             errors.regex_pattern ? "is-invalid" : ""
//           }`}
//           value={formData.regex_pattern}
//           onChange={(e) => {
//             setFormData({
//               ...formData,
//               regex_pattern: e.target.value,
//             });
//             setErrors((prev) => ({
//               ...prev,
//               regex_pattern: "",
//             }));
//           }}
//         />
//         {errors.regex_pattern && (
//           <div className="invalid-feedback">
//             {errors.regex_pattern}
//           </div>
//         )}
//       </div>

//       {/* LENGTH */}
//       <div className="row">
//         <div className="col">
//           <label className="form-label fw-semibold">
//             Min Length
//           </label>
//           <input
//             className={`form-control ${
//               errors.min_len ? "is-invalid" : ""
//             }`}
//             value={formData.min_len}
//             onChange={(e) => {
//               setFormData({
//                 ...formData,
//                 min_len: e.target.value,
//               });
//               setErrors((prev) => ({
//                 ...prev,
//                 min_len: "",
//               }));
//             }}
//           />
//           {errors.min_len && (
//             <div className="invalid-feedback">
//               {errors.min_len}
//             </div>
//           )}
//         </div>

//         <div className="col">
//           <label className="form-label fw-semibold">
//             Max Length
//           </label>
//           <input
//             className={`form-control ${
//               errors.max_len ? "is-invalid" : ""
//             }`}
//             value={formData.max_len}
//             onChange={(e) => {
//               setFormData({
//                 ...formData,
//                 max_len: e.target.value,
//               });
//               setErrors((prev) => ({
//                 ...prev,
//                 max_len: "",
//               }));
//             }}
//           />
//           {errors.max_len && (
//             <div className="invalid-feedback">
//               {errors.max_len}
//             </div>
//           )}
//         </div>
//       </div>

//       {/* MODEL POS */}
//       <div className="row mt-2">
//         <div className="col">
//           <label className="form-label fw-semibold">
//             Model Position Start
//           </label>
//           <input
//             className="form-control"
//             value={formData.model_pos_start}
//             onChange={(e) =>
//               setFormData({
//                 ...formData,
//                 model_pos_start: e.target.value,
//               })
//             }
//           />
//         </div>

//         <div className="col">
//           <label className="form-label fw-semibold">
//             Model Position End
//           </label>
//           <input
//             className="form-control"
//             value={formData.model_pos_end}
//             onChange={(e) =>
//               setFormData({
//                 ...formData,
//                 model_pos_end: e.target.value,
//               })
//             }
//           />
//         </div>
//       </div>

//       {/* PART POS */}
//       <div className="row mt-2">
//         <div className="col">
//           <label className="form-label fw-semibold">
//             Part Position Start
//           </label>
//           <input
//             className="form-control"
//             value={formData.partno_pos_start}
//             onChange={(e) =>
//               setFormData({
//                 ...formData,
//                 partno_pos_start: e.target.value,
//               })
//             }
//           />
//         </div>

//         <div className="col">
//           <label className="form-label fw-semibold">
//             Part Position End
//           </label>
//           <input
//             className="form-control"
//             value={formData.partno_pos_end}
//             onChange={(e) =>
//               setFormData({
//                 ...formData,
//                 partno_pos_end: e.target.value,
//               })
//             }
//           />
//         </div>
//       </div>

//       {/* ACTIONS */}
//       <div className="d-flex justify-content-end mt-3 gap-2">
//         <button
//           className="btn btn-secondary"
//           onClick={() => {
//             setShowModal(false);
//             setErrors({});
//             setFormData(emptyForm);
//           }}
//         >
//           Cancel
//         </button>

//         <button
//           className="btn btn-danger"
//           onClick={handleSave}
//         >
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
//         maxWidth: 750,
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
//           Barcode Rule Details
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
//           const part = parts.find(
//             (p) => p.part_id === viewData.part_id
//           );

//           const data = [
//             {
//               label: "Part",
//               value: part
//                 ? `${part.part_no} - ${part.part_name}`
//                 : "-",
//             },
//             {
//               label: "Regex Pattern",
//               value: viewData.regex_pattern,
//             },
//             {
//               label: "Min Length",
//               value: viewData.min_len,
//             },
//             {
//               label: "Max Length",
//               value: viewData.max_len,
//             },
//             {
//               label: "Model Position",
//               value:
//                 viewData.model_pos_start &&
//                 viewData.model_pos_end
//                   ? `${viewData.model_pos_start} - ${viewData.model_pos_end}`
//                   : "-",
//             },
//             {
//               label: "Part Position",
//               value:
//                 viewData.partno_pos_start &&
//                 viewData.partno_pos_end
//                   ? `${viewData.partno_pos_start} - ${viewData.partno_pos_end}`
//                   : "-",
//             },

//             // 🔥 BADGE: DUPLICATE
//             {
//               label: "Allow Duplicate",
//               value: (
//                 <span
//                   className={`badge ${
//                     viewData.allow_duplicate
//                       ? "bg-warning text-dark"
//                       : "bg-danger"
//                   }`}
//                 >
//                   {viewData.allow_duplicate
//                     ? "Allowed"
//                     : "Not Allowed"}
//                 </span>
//               ),
//             },

//             // 🔥 BADGE: STATUS
//             {
//               label: "Status",
//               value: (
//                 <span
//                   className={`badge ${
//                     viewData.is_active
//                       ? "bg-success"
//                       : "bg-secondary"
//                   }`}
//                 >
//                   {viewData.is_active
//                     ? "Active"
//                     : "Inactive"}
//                 </span>
//               ),
//             },
//           ];

//           return (
//             <div
//               style={{
//                 display: "grid",
//                 gridTemplateColumns:
//                   "repeat(auto-fit, minmax(220px, 1fr))",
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
//                       textAlign: "right",
//                     }}
//                   >
//                     {item.value !== null &&
//                     item.value !== ""
//                       ? item.value
//                       : "-"}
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

// export default PartBarcodeRuleMaster;






import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, Eye , RotateCcw} from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { toast } from "react-toastify";

const emptyForm = {
  part_id: "",
  regex_pattern: "",
  min_len: "",
  max_len: "",
  allow_duplicate: false,
  model_pos_start: "",
  model_pos_end: "",
  partno_pos_start: "",
  partno_pos_end: "",
  is_active: true,
};

/* ================= API ================= */

const fetchRules = async () => {
  const { data } = await axios.get(
    `${API_BASE_URL}/api/part-barcode-rules`
  );
  return data;
};

const fetchParts = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/parts`);
  return data;
};

const PartBarcodeRuleMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    regex_pattern: "",
     part_id: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
const [viewData, setViewData] = useState(null);
const [errors, setErrors] = useState({});


  /* ================= FETCH ================= */

  const { data: rules = [], isLoading } = useQuery({
    queryKey: ["partBarcodeRules"],
    queryFn: fetchRules,
  });

  const { data: parts = [] } = useQuery({
    queryKey: ["parts"],
    queryFn: fetchParts,
  });

  /* ================= HELPERS ================= */

  const getPartName = (id) => {
    const part = parts.find((p) => p.part_id === id);
    return part
      ? `${part.part_no} - ${part.part_name}`
      : "-";
  };

  /* ================= MUTATIONS ================= */

const createMutation = useMutation({
  mutationFn: (newData) =>
    axios.post(`${API_BASE_URL}/api/part-barcode-rules`, newData),

  onSuccess: () => {
    queryClient.invalidateQueries(["partBarcodeRules"]);
    toast.success("Rule added successfully ");
    setShowModal(false);
    setFormData(emptyForm);
  },

  onError: (err) => {
    toast.error(err.response?.data?.message || "Insert failed ");
  },
});

const updateMutation = useMutation({
  mutationFn: (updatedData) =>
    axios.put(
      `${API_BASE_URL}/api/part-barcode-rules/${updatedData.rule_id}`,
      updatedData
    ),

  onSuccess: () => {
    queryClient.invalidateQueries(["partBarcodeRules"]);
    toast.success("Rule updated successfully ");
    setShowModal(false);
    setFormData(emptyForm);
  },
});

const deleteMutation = useMutation({
  mutationFn: (id) =>
    axios.delete(`${API_BASE_URL}/api/part-barcode-rules/${id}`),

  onSuccess: () => {
    queryClient.invalidateQueries(["partBarcodeRules"]);
    toast.success("Rule deleted successfully ");
  },
   onError: (err) => {
    toast.error(err.response?.data?.message || "Delete failed ");
  },
});
  /* ================= FILTER ================= */

const filteredData = useMemo(() => {
  return rules.filter((row) => {
    const regexMatch = filters.regex_pattern
      ? row.regex_pattern
          ?.toLowerCase()
          .includes(filters.regex_pattern.toLowerCase())
      : true;

    const partMatch = filters.part_id
      ? row.part_id === filters.part_id
      : true;

    return regexMatch && partMatch;
  });
}, [rules, filters]);


  /* ================= HANDLERS ================= */

  const handleAdd = () => {
    setFormData(emptyForm);
    setIsEditing(false);
    setShowModal(true);
  };

  const handleEdit = (row) => {
    setFormData(row);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this rule?")) return;
    deleteMutation.mutate(id);
  };

const handleSave = () => {
  let newErrors = {};

  // 1. Required
  if (!formData.part_id) {
    newErrors.part_id = "Part is required";
  }

  if (!formData.regex_pattern.trim()) {
    newErrors.regex_pattern = "Regex is required";
  }

  // 2. Min Max mandatory
  if (!formData.min_len) {
    newErrors.min_len = "Min length required";
  }

  if (!formData.max_len) {
    newErrors.max_len = "Max length required";
  }

  // 3. Integer validation
  if (
    formData.min_len &&
    isNaN(formData.min_len)
  ) {
    newErrors.min_len = "Must be number";
  }

  if (
    formData.max_len &&
    isNaN(formData.max_len)
  ) {
    newErrors.max_len = "Must be number";
  }

  // 4. Logical validation
  if (
    !newErrors.min_len &&
    !newErrors.max_len &&
    Number(formData.min_len) > Number(formData.max_len)
  ) {
    newErrors.max_len = "Max must be greater than Min";
  }

  // 5. Position validations
  if (
    formData.model_pos_start &&
    formData.model_pos_end &&
    Number(formData.model_pos_start) >
      Number(formData.model_pos_end)
  ) {
    newErrors.model_pos_end = "Invalid range";
  }

  if (
    formData.partno_pos_start &&
    formData.partno_pos_end &&
    Number(formData.partno_pos_start) >
      Number(formData.partno_pos_end)
  ) {
    newErrors.partno_pos_end = "Invalid range";
  }

  // 6. UNIQUE RULE (ONE PER PART)
  const exists = rules.some(
    (r) =>
      String(r.part_id) === String(formData.part_id) &&
      (!isEditing || r.rule_id !== formData.rule_id)
  );

  if (exists) {
    newErrors.part_id = "Rule already exists for this part";
  }

  // 7. REGEX VALIDATION (🔥 important)
  try {
    new RegExp(formData.regex_pattern);
  } catch {
    newErrors.regex_pattern = "Invalid regex format";
  }

  // 🚫 STOP IF ERRORS
  if (Object.keys(newErrors).length > 0) {
    setErrors(newErrors);
    return;
  }

  // ✅ CLEAR ERRORS
  setErrors({});

  // payload
  const payload = {
    ...formData,
    min_len: Number(formData.min_len),
    max_len: Number(formData.max_len),
    model_pos_start: formData.model_pos_start
      ? Number(formData.model_pos_start)
      : null,
    model_pos_end: formData.model_pos_end
      ? Number(formData.model_pos_end)
      : null,
    partno_pos_start: formData.partno_pos_start
      ? Number(formData.partno_pos_start)
      : null,
    partno_pos_end: formData.partno_pos_end
      ? Number(formData.partno_pos_end)
      : null,
  };

  if (isEditing) {
    updateMutation.mutate(payload);
  } else {
    createMutation.mutate(payload);
  }
};

  /* ================= UI ================= */

  return (
    <div className="container-fluid py-3">

      {/* HEADER */}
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
          <h4 className="fw-bold mb-1">
            Part Barcode Rule Master
          </h4>

          <div className="d-flex gap-2 align-items-center">
            <input
              className="form-control"
              placeholder="Search Regex"
              style={{ width: 200 }}
              value={filters.regex_pattern}
              onChange={(e) =>
                setFilters({
                  regex_pattern: e.target.value,
                })
              }
            />
<select
  className="form-control"
  style={{ width: 220 }}
  value={filters.part_id}
  onChange={(e) =>
    setFilters({
      ...filters,
      part_id: e.target.value,
    })
  }
>
  <option value="">All Parts</option>
  {parts.map((p) => (
    <option key={p.part_id} value={p.part_id}>
      {p.part_no} - {p.part_name}
    </option>
  ))}
</select>
<button
  className="btn btn-sm"
  style={{ background: "#d3e7f3" }}
  onClick={() =>
    setFilters({
      regex_pattern: "",
      part_id: "",
    })
  }
>
  <RotateCcw size={14} />
</button>

            <button
              className="btn btn-danger btn-sm"
              onClick={handleAdd}
            >
              <Plus size={14} /> Add Rule
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
        <table className="table table-bordered align-middle mb-0">
          <thead>
            <tr>
              <th>Sr</th>
              <th>Part</th>
              <th>Regex</th>
              <th>Min</th>
              <th>Max</th>
              <th>Duplicate</th>
              <th>Status</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan="8" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading &&
              filteredData.map((row, i) => (
                <tr key={row.rule_id}>
                  <td>{i + 1}</td>
                  <td>{getPartName(row.part_id)}</td>
                  <td>{row.regex_pattern}</td>
                  <td>{row.min_len}</td>
                  <td>{row.max_len}</td>
                  <td>
                    {row.allow_duplicate ? (
                      <span className="badge bg-warning text-dark">
                        Allowed
                      </span>
                    ) : (
                      <span className="badge bg-danger">
                        Not Allowed
                      </span>
                    )}
                  </td>
                  <td>
                    {row.is_active ? (
                      <span className="badge bg-success">
                        Active
                      </span>
                    ) : (
                      <span className="badge bg-secondary">
                        Inactive
                      </span>
                    )}
                  </td>
                 <td className="text-end">
  <button
    className="btn btn-outline-secondary btn-sm me-2"
    onClick={() => {
      setViewData(row);
      setShowView(true);
    }}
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
    onClick={() => handleDelete(row.rule_id)}
  >
    <Trash2 size={14} />
  </button>
</td>

                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
{showModal && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1050,
    }}
  >
    <div
      className="bg-white rounded-4 shadow p-4"
      style={{ width: 600 }}
    >
      <h5 className="mb-3">
        {isEditing ? "Edit Rule" : "Add Rule"}
      </h5>

      {/* PART */}
      <div className="mb-2">
        <label className="form-label fw-semibold">Part</label>
        <select
          className={`form-control ${
            errors.part_id ? "is-invalid" : ""
          }`}
          value={formData.part_id}
          onChange={(e) => {
            const selectedPart = parts.find(
              (p) => p.part_id === e.target.value
            );

            setFormData({
  ...formData,
  part_id: e.target.value,
});

            setErrors((prev) => ({ ...prev, part_id: "" }));
          }}
        >
          <option value="">Select Part</option>
          {parts.map((p) => (
            <option key={p.part_id} value={p.part_id}>
              {p.part_no} - {p.part_name}
            </option>
          ))}
        </select>
        {errors.part_id && (
          <div className="invalid-feedback">{errors.part_id}</div>
        )}
      </div>

      {/* REGEX */}
      <div className="mb-2">
        <label className="form-label fw-semibold">
          Regex Pattern
        </label>
        <input
          className={`form-control ${
            errors.regex_pattern ? "is-invalid" : ""
          }`}
          value={formData.regex_pattern}
          onChange={(e) => {
            setFormData({
              ...formData,
              regex_pattern: e.target.value,
            });
            setErrors((prev) => ({
              ...prev,
              regex_pattern: "",
            }));
          }}
        />
        {errors.regex_pattern && (
          <div className="invalid-feedback">
            {errors.regex_pattern}
          </div>
        )}
      </div>

      {/* LENGTH */}
      <div className="row">
        <div className="col">
          <label className="form-label fw-semibold">
            Min Length
          </label>
          <input
            className={`form-control ${
              errors.min_len ? "is-invalid" : ""
            }`}
            value={formData.min_len}
            onChange={(e) => {
              setFormData({
                ...formData,
                min_len: e.target.value,
              });
              setErrors((prev) => ({
                ...prev,
                min_len: "",
              }));
            }}
          />
          {errors.min_len && (
            <div className="invalid-feedback">
              {errors.min_len}
            </div>
          )}
        </div>

        <div className="col">
          <label className="form-label fw-semibold">
            Max Length
          </label>
          <input
            className={`form-control ${
              errors.max_len ? "is-invalid" : ""
            }`}
            value={formData.max_len}
            onChange={(e) => {
              setFormData({
                ...formData,
                max_len: e.target.value,
              });
              setErrors((prev) => ({
                ...prev,
                max_len: "",
              }));
            }}
          />
          {errors.max_len && (
            <div className="invalid-feedback">
              {errors.max_len}
            </div>
          )}
        </div>
      </div>

      {/* ADD HERE */}
<div className="mt-3">
  <label className="form-label fw-semibold">Allow Duplicate</label>

  <select
    className="form-control"
    value={String(formData.allow_duplicate)}
    onChange={(e) =>
      setFormData({
        ...formData,
        allow_duplicate: e.target.value === "true",
      })
    }
  >
    <option value="false">Not Allowed</option>
    <option value="true">Allowed</option>
  </select>
</div>

      {/* MODEL POS */}
      <div className="row mt-2">
        <div className="col">
          <label className="form-label fw-semibold">
            Model Position Start
          </label>
          <input
            className="form-control"
            value={formData.model_pos_start}
            onChange={(e) =>
              setFormData({
                ...formData,
                model_pos_start: e.target.value,
              })
            }
          />
        </div>

        <div className="col">
          <label className="form-label fw-semibold">
            Model Position End
          </label>
          <input
            className="form-control"
            value={formData.model_pos_end}
            onChange={(e) =>
              setFormData({
                ...formData,
                model_pos_end: e.target.value,
              })
            }
          />
        </div>
      </div>

      {/* PART POS */}
      <div className="row mt-2">
        <div className="col">
          <label className="form-label fw-semibold">
            Part Position Start
          </label>
          <input
            className="form-control"
            value={formData.partno_pos_start}
            onChange={(e) =>
              setFormData({
                ...formData,
                partno_pos_start: e.target.value,
              })
            }
          />
        </div>

        <div className="col">
          <label className="form-label fw-semibold">
            Part Position End
          </label>
          <input
            className="form-control"
            value={formData.partno_pos_end}
            onChange={(e) =>
              setFormData({
                ...formData,
                partno_pos_end: e.target.value,
              })
            }
          />
        </div>
      </div>

      {/* ACTIONS */}
      <div className="d-flex justify-content-end mt-3 gap-2">
        <button
          className="btn btn-secondary"
          onClick={() => {
            setShowModal(false);
            setErrors({});
            setFormData(emptyForm);
          }}
        >
          Cancel
        </button>

        <button
          className="btn btn-danger"
          onClick={handleSave}
        >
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
        maxWidth: 750,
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
          Barcode Rule Details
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
          const part = parts.find(
            (p) => p.part_id === viewData.part_id
          );

          const data = [
            {
              label: "Part",
              value: part
                ? `${part.part_no} - ${part.part_name}`
                : "-",
            },
            {
              label: "Regex Pattern",
              value: viewData.regex_pattern,
            },
            {
              label: "Min Length",
              value: viewData.min_len,
            },
            {
              label: "Max Length",
              value: viewData.max_len,
            },
            {
              label: "Model Position",
              value:
                viewData.model_pos_start &&
                viewData.model_pos_end
                  ? `${viewData.model_pos_start} - ${viewData.model_pos_end}`
                  : "-",
            },
            {
              label: "Part Position",
              value:
                viewData.partno_pos_start &&
                viewData.partno_pos_end
                  ? `${viewData.partno_pos_start} - ${viewData.partno_pos_end}`
                  : "-",
            },

            // 🔥 BADGE: DUPLICATE
            {
              label: "Allow Duplicate",
              value: (
                <span
                  className={`badge ${
                    viewData.allow_duplicate
                      ? "bg-warning text-dark"
                      : "bg-danger"
                  }`}
                >
                  {viewData.allow_duplicate
                    ? "Allowed"
                    : "Not Allowed"}
                </span>
              ),
            },

            // 🔥 BADGE: STATUS
            {
              label: "Status",
              value: (
                <span
                  className={`badge ${
                    viewData.is_active
                      ? "bg-success"
                      : "bg-secondary"
                  }`}
                >
                  {viewData.is_active
                    ? "Active"
                    : "Inactive"}
                </span>
              ),
            },
          ];

          return (
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(220px, 1fr))",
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
                      textAlign: "right",
                    }}
                  >
                    {item.value !== null &&
                    item.value !== ""
                      ? item.value
                      : "-"}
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

export default PartBarcodeRuleMaster;