

// import { useState, useMemo } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { Pencil, Trash2, Plus, RotateCcw } from "lucide-react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import { toast } from "react-toastify";

// const emptyForm = {
//   route_step_id: "",
//   recipe_name: "",
//   is_active: true,
// };

// const fetchRecipes = async () => {
//   const { data } = await axios.get(`${API_BASE_URL}/api/recipes`);
//   return data;
// };

// const fetchRouteSteps = async () => {
//   const { data } = await axios.get(`${API_BASE_URL}/api/route-steps`);
//   return data;
// };

// const RecipeMaster = () => {
//   const queryClient = useQueryClient();

//   const [filters, setFilters] = useState({
//     recipe_name: "",
//   });

//   const [formData, setFormData] = useState(emptyForm);
//   const [errors, setErrors] = useState({});
//   const [isEditing, setIsEditing] = useState(false);
//   const [showModal, setShowModal] = useState(false);

//   const { data: recipes = [], isLoading } = useQuery({
//     queryKey: ["recipes"],
//     queryFn: fetchRecipes,
//   });

//   const { data: routeSteps = [] } = useQuery({
//     queryKey: ["routeSteps"],
//     queryFn: fetchRouteSteps,
//   });

//   const createMutation = useMutation({
//     mutationFn: (newData) => axios.post(`${API_BASE_URL}/api/recipes`, newData),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["recipes"] });
//       toast.success("Recipe added successfully");
//       setShowModal(false);
//       setFormData(emptyForm);
//       setErrors({});
//     },
//     onError: (err) => {
//       toast.error(err.response?.data?.message || "Insert failed");
//     },
//   });

//   const updateMutation = useMutation({
//     mutationFn: (updatedData) =>
//       axios.put(`${API_BASE_URL}/api/recipes/${updatedData.recipe_id}`, updatedData),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["recipes"] });
//       toast.success("Recipe updated successfully");
//       setShowModal(false);
//       setFormData(emptyForm);
//       setErrors({});
//     },
//     onError: (err) => {
//       toast.error(err.response?.data?.message || "Update failed");
//     },
//   });

//   const deleteMutation = useMutation({
//     mutationFn: (id) => axios.delete(`${API_BASE_URL}/api/recipes/${id}`),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["recipes"] });
//       toast.success("Recipe deleted successfully");
//     },
//     onError: (err) => {
//       toast.error(err.response?.data?.message || "Delete failed");
//     },
//   });

//   const filteredData = useMemo(() => {
//     return recipes.filter((row) =>
//       filters.recipe_name
//         ? row.recipe_name?.toLowerCase().includes(filters.recipe_name.toLowerCase())
//         : true
//     );
//   }, [recipes, filters]);

//   const handleAdd = () => {
//     setFormData(emptyForm);
//     setErrors({});
//     setIsEditing(false);
//     setShowModal(true);
//   };

//   const handleEdit = (row) => {
//     setFormData({
//       recipe_id: row.recipe_id,
//       route_step_id: row.route_step_id || "",
//       recipe_name: row.recipe_name || "",
//       is_active: row.is_active ?? true,
//     });
//     setErrors({});
//     setIsEditing(true);
//     setShowModal(true);
//   };

//   const handleDelete = (id) => {
//     if (!window.confirm("Delete this recipe?")) return;
//     deleteMutation.mutate(id);
//   };

//   const handleSave = () => {
//     const newErrors = {};

//     if (!formData.route_step_id) {
//       newErrors.route_step_id = "Route Step is required";
//     }

//     if (!formData.recipe_name?.trim()) {
//       newErrors.recipe_name = "Recipe Name is required";
//     } else if (formData.recipe_name.trim().length < 2) {
//       newErrors.recipe_name = "Recipe Name must be at least 2 characters";
//     } else if (formData.recipe_name.trim().length > 100) {
//       newErrors.recipe_name = "Recipe Name must be at most 100 characters";
//     }

//     const duplicateRecipeName = recipes.some((r) => {
//       const sameRouteStep =
//         String(r.route_step_id) === String(formData.route_step_id);
//       const sameName =
//         (r.recipe_name || "").trim().toLowerCase() ===
//         (formData.recipe_name || "").trim().toLowerCase();
//       const differentRecord = !isEditing || r.recipe_id !== formData.recipe_id;

