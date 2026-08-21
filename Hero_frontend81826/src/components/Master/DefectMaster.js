// import { useState, useMemo } from "react";
// import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import {
//   useQuery,
//   useMutation,
//   useQueryClient,
// } from "@tanstack/react-query";

// const emptyForm = {
//   defect_code: "",
//   description: "",
//   category: "",
// };

// const DefectMaster = () => {
//   const queryClient = useQueryClient();

//   const [filters, setFilters] = useState({
//     defect_code: "",
//     description: "",
//     category: "",
//   });

//   const [formData, setFormData] = useState(emptyForm);
//   const [isEditing, setIsEditing] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [showView, setShowView] = useState(false);
//   const [viewData, setViewData] = useState(null);
//   const [errors, setErrors] = useState({});

//   /* =====================================================
//      REACT QUERY : FETCH DEFECTS
//   ===================================================== */
//   const { data: allDefects = [], isLoading } = useQuery({
//     queryKey: ["defects"],
//     queryFn: async () => {
//       const res = await axios.get(`${API_BASE_URL}/api/defects`);
//       return res.data?.data || [];
//     },
//   });

//   /* =====================================================
//      FILTER
//   ===================================================== */
//   const filteredDefects = useMemo(() => {
//     return allDefects.filter((d) => {
//       const defectCodeMatch = d.defect_code
//         ?.toLowerCase()
//         .includes(filters.defect_code.toLowerCase());

//       const descriptionMatch = d.description
//         ?.toLowerCase()
//         .includes(filters.description.toLowerCase());

//       const categoryMatch = d.category
//         ?.toLowerCase()
//         .includes(filters.category.toLowerCase());

//       return defectCodeMatch && descriptionMatch && categoryMatch;
//     });
//   }, [allDefects, filters]);

//   /* =====================================================
//      SAVE MUTATION
//   ===================================================== */
//   const saveMutation = useMutation({
//     mutationFn: async (data) => {
//       if (isEditing) {
//         return axios.put(
//           `${API_BASE_URL}/api/defects/${data.defect_id}`,
//           data
//         );
//       } else {
//         return axios.post(`${API_BASE_URL}/api/defects`, data);
//       }
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries(["defects"]);
//       setShowModal(false);
//       setFormData(emptyForm);
//       setErrors({});
//     },
//     onError: (err) => {
//       console.error("Save failed", err);

//       const message =
//         err?.response?.data?.message || "Failed to save defect";

//       alert(message);
//     },
//   });

//   /* =====================================================
//      VALIDATION
//   ===================================================== */
//   const validateForm = () => {
//     const newErrors = {};

//     const defectCode = formData.defect_code?.trim();
//     const description = formData.description?.trim();
//     const category = formData.category?.trim();

//     if (!defectCode) {
//       newErrors.defect_code = "Defect Code is required";
//     }

//     if (!description) {
//       newErrors.description = "Description is required";
//     }

//     if (!category) {
//       newErrors.category = "Category is required";
//     }

//     if (defectCode && defectCode.length < 2) {
//       newErrors.defect_code = "Defect Code must be at least 2 characters";
//     }

//     const duplicate = allDefects.find(
//       (d) =>
//         d.defect_code?.toLowerCase() === defectCode?.toLowerCase() &&
//         (!isEditing || d.defect_id !== formData.defect_id)
//     );

//     if (duplicate) {
//       newErrors.defect_code = "Defect Code already exists";
//     }

//     setErrors(newErrors);

//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSave = () => {
//     if (!validateForm()) return;

//     saveMutation.mutate({
//       ...formData,
//       defect_code: formData.defect_code.trim().toUpperCase(),
//       description: formData.description.trim(),
//       category: formData.category.trim(),
//     });
//   };

