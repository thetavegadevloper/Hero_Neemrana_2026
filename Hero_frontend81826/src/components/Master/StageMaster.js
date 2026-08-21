// import { useState, useEffect, useMemo } from "react";
// import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { toast } from "react-toastify";

// const emptyForm = {
//   stage_no: "",
//   stage_code: "",
//   stage_name: "",
//   line_id: "",
//   stage_type: "",
//   is_active: true,
// };

// const STAGE_TYPES = [
//   "TIGHTENING",
//   "PART_SCAN",
//   "UNRESERVED",
//   "OIL_FILL",
//   "LEAK_TEST",
// ];

// const StageMaster = () => {
//   const [filters, setFilters] = useState({
//     stage_no: "",
//     stage_name: "",
//     line_id: "",
//   });

//   const [formData, setFormData] = useState(emptyForm);
//   const [isEditing, setIsEditing] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [showView, setShowView] = useState(false);
//   const [viewData, setViewData] = useState(null);
//   const [errors, setErrors] = useState({});

//   /* ================= FETCH ================= */
//   const queryClient = useQueryClient();

//   /* ================= FETCH LINES ================= */
//   const { data: lines = [] } = useQuery({
//     queryKey: ["lines"],
//     queryFn: async () => {
//       const res = await axios.get(`${API_BASE_URL}/api/lines`);
//       return res.data;
//     },
//   });

//   /* ================= FETCH STAGES ================= */
//   const {
//     data: allStages = [],
//     isLoading: loading,
//   } = useQuery({
//     queryKey: ["stages"],
//     queryFn: async () => {
//       const res = await axios.get(`${API_BASE_URL}/api/stages`);
//       return res.data;
//     },
//   });

//   const saveMutation = useMutation({
//     mutationFn: async (payload) => {
//       if (isEditing) {
//         return axios.put(
//           `${API_BASE_URL}/api/stages/${formData.stage_id}`,
//           payload
//         );
//       } else {
//         return axios.post(`${API_BASE_URL}/api/stages`, payload);
//       }
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["stages"] });
//       setShowModal(false);

//       if (isEditing) {
//         toast.success("Stage updated successfully");
//       } else {
//         toast.success("Stage added successfully");
//       }
//     },
//   });

//   const getLineName = (line_id) =>
//     lines.find((l) => l.line_id === line_id)?.line_name || "-";

//   /* ================= FILTER ================= */
//   const filteredStages = useMemo(() => {
//     return allStages.filter(
//       (s) =>
//         s.stage_no?.toString().includes(filters.stage_no) &&
//         s.stage_name
//           ?.toLowerCase()
//           .includes(filters.stage_name.toLowerCase()) &&
//         (filters.line_id ? String(s.line_id) === filters.line_id : true)
//     );
//   }, [allStages, filters]);

//   /* ================= HANDLERS ================= */
//   const handleAdd = () => {
//     setIsEditing(false);
//     setFormData(emptyForm);
//     setErrors({});
//     setShowModal(true);
//   };

//   const handleEdit = (row) => {
//     setIsEditing(true);
//     setFormData(row);
//     setErrors({});
//     setShowModal(true);
//   };

//   const handleView = (row) => {
//     setViewData(row);
//     setShowView(true);
//   };

//   const validateForm = () => {
//     const newErrors = {};

//     const stageNo = formData.stage_no?.toString().trim();
//     const stageCode = formData.stage_code?.trim();
//     const stageName = formData.stage_name?.trim();
//     const stageType = formData.stage_type?.trim();
//     const lineId = formData.line_id;

//     if (!lineId) newErrors.line_id = "Line is required";

//     if (!stageNo) {
//       newErrors.stage_no = "Stage No is required";
//     } else if (!/^\d+$/.test(stageNo)) {
//       newErrors.stage_no = "Stage No must be numeric";
//     }

//     if (!stageCode) newErrors.stage_code = "Stage Code is required";

//     if (!stageName) newErrors.stage_name = "Stage Name is required";

//     if (!stageType) {
//       newErrors.stage_type = "Stage Type is required";
//     } else if (!STAGE_TYPES.includes(stageType)) {
//       newErrors.stage_type = "Invalid Stage Type selected";
//     }