//       return sameRouteStep && sameName && differentRecord;
//     });

//     if (duplicateRecipeName) {
//       newErrors.recipe_name = "This recipe name already exists for the selected Route Step";
//     }

//     setErrors(newErrors);
//     if (Object.keys(newErrors).length > 0) return;

//     const payload = {
//       ...formData,
//       recipe_name: formData.recipe_name.trim(),
//     };

//     if (isEditing) {
//       updateMutation.mutate(payload);
//     } else {
//       createMutation.mutate(payload);
//     }
//   };

//   return (
//     <div className="container-fluid py-3">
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
//           <h4 className="fw-bold mb-1">Recipe Master</h4>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <input
//               className="form-control"
//               placeholder="Recipe Name"
//               style={{ width: 180 }}
//               value={filters.recipe_name}
//               onChange={(e) =>
//                 setFilters({ recipe_name: e.target.value })
//               }
//             />

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={() => setFilters({ recipe_name: "" })}
//             >
//               <RotateCcw size={14} />
//             </button>

//             <button
//               className="btn btn-danger btn-sm d-flex align-items-center gap-1"
//               onClick={handleAdd}
//             >
//               <Plus size={14} />
//               Add Recipe
//             </button>
//           </div>
//         </div>
//       </div>

//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//         <table className="table table-bordered align-middle mb-0">
//           <thead>
//             <tr className="text-muted">
//               <th>Sr</th>
//               <th>Route Step</th>
//               <th>Recipe Name</th>
//               <th>Status</th>
//               <th>Created</th>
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
//               filteredData.map((row, i) => (
//                 <tr key={row.recipe_id}>
//                   <td>{i + 1}</td>
//                   <td>{row.route_step_id}</td>
//                   <td>{row.recipe_name}</td>
//                   <td>
//                     {row.is_active ? (
//                       <span className="badge bg-success">Active</span>
//                     ) : (
//                       <span className="badge bg-secondary">Inactive</span>
//                     )}
//                   </td>
//                   <td>{new Date(row.created_at).toLocaleString()}</td>
//                   <td className="text-end">
//                     <button
//                       className="btn btn-outline-primary btn-sm me-2"
//                       onClick={() => handleEdit(row)}
//                     >
//                       <Pencil size={14} />
//                     </button>
//                     <button
//                       className="btn btn-outline-danger btn-sm"
//                       onClick={() => handleDelete(row.recipe_id)}
//                     >
//                       <Trash2 size={14} />
//                     </button>
//                   </td>
//                 </tr>
//               ))}

//             {!isLoading && filteredData.length === 0 && (
//               <tr>
//                 <td colSpan="6" className="text-center text-muted py-4">
//                   No recipes found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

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
//           <div
//             className="bg-white rounded-4 shadow p-4"
//             style={{ width: 450 }}
//           >
//             <h5 className="mb-3">
//               {isEditing ? "Edit Recipe" : "Add Recipe"}
//             </h5>

//             <div className="mb-2">
//               <label className="form-label">Route Step</label>
//               <select
//                 className={`form-control ${errors.route_step_id ? "is-invalid" : ""}`}
//                 value={formData.route_step_id}
//                 onChange={(e) => {
//                   setFormData({
//                     ...formData,
//                     route_step_id: e.target.value,
//                   });
//                   setErrors((prev) => ({ ...prev, route_step_id: "" }));
//                 }}
//                 disabled={isEditing}
//               >
//                 <option value="">Select Route Step</option>
//                 {routeSteps.map((step) => (
//                   <option
//                     key={step.route_step_id}
//                     value={step.route_step_id}
//                   >
//                     {step.route_step_id}
//                   </option>
//                 ))}
//               </select>
//               {errors.route_step_id && (
//                 <div className="invalid-feedback">{errors.route_step_id}</div>
//               )}
//             </div>