//   /* =====================================================
//      DELETE MUTATION
//   ===================================================== */
//   const deleteMutation = useMutation({
//     mutationFn: (defect_id) =>
//       axios.delete(`${API_BASE_URL}/api/defects/${defect_id}`),
//     onSuccess: () => {
//       queryClient.invalidateQueries(["defects"]);
//     },
//     onError: (err) => {
//       console.error("Delete failed", err);
//       alert("Failed to delete defect");
//     },
//   });

//   const handleDelete = (defect_id) => {
//     if (!window.confirm("Delete this defect?")) return;
//     deleteMutation.mutate(defect_id);
//   };

//   /* =====================================================
//      HANDLERS
//   ===================================================== */
//   const handleAdd = () => {
//     setIsEditing(false);
//     setFormData(emptyForm);
//     setErrors({});
//     setShowModal(true);
//   };

//   const handleEdit = (row) => {
//     setIsEditing(true);
//     setFormData({
//       defect_id: row.defect_id,
//       defect_code: row.defect_code || "",
//       description: row.description || "",
//       category: row.category || "",
//     });
//     setErrors({});
//     setShowModal(true);
//   };

//   const handleView = (row) => {
//     setViewData(row);
//     setShowView(true);
//   };

//   return (
//     <div className="container-fluid py-3">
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
//             <h4 className="fw-bold mb-1">Defect Master</h4>
//           </div>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <input
//               className="form-control"
//               placeholder="Defect Code"
//               style={{ width: 160 }}
//               value={filters.defect_code}
//               onChange={(e) =>
//                 setFilters({ ...filters, defect_code: e.target.value })
//               }
//             />

//             <input
//               className="form-control"
//               placeholder="Description"
//               style={{ width: 190 }}
//               value={filters.description}
//               onChange={(e) =>
//                 setFilters({ ...filters, description: e.target.value })
//               }
//             />

