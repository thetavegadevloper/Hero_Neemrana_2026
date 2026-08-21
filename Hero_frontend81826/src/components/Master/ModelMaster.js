// import { useState, useMemo } from "react";
// import axios from "axios";
// import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
// import API_BASE_URL from "../../config";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { toast } from "react-toastify";

// const API_URL = `${API_BASE_URL}/api/models`;

// const emptyForm = {
//   model_name: "",
//   model_code: "",
//   family: "",
//   is_active: true,
// };

// const ModelMaster = () => {
//   const queryClient = useQueryClient();

//   const [filters, setFilters] = useState({
//     model_name: "",
//     model_code: "",
//   });

//   const [formData, setFormData] = useState(emptyForm);
//   const [isEditing, setIsEditing] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [showView, setShowView] = useState(false);
//   const [viewData, setViewData] = useState(null);
//   const [errors, setErrors] = useState({});

//   /* ================= FETCH ================= */
//   const {
//     data: allModels = [],
//     isLoading,
//   } = useQuery({
//     queryKey: ["models"],
//     queryFn: async () => {
//       const res = await axios.get(API_URL);
//       return res.data;
//     },
//   });

//   /* ================= FILTER ================= */
//   const filteredModels = useMemo(() => {
//     return allModels.filter(
//       (m) =>
//         m.model_name
//           ?.toLowerCase()
//           .includes(filters.model_name.toLowerCase()) &&
//         m.model_code
//           ?.toLowerCase()
//           .includes(filters.model_code.toLowerCase())
//     );
//   }, [allModels, filters]);

//   /* ================= SAVE ================= */
// const saveMutation = useMutation({
//   mutationFn: async (payload) => {
//     if (isEditing) {
//       return axios.put(`${API_URL}/${formData.model_id}`, payload);
//     } else {
//       return axios.post(API_URL, payload);
//     }
//   },

//   onSuccess: () => {
//     queryClient.invalidateQueries(["models"]);

//     toast.success(
//       isEditing
//         ? "Model updated successfully"
//         : "Model added successfully"
//     );

//     setShowModal(false);
//   },

//   onError: () => {
//     toast.error("Failed to save model");
//   },
// });
//   /* ================= DELETE ================= */

// const deleteMutation = useMutation({
//   mutationFn: async (id) =>
//     axios.delete(`${API_URL}/${id}`),

//   onSuccess: () => {
//     queryClient.invalidateQueries(["models"]);
//     toast.success("Model deleted successfully");
//   },

//   onError: () => {
//     toast.error("Failed to delete model");
//   },
// });

//   /* ================= HANDLERS ================= */
//   const handleAdd = () => {
//     setIsEditing(false);
//     setFormData(emptyForm);
//     setShowModal(true);
//   };

// const validateForm = () => {
//   const newErrors = {};

//   const name = formData.model_name?.trim();
//   const code = formData.model_code?.trim();
//   const family = formData.family?.trim();

//   /* =========================
//      REQUIRED
//   ========================= */

//   if (!name) {
//     newErrors.model_name = "Model Name is required";
//   }

//   if (!code) {
//     newErrors.model_code = "Model Code is required";
//   }

//   if (!family) {
//     newErrors.family = "Family is required";
//   }

//   /* =========================
//      MIN LENGTH
//   ========================= */

//   if (name && name.length < 3) {
//     newErrors.model_name = "Model Name must be at least 3 characters";
//   }

//   if (code && code.length < 2) {
//     newErrors.model_code = "Model Code must be at least 2 characters";
//   }

//   if (family && family.length < 2) {
//     newErrors.family = "Family must be at least 2 characters";
//   }

//   /* =========================
//      DUPLICATE CHECK
//   ========================= */

//   const duplicateCode = allModels.find(
//     (m) =>
//       m.model_code?.toLowerCase() === code?.toLowerCase() &&
//       (!isEditing || m.model_id !== formData.model_id)
//   );

//   if (duplicateCode) {
//     newErrors.model_code = "Model Code already exists";
//   }

//   const duplicateFamily = allModels.find(
//     (m) =>
//       m.family?.toLowerCase() === family?.toLowerCase() &&
//       (!isEditing || m.model_id !== formData.model_id)
//   );

//   if (duplicateFamily) {
//     newErrors.family = "Family already exists";
//   }

//   setErrors(newErrors);

//   /* =========================
//      TOAST MESSAGE
//   ========================= */