//     // Duplicate Stage No check
//     const duplicateStageNo = allStages.find(
//       (s) =>
//         String(s.stage_no) === String(stageNo) &&
//         s.stage_id !== formData.stage_id
//     );

//     if (duplicateStageNo) {
//       newErrors.stage_no = "Stage No already exists";
//     }

//     // Duplicate Stage Code check
//     const duplicateStageCode = allStages.find(
//       (s) =>
//         s.stage_code?.toLowerCase() === stageCode?.toLowerCase() &&
//         s.stage_id !== formData.stage_id
//     );

//     if (duplicateStageCode) {
//       newErrors.stage_code = "Stage Code already exists";
//     }

//     setErrors(newErrors);

//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSave = () => {
//     if (!validateForm()) return;

//     const payload = {
//       ...formData,
//       stage_no: Number(formData.stage_no),
//       stage_code: formData.stage_code.trim(),
//       stage_name: formData.stage_name.trim(),
//       stage_type: formData.stage_type.trim(),
//     };

//     saveMutation.mutate(payload);
//   };

//   const deleteMutation = useMutation({
//     mutationFn: async (id) =>
//       axios.delete(`${API_BASE_URL}/api/stages/${id}`),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["stages"] });
//       toast.success("Stage deleted successfully");
//     },
//   });

//   const handleDelete = (stage_id) => {
//     if (!window.confirm("Delete this stage?")) return;
//     deleteMutation.mutate(stage_id);
//   };

//   return (
//     <div className="container-fluid py-3">
//       {/* ================= HEADER + FILTERS ================= */}
//       <div
//         className="card shadow-sm rounded-4 mb-2 mx-2"
//         style={{
//           borderLeft: "5px solid #dc3545",
//           borderTop: "0",
//           borderRight: "0",
//           borderBottom: "0",
//         }}
//       >
//         <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//           <div>
//             <h4 className="fw-bold mb-1">Stage Master</h4>
//           </div>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <input
//               className="form-control"
//               placeholder="Stage No"
//               style={{ width: 120 }}
//               value={filters.stage_no}
//               onChange={(e) =>
//                 setFilters({ ...filters, stage_no: e.target.value })
//               }
//             />

//             <input
//               className="form-control"
//               placeholder="Stage Name"
//               style={{ width: 180 }}
//               value={filters.stage_name}
//               onChange={(e) =>
//                 setFilters({ ...filters, stage_name: e.target.value })
//               }
//             />

