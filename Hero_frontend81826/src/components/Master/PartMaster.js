import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, RotateCcw } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { toast } from "react-toastify";

const emptyForm = {
  part_no: "",
  part_name: "",
  trace_type: "SERIAL",
  is_active: true,
};

/* ================= API ================= */

const fetchParts = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/parts`);
  return data;
};

const PartMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    part_no: "",
    part_name: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
const [errors, setErrors] = useState({});
  /* ================= FETCH ================= */

  const { data: parts = [], isLoading } = useQuery({
    queryKey: ["parts"],
    queryFn: fetchParts,
  });

  /* ================= MUTATIONS ================= */

const createMutation = useMutation({
  mutationFn: (newData) =>
    axios.post(`${API_BASE_URL}/api/parts`, newData),

  onSuccess: () => {
    queryClient.invalidateQueries(["parts"]);
    toast.success("Part created successfully");
    setShowModal(false);
    setErrors({});
  },

  onError: (err) => {
    if (err?.response?.data?.detail?.includes("duplicate")) {
      setErrors({
        part_no: "Part code already exists",
      });
      toast.error("Part code already exists");
    } else {
      toast.error("Failed to create part");
    }
  },
});

const updateMutation = useMutation({
  mutationFn: (updatedData) =>
    axios.put(
      `${API_BASE_URL}/api/parts/${updatedData.part_id}`,
      updatedData
    ),

  onSuccess: () => {
    queryClient.invalidateQueries(["parts"]);
    toast.success("Part updated successfully");
    setShowModal(false);
  },

  onError: () => {
    toast.error("Failed to update part");
  },
});



const deleteMutation = useMutation({
  mutationFn: (id) =>
    axios.delete(`${API_BASE_URL}/api/parts/${id}`),

  onSuccess: () => {
    queryClient.invalidateQueries(["parts"]);
    toast.success("Part deleted successfully");
  },

  onError: () => {
    toast.error("Failed to delete part");
  },
});


  const validateForm = () => {
  const newErrors = {};

  // if (!formData.part_no?.trim()) {
  //   newErrors.part_no = "Part Code is required";
  // }

  if (!formData.part_name?.trim()) {
    newErrors.part_name = "Part Name is required";
  }

  if (!formData.trace_type) {
    newErrors.trace_type = "Trace Type is required";
  }

  setErrors(newErrors);

  if (Object.keys(newErrors).length > 0) {
    toast.error(Object.values(newErrors)[0]);
    return false;
  }

  return true;
};



  /* ================= FILTER ================= */

  const filteredData = useMemo(() => {
    return parts.filter((row) =>
      Object.entries(filters).every(([key, val]) =>
        val
          ? String(row[key] || "")
              .toLowerCase()
              .includes(val.toLowerCase())
          : true
      )
    );
  }, [parts, filters]);

  /* ================= HANDLERS ================= */

const handleAdd = () => {
  setFormData(emptyForm);
  setErrors({});
  setIsEditing(false);
  setShowModal(true);
};

  const handleEdit = (row) => {
    setFormData(row);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this part?")) return;
    deleteMutation.mutate(id);
  };

const handleSave = () => {
  const isValid = validateForm();

  if (!isValid) return;

  if (isEditing) {
    updateMutation.mutate(formData);
  } else {
    createMutation.mutate(formData);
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
          <h4 className="fw-bold mb-1">Part Master</h4>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              className="form-control"
              placeholder="Part code"
              style={{ width: 150 }}
              value={filters.part_no}
              onChange={(e) =>
                setFilters({ ...filters, part_no: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Part Name"
              style={{ width: 180 }}
              value={filters.part_name}
              onChange={(e) =>
                setFilters({ ...filters, part_name: e.target.value })
              }
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({ part_no: "", part_name: "" })
              }
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={handleAdd}
            >
              <Plus size={14} />
              Add Part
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
              <th>Part Code</th>
              <th>Part Name</th>
              <th>Trace Type</th>
              <th>Status</th>
              <th>Created</th>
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
              filteredData.map((row, i) => (
                <tr key={row.part_id}>
                  <td>{i + 1}</td>
                  <td>{row.part_no}</td>
                  <td>{row.part_name}</td>
                  <td>
  <span
    className={`badge ${
      row.trace_type === "SERIAL"
        ? "bg-primary"
        : row.trace_type === "BATCH"
        ? "bg-warning text-dark"
        : "bg-secondary"
    }`}
  >
    {row.trace_type}
  </span>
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
                  <td>
                    {new Date(row.created_at).toLocaleString()}
                  </td>
                  <td className="text-end">
                    <button
                      className="btn btn-outline-primary btn-sm me-2"
                      onClick={() => handleEdit(row)}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() =>
                        handleDelete(row.part_id)
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}

            {!isLoading && filteredData.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center text-muted py-4">
                  No parts found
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
            style={{ width: 450 }}
          >
            <h5 className="mb-3">
              {isEditing ? "Edit Part" : "Add Part"}
            </h5>
<div className="mb-3">
  <label className="form-label">Part Code</label>

  <input
  className="form-control"
  value={formData.part_no}
  onChange={(e) =>
    setFormData({
      ...formData,
      part_no: e.target.value,
    })
  }
  disabled={isEditing}
/>
</div>

          <div className="mb-3">
  <label className="form-label">Part Name</label>

  <input
    className={`form-control ${errors.part_name ? "is-invalid" : ""}`}
    value={formData.part_name}
    onChange={(e) =>
      setFormData({
        ...formData,
        part_name: e.target.value,
      })
    }
  />

  {errors.part_name && (
    <div className="invalid-feedback">{errors.part_name}</div>
  )}
</div>

           <div className="mb-3">
  <label className="form-label">Trace Type</label>

  <select
    className={`form-select ${errors.trace_type ? "is-invalid" : ""}`}
    value={formData.trace_type}
    onChange={(e) =>
      setFormData({
        ...formData,
        trace_type: e.target.value,
      })
    }
  >
    <option value="SERIAL">SERIAL</option>
    <option value="BATCH">BATCH</option>
  </select>

  {errors.trace_type && (
    <div className="invalid-feedback">{errors.trace_type}</div>
  )}
</div>

            <div className="form-check mt-2">
  <input
    className="form-check-input"
    type="checkbox"
    checked={formData.is_active}
    onChange={(e) =>
      setFormData({
        ...formData,
        is_active: e.target.checked,
      })
    }
  />
  <label className="form-check-label">
    Active
  </label>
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
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartMaster;

