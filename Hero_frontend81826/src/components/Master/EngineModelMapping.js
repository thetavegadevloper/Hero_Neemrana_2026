import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Pencil, Trash2, Plus, RotateCcw } from "lucide-react";
import { toast } from "react-toastify";
import API_BASE_URL from "../../config";

const emptyForm = {
  model_id: "",
  model_code: "",
  model_name: "",
  no_of_characters: "",
  model_identifier: "",
  is_active: true,
  remarks: "",
};

const EngineModelMapping = () => {
  const [mappings, setMappings] = useState([]);
  const [models, setModels] = useState([]);

  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [filters, setFilters] = useState({
    model_code: "",
    model_name: "",
    no_of_characters: "",
    is_active: "",
  });

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isTableLoading, setIsTableLoading] = useState(false);

  /* ================= FETCH ================= */

  const fetchMappings = async () => {
    try {
      setIsTableLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/engine-model-mapping`);
      setMappings(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Error fetching engine model mappings:", error);
      toast.error("Failed to fetch engine model mappings");
    } finally {
      setIsTableLoading(false);
    }
  };

  const fetchModels = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/models`);
      setModels(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Error fetching model master:", error);
      toast.error("Failed to fetch model master");
    }
  };

  useEffect(() => {
    fetchMappings();
    fetchModels();
  }, []);

  /* ================= VALIDATION ================= */

  const validateForm = () => {
    const newErrors = {};

    if (!formData.model_id) {
      newErrors.model_id = "Model is required";
    }

    if (!formData.no_of_characters) {
      newErrors.no_of_characters = "No of characters is required";
    } else if (![10, 14].includes(Number(formData.no_of_characters))) {
      newErrors.no_of_characters = "Only 10 or 14 are allowed";
    }

    // const identifier = (formData.model_identifier || "").trim().toUpperCase();
    // if (!identifier) {
    //   newErrors.model_identifier = "Model identifier is required";
    // } else {
    //   const charCount = Number(formData.no_of_characters);

    //   if (charCount === 10 && identifier.length !== 3) {
    //     newErrors.model_identifier =
    //       "For 10 characters, identifier must be 3 characters";
    //   }

    //   if (charCount === 14 && identifier.length !== 6) {
    //     newErrors.model_identifier =
    //       "For 14 characters, identifier must be 6 characters";
    //   }
    // }

    const identifier = (formData.model_identifier || "").trim().toUpperCase();

if (!identifier) {
  newErrors.model_identifier = "Model identifier is required";
}

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error(Object.values(newErrors)[0]);
      return false;
    }

    return true;
  };

  /* ================= FORM HANDLERS ================= */

  const handleModelChange = (e) => {
    const selectedId = e.target.value;

    const selectedModel = models.find(
      (m) => String(m.model_id) === String(selectedId)
    );

    setFormData((prev) => ({
      ...prev,
      model_id: selectedId,
      model_code: selectedModel?.model_code || "",
      model_name: selectedModel?.model_name || "",
    }));

    setErrors((prev) => ({
      ...prev,
      model_id: "",
    }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    let finalValue = type === "checkbox" ? checked : value;

    if (name === "model_identifier") {
      finalValue = value.toUpperCase();
    }

    setFormData((prev) => ({
      ...prev,
      [name]: finalValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setErrors({});
    setEditingId(null);
    setShowModal(false);
  };

  /* ================= SUBMIT ================= */

  const handleSave = async () => {
    if (!validateForm()) return;

    const payload = {
      model_id: formData.model_id,
      model_code: formData.model_code,
      model_name: formData.model_name,
      no_of_characters: Number(formData.no_of_characters),
      model_identifier: formData.model_identifier.trim().toUpperCase(),
      is_active: formData.is_active,
      remarks: formData.remarks?.trim() || "",
    };

    try {
      setLoading(true);

      if (editingId) {
        await axios.put(
          `${API_BASE_URL}/api/engine-model-mapping/${editingId}`,
          payload
        );
        toast.success("Engine model mapping updated successfully");
      } else {
        await axios.post(`${API_BASE_URL}/api/engine-model-mapping`, payload);
        toast.success("Engine model mapping added successfully");
      }

      await fetchMappings();
      resetForm();
    } catch (error) {
      console.error("Save mapping error:", error);
      toast.error(
        error?.response?.data?.message || "Failed to save engine model mapping"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= EDIT ================= */

  const handleEdit = (row) => {
    setEditingId(row.id);
    setFormData({
      model_id: row.model_id || "",
      model_code: row.model_code || "",
      model_name: row.model_name || "",
      no_of_characters: row.no_of_characters || "",
      model_identifier: row.model_identifier || "",
      is_active: row.is_active ?? true,
      remarks: row.remarks || "",
    });
    setErrors({});
    setShowModal(true);
  };

  /* ================= DELETE ================= */

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this mapping?")) return;

    try {
      await axios.delete(`${API_BASE_URL}/api/engine-model-mapping/${id}`);
      toast.success("Engine model mapping deleted successfully");
      fetchMappings();
    } catch (error) {
      console.error("Delete mapping error:", error);
      toast.error(
        error?.response?.data?.message || "Failed to delete engine model mapping"
      );
    }
  };

  /* ================= FILTER ================= */

  const filteredMappings = useMemo(() => {
    return mappings.filter((item) => {
      const modelCodeMatch = (item.model_code || "")
        .toLowerCase()
        .includes(filters.model_code.toLowerCase());

      const modelNameMatch = (item.model_name || "")
        .toLowerCase()
        .includes(filters.model_name.toLowerCase());

      const noOfCharsMatch = filters.no_of_characters
        ? String(item.no_of_characters) === String(filters.no_of_characters)
        : true;

      const statusMatch =
        filters.is_active === ""
          ? true
          : String(item.is_active) === String(filters.is_active === "true");

      return modelCodeMatch && modelNameMatch && noOfCharsMatch && statusMatch;
    });
  }, [mappings, filters]);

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
          <h4 className="fw-bold mb-1">EIN Identifier Master  </h4>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              className="form-control"
              placeholder="Model Code"
              style={{ width: 150 }}
              value={filters.model_code}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  model_code: e.target.value,
                }))
              }
            />

            <input
              className="form-control"
              placeholder="Model Name"
              style={{ width: 180 }}
              value={filters.model_name}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  model_name: e.target.value,
                }))
              }
            />

            <select
              className="form-select"
              style={{ width: 160 }}
              value={filters.no_of_characters}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  no_of_characters: e.target.value,
                }))
              }
            >
              <option value="">No. of Characters</option>
              <option value="10">10</option>
              <option value="14">14</option>
            </select>

            <select
              className="form-select"
              style={{ width: 130 }}
              value={filters.is_active}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  is_active: e.target.value,
                }))
              }
            >
              <option value="">Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({
                  model_code: "",
                  model_name: "",
                  no_of_characters: "",
                  is_active: "",
                })
              }
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={() => {
                setFormData(emptyForm);
                setErrors({});
                setEditingId(null);
                setShowModal(true);
              }}
            >
              <Plus size={14} />
              Add Mapping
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
              <th>Model Code</th>
              <th>Model Name</th>
              <th>No. of Characters</th>
              <th>Model Identifier</th>
              <th>Status</th>
              <th>Remarks</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isTableLoading && (
              <tr>
                <td colSpan="8" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!isTableLoading &&
              filteredMappings.map((row, i) => (
                <tr key={row.id}>
                  <td>{i + 1}</td>
                  <td>{row.model_code}</td>
                  <td>{row.model_name}</td>
                  <td>{row.no_of_characters}</td>
                  <td>
                    <span className="badge bg-primary">
                      {row.model_identifier}
                    </span>
                  </td>
                  <td>
                    {row.is_active ? (
                      <span className="badge bg-success">Active</span>
                    ) : (
                      <span className="badge bg-secondary">Inactive</span>
                    )}
                  </td>
                  <td>{row.remarks || "-"}</td>
                  <td className="text-end">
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

            {!isTableLoading && filteredMappings.length === 0 && (
              <tr>
                <td colSpan="8" className="text-center text-muted py-4">
                  No engine model mappings found
                </td>
              </tr>
            )}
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
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
        >
          <div
            className="bg-white rounded-4 shadow p-4"
            style={{ width: 700, maxWidth: "95%" }}
          >
            <h5 className="mb-3">
              {editingId ? "Edit Engine Model Mapping" : "Add Engine Model Mapping"}
            </h5>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Model</label>
                <select
                  name="model_id"
                  className={`form-select ${errors.model_id ? "is-invalid" : ""}`}
                  value={formData.model_id}
                  onChange={handleModelChange}
                >
                  <option value="">Select Model</option>
                  {models.map((model) => (
                    <option key={model.model_id} value={model.model_id}>
                      {model.model_code} - {model.model_name}
                    </option>
                  ))}
                </select>
                {errors.model_id && (
                  <div className="invalid-feedback">{errors.model_id}</div>
                )}
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Model Code</label>
                <input
                  className="form-control"
                  value={formData.model_code}
                  readOnly
                />
              </div>

              <div className="col-md-3 mb-3">
                <label className="form-label">Model Name</label>
                <input
                  className="form-control"
                  value={formData.model_name}
                  readOnly
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">No of Characters</label>
                <select
                  name="no_of_characters"
                  className={`form-select ${
                    errors.no_of_characters ? "is-invalid" : ""
                  }`}
                  value={formData.no_of_characters}
                  onChange={handleChange}
                >
                  <option value="">Select</option>
                  <option value="10">10</option>
                  <option value="14">14</option>
                </select>
                {errors.no_of_characters && (
                  <div className="invalid-feedback">
                    {errors.no_of_characters}
                  </div>
                )}
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Model Identifier</label>
                <input
                  type="text"
                  name="model_identifier"
                  className={`form-control ${
                    errors.model_identifier ? "is-invalid" : ""
                  }`}
                  value={formData.model_identifier}
                  onChange={handleChange}
                  placeholder="Enter model identifier"
maxLength={20}
                />
                {errors.model_identifier && (
                  <div className="invalid-feedback">
                    {errors.model_identifier}
                  </div>
                )}
              </div>

              <div className="col-md-4 mb-3 d-flex align-items-end">
                <div className="form-check mt-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="is_active"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                  />
                  <label className="form-check-label" htmlFor="is_active">
                    Active
                  </label>
                </div>
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label">Remarks</label>
                <textarea
                  name="remarks"
                  className="form-control"
                  rows="3"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Enter remarks"
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <button className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleSave} disabled={loading}>
                {loading
                  ? editingId
                    ? "Updating..."
                    : "Saving..."
                  : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EngineModelMapping;