//             <input
//               className="form-control"
//               placeholder="Category"
//               style={{ width: 160 }}
//               value={filters.category}
//               onChange={(e) =>
//                 setFilters({ ...filters, category: e.target.value })
//               }
//             />

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={() =>
//                 setFilters({
//                   defect_code: "",
//                   description: "",
//                   category: "",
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
//               Add Defect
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
//               <th>Defect Code</th>
//               <th>Description</th>
//               <th>Category</th>
//               <th>Created At</th>
//               <th className="text-end">Actions</th>
//             </tr>
//           </thead>

//           <tbody>
//             {isLoading && (
//               <tr>
//                 <td colSpan="6" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!isLoading &&
//               filteredDefects.map((row, i) => (
//                 <tr key={row.defect_id}>
//                   <td>{i + 1}</td>
//                   <td>{row.defect_code}</td>
//                   <td>{row.description}</td>
//                   <td>
//                     <span className="badge bg-light text-dark border">
//                       {row.category}
//                     </span>
//                   </td>
//                   <td>
//                     {row.created_at
//                       ? new Date(row.created_at).toLocaleString()
//                       : "-"}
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
//                       onClick={() => handleDelete(row.defect_id)}
//                     >
//                       <Trash2 size={14} />
//                     </button>
//                   </td>
//                 </tr>
//               ))}

//             {!isLoading && filteredDefects.length === 0 && (
//               <tr>
//                 <td colSpan="6" className="text-center text-muted py-4">
//                   No records found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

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
//           <div className="bg-white rounded-4 shadow p-4" style={{ width: 500 }}>
//             <h5 className="mb-3">
//               {isEditing ? "Edit Defect" : "Add Defect"}
//             </h5>

//             <div className="mb-3">
//               <label className="form-label fw-semibold text-muted">
//                 Defect Code
//               </label>
//               <input
//                 className={`form-control ${
//                   errors.defect_code ? "is-invalid" : ""
//                 }`}
//                 value={formData.defect_code}
//                 onChange={(e) => {
//                   setFormData({
//                     ...formData,
//                     defect_code: e.target.value.toUpperCase(),
//                   });
//                   setErrors({ ...errors, defect_code: "" });
//                 }}
//                 placeholder="Example: D001"
//               />
//               {errors.defect_code && (
//                 <div className="invalid-feedback">
//                   {errors.defect_code}
//                 </div>
//               )}
//             </div>

//             <div className="mb-3">
//               <label className="form-label fw-semibold text-muted">
//                 Description
//               </label>
//               <textarea
//                 className={`form-control ${
//                   errors.description ? "is-invalid" : ""
//                 }`}
//                 rows={3}
//                 value={formData.description}
//                 onChange={(e) => {
//                   setFormData({
//                     ...formData,
//                     description: e.target.value,
//                   });
//                   setErrors({ ...errors, description: "" });
//                 }}
//                 placeholder="Enter defect description"
//               />
//               {errors.description && (
//                 <div className="invalid-feedback">
//                   {errors.description}
//                 </div>
//               )}
//             </div>

//             <div className="mb-3">
//               <label className="form-label fw-semibold text-muted">
//                 Category
//               </label>
//               <input
//                 className={`form-control ${
//                   errors.category ? "is-invalid" : ""
//                 }`}
//                 value={formData.category}
//                 onChange={(e) => {
//                   setFormData({
//                     ...formData,
//                     category: e.target.value,
//                   });
//                   setErrors({ ...errors, category: "" });
//                 }}
//                 placeholder="Example: Visual, Process, Material"
//               />
//               {errors.category && (
//                 <div className="invalid-feedback">
//                   {errors.category}
//                 </div>
//               )}
//             </div>

//             <div className="d-flex justify-content-end gap-2 mt-3">
//               <button
//                 className="btn btn-secondary"
//                 onClick={() => setShowModal(false)}
//               >
//                 Cancel
//               </button>

//               <button
//                 className="btn btn-danger"
//                 onClick={handleSave}
//                 disabled={saveMutation.isPending}
//               >
//                 {saveMutation.isPending ? "Saving..." : "Save"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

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
//               width: 480,
//               borderRadius: 16,
//               background: "#ffffff",
//               boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
//               overflow: "hidden",
//               animation: "fadeInScale 0.2s ease-out",
//             }}
//           >
//             {/* ===== HEADER ===== */}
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
//                 Defect Details
//               </h5>
//             </div>

//             {/* ===== BODY ===== */}
//             <div style={{ padding: "20px" }}>
//               <div className="d-flex flex-column gap-3">
//                 {Object.entries(viewData)
//                   .filter(([k]) => k !== "defect_id")
//                   .map(([k, v]) => (
//                     <div
//                       key={k}
//                       style={{
//                         display: "flex",
//                         justifyContent: "space-between",
//                         alignItems: "center",
//                         gap: 15,
//                         paddingBottom: "8px",
//                         borderBottom: "1px solid #f1f5f9",
//                       }}
//                     >
//                       <span
//                         style={{
//                           fontSize: "16px",
//                           color: "#64748b",
//                           fontWeight: 500,
//                           textTransform: "capitalize",
//                           minWidth: 130,
//                         }}
//                       >
//                         {k.replace(/_/g, " ")}
//                       </span>

//                       <span
//                         style={{
//                           fontSize: "16px",
//                           fontWeight: 500,
//                           color: "#0f172a",
//                           textAlign: "right",
//                           wordBreak: "break-word",
//                         }}
//                       >
//                         {k === "created_at" && v
//                           ? new Date(v).toLocaleString()
//                           : v ?? "-"}
//                       </span>
//                     </div>
//                   ))}
//               </div>

//               {/* ===== FOOTER ===== */}
//               <div className="text-end mt-4">
//                 <button
//                   className="btn btn-outline-secondary btn-sm px-4"
//                   onClick={() => setShowView(false)}
//                   style={{
//                     borderRadius: 8,
//                     fontWeight: 500,
//                   }}
//                 >
//                   Close
//                 </button>
//               </div>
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
//     </div>
//   );
// };

// export default DefectMaster;




import { useState, useMemo } from "react";
import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

const emptyForm = {
  line_id: "",
  defect_code: "",
  description: "",
  category: "",
};

const CATEGORY_OPTIONS = ["OFFLINE", "INLINE"];

const DefectMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    line_id: "",
    defect_code: "",
    description: "",
    category: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [errors, setErrors] = useState({});

  /* =====================================================
     HELPERS
  ===================================================== */
  const getLineId = (line) => {
    return line?.line_id ?? line?.id ?? line?.value ?? "";
  };

  const getLineName = (line) => {
    return (
      line?.line_name ??
      line?.lineName ??
      line?.name ??
      line?.line_code ??
      line?.code ??
      "-"
    );
  };

  const getDefectLineId = (row) => {
    return row?.line_id ?? row?.lineId ?? row?.line?.line_id ?? "";
  };

  /* =====================================================
     REACT QUERY : FETCH LINES
  ===================================================== */
  const { data: allLines = [], isLoading: isLinesLoading } = useQuery({
    queryKey: ["lines"],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/api/lines`);
      return res.data?.data || res.data || [];
    },
  });

  const lineNameById = useMemo(() => {
    const map = {};
    allLines.forEach((line) => {
      const id = getLineId(line);
      if (id !== "") {
        map[String(id)] = getLineName(line);
      }
    });
    return map;
  }, [allLines]);

  const getDefectLineName = (row) => {
    const directName =
      row?.line_name ??
      row?.lineName ??
      row?.line?.line_name ??
      row?.line?.lineName ??
      row?.line?.name;

    if (directName) return directName;

    const lineId = getDefectLineId(row);
    return lineNameById[String(lineId)] || "-";
  };

  /* =====================================================
     REACT QUERY : FETCH DEFECTS
  ===================================================== */
  const { data: allDefects = [], isLoading } = useQuery({
    queryKey: ["defects"],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/api/defects`);
      return res.data?.data || [];
    },
  });

  /* =====================================================
     FILTER
  ===================================================== */
  const filteredDefects = useMemo(() => {
    return allDefects.filter((d) => {
      const rowLineId = getDefectLineId(d);

      const lineMatch =
        !filters.line_id || String(rowLineId) === String(filters.line_id);

      const defectCodeMatch = d.defect_code
        ?.toLowerCase()
        .includes(filters.defect_code.toLowerCase());

      const descriptionMatch = d.description
        ?.toLowerCase()
        .includes(filters.description.toLowerCase());

      const categoryMatch =
        !filters.category ||
        String(d.category || "").toUpperCase() ===
          String(filters.category).toUpperCase();

      return lineMatch && defectCodeMatch && descriptionMatch && categoryMatch;
    });
  }, [allDefects, filters]);

  /* =====================================================
     SAVE MUTATION
  ===================================================== */
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (isEditing) {
        return axios.put(`${API_BASE_URL}/api/defects/${data.defect_id}`, data);
      } else {
        return axios.post(`${API_BASE_URL}/api/defects`, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["defects"]);
      setShowModal(false);
      setFormData(emptyForm);
      setErrors({});
    },
    onError: (err) => {
      console.error("Save failed", err);

      const message = err?.response?.data?.message || "Failed to save defect";

      alert(message);
    },
  });

  /* =====================================================
     VALIDATION
  ===================================================== */
  const validateForm = () => {
    const newErrors = {};

    const lineId = formData.line_id;
    const defectCode = formData.defect_code?.trim();
    const description = formData.description?.trim();
    const category = formData.category?.trim().toUpperCase();

    if (!lineId) {
      newErrors.line_id = "Line is required";
    }

    if (!defectCode) {
      newErrors.defect_code = "Defect Code is required";
    }

    if (!description) {
      newErrors.description = "Description is required";
    }

    if (!category) {
      newErrors.category = "Category is required";
    }

    if (category && !CATEGORY_OPTIONS.includes(category)) {
      newErrors.category = "Category must be OFFLINE or INLINE";
    }

    if (defectCode && defectCode.length < 2) {
      newErrors.defect_code = "Defect Code must be at least 2 characters";
    }

    const duplicate = allDefects.find((d) => {
      const sameLine = String(getDefectLineId(d)) === String(lineId);

      const sameCode =
        d.defect_code?.toLowerCase() === defectCode?.toLowerCase();

      const differentRecord =
        !isEditing || d.defect_id !== formData.defect_id;

      return sameLine && sameCode && differentRecord;
    });

    if (duplicate) {
      newErrors.defect_code = "Defect Code already exists for this line";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    saveMutation.mutate({
      ...formData,

      // Backend will receive line_id only
      line_id: formData.line_id,

      defect_code: formData.defect_code.trim().toUpperCase(),
      description: formData.description.trim(),
      category: formData.category.trim().toUpperCase(),
    });
  };

  /* =====================================================
     DELETE MUTATION
  ===================================================== */
  const deleteMutation = useMutation({
    mutationFn: (defect_id) =>
      axios.delete(`${API_BASE_URL}/api/defects/${defect_id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["defects"]);
    },
    onError: (err) => {
      console.error("Delete failed", err);
      alert("Failed to delete defect");
    },
  });

  const handleDelete = (defect_id) => {
    if (!window.confirm("Delete this defect?")) return;
    deleteMutation.mutate(defect_id);
  };

  /* =====================================================
     HANDLERS
  ===================================================== */
  const handleAdd = () => {
    setIsEditing(false);
    setFormData(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const handleEdit = (row) => {
    setIsEditing(true);
    setFormData({
      defect_id: row.defect_id,
      line_id: getDefectLineId(row),
      defect_code: row.defect_code || "",
      description: row.description || "",
      category: row.category || "",
    });
    setErrors({});
    setShowModal(true);
  };

  const handleView = (row) => {
    setViewData(row);
    setShowView(true);
  };

  return (
    <div className="container-fluid py-3">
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
            <h4 className="fw-bold mb-1">Defect Master</h4>
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <select
              className="form-select"
              style={{ width: 180 }}
              value={filters.line_id}
              onChange={(e) =>
                setFilters({ ...filters, line_id: e.target.value })
              }
            >
              <option value="">All Lines</option>
              {allLines.map((line) => {
                const id = getLineId(line);
                return (
                  <option key={id} value={id}>
                    {getLineName(line)}
                  </option>
                );
              })}
            </select>

            <input
              className="form-control"
              placeholder="Defect Code"
              style={{ width: 160 }}
              value={filters.defect_code}
              onChange={(e) =>
                setFilters({ ...filters, defect_code: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Description"
              style={{ width: 190 }}
              value={filters.description}
              onChange={(e) =>
                setFilters({ ...filters, description: e.target.value })
              }
            />

            <select
              className="form-select"
              style={{ width: 160 }}
              value={filters.category}
              onChange={(e) =>
                setFilters({ ...filters, category: e.target.value })
              }
            >
              <option value="">All Category</option>
              {CATEGORY_OPTIONS.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({
                  line_id: "",
                  defect_code: "",
                  description: "",
                  category: "",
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
              Add Defect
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
              <th>Defect Code</th>
              <th>Description</th>
              <th>Category</th>
              <th>Created At</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>

          <tbody>
            {(isLoading || isLinesLoading) && (
              <tr>
                <td colSpan="7" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading &&
              !isLinesLoading &&
              filteredDefects.map((row, i) => (
                <tr key={row.defect_id}>
                  <td>{i + 1}</td>

                  <td>
                    <span className="badge bg-light text-dark border">
                      {getDefectLineName(row)}
                    </span>
                  </td>

                  <td>{row.defect_code}</td>
                  <td>{row.description}</td>
                  <td>
                    <span className="badge bg-light text-dark border">
                      {row.category}
                    </span>
                  </td>
                  <td>
                    {row.created_at
                      ? new Date(row.created_at).toLocaleString()
                      : "-"}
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
                      onClick={() => handleDelete(row.defect_id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}

            {!isLoading && !isLinesLoading && filteredDefects.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center text-muted py-4">
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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
          <div className="bg-white rounded-4 shadow p-4" style={{ width: 500 }}>
            <h5 className="mb-3">
              {isEditing ? "Edit Defect" : "Add Defect"}
            </h5>

            <div className="mb-3">
              <label className="form-label fw-semibold text-muted">Line</label>
              <select
                className={`form-select ${errors.line_id ? "is-invalid" : ""}`}
                value={formData.line_id}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    line_id: e.target.value,
                  });
                  setErrors({ ...errors, line_id: "" });
                }}
              >
                <option value="">Select Line</option>
                {allLines.map((line) => {
                  const id = getLineId(line);
                  return (
                    <option key={id} value={id}>
                      {getLineName(line)}
                    </option>
                  );
                })}
              </select>
              {errors.line_id && (
                <div className="invalid-feedback">{errors.line_id}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold text-muted">
                Defect Code
              </label>
              <input
                className={`form-control ${
                  errors.defect_code ? "is-invalid" : ""
                }`}
                value={formData.defect_code}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    defect_code: e.target.value.toUpperCase(),
                  });
                  setErrors({ ...errors, defect_code: "" });
                }}
                placeholder="Example: D001"
              />
              {errors.defect_code && (
                <div className="invalid-feedback">{errors.defect_code}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold text-muted">
                Description
              </label>
              <textarea
                className={`form-control ${
                  errors.description ? "is-invalid" : ""
                }`}
                rows={3}
                value={formData.description}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    description: e.target.value,
                  });
                  setErrors({ ...errors, description: "" });
                }}
                placeholder="Enter defect description"
              />
              {errors.description && (
                <div className="invalid-feedback">{errors.description}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold text-muted">
                Category
              </label>
              <select
                className={`form-select ${errors.category ? "is-invalid" : ""}`}
                value={formData.category}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    category: e.target.value,
                  });
                  setErrors({ ...errors, category: "" });
                }}
              >
                <option value="">Select Category</option>
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <div className="invalid-feedback">{errors.category}</div>
              )}
            </div>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <button
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button
                className="btn btn-danger"
                onClick={handleSave}
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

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
              width: 480,
              borderRadius: 16,
              background: "#ffffff",
              boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
              overflow: "hidden",
              animation: "fadeInScale 0.2s ease-out",
            }}
          >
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
                Defect Details
              </h5>
            </div>

            <div style={{ padding: "20px" }}>
              <div className="d-flex flex-column gap-3">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 15,
                    paddingBottom: "8px",
                    borderBottom: "1px solid #f1f5f9",
                  }}
                >
                  <span
                    style={{
                      fontSize: "16px",
                      color: "#64748b",
                      fontWeight: 500,
                      minWidth: 130,
                    }}
                  >
                    Line
                  </span>

                  <span
                    style={{
                      fontSize: "16px",
                      fontWeight: 500,
                      color: "#0f172a",
                      textAlign: "right",
                      wordBreak: "break-word",
                    }}
                  >
                    {getDefectLineName(viewData)}
                  </span>
                </div>

                {Object.entries(viewData)
                  .filter(([k]) => k !== "defect_id" && k !== "line_id")
                  .map(([k, v]) => (
                    <div
                      key={k}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 15,
                        paddingBottom: "8px",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "16px",
                          color: "#64748b",
                          fontWeight: 500,
                          textTransform: "capitalize",
                          minWidth: 130,
                        }}
                      >
                        {k.replace(/_/g, " ")}
                      </span>

                      <span
                        style={{
                          fontSize: "16px",
                          fontWeight: 500,
                          color: "#0f172a",
                          textAlign: "right",
                          wordBreak: "break-word",
                        }}
                      >
                        {k === "created_at" && v
                          ? new Date(v).toLocaleString()
                          : v ?? "-"}
                      </span>
                    </div>
                  ))}
              </div>

              <div className="text-end mt-4">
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
          </div>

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

export default DefectMaster;