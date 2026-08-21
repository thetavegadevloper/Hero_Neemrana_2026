import { useState, useMemo } from "react";
import axios from "axios";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  RotateCcw
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import API_BASE_URL from "../../config";
import { toast } from "react-toastify";

const API_URL = `${API_BASE_URL}/api/operations`;
const STAGE_API = `${API_BASE_URL}/api/stages`;


const emptyForm = {
  operation_code: "",
  operation_name: "",
  operation_type: "",
  process_type: "",
  is_ctq: false,
  qgate_stage_id: "",
  is_active: true,
};

const ProcessMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    operation_code: "",
    operation_name: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [errors, setErrors] = useState({});

  /* ================= FETCH OPERATIONS ================= */
  const { data: operations = [] } = useQuery({
    queryKey: ["operations"],
    queryFn: async () => {
      const res = await axios.get(API_URL);
      return res.data;
    },
  });

  /* ================= FETCH STAGES ================= */
  const { data: stages = [] } = useQuery({
    queryKey: ["stages"],
    queryFn: async () => {
      const res = await axios.get(STAGE_API);
      return res.data;
    },
  });

  /* ================= FILTER ================= */
  const filteredOperations = useMemo(() => {
    return operations.filter(
      (p) =>
        p.operation_code
          ?.toLowerCase()
          .includes(filters.operation_code.toLowerCase()) &&
        p.operation_name
          ?.toLowerCase()
          .includes(filters.operation_name.toLowerCase())
    );
  }, [operations, filters]);

  /* ================= SAVE ================= */
  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (isEditing) {
        return axios.put(`${API_URL}/${formData.operation_id}`, payload);
      } else {
        return axios.post(API_URL, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["operations"]);
      setShowModal(false);
    },
  });

  /* ================= DELETE ================= */
  const deleteMutation = useMutation({
    mutationFn: async (id) =>
      axios.delete(`${API_URL}/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["operations"]);
    },
  });


  const validateForm = () => {
  const newErrors = {};

  const code = formData.operation_code?.trim();
  const name = formData.operation_name?.trim();
  const type = formData.operation_type;
  const processType = formData.process_type;
  const stage = formData.qgate_stage_id;

  /* ================= REQUIRED ================= */

  if (!code) newErrors.operation_code = "Operation Code is required";

  if (!name) newErrors.operation_name = "Operation Name is required";

  if (!type) newErrors.operation_type = "Operation Type is required";

  if (type === "PROCESS" && !processType)
    newErrors.process_type = "Process Type is required";

  if (!stage) newErrors.qgate_stage_id = "Stage is required";

  /* ================= MIN LENGTH ================= */

  if (code && code.length < 2)
    newErrors.operation_code = "Operation Code must be at least 2 characters";

  if (name && name.length < 3)
    newErrors.operation_name = "Operation Name must be at least 3 characters";

  /* ================= DUPLICATE CHECK ================= */

  const duplicate = operations.find(
    (o) =>
      o.operation_code?.toLowerCase() === code?.toLowerCase() &&
      (!isEditing || o.operation_id !== formData.operation_id)
  );

  if (duplicate) newErrors.operation_code = "Operation Code already exists";

  setErrors(newErrors);

  if (Object.keys(newErrors).length > 0) {
    toast.error(Object.values(newErrors)[0]);
    return false;
  }

  return true;
};
  /* ================= HANDLERS ================= */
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

const handleSave = () => {
  const isValid = validateForm();

  if (!isValid) return;

  const payload = {
    operation_code: formData.operation_code.trim(),
    operation_name: formData.operation_name.trim(),
    operation_type: formData.operation_type,
    process_type:
      formData.operation_type === "PROCESS"
        ? formData.process_type
        : null,
    is_ctq: formData.is_ctq,
    qgate_stage_id: formData.qgate_stage_id || null,
    is_active: formData.is_active,
  };

  saveMutation.mutate(payload);
};

  const handleDelete = (id) => {
    if (window.confirm("Delete this operation?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleView = (row) => {
    setViewData(row);
    setShowView(true);
  };

  return (
    <div className="container-fluid py-3">

      {/* HEADER */}
      <div className="card shadow-sm rounded-4 mb-2 mx-2"
         style={{
          borderLeft: "5px solid #dc3545",
          borderTop: 0,
          borderRight: 0,
          borderBottom: 0,
        }}>
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
          <h4 className="fw-bold mb-1">Operation Master</h4>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              className="form-control"
              placeholder="Operation Code"
              style={{ width: 160 }}
              value={filters.operation_code}
              onChange={(e) =>
                setFilters({ ...filters, operation_code: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Operation Name"
              style={{ width: 180 }}
              value={filters.operation_name}
              onChange={(e) =>
                setFilters({ ...filters, operation_name: e.target.value })
              }
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({ operation_code: "", operation_name: "" })
              }
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={handleAdd}
            >
              <Plus size={14} />
              Add Operation
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
        <table className="table table-bordered align-middle mb-0">
          <thead className="border-bottom">
            <tr className="text-muted">
              <th>Sr</th>
              <th>Op Code</th>
              <th>Name</th>
              <th>Type</th>
              <th>Process Type</th>
              <th>CTQ</th>
              <th>QGate Stage</th>
              <th>Status</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOperations.map((row, i) => (
              <tr key={row.operation_id}>
                <td>{i + 1}</td>
                <td>{row.operation_code}</td>
                <td>{row.operation_name}</td>
                <td>{row.operation_type}</td>
                <td>{row.process_type || "-"}</td>
                <td>{row.is_ctq ? "Yes" : "No"}</td>
                <td>
                  {
                    stages.find(s => s.stage_id === row.qgate_stage_id)?.stage_no || "-"
                  }
                </td>
                <td>{row.is_active ? "Active" : "Inactive"}</td>
                <td className="text-end">
                  <button className="btn btn-outline-secondary btn-sm me-2"
                    onClick={() => handleView(row)}>
                    <Eye size={14} />
                  </button>
                  <button className="btn btn-outline-primary btn-sm me-2"
                    onClick={() => handleEdit(row)}>
                    <Pencil size={14} />
                  </button>
                  <button className="btn btn-outline-danger btn-sm"
                    onClick={() => handleDelete(row.operation_id)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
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
          Operation Details
        </h5>
      </div>

      {/* ===== BODY ===== */}
      <div style={{ padding: "20px" }}>
        <div className="d-flex flex-column gap-3">

          {/* Operation Code */}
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
                fontSize: "14px",
                color: "#64748b",
                fontWeight: 600,
              }}
            >
              Operation Code
            </span>

            <span
              style={{
                fontSize: "15px",
                fontWeight: 500,
                color: "#0f172a",
              }}
            >
              {viewData.operation_code ?? "-"}
            </span>
          </div>

          {/* Operation Name */}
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
                fontSize: "14px",
                color: "#64748b",
                fontWeight: 600,
              }}
            >
              Operation Name
            </span>

            <span
              style={{
                fontSize: "15px",
                fontWeight: 500,
                color: "#0f172a",
              }}
            >
              {viewData.operation_name ?? "-"}
            </span>
          </div>

          {/* Operation Type */}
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
                fontSize: "14px",
                color: "#64748b",
                fontWeight: 600,
              }}
            >
              Operation Type
            </span>

            <span
              style={{
                fontSize: "15px",
                fontWeight: 500,
                color: "#0f172a",
              }}
            >
              {viewData.operation_type ?? "-"}
            </span>
          </div>

          {/* Process Type */}
          {viewData.operation_type === "PROCESS" && (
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
                  fontSize: "14px",
                  color: "#64748b",
                  fontWeight: 600,
                }}
              >
                Process Type
              </span>

              <span
                style={{
                  fontSize: "15px",
                  fontWeight: 500,
                  color: "#0f172a",
                }}
              >
                {viewData.process_type || "-"}
              </span>
            </div>
          )}

          {/* CTQ */}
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
                fontSize: "14px",
                color: "#64748b",
                fontWeight: 600,
              }}
            >
              CTQ
            </span>

            <span
              style={{
                fontSize: "15px",
                fontWeight: 500,
                color: "#0f172a",
              }}
            >
              {viewData.is_ctq ? "Yes" : "No"}
            </span>
          </div>

          {/* QGate Stage */}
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
                fontSize: "14px",
                color: "#64748b",
                fontWeight: 600,
              }}
            >
              QGate Stage
            </span>

            <span
              style={{
                fontSize: "15px",
                fontWeight: 500,
                color: "#0f172a",
              }}
            >
              {
                stages.find(
                  (s) => s.stage_id === viewData.qgate_stage_id
                )?.stage_no || "-"
              }
            </span>
          </div>

          {/* Status */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontSize: "14px",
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
                fontSize: "12px",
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

          {/* Created At */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontSize: "14px",
                color: "#64748b",
                fontWeight: 600,
              }}
            >
              Created At
            </span>

            <span
              style={{
                fontSize: "15px",
                fontWeight: 500,
                color: "#0f172a",
              }}
            >
              {viewData.created_at
                ? new Date(viewData.created_at).toLocaleString()
                : "-"}
            </span>
          </div>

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
      {/* ADD / EDIT MODAL */}
{showModal && (
  <div style={modalStyle}>
    <div className="bg-white rounded-4 shadow p-4" style={{ width: 520 }}>
      <h5 className="mb-4">
        {isEditing ? "Edit Operation" : "Add Operation"}
      </h5>

      {/* Operation Code */}
      <div className="mb-3">
        <label className="form-label fw-semibold">
          Operation Code <span className="text-danger">*</span>
        </label>
       <input
  className={`form-control ${errors.operation_code ? "is-invalid" : ""}`}
  placeholder="Enter Operation Code"
  disabled={isEditing}
  value={formData.operation_code}
  onChange={(e) =>
    setFormData({ ...formData, operation_code: e.target.value })
  }
/>

{errors.operation_code && (
  <div className="invalid-feedback">{errors.operation_code}</div>
)}
      </div>

      {/* Operation Name */}
      <div className="mb-3">
        <label className="form-label fw-semibold">
          Operation Name <span className="text-danger">*</span>
        </label>
        <input
  className={`form-control ${errors.operation_name ? "is-invalid" : ""}`}
  placeholder="Enter Operation Name"
  value={formData.operation_name}
  onChange={(e) =>
    setFormData({ ...formData, operation_name: e.target.value })
  }
/>

{errors.operation_name && (
  <div className="invalid-feedback">{errors.operation_name}</div>
)}  
      </div>

      {/* Operation Type */}
      <div className="mb-3">
        <label className="form-label fw-semibold">
          Operation Type <span className="text-danger">*</span>
        </label>
        <select
          className="form-select"
          value={formData.operation_type}
          onChange={(e) =>
            setFormData({ ...formData, operation_type: e.target.value })
            
          }
          
        >
          {errors.operation_type && (
  <div className="invalid-feedback">{errors.operation_type}</div>
)}
          <option value="">Select Operation Type</option>
          <option value="PART_SCAN">Part Scan</option>
          <option value="PROCESS">Process</option>
          <option value="POKA_YOKE">Pokayoke</option>
        </select>
      </div>

      {/* Process Type */}
      {/* {formData.operation_type === "PROCESS" && (
        <div className="mb-3">
          <label className="form-label fw-semibold">
            Process Type <span className="text-danger">*</span>
          </label>
          <select
            className="form-select"
            value={formData.process_type || ""}
            onChange={(e) =>
              setFormData({ ...formData, process_type: e.target.value })
            }
          >
            {errors.process_type && (
  <div className="invalid-feedback">{errors.process_type}</div>
)}
            <option value="">Select Process Type</option>
            <option value="DC_TOOL">DC TOOL</option>
            <option value="LEAK_TEST">LEAK TEST</option>
            <option value="OIL_TEST">OIL FILLING</option>
            <option value="VISION">VISION</option>
            <option value="MANUAL">MANUAL</option>
          </select>
        </div>
      )} */}

       {/* Process Type */}
{formData.operation_type === "PROCESS" && (
  <div className="mb-3">
    <label className="form-label fw-semibold">
      Process Type <span className="text-danger">*</span>
    </label>

    <select
      className={`form-select ${errors.process_type ? "is-invalid" : ""}`}
      value={formData.process_type || ""}
      onChange={(e) =>
        setFormData({ ...formData, process_type: e.target.value })
      }
    >
      <option value="">Select Process Type</option>
      <option value="DC_TOOL">DC TOOL</option>
      <option value="BATTERY_TOOL">BATTERY TOOL</option>
      <option value="LEAK_TEST">LEAK TEST</option>
      <option value="OIL_TEST">OIL FILLING</option>
    </select>

    {errors.process_type && (
      <div className="invalid-feedback">{errors.process_type}</div>
    )}
  </div>
)}

      {/* Stage Dropdown */}
      <div className="mb-3">
        <label className="form-label fw-semibold">
          Stage <span className="text-danger">*</span>
        </label>
        <select
          className="form-select"
          value={formData.qgate_stage_id || ""}
          onChange={(e) =>
            setFormData({ ...formData, qgate_stage_id: e.target.value })
          }
        >
          {errors.qgate_stage_id && (
  <div className="invalid-feedback">{errors.qgate_stage_id}</div>
)}
          <option value="">Select Stage</option>
          {stages
  .filter(stage => stage.stage_type !== "UNRESERVED")
  .map(stage => (
    <option key={stage.stage_id} value={stage.stage_id}>
      {stage.stage_name}
    </option>
))}
        </select>
      </div>

      {/* CTQ */}
      <div className="form-check mb-2">
        <input
          className="form-check-input"
          type="checkbox"
          checked={formData.is_ctq}
          onChange={(e) =>
            setFormData({ ...formData, is_ctq: e.target.checked })
          }
        />
        <label className="form-check-label fw-semibold">
          Is CTQ (Critical To Quality)
        </label>
      </div>

      {/* Active */}
      <div className="form-check mb-4">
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

      {/* Buttons */}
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
          Save
        </button>
      </div>
    </div>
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

export default ProcessMaster;