//   if (Object.keys(newErrors).length > 0) {
//     toast.error(Object.values(newErrors)[0]);
//     return false;
//   }

//   return true;
// };


//   const handleEdit = (row) => {
//     setIsEditing(true);
//     setFormData({
//       model_id: row.model_id,
//       model_name: row.model_name,
//       model_code: row.model_code,
//       family: row.family || "",
//       is_active: row.is_active,
//     });
//     setShowModal(true);
//   };

// const handleSave = () => {
//   const isValid = validateForm();

//   if (!isValid) return;

// const payload = {
//   ...formData,
//   model_name: formData.model_name.trim(),
//   model_code: formData.model_code.trim(),
//   family: formData.family.trim(),
// };

//   saveMutation.mutate(payload);
// };
//   const handleDelete = (id) => {
//     if (!window.confirm("Delete this model?")) return;
//     deleteMutation.mutate(id);
//   };

//   const handleView = (row) => {
//     setViewData(row);
//     setShowView(true);
//   };

//   /* ================= UI ================= */
//   return (
//     <div className="container-fluid py-3">

//       {/* HEADER */}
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
//           <h4 className="fw-bold mb-1">Model Master</h4>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <input
//               className="form-control"
//               placeholder="Model Name"
//               style={{ width: 180 }}
//               value={filters.model_name}
//               onChange={(e) =>
//                 setFilters({ ...filters, model_name: e.target.value })
//               }
//             />

//             <input
//               className="form-control"
//               placeholder="Model Code"
//               style={{ width: 180 }}
//               value={filters.model_code}
//               onChange={(e) =>
//                 setFilters({ ...filters, model_code: e.target.value })
//               }
//             />

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={() =>
//                 setFilters({ model_name: "", model_code: "" })
//               }
//             >
//               <RotateCcw size={14} />
//             </button>

//             <button
//               className="btn btn-danger btn-sm d-flex align-items-center gap-1"
//               onClick={handleAdd}
//             >
//               <Plus size={14} />
//               Add Model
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
//               <th>Model Name</th>
//               <th>Model Code</th>
//               <th>Family</th>
//               <th>Status</th>
//               <th>Created At</th>
//               <th className="text-end">Actions</th>
//             </tr>
//           </thead>
//           <tbody>

//             {isLoading && (
//               <tr>
//                 <td colSpan="7" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!isLoading &&
//               filteredModels.map((row, i) => (
//                 <tr key={row.model_id}>
//                   <td>{i + 1}</td>
//                   <td>{row.model_name}</td>
//                   <td>{row.model_code}</td>
//                   <td>{row.family}</td>
//                   <td>
//                     <span
//                       className={`badge ${
//                         row.is_active ? "bg-success" : "bg-danger"
//                       }`}
//                     >
//                       {row.is_active ? "Active" : "Inactive"}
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
//                       onClick={() => handleDelete(row.model_id)}
//                     >
//                       <Trash2 size={14} />
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//           </tbody>
//         </table>
//       </div>

//       {/* ADD / EDIT MODAL */}
//      {showModal && (
//   <div style={modalStyle}>
//     <div className="bg-white rounded-4 shadow p-4" style={{ width: 450 }}>
//       <h5 className="mb-3">
//         {isEditing ? "Edit Model" : "Add Model"}
//       </h5>

//       {/* ===== Model Name ===== */}
//       <div className="mb-3">
//         <label className="form-label fw-semibold">
//           Model Name
//         </label>
//         <input
//         className={`form-control ${errors.model_name ? "is-invalid" : ""}`}
//           placeholder="Enter Model Name"
//           value={formData.model_name}
//           onChange={(e) =>
//             setFormData({ ...formData, model_name: e.target.value })
//           }
//         />
//         {errors.model_name && (
//   <div className="invalid-feedback">{errors.model_name}</div>
// )}
//       </div>

//       {/* ===== Model Code ===== */}
//       <div className="mb-3">
//         <label className="form-label fw-semibold">
//           Model Code
//         </label>
//         <input
//          className={`form-control ${errors.model_code ? "is-invalid" : ""}`}
//           placeholder="Enter Model Code"
//           disabled={isEditing}
//           value={formData.model_code}
//           onChange={(e) =>
//             setFormData({ ...formData, model_code: e.target.value })
//           }
//         />
//         {errors.model_code && (
//   <div className="invalid-feedback">{errors.model_code}</div>
// )}
//       </div>

//       {/* ===== Family ===== */}
// <div className="mb-3">
//   <label className="form-label fw-semibold">
//     Family
//   </label>

//   <input
//     className={`form-control ${errors.family ? "is-invalid" : ""}`}
//     placeholder="Enter Family"
//     value={formData.family}
//     onChange={(e) =>
//       setFormData({ ...formData, family: e.target.value })
//     }
//   />

//   {errors.family && (
//     <div className="invalid-feedback">{errors.family}</div>
//   )}
// </div>
//       {/* ===== Active Checkbox ===== */}
//       <div className="form-check mb-3">
//         <input
//           className="form-check-input"
//           type="checkbox"
//           checked={formData.is_active}
//           onChange={(e) =>
//             setFormData({ ...formData, is_active: e.target.checked })
//           }
//         />
//         <label className="form-check-label fw-semibold">
//           Active
//         </label>
//       </div>

//       <div className="d-flex justify-content-end gap-2">
//         <button
//           className="btn btn-secondary"
//           onClick={() => setShowModal(false)}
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


//       {/* VIEW MODAL */}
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
//         width: 480,
//         borderRadius: 16,
//         background: "#ffffff",
//         boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
//         overflow: "hidden",
//         animation: "fadeInScale 0.2s ease-out",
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
//           }}
//         >
//           Model Details
//         </h5>
//       </div>

//       {/* BODY */}
// <div style={{ padding: "20px" }}>
//   <div className="d-flex flex-column gap-3">

//     <div
//       style={{
//         display: "flex",
//         justifyContent: "space-between",
//         alignItems: "center",
//         paddingBottom: "8px",
//         borderBottom: "1px solid #f1f5f9",
//       }}
//     >
//       <span
//         style={{
//           fontSize: "16px",
//           color: "#64748b",
//           fontWeight: 600,
//         }}
//       >
//         Model Name
//       </span>

//       <span
//         style={{
//           fontSize: "18px",
//           fontWeight: 500,
//           color: "#0f172a",
//         }}
//       >
//         {viewData.model_name ?? "-"}
//       </span>
//     </div>


//     <div
//       style={{
//         display: "flex",
//         justifyContent: "space-between",
//         alignItems: "center",
//         paddingBottom: "8px",
//         borderBottom: "1px solid #f1f5f9",
//       }}
//     >
//       <span
//         style={{
//           fontSize: "16px",
//           color: "#64748b",
//           fontWeight: 600,
//         }}
//       >
//         Model Code
//       </span>

//       <span
//         style={{
//           fontSize: "18px",
//           fontWeight: 500,
//           color: "#0f172a",
//         }}
//       >
//         {viewData.model_code ?? "-"}
//       </span>
//     </div>


//     <div
//       style={{
//         display: "flex",
//         justifyContent: "space-between",
//         alignItems: "center",
//         paddingBottom: "8px",
//         borderBottom: "1px solid #f1f5f9",
//       }}
//     >
//       <span
//         style={{
//           fontSize: "16px",
//           color: "#64748b",
//           fontWeight: 600,
//         }}
//       >
//         Family
//       </span>

//       <span
//         style={{
//           fontSize: "18px",
//           fontWeight: 500,
//           color: "#0f172a",
//         }}
//       >
//         {viewData.family ?? "-"}
//       </span>
//     </div>


//     <div
//       style={{
//         display: "flex",
//         justifyContent: "space-between",
//         alignItems: "center",
//       }}
//     >
//       <span
//         style={{
//           fontSize: "16px",
//           color: "#64748b",
//           fontWeight: 600,
//         }}
//       >
//         Status
//       </span>

//       <span
//         style={{
//           padding: "4px 10px",
//           borderRadius: "20px",
//           fontSize: "14px",
//           fontWeight: 600,
//           backgroundColor: viewData.is_active
//             ? "#dcfce7"
//             : "#fee2e2",
//           color: viewData.is_active
//             ? "#166534"
//             : "#991b1b",
//         }}
//       >
//         {viewData.is_active ? "Active" : "Inactive"}
//       </span>
//     </div>

//   </div>

//   <div className="text-end mt-4">
//     <button
//       className="btn btn-outline-secondary btn-sm px-4"
//       onClick={() => setShowView(false)}
//     >
//       Close
//     </button>
//   </div>
// </div>
//     </div>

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

// const modalStyle = {
//   position: "fixed",
//   inset: 0,
//   background: "rgba(0,0,0,0.5)",
//   display: "flex",
//   alignItems: "center",
//   justifyContent: "center",
//   zIndex: 1050,
// };

// export default ModelMaster;





import { useState, useMemo } from "react";
import axios from "axios";
import { Pencil, Trash2, Plus, RotateCcw, Eye, Copy, CheckCircle } from "lucide-react";
import API_BASE_URL from "../../config";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

const API_URL = `${API_BASE_URL}/api/models`;

const emptyForm = {
  model_name: "",
  model_code: "",
  family: "",
  is_active: true,
};

const addModelForm = {
  source_model_id: "",
  new_model_code: "",
  new_model_name: "",
  family: "",
  is_active: true,
};

const ModelMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    model_name: "",
    model_code: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showAddModelModal, setShowAddModelModal] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [errors, setErrors] = useState({});
  const [addModelFormData, setAddModelFormData] = useState(addModelForm);
  const [addModelErrors, setAddModelErrors] = useState({});
  const [addingModel, setAddingModel] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState({});

  /* ================= FETCH ================= */
  const {
    data: allModels = [],
    isLoading,
  } = useQuery({
    queryKey: ["models"],
    queryFn: async () => {
      const res = await axios.get(API_URL);
      return res.data;
    },
  });

  /* ================= FILTER ================= */
  const filteredModels = useMemo(() => {
    return allModels.filter(
      (m) =>
        m.model_name
          ?.toLowerCase()
          .includes(filters.model_name.toLowerCase()) &&
        m.model_code
          ?.toLowerCase()
          .includes(filters.model_code.toLowerCase())
    );
  }, [allModels, filters]);

  /* ================= VERIFY ================= */
  const verifyModel = async (modelId, modelName) => {
    setVerifyLoading(prev => ({ ...prev, [modelId]: true }));

    try {
      const response = await axios.get(`${API_URL}/all_data/${modelId}`);

      if (response.data.success) {
        const data = response.data.data;

        const summary = {
          routes: data.routes?.length || 0,
          steps: data.routes?.reduce((acc, r) => acc + (r.steps?.length || 0), 0) || 0,
          recipes: data.recipes?.length || 0,
          stages: data.stages?.length || 0,
          units: data.recent_units?.length || 0,
          processConfigs: data.recipes?.filter(r => r.process_config?.tool_id).length || 0,
          partScanConfigs: data.recipes?.filter(r => r.partscan_config).length || 0,
          partRequirements: data.routes?.reduce((acc, r) => {
            const stepReqs = r.steps?.reduce((s, step) => s + (step.part_requirements?.length || 0), 0) || 0;
            return acc + stepReqs;
          }, 0) || 0
        };

        toast.success(
          `📊 ${modelName} Details:\n` +
          `Routes: ${summary.routes}\n` +
          `Steps: ${summary.steps}\n` +
          `Recipes: ${summary.recipes}\n` +
          `Process Configs: ${summary.processConfigs}\n` +
          `PartScan Configs: ${summary.partScanConfigs}\n` +
          `Part Requirements: ${summary.partRequirements}`,
          { autoClose: 8000 }
        );

        return summary;
      }
    } catch (error) {
      console.error('Verify error:', error);
      toast.error(`Failed to verify model ${modelName}`);
    } finally {
      setVerifyLoading(prev => ({ ...prev, [modelId]: false }));
    }
  };

  /* ================= SAVE (EDIT) ================= */
  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (isEditing) {
        return axios.put(`${API_URL}/${formData.model_id}`, payload);
      } else {
        return axios.post(API_URL, payload);
      }
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries(["models"]);
      
      if (isEditing) {
        toast.success(`Model "${formData.model_name}" updated successfully`);
      } else {
        toast.success(`Model "${formData.model_name}" added successfully`);
      }
      setShowModal(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to save model");
    },
  });

  /* ================= ADD MODEL ================= */
  const addModelMutation = useMutation({
    mutationFn: async (payload) => {
      return axios.post(API_URL, payload);
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries(["models"]);

      const modelName = response.data.data?.model?.model_name || addModelFormData.new_model_name;
      const isCloned = response.data.data?.summary?.routes_count > 0;

      if (isCloned) {
        const summary = response.data.data.summary;
        toast.success(
          `✅ Model "${modelName}" added successfully with ${summary.routes_count} routes, ` +
          `${summary.route_steps_count} steps, ${summary.recipes_count} recipes, ` +
          `${summary.process_count} processes, ${summary.partscan_count} part scans, ` +
          `${summary.part_requirements_count || 0} part requirements`,
          { autoClose: 8000 }
        );
      } else {
        toast.success(`Model "${modelName}" added successfully`);
      }

      setShowAddModelModal(false);
      setAddModelFormData(addModelForm);
      setAddingModel(false);
    },
    onError: (error) => {
      setAddingModel(false);
      console.error('Add model error:', error);

      let errorMessage = "Failed to add model";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      toast.error(errorMessage);
    },
  });

  /* ================= DELETE ================= */
  const deleteMutation = useMutation({
    mutationFn: async (id) =>
      axios.delete(`${API_URL}/${id}`),
    onSuccess: (response, variables, context) => {
      queryClient.invalidateQueries(["models"]);
      toast.success("Model deleted successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete model");
    },
  });

  /* ================= HANDLERS ================= */
  const handleAdd = () => {
    setIsEditing(false);
    setFormData(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const handleAddModelWithClone = () => {
    setAddModelFormData({
      source_model_id: "",
      new_model_code: "",
      new_model_name: "",
      family: "",
      is_active: true,
    });
    setAddModelErrors({});
    setShowAddModelModal(true);
  };

  const validateForm = () => {
    const newErrors = {};

    const name = formData.model_name?.trim();
    const code = formData.model_code?.trim();
    const family = formData.family?.trim();

    if (!name) newErrors.model_name = "Model Name is required";
    if (!code) newErrors.model_code = "Model Code is required";
    if (!family) newErrors.family = "Family is required";

    if (name && name.length < 3) {
      newErrors.model_name = "Model Name must be at least 3 characters";
    }
    if (code && code.length < 2) {
      newErrors.model_code = "Model Code must be at least 2 characters";
    }

    const duplicateCode = allModels.find(
      (m) =>
        m.model_code?.toLowerCase() === code?.toLowerCase() &&
        (!isEditing || m.model_id !== formData.model_id)
    );
    if (duplicateCode) {
      newErrors.model_code = "Model Code already exists";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error(Object.values(newErrors)[0]);
      return false;
    }
    return true;
  };

  const validateAddModelForm = () => {
    const newErrors = {};

    if (!addModelFormData.new_model_code?.trim()) {
      newErrors.new_model_code = "Model Code is required";
    } else if (addModelFormData.new_model_code.trim().length < 2) {
      newErrors.new_model_code = "Model Code must be at least 2 characters";
    }

    if (!addModelFormData.new_model_name?.trim()) {
      newErrors.new_model_name = "Model Name is required";
    } else if (addModelFormData.new_model_name.trim().length < 3) {
      newErrors.new_model_name = "Model Name must be at least 3 characters";
    }

    const duplicateCode = allModels.find(
      (m) =>
        m.model_code?.toLowerCase() === addModelFormData.new_model_code?.trim().toLowerCase()
    );
    if (duplicateCode) {
      newErrors.new_model_code = "Model Code already exists";
    }

    setAddModelErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error(Object.values(newErrors)[0]);
      return false;
    }
    return true;
  };

  const handleEdit = (row) => {
    setIsEditing(true);
    setFormData({
      model_id: row.model_id,
      model_name: row.model_name,
      model_code: row.model_code,
      family: row.family || "",
      is_active: row.is_active,
    });
    setShowModal(true);
  };

  const handleSave = () => {
    const isValid = validateForm();
    if (!isValid) return;

    const payload = {
      ...formData,
      model_name: formData.model_name.trim(),
      model_code: formData.model_code.trim(),
      family: formData.family.trim(),
      is_active: formData.is_active,
    };

    saveMutation.mutate(payload);
  };

  const handleAddModelSave = () => {
    const isValid = validateAddModelForm();
    if (!isValid) return;

    setAddingModel(true);

    const payload = {
      new_model_code: addModelFormData.new_model_code.trim(),
      new_model_name: addModelFormData.new_model_name.trim(),
      family: addModelFormData.family?.trim() || "",
      is_active: addModelFormData.is_active,
    };

    // Only add source_model_id if selected
    if (addModelFormData.source_model_id) {
      payload.source_model_id = addModelFormData.source_model_id;
    }

    addModelMutation.mutate(payload);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this model?")) return;
    deleteMutation.mutate(id);
  };

  const handleView = (row) => {
    setViewData(row);
    setShowView(true);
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
          <h4 className="fw-bold mb-1">Model Master</h4>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              className="form-control"
              placeholder="Model Name"
              style={{ width: 180 }}
              value={filters.model_name}
              onChange={(e) =>
                setFilters({ ...filters, model_name: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Model Code"
              style={{ width: 180 }}
              value={filters.model_code}
              onChange={(e) =>
                setFilters({ ...filters, model_code: e.target.value })
              }
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({ model_name: "", model_code: "" })
              }
            >
              <RotateCcw size={14} />
            </button>

            {/* Add Model Button */}
            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={handleAddModelWithClone}
            >
              <Plus size={14} />
              Add Model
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
              <th>Model Name</th>
              <th>Model Code</th>
              <th>Family</th>
              <th>Status</th>
              <th>Created At</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan="7" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading &&
              filteredModels.map((row, i) => (
                <tr key={row.model_id}>
                  <td>{i + 1}</td>
                  <td>{row.model_name}</td>
                  <td>{row.model_code}</td>
                  <td>{row.family}</td>
                  <td>
                    <span
                      className={`badge ${row.is_active ? "bg-success" : "bg-danger"
                        }`}
                    >
                      {row.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    {row.created_at
                      ? new Date(row.created_at).toLocaleString()
                      : "-"}
                  </td>
                  <td className="text-end">
                    {/* View Button */}
                    <button
                      className="btn btn-outline-secondary btn-sm me-2"
                      onClick={() => handleView(row)}
                      title="View Details"
                    >
                      <Eye size={14} />
                    </button>

                    {/* Verify Button */}
                    

                    {/* Edit Button */}
                    <button
                      className="btn btn-outline-primary btn-sm me-2"
                      onClick={() => handleEdit(row)}
                      title="Edit Model"
                    >
                      <Pencil size={14} />
                    </button>

                    {/* Delete Button */}
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDelete(row.model_id)}
                      title="Delete Model"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* EDIT MODAL */}
      {showModal && (
        <div style={modalStyle}>
          <div className="bg-white rounded-4 shadow p-4" style={{ width: 450 }}>
            <h5 className="mb-3">
              {isEditing ? "Edit Model" : "Add Model"}
            </h5>

            {/* Model Name */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Model Name <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${errors.model_name ? "is-invalid" : ""}`}
                placeholder="Enter Model Name"
                value={formData.model_name}
                onChange={(e) =>
                  setFormData({ ...formData, model_name: e.target.value })
                }
              />
              {errors.model_name && (
                <div className="invalid-feedback">{errors.model_name}</div>
              )}
            </div>

            {/* Model Code */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Model Code <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${errors.model_code ? "is-invalid" : ""}`}
                placeholder="Enter Model Code"
                disabled={isEditing}
                value={formData.model_code}
                onChange={(e) =>
                  setFormData({ ...formData, model_code: e.target.value })
                }
              />
              {errors.model_code && (
                <div className="invalid-feedback">{errors.model_code}</div>
              )}
            </div>

            {/* Family */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Family <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${errors.family ? "is-invalid" : ""}`}
                placeholder="Enter Family"
                value={formData.family}
                onChange={(e) =>
                  setFormData({ ...formData, family: e.target.value })
                }
              />
              {errors.family && (
                <div className="invalid-feedback">{errors.family}</div>
              )}
            </div>

            {/* Active Checkbox */}
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) =>
                  setFormData({ ...formData, is_active: e.target.checked })
                }
              />
              <label className="form-check-label fw-semibold">
                Active
              </label>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleSave}
              >
                {isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD MODEL WITH SOURCE MODEL OPTION */}
      {showAddModelModal && (
        <div style={modalStyle}>
          <div className="bg-white rounded-4 shadow p-4" style={{ width: 500 }}>
            <h5 className="mb-3">
              <Plus size={18} className="me-2" />
              Add New Model
            </h5>


            {/* New Model Name */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Model Name <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${addModelErrors.new_model_name ? "is-invalid" : ""}`}
                placeholder="Enter model name"
                value={addModelFormData.new_model_name}
                onChange={(e) =>
                  setAddModelFormData({
                    ...addModelFormData,
                    new_model_name: e.target.value,
                  })
                }
              />
              {addModelErrors.new_model_name && (
                <div className="invalid-feedback">{addModelErrors.new_model_name}</div>
              )}
            </div>

            {/* New Model Code */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Model Code <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${addModelErrors.new_model_code ? "is-invalid" : ""}`}
                placeholder="Enter model code"
                value={addModelFormData.new_model_code}
                onChange={(e) =>
                  setAddModelFormData({
                    ...addModelFormData,
                    new_model_code: e.target.value,
                  })
                }
              />
              {addModelErrors.new_model_code && (
                <div className="invalid-feedback">{addModelErrors.new_model_code}</div>
              )}
            </div>

            {/* Family */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Family <span className="text-danger">*</span>
              </label>
              <input
                className="form-control"
                placeholder="Enter family name"
                value={addModelFormData.family}
                onChange={(e) =>
                  setAddModelFormData({
                    ...addModelFormData,
                    family: e.target.value,
                  })
                }
              />
            </div>

            {/* Source Model - Optional */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Source Model 
              </label>
              <select
                className={`form-control ${addModelErrors.source_model_id ? "is-invalid" : ""}`}
                value={addModelFormData.source_model_id}
                onChange={(e) =>
                  setAddModelFormData({
                    ...addModelFormData,
                    source_model_id: e.target.value,
                  })
                }
              >
                <option value="">Select Source Model</option>
                {allModels.map((model) => (
                  <option key={model.model_id} value={model.model_id}>
                    {model.model_name} ({model.model_code})
                  </option>
                ))}
              </select>
              {addModelErrors.source_model_id && (
                <div className="invalid-feedback">{addModelErrors.source_model_id}</div>
              )}
              <small className="text-muted">
                Select a source model to copy all routes, steps, recipes, and configurations.
              </small>
            </div>

            {/* Active Checkbox */}
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                checked={addModelFormData.is_active}
                onChange={(e) =>
                  setAddModelFormData({
                    ...addModelFormData,
                    is_active: e.target.checked,
                  })
                }
              />
              <label className="form-check-label fw-semibold">
                Active
              </label>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowAddModelModal(false);
                  setAddModelFormData(addModelForm);
                  setAddModelErrors({});
                }}
                disabled={addingModel}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleAddModelSave}
                disabled={addingModel}
              >
                {addingModel ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Adding Model...
                  </>
                ) : (
                  <>
                    <Plus size={14} className="me-2" />
                    Add Model
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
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
                }}
              >
                Model Details
              </h5>
            </div>

            {/* BODY */}
            <div style={{ padding: "20px" }}>
              <div className="d-flex flex-column gap-3">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: "8px",
                    borderBottom: "1px solid #f1f5f9",
                  }}
                >
                  <span
                    style={{
                      fontSize: "16px",
                      color: "#64748b",
                      fontWeight: 600,
                    }}
                  >
                    Model Name
                  </span>
                  <span
                    style={{
                      fontSize: "18px",
                      fontWeight: 500,
                      color: "#0f172a",
                    }}
                  >
                    {viewData.model_name ?? "-"}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: "8px",
                    borderBottom: "1px solid #f1f5f9",
                  }}
                >
                  <span
                    style={{
                      fontSize: "16px",
                      color: "#64748b",
                      fontWeight: 600,
                    }}
                  >
                    Model Code
                  </span>
                  <span
                    style={{
                      fontSize: "18px",
                      fontWeight: 500,
                      color: "#0f172a",
                    }}
                  >
                    {viewData.model_code ?? "-"}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: "8px",
                    borderBottom: "1px solid #f1f5f9",
                  }}
                >
                  <span
                    style={{
                      fontSize: "16px",
                      color: "#64748b",
                      fontWeight: 600,
                    }}
                  >
                    Family
                  </span>
                  <span
                    style={{
                      fontSize: "18px",
                      fontWeight: 500,
                      color: "#0f172a",
                    }}
                  >
                    {viewData.family ?? "-"}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: "16px",
                      color: "#64748b",
                      fontWeight: 600,
                    }}
                  >
                    Status
                  </span>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "20px",
                      fontSize: "14px",
                      fontWeight: 600,
                      backgroundColor: viewData.is_active
                        ? "#dcfce7"
                        : "#fee2e2",
                      color: viewData.is_active
                        ? "#166534"
                        : "#991b1b",
                    }}
                  >
                    {viewData.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="text-end mt-4">
                <button
                  className="btn btn-outline-secondary btn-sm px-4"
                  onClick={() => setShowView(false)}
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

const modalStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1050,
};

export default ModelMaster;