//             <div className="mb-2">
//               <label className="form-label">Recipe Name</label>
//               <input
//                 className={`form-control ${errors.recipe_name ? "is-invalid" : ""}`}
//                 value={formData.recipe_name}
//                 onChange={(e) => {
//                   setFormData({
//                     ...formData,
//                     recipe_name: e.target.value,
//                   });
//                   setErrors((prev) => ({ ...prev, recipe_name: "" }));
//                 }}
//               />
//               {errors.recipe_name && (
//                 <div className="invalid-feedback">{errors.recipe_name}</div>
//               )}
//             </div>

//             <div className="form-check mt-2">
//               <input
//                 className="form-check-input"
//                 type="checkbox"
//                 checked={formData.is_active}
//                 onChange={(e) =>
//                   setFormData({
//                     ...formData,
//                     is_active: e.target.checked,
//                   })
//                 }
//               />
//               <label className="form-check-label">Active</label>
//             </div>

//             <div className="d-flex justify-content-end gap-2 mt-3">
//               <button
//                 className="btn btn-secondary"
//                 onClick={() => {
//                   setShowModal(false);
//                   setFormData(emptyForm);
//                   setErrors({});
//                 }}
//               >
//                 Cancel
//               </button>
//               <button
//                 className="btn btn-danger"
//                 onClick={handleSave}
//               >
//                 Save
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default RecipeMaster;


import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, RotateCcw } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { toast } from "react-toastify";

/* ================= INITIAL ================= */

const emptyForm = {
  model_id: "",
  route_version: "",
  route_id: "",
  stage_id: "",
  route_step_id: "",
  recipe_name: "",
  is_active: true,
};

/* ================= API ================= */

const fetchRecipes = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/recipes`);
  return data;
};

const fetchRouteSteps = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/route-steps`);
  return data;
};

const fetchRoutes = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/routes`);
  return data;
};

const fetchModels = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/models`);
  return data;
};

