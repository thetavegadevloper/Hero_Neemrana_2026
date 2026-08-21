import { useState, useEffect, useMemo } from "react";
import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

const emptyForm = {
  line_code: "",
  line_name: "",
  plant_id: "",
  pitch_mm: "",
  is_active: true,
};

const LineMaster = () => {
  // const [allLines, setAllLines] = useState([]);
  // const [plants, setPlants] = useState([]);
  // const [loading, setLoading] = useState(false);

  const [filters, setFilters] = useState({
    line_code: "",
    line_name: "",
    plant_id: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [errors, setErrors] = useState({});

  /* =====================================================
     FETCH PLANTS (FOR DROPDOWN)
  ===================================================== */
const { data: plants = [] } = useQuery({
  queryKey: ["plants"],
  queryFn: async () => {
    const res = await axios.get(`${API_BASE_URL}/api/plants`);
    return res.data;
  },
});


  /* =====================================================
     FETCH LINES
  ===================================================== */
const {
  data: allLines = [],
  isLoading: loading,
  refetch,
} = useQuery({
  queryKey: ["lines"],
  queryFn: async () => {
    const res = await axios.get(`${API_BASE_URL}/api/lines`);
    return res.data;
  },
});

const queryClient = useQueryClient();


const saveMutation = useMutation({
  mutationFn: async (payload) => {
    if (isEditing) {
      return axios.put(
        `${API_BASE_URL}/api/lines/${formData.line_id}`,
        payload
      );
    } else {
      return axios.post(`${API_BASE_URL}/api/lines`, payload);
    }
  },

  onSuccess: () => {
    queryClient.invalidateQueries(["lines"]);

    toast.success(
      isEditing
        ? "Line updated successfully"
        : "Line added successfully"
    );

    setShowModal(false);
  },

  onError: () => {
    toast.error("Failed to save line");
  }
});


  /* =====================================================
     FILTER
  ===================================================== */
  const filteredLines = useMemo(() => {
    return allLines.filter(
      (l) =>
        l.line_code
          ?.toLowerCase()
          .includes(filters.line_code.toLowerCase()) &&
        l.line_name
          ?.toLowerCase()
          .includes(filters.line_name.toLowerCase()) &&
        (filters.plant_id
          ? String(l.plant_id) === filters.plant_id
          : true)
    );
  }, [allLines, filters]);

  /* =====================================================
     HELPERS
  ===================================================== */
  const getPlantName = (plant_id) => {
    return plants.find((p) => p.plant_id === plant_id)?.plant_name || "-";
  };

  /* =====================================================
     HANDLERS
  ===================================================== */
  const handleAdd = () => {
    setIsEditing(false);
    setFormData(emptyForm);
    setShowModal(true);
  };

  const handleEdit = (row) => {
    setIsEditing(true);
    setFormData(row);
    setShowModal(true);
  };

  const handleView = (row) => {
    setViewData(row);
    setShowView(true);
  };

  /* =====================================================
     POST / PUT
  ===================================================== */
// const handleSave = async () => {
//   try {
//     const payload = {
//       ...formData,
//       pitch_mm: Number(formData.pitch_mm),
//     };

//     if (isEditing) {
//       await axios.put(
//         `${API_BASE_URL}/api/lines/${formData.line_id}`,
//         payload
//       );
//     } else {
//       await axios.post(
//         `${API_BASE_URL}/api/lines`,
//         payload
//       );
//     }

//     setShowModal(false);
//     fetchLines();
//   } catch (err) {
//     console.error("Save failed", err.response?.data || err);
//     alert("Failed to save line");
//   }
// };


const validateForm = () => {
  const newErrors = {};

  const lineCode = formData.line_code?.trim();
  const lineName = formData.line_name?.trim();
  const pitch = formData.pitch_mm;

  /* =========================
     REQUIRED VALIDATION
  ========================= */

  if (!formData.plant_id) {
    newErrors.plant_id = "Plant is required";
  }

  if (!lineCode) {
    newErrors.line_code = "Line Code is required";
  }

  if (!lineName) {
    newErrors.line_name = "Line Name is required";
  }

  if (!pitch) {
    newErrors.pitch_mm = "Pitch (sec) is required";
  }

  /* =========================
     MIN LENGTH VALIDATION
  ========================= */

  if (lineCode && lineCode.length < 3) {
    newErrors.line_code = "Line Code must be at least 3 characters";
  }

  if (lineName && lineName.length < 3) {
    newErrors.line_name = "Line Name must be at least 3 characters";
  }

  /* =========================
     NUMERIC VALIDATION
  ========================= */

  if (pitch && isNaN(pitch)) {
    newErrors.pitch_mm = "Pitch must be a number";
  }

  /* =========================
     DUPLICATE LINE CODE CHECK
  ========================= */

  const duplicate = allLines.find(
    (l) =>
      l.line_code?.toLowerCase() === lineCode?.toLowerCase() &&
      (!isEditing || l.line_id !== formData.line_id)
  );

  if (duplicate) {
    newErrors.line_code = "Line Code already exists";
  }

  setErrors(newErrors);

if (Object.keys(newErrors).length > 0) {
  toast.error(Object.values(newErrors)[0]);
  return false;
}

return true;
};


const handleSave = () => {
const validationErrors = validateForm();
 if (!validationErrors) {
    const firstError = Object.values(errors)[0];
    toast.error(firstError || "Please fix validation errors");
    return;
  }

  const payload = {
    ...formData,
    line_code: formData.line_code.trim(),
    line_name: formData.line_name.trim(),
    pitch_mm: Number(formData.pitch_mm),
  };

  saveMutation.mutate(payload);
};


const deleteMutation = useMutation({
  mutationFn: async (id) =>
    axios.delete(`${API_BASE_URL}/api/lines/${id}`),

  onSuccess: () => {
    queryClient.invalidateQueries(["lines"]);
    toast.success("Line deleted successfully");
  },

  onError: () => {
    toast.error("Failed to delete line");
  }
});


const handleDelete = (line_id) => {
  if (!window.confirm("Delete this line?")) return;
  deleteMutation.mutate(line_id);
  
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
          <h4 className="fw-bold mb-1">Line Master</h4>
        
        </div>

        <div className="d-flex gap-2 flex-wrap align-items-center">
          <input
            className="form-control"
            placeholder="Line Code"
            style={{ width: 160 }}
            value={filters.line_code}
            onChange={(e) =>
              setFilters({ ...filters, line_code: e.target.value })
            }
          />

          <input
            className="form-control"
            placeholder="Line Name"
            style={{ width: 180 }}
            value={filters.line_name}
            onChange={(e) =>
              setFilters({ ...filters, line_name: e.target.value })
            }
          />

          <select
            className="form-control"
            style={{ width: 180 }}
            value={filters.plant_id}
            onChange={(e) =>
              setFilters({ ...filters, plant_id: e.target.value })
            }
          >
            <option value="">All Plants</option>
            {plants.map((p) => (
              <option key={p.plant_id} value={p.plant_id}>
                {p.plant_name}
              </option>
            ))}
          </select>

          <button
            className="btn btn-sm"
            style={{ background: "#d3e7f3" }}
            onClick={() =>
              setFilters({ line_code: "", line_name: "", plant_id: "" })
            }
          >
            <RotateCcw size={14} />
          </button>

          <button
            className="btn btn-danger btn-sm d-flex align-items-center gap-1"
            onClick={handleAdd}
          >
            <Plus size={14} />
            Add Line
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
            <th>Line Code</th>
            <th>Line Name</th>
            <th>Plant</th>
            <th>Pitch (sec)</th>
<th>Status</th>
<th>Created At</th>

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
            filteredLines.map((row, i) => (
              <tr key={row.line_id}>
                <td>{i + 1}</td>
                <td>{row.line_code}</td>
                <td>{row.line_name}</td>
                <td>{getPlantName(row.plant_id)}</td>
                <td>{row.pitch_mm}</td>
<td>
  <span className={`badge ${row.is_active ? "bg-success" : "bg-danger"}`}>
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
                    onClick={() => handleDelete(row.line_id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}

          {!loading && filteredLines.length === 0 && (
            <tr>
              <td colSpan="9" className="text-center text-muted py-4">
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
        <div className="bg-white rounded-4 shadow p-3" style={{ width: 480 }}>
          <h5 className="mb-3">{isEditing ? "Edit Line" : "Add Line"}</h5>

         <div className="mb-3">
  <label className="form-label">Plant</label>

  <select
    className={`form-control ${errors.plant_id ? "is-invalid" : ""}`}
    value={formData.plant_id}
    onChange={(e) =>
      setFormData({ ...formData, plant_id: e.target.value })
    }
  >
    <option value="">Select Plant</option>
    {plants.map((p) => (
      <option key={p.plant_id} value={p.plant_id}>
        {p.plant_name}
      </option>
    ))}
  </select>

  {errors.plant_id && (
    <div className="invalid-feedback">{errors.plant_id}</div>
  )}
</div>

{[
  { k: "line_code", l: "Line Code" },
  { k: "line_name", l: "Line Name" },
  { k: "pitch_mm", l: "Pitch (sec)" },
].map(({ k, l }) => (
  <div className="mb-3" key={k}>
    <label className="form-label">{l}</label>

    <input
      className={`form-control ${errors[k] ? "is-invalid" : ""}`}
      value={formData[k]}
      onChange={(e) =>
        setFormData({ ...formData, [k]: e.target.value })
      }
    />

    {errors[k] && (
      <div className="invalid-feedback">{errors[k]}</div>
    )}
  </div>
))}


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
      {/* ===== HEADER ===== */}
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
          Line Details
        </h5>
      </div>

      {/* ===== BODY ===== */}
      <div style={{ padding: "20px" }}>
        <div className="d-flex flex-column gap-3">
          {Object.entries(viewData)
            .filter(([k]) => k !== "line_id")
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
                {/* ===== LABEL ===== */}
                <span
                  style={{
                    fontSize: "16px",
                    color: "#64748b",
                    fontWeight: 600,
                    textTransform: "capitalize",
                  }}
                >
                  {k === "plant_id"
                    ? "Plant Name"
                    : k === "is_active"
                    ? "Status"
                    : k.replace(/_/g, " ")}
                </span>

                {/* ===== VALUE ===== */}
                <span
                  style={{
                    fontSize: "18px",
                    fontWeight: 500,
                    color: "#0f172a",
                  }}
                >
                  {k === "plant_id" ? (
                    getPlantName(v)
                  ) : k === "is_active" ? (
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
                  ) : (
                    v ?? "-"
                  )}
                </span>
              </div>
            ))}
        </div>

        {/* ===== FOOTER ===== */}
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

export default LineMaster;
