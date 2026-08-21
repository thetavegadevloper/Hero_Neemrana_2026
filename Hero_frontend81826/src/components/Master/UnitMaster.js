

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Plus, RotateCcw } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { toast } from "react-toastify";

const emptyForm = {
  plant_id: "",
  line_id: "",
  model_id: "",
  route_id: "",
  serial_no: "",
};

/* ================= API ================= */

const fetchUnits = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/units`);
  return data;
};

const fetchPlants = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/plants`);
  return data;
};

const fetchLines = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/lines`);
  return data;
};

const fetchModels = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/models`);
  return data;
};

const fetchRoutes = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/routes`);
  return data;
};

const UnitMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    plant_name: "",
    line_name: "",
    model_name: "",
    route_name: "",
    serial_no: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [showModal, setShowModal] = useState(false);
  const [errors, setErrors] = useState({});

  /* ================= FETCH ================= */

  const { data: units = [], isLoading } = useQuery({
    queryKey: ["units"],
    queryFn: fetchUnits,
  });

  const { data: plants = [] } = useQuery({
    queryKey: ["plants"],
    queryFn: fetchPlants,
  });

  const { data: lines = [] } = useQuery({
    queryKey: ["lines"],
    queryFn: fetchLines,
  });

  const { data: models = [] } = useQuery({
    queryKey: ["models"],
    queryFn: fetchModels,
  });

  const { data: routes = [] } = useQuery({
    queryKey: ["routes"],
    queryFn: fetchRoutes,
  });

  /* ================= LOOKUPS ================= */

  const getPlantName = (plantId) => {
    const plant = plants.find((p) => String(p.plant_id) === String(plantId));
    return plant?.plant_name || "-";
  };

  const getLineName = (lineId) => {
    const line = lines.find((l) => String(l.line_id) === String(lineId));
    return line?.line_name || "-";
  };

  const getModelName = (modelId) => {
    const model = models.find((m) => String(m.model_id) === String(modelId));
    return model?.model_name || "-";
  };

  const getRouteName = (routeId) => {
    const route = routes.find((r) => String(r.route_id) === String(routeId));
    return route?.route_name || `Version ${route?.route_version || "-"}`;
  };

  /* ================= CASCADING DROPDOWNS ================= */

  const filteredLines = useMemo(() => {
    if (!formData.plant_id) return [];
    return lines.filter(
      (line) => String(line.plant_id) === String(formData.plant_id)
    );
  }, [lines, formData.plant_id]);

  // ✅ Model is NOT dependent on line
  const filteredModels = useMemo(() => {
    return models;
  }, [models]);

  // ✅ Route depends on selected model
  const filteredRoutes = useMemo(() => {
    if (!formData.model_id) return [];
    return routes.filter(
      (route) => String(route.model_id) === String(formData.model_id)
    );
  }, [routes, formData.model_id]);

  /* ================= MUTATIONS ================= */

  const createMutation = useMutation({
    mutationFn: (newData) => axios.post(`${API_BASE_URL}/api/units`, newData),

    onSuccess: () => {
      queryClient.invalidateQueries(["units"]);
      toast.success("Unit created successfully");
      setShowModal(false);
      setFormData(emptyForm);
      setErrors({});
    },

    onError: (err) => {
      const message = err?.response?.data?.message || "Failed to create unit";
      toast.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => axios.delete(`${API_BASE_URL}/api/units/${id}`),

    onSuccess: () => {
      queryClient.invalidateQueries(["units"]);
      toast.success("Unit deleted successfully");
    },

    onError: () => {
      toast.error("Failed to delete unit");
    },
  });

  /* ================= VALIDATION ================= */

  const validateForm = () => {
    const newErrors = {};

    if (!formData.plant_id) newErrors.plant_id = "Plant is required";
    if (!formData.line_id) newErrors.line_id = "Line is required";
    if (!formData.model_id) newErrors.model_id = "Model is required";
    if (!formData.route_id) newErrors.route_id = "Route is required";
    if (!formData.serial_no?.trim()) newErrors.serial_no = "Serial No is required";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error(Object.values(newErrors)[0]);
      return false;
    }

    return true;
  };

  /* ================= FILTER ================= */

  const tableData = useMemo(() => {
    return units.map((row) => ({
      ...row,
      plant_name: getPlantName(row.plant_id),
      line_name: getLineName(row.line_id),
      model_name: getModelName(row.model_id),
      route_name: getRouteName(row.route_id),
    }));
  }, [units, plants, lines, models, routes]);

  const filteredData = useMemo(() => {
    return tableData.filter((row) =>
      Object.entries(filters).every(([key, val]) =>
        val
          ? String(row[key] || "")
              .toLowerCase()
              .includes(val.toLowerCase())
          : true
      )
    );
  }, [tableData, filters]);

  /* ================= HANDLERS ================= */

  const handleAdd = () => {
    setFormData(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this unit?")) return;
    deleteMutation.mutate(id);
  };

  const handleSave = () => {
  if (!validateForm()) return;

  createMutation.mutate({
    plant_id: formData.plant_id,
    line_id: formData.line_id,
    model_id: formData.model_id,
    route_id: formData.route_id,
    serial_no: formData.serial_no.trim(),
  });
};

  /* ================= UI ================= */

  return (
    <div className="container-fluid py-3">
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
          <h4 className="fw-bold mb-1">Unit Master</h4>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              className="form-control"
              placeholder="Plant"
              style={{ width: 140 }}
              value={filters.plant_name}
              onChange={(e) =>
                setFilters({ ...filters, plant_name: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Line"
              style={{ width: 140 }}
              value={filters.line_name}
              onChange={(e) =>
                setFilters({ ...filters, line_name: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Model"
              style={{ width: 140 }}
              value={filters.model_name}
              onChange={(e) =>
                setFilters({ ...filters, model_name: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Route"
              style={{ width: 140 }}
              value={filters.route_name}
              onChange={(e) =>
                setFilters({ ...filters, route_name: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Serial No"
              style={{ width: 160 }}
              value={filters.serial_no}
              onChange={(e) =>
                setFilters({ ...filters, serial_no: e.target.value })
              }
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({
                  plant_name: "",
                  line_name: "",
                  model_name: "",
                  route_name: "",
                  serial_no: "",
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
              Add Unit
            </button>
          </div>
        </div>
      </div>

      <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
        <table className="table table-bordered align-middle mb-0">
          <thead>
            <tr className="text-muted">
              <th>Sr</th>
              
              <th>Plant</th>
              <th>Line</th>
              <th>Model</th>
              <th>Route</th>
              <th>Serial No</th>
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
                <tr key={row.unit_id}>
                  <td>{i + 1}</td>
                
                  <td>{row.plant_name}</td>
                  <td>{row.line_name}</td>
                  <td>{row.model_name}</td>
                  <td>{row.route_name}</td>
                  <td>{row.serial_no}</td>
                  <td>
                    {row.created_at
                      ? new Date(row.created_at).toLocaleString()
                      : "-"}
                  </td>
                  <td className="text-end">
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDelete(row.unit_id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}

            {!isLoading && filteredData.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center text-muted py-4">
                  No units found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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
            style={{ width: 500 }}
          >
            <h5 className="mb-3">Add Unit</h5>

            <div className="mb-3">
              <label className="form-label">Plant</label>
              <select
                className={`form-select ${errors.plant_id ? "is-invalid" : ""}`}
                value={formData.plant_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    plant_id: e.target.value,
                    line_id: "",
                    model_id: "",
                    route_id: "",
                  })
                }
              >
                <option value="">Select Plant</option>
                {plants.map((plant) => (
                  <option key={plant.plant_id} value={plant.plant_id}>
                    {plant.plant_name}
                  </option>
                ))}
              </select>
              {errors.plant_id && (
                <div className="invalid-feedback">{errors.plant_id}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Line</label>
              <select
                className={`form-select ${errors.line_id ? "is-invalid" : ""}`}
                value={formData.line_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    line_id: e.target.value,
                  })
                }
                disabled={!formData.plant_id}
              >
                <option value="">Select Line</option>
                {filteredLines.map((line) => (
                  <option key={line.line_id} value={line.line_id}>
                    {line.line_name}
                  </option>
                ))}
              </select>
              {errors.line_id && (
                <div className="invalid-feedback">{errors.line_id}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Model</label>
              <select
                className={`form-select ${errors.model_id ? "is-invalid" : ""}`}
                value={formData.model_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    model_id: e.target.value,
                    route_id: "",
                  })
                }
              >
                <option value="">Select Model</option>
                {filteredModels.map((model) => (
                  <option key={model.model_id} value={model.model_id}>
                    {model.model_name}
                  </option>
                ))}
              </select>
              {errors.model_id && (
                <div className="invalid-feedback">{errors.model_id}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Route</label>
              <select
                className={`form-select ${errors.route_id ? "is-invalid" : ""}`}
                value={formData.route_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    route_id: e.target.value,
                  })
                }
                disabled={!formData.model_id}
              >
                <option value="">Select Route</option>
                {filteredRoutes.map((route) => (
                  <option key={route.route_id} value={route.route_id}>
                    {route.route_name || `Version ${route.route_version || "-"}`}
                  </option>
                ))}
              </select>
              {errors.route_id && (
                <div className="invalid-feedback">{errors.route_id}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Serial No</label>
              <input
                className={`form-control ${errors.serial_no ? "is-invalid" : ""}`}
                value={formData.serial_no}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    serial_no: e.target.value,
                  })
                }
              />
              {errors.serial_no && (
                <div className="invalid-feedback">{errors.serial_no}</div>
              )}
            </div>

            <div className="d-flex justify-content-end gap-2 mt-3">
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
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnitMaster;