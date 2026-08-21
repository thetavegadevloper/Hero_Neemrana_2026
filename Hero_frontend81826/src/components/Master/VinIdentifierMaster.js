
// import React, { useEffect, useMemo, useState } from "react";
// import axios from "axios";
// import API_BASE_URL from "../../config";

// const MODELS_API = `${API_BASE_URL}/api/models`;
// const VIN_IDENTIFIER_API = `${API_BASE_URL}/api/vin-identifiers`;

// const VinIdentifierMaster = () => {
//   const [models, setModels] = useState([]);
//   const [vinIdentifiers, setVinIdentifiers] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [tableLoading, setTableLoading] = useState(false);

//   const [editingId, setEditingId] = useState(null);

//   const [formData, setFormData] = useState({
//     model_id: "",
//     model_name: "",
//     model_code: "",
//     identifier: "",
//     remarks: "",
//     is_active: true,
//   });

//   const [filters, setFilters] = useState({
//     model_name: "",
//     model_code: "",
//     identifier: "",
//   });

//   const fetchModels = async () => {
//     try {
//       const response = await axios.get(MODELS_API);
//       const rows = response.data?.data || response.data || [];
//       setModels(Array.isArray(rows) ? rows : []);
//     } catch (error) {
//       console.error("Error fetching models:", error);
//       alert("Failed to fetch models");
//     }
//   };

//   const fetchVinIdentifiers = async () => {
//     try {
//       setTableLoading(true);
//       const response = await axios.get(VIN_IDENTIFIER_API);
//       setVinIdentifiers(response.data?.data || []);
//     } catch (error) {
//       console.error("Error fetching VIN identifiers:", error);
//       alert("Failed to fetch VIN identifiers");
//     } finally {
//       setTableLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchModels();
//     fetchVinIdentifiers();
//   }, []);

//   const resetForm = () => {
//     setEditingId(null);
//     setFormData({
//       model_id: "",
//       model_name: "",
//       model_code: "",
//       identifier: "",
//       remarks: "",
//       is_active: true,
//     });
//   };

//   const handleModelChange = (e) => {
//     const selectedId = e.target.value;
//     const selectedModel = models.find(
//       (item) => String(item.model_id) === String(selectedId)
//     );

//     setFormData((prev) => ({
//       ...prev,
//       model_id: selectedModel?.model_id || "",
//       model_name: selectedModel?.model_name || "",
//       model_code: selectedModel?.model_code || "",
//     }));
//   };

//   const handleInputChange = (e) => {
//     const { name, value, type, checked } = e.target;

//     setFormData((prev) => ({
//       ...prev,
//       [name]:
//         type === "checkbox"
//           ? checked
//           : name === "identifier"
//           ? value.toUpperCase()
//           : value,
//     }));
//   };

//   const handleFilterChange = (e) => {
//     const { name, value } = e.target;
//     setFilters((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       setLoading(true);

//       const payload = {
//         model_id: formData.model_id,
//         model_name: formData.model_name,
//         model_code: formData.model_code,
//         identifier: formData.identifier.trim().toUpperCase(),
//         remarks: formData.remarks.trim(),
//         is_active: formData.is_active,
//       };

//       if (!payload.model_id || !payload.model_name || !payload.model_code) {
//         alert("Please select a model");
//         return;
//       }

//       if (!payload.identifier) {
//         alert("Please enter identifier");
//         return;
//       }

//       if (payload.identifier.length !== 8) {
//         alert("Identifier must be exactly 8 characters");
//         return;
//       }

//       if (editingId) {
//         await axios.put(`${VIN_IDENTIFIER_API}/${editingId}`, payload);
//         alert("VIN identifier updated successfully");
//       } else {
//         await axios.post(VIN_IDENTIFIER_API, payload);
//         alert("VIN identifier added successfully");
//       }