const fetchStages = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/stages`);
  return data;
};

/* ================= COMPONENT ================= */

const RecipeMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({ recipe_name: "" });
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);

  /* ================= FETCH ================= */

  const { data: recipes = [], isLoading } = useQuery({
    queryKey: ["recipes"],
    queryFn: fetchRecipes,
  });

  const { data: routeSteps = [] } = useQuery({
    queryKey: ["routeSteps"],
    queryFn: fetchRouteSteps,
  });

  const { data: routes = [] } = useQuery({
    queryKey: ["routes"],
    queryFn: fetchRoutes,
  });

  const { data: models = [] } = useQuery({
    queryKey: ["models"],
    queryFn: fetchModels,
  });

  const { data: stages = [] } = useQuery({
    queryKey: ["stages"],
    queryFn: fetchStages,
  });

  /* ================= CASCADING ================= */

  const versionsForModel = useMemo(() => {
    return routes.filter((r) => r.model_id === formData.model_id);
  }, [formData.model_id, routes]);

  const stepsForRoute = useMemo(() => {
    return routeSteps.filter((s) => s.route_id === formData.route_id);
  }, [formData.route_id, routeSteps]);

  const stagesForRoute = useMemo(() => {
    const unique = [];
    stepsForRoute.forEach((s) => {
      if (!unique.find((u) => u.stage_id === s.stage_id)) {
        unique.push(s);
      }
    });
    return unique;
  }, [stepsForRoute]);

  const seqForStage = useMemo(() => {
    return stepsForRoute.filter((s) => s.stage_id === formData.stage_id);
  }, [stepsForRoute, formData.stage_id]);

  /* ================= AUTO ROUTE ================= */

  useEffect(() => {
    if (formData.model_id && formData.route_version) {
      const selectedRoute = routes.find(
        (r) =>
          r.model_id === formData.model_id &&
          Number(r.route_version) === Number(formData.route_version)
      );

      if (selectedRoute) {
        setFormData((prev) => ({
          ...prev,
          route_id: selectedRoute.route_id,
        }));
      }
    }
  }, [formData.model_id, formData.route_version, routes]);

  /* ================= DISPLAY ================= */

  const getFullName = (route_step_id) => {
    const step = routeSteps.find((s) => s.route_step_id === route_step_id);
    const route = routes.find((r) => r.route_id === step?.route_id);
    const model = models.find((m) => m.model_id === route?.model_id);
    const stage = stages.find((s) => s.stage_id === step?.stage_id);

    return `${model?.model_name || "-"} - V${route?.route_version || "-"} - ${stage?.stage_name || "-"} - SEQ ${step?.seq_no || "-"}`;
  };

  /* ================= CRUD ================= */

  const createMutation = useMutation({
    mutationFn: (data) => axios.post(`${API_BASE_URL}/api/recipes`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["recipes"]);
      toast.success("Recipe added");
      setShowModal(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) =>
      axios.delete(`${API_BASE_URL}/api/recipes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["recipes"]);
      toast.success("Deleted");
    },
  });

  /* ================= SAVE ================= */

  const handleSave = () => {
    if (!formData.route_step_id || !formData.recipe_name) {
      toast.error("All fields required");
      return;
    }

    createMutation.mutate(formData);
  };

  /* ================= UI ================= */

  return (
    <div className="container-fluid py-3">

      {/* HEADER */}
      <div className="card shadow-sm rounded-4 mb-2 mx-2">
        <div className="card-body d-flex justify-content-between align-items-center">
          <h4 className="fw-bold mb-1">Recipe Master</h4>

          <div className="d-flex gap-2 align-items-center">
            <input
              className="form-control"
              placeholder="Recipe Name"
              style={{ width: 180 }}
              value={filters.recipe_name}
              onChange={(e) =>
                setFilters({ recipe_name: e.target.value })
              }
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() => setFilters({ recipe_name: "" })}
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={() => setShowModal(true)}
            >
              <Plus size={14} />
              Add Recipe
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
              <th>Route Step</th>
              <th>Recipe</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {recipes.map((r, i) => (
              <tr key={r.recipe_id}>
                <td>{i + 1}</td>
                <td>{getFullName(r.route_step_id)}</td>
                <td>{r.recipe_name}</td>
                <td>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => deleteMutation.mutate(r.recipe_id)}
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
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div className="bg-white rounded-4 shadow p-4" style={{ width: 450 }}>

            <h5>Add Recipe</h5>

            {/* MODEL */}
            <select
              className="form-control mb-2"
              value={formData.model_id}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  model_id: e.target.value,
                  route_version: "",
                  stage_id: "",
                  route_step_id: "",
                })
              }
            >
              <option value="">Select Model</option>
              {models.map((m) => (
                <option key={m.model_id} value={m.model_id}>
                  {m.model_name}
                </option>
              ))}
            </select>

            {/* VERSION */}
            <select
              className="form-control mb-2"
              value={formData.route_version}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  route_version: e.target.value,
                  stage_id: "",
                  route_step_id: "",
                })
              }
            >
              <option value="">Select Version</option>
              {versionsForModel.map((r) => (
                <option key={r.route_id} value={r.route_version}>
                  V{r.route_version}
                </option>
              ))}
            </select>

            {/* STAGE */}
            <select
              className="form-control mb-2"
              value={formData.stage_id}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  stage_id: e.target.value,
                  route_step_id: "",
                })
              }
            >
              <option value="">Select Stage</option>
              {stagesForRoute.map((s) => {
                const st = stages.find((x) => x.stage_id === s.stage_id);
                return (
                  <option key={s.stage_id} value={s.stage_id}>
                    {st?.stage_name}
                  </option>
                );
              })}
            </select>

            {/* SEQUENCE */}
            <select
              className="form-control mb-2"
              value={formData.route_step_id}
              onChange={(e) =>
                setFormData({ ...formData, route_step_id: e.target.value })
              }
            >
              <option value="">Select Sequence</option>
              {seqForStage.map((s) => (
                <option key={s.route_step_id} value={s.route_step_id}>
                  SEQ {s.seq_no}
                </option>
              ))}
            </select>

            {/* NAME */}
            <input
              className="form-control mb-2"
              placeholder="Recipe Name"
              value={formData.recipe_name}
              onChange={(e) =>
                setFormData({ ...formData, recipe_name: e.target.value })
              }
            />

            <button className="btn btn-danger" onClick={handleSave}>
              Save
            </button>

            <button
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeMaster;