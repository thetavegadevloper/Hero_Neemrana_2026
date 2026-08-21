import { useMemo, useState } from "react";
import axios from "axios";
import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import API_BASE_URL from "../../config";
import { toast } from "react-toastify";


const TAG_API = `${API_BASE_URL}/api/masterplc-tags`;
const STAGE_API = `${API_BASE_URL}/api/stages`;
const MQTT_API = `${API_BASE_URL}/api/mqtt-signal`;

const emptyForm = {
  stage_id: "",
  logical_name: "",
  register_address: "",
  bit_position: "",
  adr_length: "",
  data_type: "",
  scaling_factor: "",
  offset_: "",
  read_mode: "",
  active: true,
};

const PLCTagMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    logical_name: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [errors, setErrors] = useState({});


  const DATA_TYPES = [
    "BOOL",
    "INT",
    "DINT",
    "FLOAT",
    "DOUBLE",
    "STRING",
  ];

  /* ================= FETCH ================= */

  const { data: tags = [] } = useQuery({
    queryKey: ["plc-tags"],
    queryFn: async () => {
      const res = await axios.get(TAG_API);

      console.log("API Response:", res.data); // Debug once

      return Array.isArray(res.data)
        ? res.data
        : res.data.data || [];
    },
  });
  const { data: mqttSignals = [] } = useQuery({
    queryKey: ["mqtt-signals"],
    queryFn: async () => {
      const res = await axios.get(MQTT_API);

      return Array.isArray(res.data)
        ? res.data
        : res.data.data || [];
    },
  });

  const stageLogicalNames = useMemo(() => {
    if (!formData.stage_id) return [];

    return mqttSignals.filter(
      (s) =>
        s.stage_id === formData.stage_id &&
        s.active === true
    );
  }, [mqttSignals, formData.stage_id]);

  const { data: stages = [] } = useQuery({
    queryKey: ["stages"],
    queryFn: async () => {
      const res = await axios.get(STAGE_API);
      return res.data || [];
    },
  });

  /* ================= FILTER ================= */

  const filteredTags = useMemo(() => {
    return tags.filter((t) =>
      t.logical_name
        ?.toLowerCase()
        .includes(filters.logical_name.toLowerCase())
    );
  }, [tags, filters]);

  const getStageName = (id) => {
    const stage = stages.find((s) => s.stage_id === id);
    if (!stage) return "Unknown";
    return `${stage.stage_no} - ${stage.stage_name}`;
  };


  const ViewItem = ({ label, value }) => (
    <div className="col-6">
      <div className="border rounded-3 p-2 bg-light">
        <small className="text-muted">{label}</small>
        <div className="fw-semibold">
          {value !== null && value !== "" ? value : "-"}
        </div>
      </div>
    </div>
  );

  /* ================= MUTATIONS ================= */

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (isEditing) {
        return axios.put(`${TAG_API}/${formData.tag_id}`, payload);
      }
      return axios.post(TAG_API, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plc-tags"] });

      toast.success(
        isEditing ? "Tag updated successfully" : "Tag added successfully"
      );

      setShowModal(false);
      setFormData(emptyForm);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => axios.delete(`${TAG_API}/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plc-tags"] });
      toast.success("Tag deleted successfully");
    },
  });

  /* ================= CRUD ================= */

  const handleAdd = () => {
    setIsEditing(false);
    setFormData(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const handleEdit = (row) => {
    setIsEditing(true);
    setFormData({ ...row });
    setErrors({});
    setShowModal(true);
  };

  const handleSave = () => {
    const newErrors = {};

    if (!formData.stage_id) newErrors.stage_id = "Stage required";

    if (!formData.logical_name)
      newErrors.logical_name = "Logical Name required";

    if (!formData.register_address.trim())
      newErrors.register_address = "Register required";

    if (!formData.data_type)
      newErrors.data_type = "Data Type required";

    if (formData.bit_position && isNaN(formData.bit_position))
      newErrors.bit_position = "Must be numeric";

    if (formData.adr_length && Number(formData.adr_length) <= 0)
      newErrors.adr_length = "Must be > 0";

    if (formData.scaling_factor && isNaN(formData.scaling_factor))
      newErrors.scaling_factor = "Invalid number";

    if (formData.offset_ && isNaN(formData.offset_))
      newErrors.offset_ = "Invalid number";

    // Duplicate check
    // Duplicate check (Stage + Logical Name must be unique)
    const exists = tags.some((t) => {
      return (
        String(t.stage_id) === String(formData.stage_id) &&
        t.logical_name?.trim().toLowerCase() ===
        formData.logical_name?.trim().toLowerCase() &&
        (!isEditing || t.tag_id !== formData.tag_id)
      );
    });

    if (exists) {
      newErrors.logical_name =
        "This logical name already exists for the selected stage";
    }
    if (exists) {
      newErrors.logical_name = "Already exists for this stage";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    const payload = {
      ...formData,
      bit_position: formData.bit_position || null,
      adr_length: formData.adr_length || 1,
      scaling_factor: formData.scaling_factor || null,
      offset_: formData.offset_ || null,
    };

    saveMutation.mutate(payload);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this tag?")) return;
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
      <div className="card shadow-sm rounded-4 mb-3 mx-2"
        style={{
          borderLeft: "5px solid #dc3545",
          borderTop: 0,
          borderRight: 0,
          borderBottom: 0,
        }}>
        <div className="card-body d-flex justify-content-between align-items-center">
          <h4 className="fw-bold mb-0">PLC Tag Master</h4>

          <div className="d-flex gap-2 align-items-center">
            <input
              className="form-control"
              placeholder="Filter Logical Name"
              style={{ width: 200 }}
              value={filters.logical_name}
              onChange={(e) =>
                setFilters({ ...filters, logical_name: e.target.value })
              }
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() => setFilters({ logical_name: "" })}
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={handleAdd}
            >
              <Plus size={14} />
              Add Tag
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
              <th>Stage</th>
              <th>Logical Name</th>
              <th>Register</th>
              <th>Data Type</th>
              <th>Active</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTags.map((row, i) => (
              <tr key={row.tag_id}>
                <td>{i + 1}</td>
                <td>{getStageName(row.stage_id)}</td>
                <td>{row.logical_name}</td>
                <td>{row.register_address}</td>
                <td>{row.data_type}</td>
                <td>
                  <span className={`badge ${row.active ? "bg-success" : "bg-secondary"}`}>
                    {row.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="text-end">
                  <button className="btn btn-outline-secondary btn-sm me-2" onClick={() => handleView(row)}>
                    <Eye size={14} />
                  </button>
                  <button className="btn btn-outline-primary btn-sm me-2" onClick={() => handleEdit(row)}>
                    <Pencil size={14} />
                  </button>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(row.tag_id)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}

            {filteredTags.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center text-muted py-4">
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ADD / EDIT MODAL */}
      {/* ADD / EDIT MODAL */}
      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div style={modalStyle}>
          <div
            className="bg-white rounded-4 shadow p-4"
            style={{
              width: 750,
              maxHeight: "85vh",
              overflowY: "auto",
            }}
          >
            <h5 className="mb-3 fw-bold">
              {isEditing ? "Edit PLC Tag" : "Add PLC Tag"}
            </h5>

            <div className="row g-3">

              {/* Stage */}
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Stage *</label>
                <select
                  className={`form-control form-control-sm ${errors.stage_id ? "is-invalid" : ""
                    }`}
                  value={formData.stage_id}
                  onChange={(e) => {
                    const stageId = e.target.value;

                    // reset logical name when stage changes
                    setFormData((prev) => ({
                      ...prev,
                      stage_id: stageId,
                      logical_name: "",
                    }));

                    // clear errors
                    setErrors((prev) => ({
                      ...prev,
                      stage_id: "",
                      logical_name: "",
                    }));
                  }}
                >
                  <option value="">Select Stage</option>
                  {stages
                    .filter((s) => s.stage_type !== "UNRESERVED")
                    .map((s) => (
                      <option key={s.stage_id} value={s.stage_id}>
                        Stage {s.stage_no} - {s.stage_name}
                      </option>
                    ))}
                </select>

                {errors.stage_id && (
                  <div className="invalid-feedback">{errors.stage_id}</div>
                )}
                {errors.stage_id && (
                  <div className="invalid-feedback">{errors.stage_id}</div>
                )}
              </div>

              {/* Logical Name */}
              <div className="col-md-6">
                <label className="form-label small fw-semibold">
                  Logical Name *
                </label>
                <select
                  className={`form-control form-control-sm ${errors.logical_name ? "is-invalid" : ""
                    }`}
                  value={formData.logical_name}
                  onChange={(e) => {
                    const value = e.target.value;

                    // update form
                    setFormData((prev) => ({
                      ...prev,
                      logical_name: value,
                    }));

                    // duplicate check (stage + logical_name)
                    const exists = tags.some((t) => {
                      return (
                        String(t.stage_id) === String(formData.stage_id) &&
                        t.logical_name?.trim().toLowerCase() ===
                        value.trim().toLowerCase() &&
                        (!isEditing || t.tag_id !== formData.tag_id)
                      );
                    });

                    // set error
                    setErrors((prev) => ({
                      ...prev,
                      logical_name: exists
                        ? "Already exists for this stage"
                        : "",
                    }));
                  }}
                  disabled={!formData.stage_id}
                >
                  <option value="">Select Logical Name</option>

                  {stageLogicalNames.map((signal) => {
                    const exists = tags.some(
                      (t) =>
                        String(t.stage_id) === String(formData.stage_id) &&
                        t.logical_name?.toLowerCase() ===
                        signal.logical_name.toLowerCase()
                    );

                    return (
                      <option
                        key={signal.mqtt_signal_id}
                        value={signal.logical_name}
                        disabled={exists && !isEditing} // 🚀 prevent duplicate selection
                      >
                        {signal.logical_name} {exists ? " (Used)" : ""}
                      </option>
                    );
                  })}
                </select>

                {errors.logical_name && (
                  <div className="invalid-feedback">
                    {errors.logical_name}
                  </div>
                )}
                {errors.logical_name && (
                  <div className="invalid-feedback">{errors.logical_name}</div>
                )}
              </div>

              {[
                { name: "register_address", label: "Register Address *" },
                { name: "bit_position", label: "Bit Position" },
                { name: "adr_length", label: "Address Length" },

                { name: "scaling_factor", label: "Scaling Factor" },
                { name: "offset_", label: "Offset" },
             
              ].map((field) => (
                <div key={field.name} className="col-md-6">
                  <label className="form-label small fw-semibold">
                    {field.label}
                  </label>

                  <input
                    className={`form-control form-control-sm ${errors[field.name] ? "is-invalid" : ""
                      }`}
                    value={formData[field.name] || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [field.name]: e.target.value,
                      })
                    }
                  />

                  {errors[field.name] && (
                    <div className="invalid-feedback">
                      {errors[field.name]}
                    </div>
                  )}
                </div>


              ))}

              <div className="col-md-6">
  <label className="form-label small fw-semibold">
    Read Mode
  </label>

  <select
    className="form-control form-control-sm"
    value={formData.read_mode}
    onChange={(e) =>
      setFormData({
        ...formData,
        read_mode: e.target.value,
      })
    }
  >
    <option value="">Select Read Mode</option>
    <option value="Read">Read</option>
    <option value="Write">Write</option>
  </select>
</div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">
                  Data Type *
                </label>

                <select
                  className={`form-control form-control-sm ${errors.data_type ? "is-invalid" : ""
                    }`}
                  value={formData.data_type}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      data_type: e.target.value,
                    });

                    // ✅ clear error on change
                    setErrors((prev) => ({
                      ...prev,
                      data_type: "",
                    }));
                  }}
                >
                  <option value="">Select Data Type</option>
                  {DATA_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

                {errors.data_type && (
                  <div className="invalid-feedback">{errors.data_type}</div>
                )}
              </div>


              {/* Active */}
              <div className="col-md-6 d-flex align-items-center">
                <div className="form-check mt-4">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={formData.active}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        active: e.target.checked,
                      })
                    }
                  />
                  <label className="form-check-label small fw-semibold">
                    Active
                  </label>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button className="btn btn-danger btn-sm" onClick={handleSave}>
                Save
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
              width: "auto",
              minWidth: 500,
              maxWidth: 700,
              maxHeight: 450,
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
              <h5 style={{ margin: 0, fontWeight: 600, color: "#1e293b" }}>
                PLC Tag Details
              </h5>
            </div>

            {/* BODY */}
            <div style={{ padding: "20px", overflowY: "auto" }}>
              {(() => {
                const data = [
                  { label: "Stage", value: getStageName(viewData.stage_id) },
                  { label: "Logical Name", value: viewData.logical_name },
                  { label: "Register", value: viewData.register_address },
                  { label: "Bit Position", value: viewData.bit_position },
                  { label: "Address Length", value: viewData.adr_length },
                  { label: "Data Type", value: viewData.data_type },
                  { label: "Scaling", value: viewData.scaling_factor },
                  { label: "Offset", value: viewData.offset_ },
                  { label: "Read Mode", value: viewData.read_mode },
                  { label: "Active", value: viewData.active ? "Yes" : "No" },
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
                        <span style={{ fontSize: 14, color: "#64748b", fontWeight: 600 }}>
                          {item.label}
                        </span>

                        <span style={{ fontSize: 15, fontWeight: 500, color: "#0f172a" }}>
                          {item.value || "-"}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* FOOTER */}
            <div style={{ padding: "14px 20px", borderTop: "1px solid #f1f5f9", textAlign: "right" }}>
              <button
                className="btn btn-outline-secondary btn-sm px-4"
                onClick={() => setShowView(false)}
                style={{ borderRadius: 8 }}
              >
                Close
              </button>
            </div>
          </div>

          <style>
            {`
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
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

export default PLCTagMaster;