//             <select
//               className="form-control"
//               style={{ width: 180 }}
//               value={filters.line_id}
//               onChange={(e) =>
//                 setFilters({ ...filters, line_id: e.target.value })
//               }
//             >
//               <option value="">All Lines</option>
//               {lines.map((l) => (
//                 <option key={l.line_id} value={l.line_id}>
//                   {l.line_name}
//                 </option>
//               ))}
//             </select>

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={() =>
//                 setFilters({ stage_no: "", stage_name: "", line_id: "" })
//               }
//             >
//               <RotateCcw size={14} />
//             </button>

//             <button
//               className="btn btn-danger btn-sm d-flex align-items-center gap-1"
//               onClick={handleAdd}
//             >
//               <Plus size={14} />
//               Add Stage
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
//               <th>Line</th>
//               <th>Stage No</th>
//               <th>Stage Code</th>
//               <th>Stage Name</th>
//               <th>Stage Type</th>
//               <th>Status</th>
//               <th className="text-end">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {loading && (
//               <tr>
//                 <td colSpan="9" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!loading &&
//               filteredStages.map((row, i) => (
//                 <tr key={row.stage_id}>
//                   <td>{i + 1}</td>
//                   <td>{getLineName(row.line_id)}</td>
//                   <td>{row.stage_no}</td>
//                   <td>{row.stage_code}</td>
//                   <td>{row.stage_name}</td>
//                   <td>{row.stage_type}</td>
//                   <td>
//                     <span
//                       className={`badge ${
//                         row.is_active ? "bg-success" : "bg-danger"
//                       }`}
//                     >
//                       {row.is_active ? "Active" : "Inactive"}
//                     </span>
//                   </td>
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
//                       onClick={() => handleDelete(row.stage_id)}
//                     >
//                       <Trash2 size={14} />
//                     </button>
//                   </td>
//                 </tr>
//               ))}

//             {!loading && filteredStages.length === 0 && (
//               <tr>
//                 <td colSpan="9" className="text-center text-muted py-4">
//                   No records found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* ================= VIEW MODAL ================= */}
//       {showView && viewData && (
//         <div
//           style={{
//             position: "fixed",
//             inset: 0,
//             background: "rgba(15, 23, 42, 0.45)",
//             backdropFilter: "blur(4px)",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             zIndex: 1050,
//           }}
//         >
//           <div
//             style={{
//               width: "auto",
//               minWidth: 420,
//               maxWidth: 600,
//               maxHeight: 420,
//               borderRadius: 16,
//               background: "#ffffff",
//               boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
//               overflow: "hidden",
//               animation: "fadeInScale 0.2s ease-out",
//               display: "flex",
//               flexDirection: "column",
//             }}
//           >
//             {/* HEADER */}
//             <div
//               style={{
//                 padding: "16px 20px",
//                 background: "#f8fafc",
//                 borderBottom: "3px solid #f32c1e",
//               }}
//             >
//               <h5
//                 style={{
//                   margin: 0,
//                   fontWeight: 600,
//                   color: "#1e293b",
//                   letterSpacing: "0.3px",
//                 }}
//               >
//                 Stage Details
//               </h5>
//             </div>

//             {/* BODY */}
//             <div
//               style={{
//                 padding: "20px",
//                 overflowY: "auto",
//               }}
//             >
//               <div
//                 style={{
//                   display: "grid",
//                   gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
//                   gap: "14px 24px",
//                 }}
//               >
//                 {Object.entries(viewData)
//                   .filter(([k]) => k !== "stage_id")
//                   .map(([k, v]) => {
//                     const label =
//                       k === "line_id"
//                         ? "Line Name"
//                         : k === "is_active"
//                         ? "Status"
//                         : k.replace(/_/g, " ");

//                     const value =
//                       k === "line_id" ? (
//                         getLineName(v)
//                       ) : k === "is_active" ? (
//                         <span
//                           className={`badge ${
//                             v ? "bg-success" : "bg-danger"
//                           }`}
//                         >
//                           {v ? "Active" : "Inactive"}
//                         </span>
//                       ) : (
//                         v ?? "-"
//                       );

//                     return (
//                       <div
//                         key={k}
//                         style={{
//                           display: "flex",
//                           justifyContent: "space-between",
//                           borderBottom: "1px solid #f1f5f9",
//                           paddingBottom: 6,
//                         }}
//                       >
//                         <span
//                           style={{
//                             fontSize: 14,
//                             color: "#64748b",
//                             fontWeight: 600,
//                             textTransform: "capitalize",
//                           }}
//                         >
//                           {label}
//                         </span>

//                         <span
//                           style={{
//                             fontSize: 15,
//                             fontWeight: 500,
//                             color: "#0f172a",
//                             textAlign: "right",
//                           }}
//                         >
//                           {value}
//                         </span>
//                       </div>
//                     );
//                   })}
//               </div>
//             </div>

//             {/* FOOTER */}
//             <div
//               style={{
//                 padding: "14px 20px",
//                 borderTop: "1px solid #f1f5f9",
//                 textAlign: "right",
//               }}
//             >
//               <button
//                 className="btn btn-outline-secondary btn-sm px-4"
//                 onClick={() => setShowView(false)}
//                 style={{
//                   borderRadius: 8,
//                   fontWeight: 500,
//                 }}
//               >
//                 Close
//               </button>
//             </div>
//           </div>

//           {/* Animation */}
//           <style>
//             {`
//               @keyframes fadeInScale {
//                 from {
//                   opacity: 0;
//                   transform: scale(0.96);
//                 }
//                 to {
//                   opacity: 1;
//                   transform: scale(1);
//                 }
//               }
//             `}
//           </style>
//         </div>
//       )}

//       {/* ================= ADD / EDIT MODAL ================= */}
//       {showModal && (
//         <div
//           style={{
//             position: "fixed",
//             inset: 0,
//             background: "rgba(0,0,0,0.5)",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             zIndex: 1050,
//           }}
//         >
//           <div className="bg-white rounded-4 shadow p-4" style={{ width: 480 }}>
//             <h5 className="mb-3">{isEditing ? "Edit Stage" : "Add Stage"}</h5>

//             {/* Line */}
//             <div className="mb-2">
//               <label className="form-label">Line</label>
//               <select
//                 className="form-control"
//                 value={formData.line_id}
//                 onChange={(e) =>
//                   setFormData({ ...formData, line_id: e.target.value })
//                 }
//               >
//                 <option value="">Select Line</option>
//                 {lines.map((l) => (
//                   <option key={l.line_id} value={l.line_id}>
//                     {l.line_name}
//                   </option>
//                 ))}
//               </select>

//               {errors.line_id && (
//                 <div className="text-danger small">{errors.line_id}</div>
//               )}
//             </div>

//             {/* Stage fields */}
//             {[
//               { key: "stage_no", label: "Stage No" },
//               { key: "stage_code", label: "Stage Code" },
//               { key: "stage_name", label: "Stage Name" },
//             ].map(({ key, label }) => (
//               <div className="mb-2" key={key}>
//                 <label className="form-label">{label}</label>
//                 <input
//                   className="form-control"
//                   disabled={key === "stage_no" && isEditing}
//                   value={formData[key]}
//                   onChange={(e) =>
//                     setFormData({ ...formData, [key]: e.target.value })
//                   }
//                 />
//                 {errors[key] && (
//                   <div className="text-danger small">{errors[key]}</div>
//                 )}
//               </div>
//             ))}

//             {/* Stage Type Dropdown */}
//             <div className="mb-2">
//               <label className="form-label">Stage Type</label>
//               <select
//                 className="form-control"
//                 value={formData.stage_type}
//                 onChange={(e) =>
//                   setFormData({ ...formData, stage_type: e.target.value })
//                 }
//               >
//                 <option value="">Select Stage Type</option>
//                 {STAGE_TYPES.map((type) => (
//                   <option key={type} value={type}>
//                     {type}
//                   </option>
//                 ))}
//               </select>

//               {errors.stage_type && (
//                 <div className="text-danger small">{errors.stage_type}</div>
//               )}
//             </div>

//             {/* Status */}
//             <div className="form-check mb-3">
//               <input
//                 className="form-check-input"
//                 type="checkbox"
//                 checked={formData.is_active}
//                 onChange={(e) =>
//                   setFormData({ ...formData, is_active: e.target.checked })
//                 }
//               />
//               <label className="form-check-label">Active</label>
//             </div>

//             {/* Actions */}
//             <div className="d-flex justify-content-end gap-2">
//               <button
//                 className="btn btn-secondary"
//                 onClick={() => setShowModal(false)}
//               >
//                 Cancel
//               </button>
//               <button className="btn btn-danger" onClick={handleSave}>
//                 Save
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default StageMaster;






import { useState, useEffect, useMemo } from "react";
import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

const emptyForm = {
  stage_no: "",
  stage_code: "",
  stage_name: "",
  line_id: "",
  stage_type: "",
  is_active: true,
};

const STAGE_TYPES = [
  "TIGHTENING",
  "PART_SCAN",
  "UNRESERVED",
  "OIL_FILL",
  "LEAK_TEST",
  "SAP_OFFLINE"
];

const StageMaster = () => {
  const [filters, setFilters] = useState({
    stage_no: "",
    stage_name: "",
    line_id: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [errors, setErrors] = useState({});

  /* ================= FETCH ================= */
  const queryClient = useQueryClient();

  /* ================= FETCH LINES ================= */
  const { data: lines = [] } = useQuery({
    queryKey: ["lines"],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/api/lines`);
      return res.data;
    },
  });

  /* ================= FETCH STAGES ================= */
  const {
    data: allStages = [],
    isLoading: loading,
  } = useQuery({
    queryKey: ["stages"],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/api/stages`);
      return res.data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (isEditing) {
        return axios.put(
          `${API_BASE_URL}/api/stages/${formData.stage_id}`,
          payload
        );
      } else {
        return axios.post(`${API_BASE_URL}/api/stages`, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stages"] });
      setShowModal(false);

      if (isEditing) {
        toast.success("Stage updated successfully");
      } else {
        toast.success("Stage added successfully");
      }
    },
  });

  const getLineName = (line_id) =>
    lines.find((l) => l.line_id === line_id)?.line_name || "-";

  /* ================= FILTER ================= */
  const filteredStages = useMemo(() => {
    return allStages.filter(
      (s) =>
        s.stage_no?.toString().includes(filters.stage_no) &&
        s.stage_name
          ?.toLowerCase()
          .includes(filters.stage_name.toLowerCase()) &&
        (filters.line_id ? String(s.line_id) === filters.line_id : true)
    );
  }, [allStages, filters]);

  /* ================= HANDLERS ================= */
  const handleAdd = () => {
    setIsEditing(false);
    setFormData(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const handleEdit = (row) => {
    setIsEditing(true);
    setFormData(row);
    setErrors({});
    setShowModal(true);
  };

  const handleView = (row) => {
    setViewData(row);
    setShowView(true);
  };

  const validateForm = () => {
    const newErrors = {};

    const stageNo = formData.stage_no?.toString().trim();
    const stageCode = formData.stage_code?.trim();
    const stageName = formData.stage_name?.trim();
    const stageType = formData.stage_type?.trim();
    const lineId = formData.line_id;

    if (!lineId) newErrors.line_id = "Line is required";

    if (!stageNo) {
      newErrors.stage_no = "Stage No is required";
    } else if (!/^\d+$/.test(stageNo)) {
      newErrors.stage_no = "Stage No must be numeric";
    }

    if (!stageCode) newErrors.stage_code = "Stage Code is required";

    if (!stageName) newErrors.stage_name = "Stage Name is required";

    if (!stageType) {
      newErrors.stage_type = "Stage Type is required";
    } else if (!STAGE_TYPES.includes(stageType)) {
      newErrors.stage_type = "Invalid Stage Type selected";
    }

    // Duplicate Stage No check
    const duplicateStageNo = allStages.find(
      (s) =>
        String(s.stage_no) === String(stageNo) &&
        s.stage_id !== formData.stage_id
    );

    if (duplicateStageNo) {
      newErrors.stage_no = "Stage No already exists";
    }

    // Duplicate Stage Code check
    const duplicateStageCode = allStages.find(
      (s) =>
        s.stage_code?.toLowerCase() === stageCode?.toLowerCase() &&
        s.stage_id !== formData.stage_id
    );

    if (duplicateStageCode) {
      newErrors.stage_code = "Stage Code already exists";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const payload = {
      ...formData,
      stage_no: Number(formData.stage_no),
      stage_code: formData.stage_code.trim(),
      stage_name: formData.stage_name.trim(),
      stage_type: formData.stage_type.trim(),
    };

    saveMutation.mutate(payload);
  };

  const deleteMutation = useMutation({
    mutationFn: async (id) =>
      axios.delete(`${API_BASE_URL}/api/stages/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stages"] });
      toast.success("Stage deleted successfully");
    },
  });

  const handleDelete = (stage_id) => {
    if (!window.confirm("Delete this stage?")) return;
    deleteMutation.mutate(stage_id);
  };

  return (
    <div className="container-fluid py-3">
      {/* ================= HEADER + FILTERS ================= */}
      <div
        className="card shadow-sm rounded-4 mb-2 mx-2"
        style={{
          borderLeft: "5px solid #dc3545",
          borderTop: "0",
          borderRight: "0",
          borderBottom: "0",
        }}
      >
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h4 className="fw-bold mb-1">Stage Master</h4>
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              className="form-control"
              placeholder="Stage No"
              style={{ width: 120 }}
              value={filters.stage_no}
              onChange={(e) =>
                setFilters({ ...filters, stage_no: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Stage Name"
              style={{ width: 180 }}
              value={filters.stage_name}
              onChange={(e) =>
                setFilters({ ...filters, stage_name: e.target.value })
              }
            />

            <select
              className="form-control"
              style={{ width: 180 }}
              value={filters.line_id}
              onChange={(e) =>
                setFilters({ ...filters, line_id: e.target.value })
              }
            >
              <option value="">All Lines</option>
              {lines.map((l) => (
                <option key={l.line_id} value={l.line_id}>
                  {l.line_name}
                </option>
              ))}
            </select>

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({ stage_no: "", stage_name: "", line_id: "" })
              }
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={handleAdd}
            >
              <Plus size={14} />
              Add Stage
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
              <th>Line</th>
              <th>Stage No</th>
              <th>Stage Code</th>
              <th>Stage Name</th>
              <th>Stage Type</th>
              <th>Status</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="9" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!loading &&
              filteredStages.map((row, i) => (
                <tr key={row.stage_id}>
                  <td>{i + 1}</td>
                  <td>{getLineName(row.line_id)}</td>
                  <td>{row.stage_no}</td>
                  <td>{row.stage_code}</td>
                  <td>{row.stage_name}</td>
                  <td>{row.stage_type}</td>
                  <td>
                    <span
                      className={`badge ${
                        row.is_active ? "bg-success" : "bg-danger"
                      }`}
                    >
                      {row.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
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
                      onClick={() => handleDelete(row.stage_id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}

            {!loading && filteredStages.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center text-muted py-4">
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= VIEW MODAL ================= */}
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
              minWidth: 420,
              maxWidth: 600,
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
                Stage Details
              </h5>
            </div>

            {/* BODY */}
            <div
              style={{
                padding: "20px",
                overflowY: "auto",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "14px 24px",
                }}
              >
                {Object.entries(viewData)
                  .filter(([k]) => k !== "stage_id")
                  .map(([k, v]) => {
                    const label =
                      k === "line_id"
                        ? "Line Name"
                        : k === "is_active"
                        ? "Status"
                        : k.replace(/_/g, " ");

                    const value =
                      k === "line_id" ? (
                        getLineName(v)
                      ) : k === "is_active" ? (
                        <span
                          className={`badge ${
                            v ? "bg-success" : "bg-danger"
                          }`}
                        >
                          {v ? "Active" : "Inactive"}
                        </span>
                      ) : (
                        v ?? "-"
                      );

                    return (
                      <div
                        key={k}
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
                            textTransform: "capitalize",
                          }}
                        >
                          {label}
                        </span>

                        <span
                          style={{
                            fontSize: 15,
                            fontWeight: 500,
                            color: "#0f172a",
                            textAlign: "right",
                          }}
                        >
                          {value}
                        </span>
                      </div>
                    );
                  })}
              </div>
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

      {/* ================= ADD / EDIT MODAL ================= */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
        >
          <div className="bg-white rounded-4 shadow p-4" style={{ width: 480 }}>
            <h5 className="mb-3">{isEditing ? "Edit Stage" : "Add Stage"}</h5>

            {/* Line */}
            <div className="mb-2">
              <label className="form-label">Line</label>
              <select
                className="form-control"
                value={formData.line_id}
                onChange={(e) =>
                  setFormData({ ...formData, line_id: e.target.value })
                }
              >
                <option value="">Select Line</option>
                {lines.map((l) => (
                  <option key={l.line_id} value={l.line_id}>
                    {l.line_name}
                  </option>
                ))}
              </select>

              {errors.line_id && (
                <div className="text-danger small">{errors.line_id}</div>
              )}
            </div>

            {/* Stage fields */}
            {[
              { key: "stage_no", label: "Stage No" },
              { key: "stage_code", label: "Stage Code" },
              { key: "stage_name", label: "Stage Name" },
            ].map(({ key, label }) => (
              <div className="mb-2" key={key}>
                <label className="form-label">{label}</label>
                <input
                  className="form-control"
                  disabled={key === "stage_no" && isEditing}
                  value={formData[key]}
                  onChange={(e) =>
                    setFormData({ ...formData, [key]: e.target.value })
                  }
                />
                {errors[key] && (
                  <div className="text-danger small">{errors[key]}</div>
                )}
              </div>
            ))}

            {/* Stage Type Dropdown */}
            <div className="mb-2">
              <label className="form-label">Stage Type</label>
              <select
                className="form-control"
                value={formData.stage_type}
                onChange={(e) =>
                  setFormData({ ...formData, stage_type: e.target.value })
                }
              >
                <option value="">Select Stage Type</option>
                {STAGE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>

              {errors.stage_type && (
                <div className="text-danger small">{errors.stage_type}</div>
              )}
            </div>

            {/* Status */}
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) =>
                  setFormData({ ...formData, is_active: e.target.checked })
                }
              />
              <label className="form-check-label">Active</label>
            </div>

            {/* Actions */}
            <div className="d-flex justify-content-end gap-2">
              <button
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleSave}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StageMaster;