//       resetForm();
//       fetchVinIdentifiers();
//     } catch (error) {
//       console.error("Save error:", error);
//       alert(error.response?.data?.message || "Save failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleEdit = (row) => {
//     setEditingId(row.id);
//     setFormData({
//       model_id: row.model_id,
//       model_name: row.model_name,
//       model_code: row.model_code,
//       identifier: row.identifier,
//       remarks: row.remarks || "",
//       is_active: row.is_active,
//     });

//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };

//   const handleDelete = async (id) => {
//     const ok = window.confirm("Are you sure you want to delete this record?");
//     if (!ok) return;

//     try {
//       await axios.delete(`${VIN_IDENTIFIER_API}/${id}`);
//       alert("Deleted successfully");
//       fetchVinIdentifiers();

//       if (editingId === id) {
//         resetForm();
//       }
//     } catch (error) {
//       console.error("Delete error:", error);
//       alert(error.response?.data?.message || "Delete failed");
//     }
//   };

//   const filteredData = useMemo(() => {
//     return vinIdentifiers.filter((row) => {
//       const matchModelName = String(row.model_name || "")
//         .toLowerCase()
//         .includes(filters.model_name.toLowerCase());

//       const matchModelCode = String(row.model_code || "")
//         .toLowerCase()
//         .includes(filters.model_code.toLowerCase());

//       const matchIdentifier = String(row.identifier || "")
//         .toLowerCase()
//         .includes(filters.identifier.toLowerCase());

//       return matchModelName && matchModelCode && matchIdentifier;
//     });
//   }, [vinIdentifiers, filters]);

//   return (
//     <div className="container mt-4">
//       <div className="card shadow">
//         <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
//           <h4 className="mb-0">VIN Identifier Master</h4>
//         </div>

//         <div className="card-body">
//           <form onSubmit={handleSubmit}>
//             <div className="row g-3">
//               <div className="col-md-4">
//                 <label className="form-label fw-bold">Model</label>
//                 <select
//                   className="form-select"
//                   value={formData.model_id}
//                   onChange={handleModelChange}
//                   required
//                 >
//                   <option value="">Select Model</option>
//                   {models.map((model) => (
//                     <option key={model.model_id} value={model.model_id}>
//                       {model.model_name} ({model.model_code})
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="col-md-4">
//                 <label className="form-label fw-bold">Model Name</label>
//                 <input
//                   type="text"
//                   className="form-control"
//                   name="model_name"
//                   value={formData.model_name}
//                   readOnly
//                 />
//               </div>

//               <div className="col-md-4">
//                 <label className="form-label fw-bold">Model Code</label>
//                 <input
//                   type="text"
//                   className="form-control"
//                   name="model_code"
//                   value={formData.model_code}
//                   readOnly
//                 />
//               </div>

//               <div className="col-md-4">
//                 <label className="form-label fw-bold">Identifier</label>
//                 <input
//                   type="text"
//                   className="form-control"
//                   name="identifier"
//                   value={formData.identifier}
//                   onChange={handleInputChange}
//                   maxLength={8}
//                   placeholder="Enter 8-char identifier"
//                   required
//                 />
//               </div>

//               <div className="col-md-4">
//                 <label className="form-label fw-bold">Remarks</label>
//                 <input
//                   type="text"
//                   className="form-control"
//                   name="remarks"
//                   value={formData.remarks}
//                   onChange={handleInputChange}
//                   placeholder="Enter remarks"
//                 />
//               </div>

//               <div className="col-md-4 d-flex align-items-center">
//                 <div className="form-check mt-4">
//                   <input
//                     className="form-check-input"
//                     type="checkbox"
//                     name="is_active"
//                     id="is_active"
//                     checked={formData.is_active}
//                     onChange={handleInputChange}
//                   />
//                   <label className="form-check-label fw-bold" htmlFor="is_active">
//                     Active
//                   </label>
//                 </div>
//               </div>
//             </div>

//             <div className="mt-4 d-flex gap-2">
//               <button type="submit" className="btn btn-primary" disabled={loading}>
//                 {loading ? "Saving..." : editingId ? "Update" : "Save"}
//               </button>

//               <button
//                 type="button"
//                 className="btn btn-secondary"
//                 onClick={resetForm}
//               >
//                 Reset
//               </button>
//             </div>
//           </form>

//           <hr className="my-4" />

//           <div className="row g-3 mb-3">
//             <div className="col-md-4">
//               <input
//                 type="text"
//                 className="form-control"
//                 placeholder="Filter by Model Name"
//                 name="model_name"
//                 value={filters.model_name}
//                 onChange={handleFilterChange}
//               />
//             </div>

//             <div className="col-md-4">
//               <input
//                 type="text"
//                 className="form-control"
//                 placeholder="Filter by Model Code"
//                 name="model_code"
//                 value={filters.model_code}
//                 onChange={handleFilterChange}
//               />
//             </div>

//             <div className="col-md-4">
//               <input
//                 type="text"
//                 className="form-control"
//                 placeholder="Filter by Identifier"
//                 name="identifier"
//                 value={filters.identifier}
//                 onChange={handleFilterChange}
//               />
//             </div>
//           </div>

//           <div className="table-responsive">
//             <table className="table table-bordered table-hover align-middle">
//               <thead className="table-dark text-center">
//                 <tr>
//                   <th>S.No</th>
//                   <th>Model Name</th>
//                   <th>Model Code</th>
//                   <th>Identifier</th>
//                   <th>Remarks</th>
//                   <th>Active</th>
//                   <th style={{ minWidth: "140px" }}>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {tableLoading ? (
//                   <tr>
//                     <td colSpan="7" className="text-center">
//                       Loading...
//                     </td>
//                   </tr>
//                 ) : filteredData.length > 0 ? (
//                   filteredData.map((row, index) => (
//                     <tr key={row.id}>
//                       <td className="text-center">{index + 1}</td>
//                       <td>{row.model_name}</td>
//                       <td>{row.model_code}</td>
//                       <td>{row.identifier}</td>
//                       <td>{row.remarks || "-"}</td>
//                       <td className="text-center">
//                         {row.is_active ? "Yes" : "No"}
//                       </td>
//                       <td className="text-center">
//                         <button
//                           className="btn btn-sm btn-warning me-2"
//                           onClick={() => handleEdit(row)}
//                         >
//                           Edit
//                         </button>
//                         <button
//                           className="btn btn-sm btn-danger"
//                           onClick={() => handleDelete(row.id)}
//                         >
//                           Delete
//                         </button>
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan="7" className="text-center">
//                       No records found
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default VinIdentifierMaster;

import { useState, useMemo } from "react";
import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

const emptyForm = {
  model_id: "",
  model_name: "",
  model_code: "",
  identifier: "",
  remarks: "",
  is_active: true,
};

