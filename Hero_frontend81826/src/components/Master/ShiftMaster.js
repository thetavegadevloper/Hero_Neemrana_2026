
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, RotateCcw } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";

const emptyForm = {
  shift_no: "",
  shift_name: "",
  shift_start_time: "",
  shift_end_time: "",
  is_overnight: false,
  is_active: true,
};

/* ================= API ================= */

const fetchShifts = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/shifts`);
  return data;
};

const createShift = async (data) => {
  const res = await axios.post(`${API_BASE_URL}/api/shifts`, data);
  return res.data;
};

const updateShift = async (data) => {
  const res = await axios.put(
    `${API_BASE_URL}/api/shifts/${data.shift_id}`,
    data
  );
  return res.data;
};

const deleteShift = async (id) => {
  await axios.delete(`${API_BASE_URL}/api/shifts/${id}`);
};

const ShiftMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    shift_name: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);

  /* ================= FETCH ================= */

  const { data: shifts = [], isLoading } = useQuery({
    queryKey: ["shifts"],
    queryFn: fetchShifts,
  });

  /* ================= MUTATIONS ================= */

  const createMutation = useMutation({
    mutationFn: createShift,
    onSuccess: () => {
      queryClient.invalidateQueries(["shifts"]);
      setShowModal(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateShift,
    onSuccess: () => {
      queryClient.invalidateQueries(["shifts"]);
      setShowModal(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteShift,
    onSuccess: () => {
      queryClient.invalidateQueries(["shifts"]);
    },
  });

  /* ================= FILTER ================= */

  const filteredData = useMemo(() => {
    return shifts.filter((row) =>
      filters.shift_name
        ? row.shift_name
            ?.toLowerCase()
            .includes(filters.shift_name.toLowerCase())
        : true
    );
  }, [shifts, filters]);

  /* ================= HANDLERS ================= */

  const handleAdd = () => {
    setFormData(emptyForm);
    setIsEditing(false);
    setShowModal(true);
  };

  const handleEdit = (row) => {
    setFormData({
      ...row,
      shift_start_time: row.shift_start_time?.slice(0, 5),
      shift_end_time: row.shift_end_time?.slice(0, 5),
    });
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this shift?")) return;
    deleteMutation.mutate(id);
  };

  const handleSave = () => {
    if (!formData.shift_name) {
      alert("Shift Name required");
      return;
    }

    if (!formData.shift_start_time || !formData.shift_end_time) {
      alert("Shift time required");
      return;
    }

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
          <h4 className="fw-bold mb-1">Shift Master</h4>

          <div className="d-flex gap-2 flex-wrap align-items-center">

            <input
              className="form-control"
              placeholder="Search Shift"
              style={{ width: 180 }}
              value={filters.shift_name}
              onChange={(e) =>
                setFilters({ shift_name: e.target.value })
              }
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() => setFilters({ shift_name: "" })}
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={handleAdd}
            >
              <Plus size={14} />
              Add Shift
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
              <th>Shift No</th>
              <th>Shift Name</th>
              <th>Start Time</th>
              <th>End Time</th>
              <th>Overnight</th>
              <th>Status</th>
              <th>Created</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>

          <tbody>

            {isLoading && (
              <tr>
                <td colSpan="9" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading &&
              filteredData.map((row, i) => (
                <tr key={row.shift_id}>
                  <td>{i + 1}</td>
                  <td>{row.shift_no}</td>
                  <td>{row.shift_name}</td>
                  <td>{row.shift_start_time}</td>
                  <td>{row.shift_end_time}</td>

                  <td>
                    {row.is_overnight ? (
                      <span className="badge bg-warning text-dark">
                        Yes
                      </span>
                    ) : (
                      <span className="badge bg-light text-dark border">
                        No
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
                      onClick={() => handleDelete(row.shift_id)}
                    >
                      <Trash2 size={14} />
                    </button>

                  </td>
                </tr>
              ))}

            {!isLoading && filteredData.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center text-muted py-4">
                  No shifts found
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
            style={{ width: 420 }}
          >

            <h5 className="mb-3">
              {isEditing ? "Edit Shift" : "Add Shift"}
            </h5>

            <div className="mb-2">
              <label className="form-label">Shift No</label>
              <input
                type="number"
                className="form-control"
                value={formData.shift_no}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    shift_no: e.target.value,
                  })
                }
              />
            </div>

            <div className="mb-2">
              <label className="form-label">Shift Name</label>
              <input
                className="form-control"
                value={formData.shift_name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    shift_name: e.target.value,
                  })
                }
              />
            </div>

            <div className="mb-2">
              <label className="form-label">Start Time</label>
              <input
                type="time"
                className="form-control"
                value={formData.shift_start_time}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    shift_start_time: e.target.value,
                  })
                }
              />
            </div>

            <div className="mb-2">
              <label className="form-label">End Time</label>
              <input
                type="time"
                className="form-control"
                value={formData.shift_end_time}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    shift_end_time: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-check mt-2">
              <input
                className="form-check-input"
                type="checkbox"
                checked={formData.is_overnight}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    is_overnight: e.target.checked,
                  })
                }
              />
              <label className="form-check-label">
                Overnight Shift
              </label>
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
              <label className="form-check-label">Active</label>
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

export default ShiftMaster;