const VinIdentifierMaster = () => {
  const [filters, setFilters] = useState({
    model_name: "",
    model_code: "",
    identifier: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [errors, setErrors] = useState({});

  const queryClient = useQueryClient();

  /* =====================================================
     FETCH MODELS (FOR DROPDOWN)
  ===================================================== */
  const { data: models = [] } = useQuery({
    queryKey: ["models"],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/api/models`);
      return res.data?.data || res.data || [];
    },
  });

  /* =====================================================
     FETCH VIN IDENTIFIERS
  ===================================================== */
  const {
    data: allVinIdentifiers = [],
    isLoading: loading,
  } = useQuery({
    queryKey: ["vin-identifiers"],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE_URL}/api/vin-identifiers`);
      return res.data?.data || [];
    },
  });

  /* =====================================================
     SAVE MUTATION
  ===================================================== */
  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (isEditing) {
        return axios.put(
          `${API_BASE_URL}/api/vin-identifiers/${formData.id}`,
          payload
        );
      } else {
        return axios.post(`${API_BASE_URL}/api/vin-identifiers`, payload);
      }
    },

    onSuccess: () => {
      queryClient.invalidateQueries(["vin-identifiers"]);
      toast.success(
        isEditing
          ? "VIN identifier updated successfully"
          : "VIN identifier added successfully"
      );
      setShowModal(false);
      setFormData(emptyForm);
      setIsEditing(false);
      setErrors({});
    },

    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Failed to save VIN identifier"
      );
    },
  });

  /* =====================================================
     DELETE MUTATION
  ===================================================== */
  const deleteMutation = useMutation({
    mutationFn: async (id) =>
      axios.delete(`${API_BASE_URL}/api/vin-identifiers/${id}`),

    onSuccess: () => {
      queryClient.invalidateQueries(["vin-identifiers"]);
      toast.success("VIN identifier deleted successfully");
    },

    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Failed to delete VIN identifier"
      );
    },
  });

  /* =====================================================
     FILTER
  ===================================================== */
  const filteredVinIdentifiers = useMemo(() => {
    return allVinIdentifiers.filter(
      (row) =>
        row.model_name
          ?.toLowerCase()
          .includes(filters.model_name.toLowerCase()) &&
        row.model_code
          ?.toLowerCase()
          .includes(filters.model_code.toLowerCase()) &&
        row.identifier
          ?.toLowerCase()
          .includes(filters.identifier.toLowerCase())
    );
  }, [allVinIdentifiers, filters]);

  /* =====================================================
     HELPERS
  ===================================================== */
  const handleModelChange = (value) => {
    const selectedModel = models.find(
      (m) => String(m.model_id) === String(value)
    );

    setFormData((prev) => ({
      ...prev,
      model_id: selectedModel?.model_id || "",
      model_name: selectedModel?.model_name || "",
      model_code: selectedModel?.model_code || "",
    }));

    if (errors.model_id) {
      setErrors((prev) => ({ ...prev, model_id: "" }));
    }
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
      id: row.id,
      model_id: row.model_id,
      model_name: row.model_name,
      model_code: row.model_code,
      identifier: row.identifier,
      remarks: row.remarks || "",
      is_active: row.is_active,
    });
    setErrors({});
    setShowModal(true);
  };

  const handleView = (row) => {
    setViewData(row);
    setShowView(true);
  };

  const validateForm = () => {
    const newErrors = {};

    const identifier = formData.identifier?.trim().toUpperCase();
    const remarks = formData.remarks?.trim();

    if (!formData.model_id) {
      newErrors.model_id = "Model is required";
    }

    if (!identifier) {
      newErrors.identifier = "Identifier is required";
    }

    if (identifier && identifier.length !== 8) {
      newErrors.identifier = "Identifier must be exactly 8 characters";
    }

    if (remarks && remarks.length > 100) {
      newErrors.remarks = "Remarks must be less than 100 characters";
    }

    const duplicate = allVinIdentifiers.find(
      (row) =>
        String(row.model_id) === String(formData.model_id) &&
        row.identifier?.toLowerCase() === identifier?.toLowerCase() &&
        (!isEditing || row.id !== formData.id)
    );

    if (duplicate) {
      newErrors.identifier =
        "This identifier already exists for the selected model";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error(Object.values(newErrors)[0]);
      return false;
    }

    return true;
  };

  const handleSave = () => {
    const isValid = validateForm();

    if (!isValid) {
      return;
    }

    const payload = {
      model_id: formData.model_id,
      model_name: formData.model_name?.trim(),
      model_code: formData.model_code?.trim(),
      identifier: formData.identifier?.trim().toUpperCase(),
      remarks: formData.remarks?.trim() || null,
      is_active: formData.is_active,
    };

    saveMutation.mutate(payload);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this VIN identifier?")) return;
    deleteMutation.mutate(id);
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
            <h4 className="fw-bold mb-1">VIN Identifier Master</h4>
          </div>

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
              style={{ width: 160 }}
              value={filters.model_code}
              onChange={(e) =>
                setFilters({ ...filters, model_code: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Identifier"
              style={{ width: 160 }}
              value={filters.identifier}
              onChange={(e) =>
                setFilters({ ...filters, identifier: e.target.value.toUpperCase() })
              }
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({
                  model_name: "",
                  model_code: "",
                  identifier: "",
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
              Add VIN Identifier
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
              <th>Model Name</th>
              <th>Model Code</th>
              <th>Identifier</th>
              <th>Remarks</th>
              <th>Status</th>
              <th>Created At</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="8" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!loading &&
              filteredVinIdentifiers.map((row, i) => (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.model_name}</td>
                  <td>{row.model_code}</td>
                  <td>{row.identifier}</td>
                  <td>{row.remarks || "-"}</td>
                  <td>
                    <span
                      className={`badge ${
                        row.is_active ? "bg-success" : "bg-danger"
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
                      onClick={() => handleDelete(row.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}

            {!loading && filteredVinIdentifiers.length === 0 && (
              <tr>
                <td colSpan="8" className="text-center text-muted py-4">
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
          <div className="bg-white rounded-4 shadow p-3" style={{ width: 520 }}>
            <h5 className="mb-3">
              {isEditing ? "Edit VIN Identifier" : "Add VIN Identifier"}
            </h5>

            <div className="mb-3">
              <label className="form-label">Model</label>

              <select
                className={`form-control ${errors.model_id ? "is-invalid" : ""}`}
                value={formData.model_id}
                onChange={(e) => handleModelChange(e.target.value)}
              >
                <option value="">Select Model</option>
                {models.map((m) => (
                  <option key={m.model_id} value={m.model_id}>
                    {m.model_name} ({m.model_code})
                  </option>
                ))}
              </select>

              {errors.model_id && (
                <div className="invalid-feedback">{errors.model_id}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Model Name</label>
              <input
                className="form-control"
                value={formData.model_name}
                readOnly
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Model Code</label>
              <input
                className="form-control"
                value={formData.model_code}
                readOnly
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Identifier</label>
              <input
                className={`form-control ${errors.identifier ? "is-invalid" : ""}`}
                value={formData.identifier}
                maxLength={8}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    identifier: e.target.value.toUpperCase(),
                  })
                }
                placeholder="Enter 8 character identifier"
              />

              {errors.identifier && (
                <div className="invalid-feedback">{errors.identifier}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Remarks</label>
              <input
                className={`form-control ${errors.remarks ? "is-invalid" : ""}`}
                value={formData.remarks}
                onChange={(e) =>
                  setFormData({ ...formData, remarks: e.target.value })
                }
                placeholder="Enter remarks"
              />

              {errors.remarks && (
                <div className="invalid-feedback">{errors.remarks}</div>
              )}
            </div>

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

            <div className="d-flex justify-content-end gap-2">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowModal(false);
                  setErrors({});
                }}
              >
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleSave}>
                {saveMutation.isLoading ? "Saving..." : "Save"}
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
                VIN Identifier Details
              </h5>
            </div>

            <div style={{ padding: "20px" }}>
              <div className="d-flex flex-column gap-3">
                {Object.entries(viewData)
                  .filter(([k]) => k !== "id")
                  .map(([k, v]) => (
                    <div
                      key={k}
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
                          textTransform: "capitalize",
                        }}
                      >
                        {k === "is_active" ? "Status" : k.replace(/_/g, " ")}
                      </span>

                      <span
                        style={{
                          fontSize: "18px",
                          fontWeight: 500,
                          color: "#0f172a",
                        }}
                      >
                        {k === "is_active" ? (
                          <span
                            style={{
                              padding: "4px 10px",
                              borderRadius: "20px",
                              fontSize: "14px",
                              fontWeight: 600,
                              backgroundColor: v ? "#dcfce7" : "#fee2e2",
                              color: v ? "#166534" : "#991b1b",
                            }}
                          >
                            {v ? "Active" : "Inactive"}
                          </span>
                        ) : k === "created_at" || k === "updated_at" ? (
                          v ? new Date(v).toLocaleString() : "-"
                        ) : (
                          v ?? "-"
                        )}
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

export default VinIdentifierMaster;