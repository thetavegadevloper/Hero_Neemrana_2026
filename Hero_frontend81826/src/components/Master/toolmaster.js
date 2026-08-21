//   import { useState, useMemo } from "react";
//   import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
//   import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
//   import axios from "axios";
//   import API_BASE_URL from "../../config";
//   import { toast } from "react-toastify";

//   const emptyForm = {
//     tool_code: "",
//     tool_type: "",
//     make: "",
//     model: "",
//     protocol: "",
//     ip_address: "",
//     is_active: true,
//   };

//   const fetchTools = async () => {
//     const { data } = await axios.get(`${API_BASE_URL}/api/tools`);
//     return data;
//   };

//   const ToolMaster = () => {
//     const queryClient = useQueryClient();

//     const [filters, setFilters] = useState({
//       tool_code: "",
//       tool_type: "",
//     });

//     const [formData, setFormData] = useState(emptyForm);
//     const [isEditing, setIsEditing] = useState(false);
//     const [showModal, setShowModal] = useState(false);
//     const [showView, setShowView] = useState(false);
//     const [viewData, setViewData] = useState(null);
//     const [errors, setErrors] = useState({});

//     /* ================= FETCH ================= */
//     const { data = [], isLoading, isError } = useQuery({
//       queryKey: ["tools"],
//       queryFn: fetchTools,
//     });

//     /* ================= MUTATIONS ================= */
// const createMutation = useMutation({
//   mutationFn: (newData) =>
//     axios.post(`${API_BASE_URL}/api/tools`, newData),

//   onSuccess: () => {
//     queryClient.invalidateQueries(["tools"]);
//     setShowModal(false);
//     toast.success("Tool added successfully");
//   },
// });

//   const updateMutation = useMutation({
//   mutationFn: (updatedData) =>
//     axios.put(
//       `${API_BASE_URL}/api/tools/${updatedData.tool_id}`,
//       updatedData
//     ),

//   onSuccess: () => {
//     queryClient.invalidateQueries(["tools"]);
//     setShowModal(false);
//     toast.success("Tool updated successfully");
//   },
// });

//    const deleteMutation = useMutation({
//   mutationFn: (id) =>
//     axios.delete(`${API_BASE_URL}/api/tools/${id}`),

//   onSuccess: () => {
//     queryClient.invalidateQueries(["tools"]);
//     toast.success("Tool deleted successfully");
//   },
// });

//     /* ================= FILTER ================= */
//     const filteredData = useMemo(() => {
//       return data.filter((row) =>
//         Object.entries(filters).every(([key, val]) =>
//           val
//             ? String(row[key] || "")
//                 .toLowerCase()
//                 .includes(val.toLowerCase())
//             : true
//         )
//       );
//     }, [data, filters]);

//     /* ================= HANDLERS ================= */
//     const handleAdd = () => {
//       setFormData(emptyForm);
//       setIsEditing(false);
//       setShowModal(true);
//     };

//     const handleEdit = (row) => {
//       setFormData(row);
//       setIsEditing(true);
//       setShowModal(true);
//     };

//     const handleDelete = (id) => {
//       if (!window.confirm("Delete this tool?")) return;
//       deleteMutation.mutate(id);
//     };


//     const validateForm = () => {
//   const newErrors = {};

//   const toolCode = formData.tool_code?.trim();
//   const toolType = formData.tool_type?.trim();
//   const make = formData.make?.trim();
//   const model = formData.model?.trim();
//   const protocol = formData.protocol?.trim();
//   const ip = formData.ip_address?.trim();

//   /* REQUIRED VALIDATIONS */

//   if (!toolCode) newErrors.tool_code = "Tool Code is required";

//   if (!toolType) newErrors.tool_type = "Tool Type is required";

//   if (!make) newErrors.make = "Make is required";

//   if (!model) newErrors.model = "Model is required";

//   if (!protocol) newErrors.protocol = "Protocol is required";

//   if (!ip) newErrors.ip_address = "IP Address is required";

//   /* IP FORMAT VALIDATION */

//   const ipRegex =
//     /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

//   if (ip && !ipRegex.test(ip)) {
//     newErrors.ip_address = "Invalid IP address format";
//   }

//   /* DUPLICATE TOOL CODE */

//   const duplicate = data.find(
//     (t) =>
//       t.tool_code?.toLowerCase() === toolCode?.toLowerCase() &&
//       t.tool_id !== formData.tool_id
//   );

//   if (duplicate) {
//     newErrors.tool_code = "Tool code already exists";
//   }

//   setErrors(newErrors);

//   return Object.keys(newErrors).length === 0;
// };


//    const handleSave = () => {

//   if (!validateForm()) return;

//   if (isEditing) {
//     updateMutation.mutate(formData);
//   } else {
//     createMutation.mutate(formData);
//   }
// };

//     /* ================= UI ================= */
//     return (
//       <div className="container-fluid py-3">
//         {/* HEADER */}
//         <div
//           className="card shadow-sm rounded-4 mb-2 mx-2"
//                           style={{
//           borderLeft: "5px solid #dc3545",
//           borderTop: 0,
//           borderRight: 0,
//           borderBottom: 0,
//         }}
//         >
//           <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//             <h4 className="fw-bold mb-1">Tool Master</h4>

//             <div className="d-flex gap-2 flex-wrap align-items-center">
//               <input
//                 className="form-control"
//                 placeholder="Tool Code"
//                 style={{ width: 160 }}
//                 value={filters.tool_code}
//                 onChange={(e) =>
//                   setFilters({ ...filters, tool_code: e.target.value })
//                 }
//               />

//               <input
//                 className="form-control"
//                 placeholder="Tool Type"
//                 style={{ width: 160 }}
//                 value={filters.tool_type}
//                 onChange={(e) =>
//                   setFilters({ ...filters, tool_type: e.target.value })
//                 }
//               />

//               <button
//                 className="btn btn-sm"
//                 style={{ background: "#d3e7f3" }}
//                 onClick={() =>
//                   setFilters({
//                     tool_code: "",
//                     tool_type: "",
//                   })
//                 }
//               >
//                 <RotateCcw size={14} />
//               </button>

//               <button
//                 className="btn btn-danger btn-sm d-flex align-items-center gap-1"
//                 onClick={handleAdd}
//               >
//                 <Plus size={14} />
//                 Add Tool
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* TABLE */}
//         <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//           <table className="table table-bordered align-middle mb-0">
//             <thead>
//               <tr className="text-muted">
//                 <th>Sr</th>
//                 <th>Tool Code</th>
//                 <th>Type</th>
//                 <th>Make</th>
//                 <th>Model</th>
//                 <th>Protocol</th>
//                 <th>IP</th>
//                 <th>Status</th>
//                 <th className="text-end">Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {isLoading && (
//                 <tr>
//                   <td colSpan="9" className="text-center py-4">
//                     Loading...
//                   </td>
//                 </tr>
//               )}

//               {isError && (
//                 <tr>
//                   <td colSpan="9" className="text-center text-danger">
//                     Error loading tools
//                   </td>
//                 </tr>
//               )}

//               {!isLoading &&
//                 filteredData.map((row, i) => (
//                   <tr key={row.tool_id}>
//                     <td>{i + 1}</td>
//                     <td>{row.tool_code}</td>
//                     <td>{row.tool_type}</td>
//                     <td>{row.make}</td>
//                     <td>{row.model}</td>
//                     <td>{row.protocol}</td>
//                     <td>{row.ip_address}</td>
//                     <td>
//                       {row.is_active ? (
//                         <span className="badge bg-success">
//                           Active
//                         </span>
//                       ) : (
//                         <span className="badge bg-secondary">
//                           Inactive
//                         </span>
//                       )}
//                     </td>
//                     <td className="text-end">
//                       <button
//                         className="btn btn-outline-secondary btn-sm me-2"
//                         onClick={() => {
//                           setViewData(row);
//                           setShowView(true);
//                         }}
//                       >
//                         <Eye size={14} />
//                       </button>
//                       <button
//                         className="btn btn-outline-primary btn-sm me-2"
//                         onClick={() => handleEdit(row)}
//                       >
//                         <Pencil size={14} />
//                       </button>
//                       <button
//                         className="btn btn-outline-danger btn-sm"
//                         onClick={() =>
//                           handleDelete(row.tool_id)
//                         }
//                       >
//                         <Trash2 size={14} />
//                       </button>
//                     </td>
//                   </tr>
//                 ))}

//               {!isLoading && filteredData.length === 0 && (
//                 <tr>
//                   <td colSpan="9" className="text-center text-muted py-4">
//                     No tools found
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* ADD / EDIT MODAL */}
//         {showModal && (
//           <div
//             style={{
//               position: "fixed",
//               inset: 0,
//               background: "rgba(0,0,0,0.5)",
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               zIndex: 1050,
//             }}
//           >
//             <div className="bg-white rounded-4 shadow p-4" style={{ width: 450 }}>
//               <h5 className="mb-3">
//                 {isEditing ? "Edit Tool" : "Add Tool"}
//               </h5>

//               {[
//                 "tool_code",
//                 "tool_type",
//                 "make",
//                 "model",
//                 "protocol",
//                 "ip_address",
//               ].map((key) => (
//                 <div className="mb-2" key={key}>
//                   <label className="form-label">
//                     {key.replace("_", " ")}
//                   </label>
//                   <input
//                     className="form-control"
//                     value={formData[key]}
//                     onChange={(e) =>
//                       setFormData({
//                         ...formData,
//                         [key]: e.target.value,
//                       })
//                     }
//                   />
//                   {errors[key] && (
//   <div className="text-danger small">{errors[key]}</div>
// )}
//                 </div>
//               ))}

//               <div className="form-check mt-2">
//                 <input
//                   className="form-check-input"
//                   type="checkbox"
//                   checked={formData.is_active}
//                   onChange={(e) =>
//                     setFormData({
//                       ...formData,
//                       is_active: e.target.checked,
//                     })
//                   }
//                 />
//                 <label className="form-check-label">
//                   Active
//                 </label>
//               </div>

//               <div className="d-flex justify-content-end gap-2 mt-3">
//                 <button
//                   className="btn btn-secondary"
//                   onClick={() => setShowModal(false)}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   className="btn btn-danger"
//                   onClick={handleSave}
//                 >
//                   Save
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* VIEW MODAL */}
//        {showView && viewData && (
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
//         minWidth: 420,
//         maxWidth: 600,
//         borderRadius: 16,
//         background: "#ffffff",
//         boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
//         overflow: "hidden",
//         animation: "fadeInScale 0.2s ease-out",
//         display: "flex",
//         flexDirection: "column",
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
//           Tool Details
//         </h5>
//       </div>

//       {/* BODY */}
//       <div style={{ padding: 20 }}>
//         <div
//           style={{
//             display: "grid",
//             gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
//             gap: "14px 24px",
//           }}
//         >
//           {Object.entries(viewData)
//             .filter(([k]) => k !== "tool_id")
//             .map(([k, v]) => (
//               <div
//                 key={k}
//                 style={{
//                   display: "flex",
//                   justifyContent: "space-between",
//                   borderBottom: "1px solid #f1f5f9",
//                   paddingBottom: 6,
//                 }}
//               >
//                 <span
//                   style={{
//                     fontSize: 14,
//                     color: "#64748b",
//                     fontWeight: 600,
//                     textTransform: "capitalize",
//                   }}
//                 >
//                   {k.replace("_", " ")}
//                 </span>

//                 <span
//                   style={{
//                     fontSize: 15,
//                     fontWeight: 500,
//                     color: "#0f172a",
//                   }}
//                 >
//                   {String(v)}
//                 </span>
//               </div>
//             ))}
//         </div>
//       </div>

//       {/* FOOTER */}
//       <div
//         style={{
//           padding: "14px 20px",
//           borderTop: "1px solid #f1f5f9",
//           textAlign: "right",
//         }}
//       >
//         <button
//           className="btn btn-outline-secondary btn-sm px-4"
//           onClick={() => setShowView(false)}
//         >
//           Close
//         </button>
//       </div>
//     </div>
//   </div>
// )}
//       </div>
//     );
//   };

//   export default ToolMaster;



import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, RotateCcw, Eye } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { toast } from "react-toastify";

const TOOL_TYPE_OPTIONS = [
  { value: "DC_TOOL", label: "DC TOOL" },
  { value: "BATTERY_TOOL", label: "BATTERY TOOL" },
  { value: "LEAK_TEST", label: "LEAK TEST" },
  { value: "OIL_TEST", label: "OIL FILLING" },

];

const emptyForm = {
  tool_code: "",
  tool_type: "",
  make: "",
  model: "",
  protocol: "",
  ip_address: "",
  is_active: true,
};

const fetchTools = async () => {
  const { data } = await axios.get(`${API_BASE_URL}/api/tools`);
  return data;
};

const ToolMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    tool_code: "",
    tool_type: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [errors, setErrors] = useState({});

  /* ================= FETCH ================= */
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["tools"],
    queryFn: fetchTools,
  });

  /* ================= MUTATIONS ================= */
  const createMutation = useMutation({
    mutationFn: (newData) => axios.post(`${API_BASE_URL}/api/tools`, newData),

    onSuccess: () => {
      queryClient.invalidateQueries(["tools"]);
      setShowModal(false);
      toast.success("Tool added successfully");
    },

    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to add tool");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (updatedData) =>
      axios.put(`${API_BASE_URL}/api/tools/${updatedData.tool_id}`, updatedData),

    onSuccess: () => {
      queryClient.invalidateQueries(["tools"]);
      setShowModal(false);
      toast.success("Tool updated successfully");
    },

    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to update tool");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => axios.delete(`${API_BASE_URL}/api/tools/${id}`),

    onSuccess: () => {
      queryClient.invalidateQueries(["tools"]);
      toast.success("Tool deleted successfully");
    },

    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to delete tool");
    },
  });

  /* ================= FILTER ================= */
  const filteredData = useMemo(() => {
    return data.filter((row) => {
      const codeMatch = filters.tool_code
        ? String(row.tool_code || "")
            .toLowerCase()
            .includes(filters.tool_code.toLowerCase())
        : true;

      const typeMatch = filters.tool_type
        ? row.tool_type === filters.tool_type
        : true;

      return codeMatch && typeMatch;
    });
  }, [data, filters]);

  /* ================= HANDLERS ================= */
  const handleAdd = () => {
    setFormData(emptyForm);
    setErrors({});
    setIsEditing(false);
    setShowModal(true);
  };

  const handleEdit = (row) => {
    setFormData({
      tool_id: row.tool_id,
      tool_code: row.tool_code || "",
      tool_type: row.tool_type || "",
      make: row.make || "",
      model: row.model || "",
      protocol: row.protocol || "",
      ip_address: row.ip_address || "",
      is_active: row.is_active ?? true,
    });

    setErrors({});
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this tool?")) return;
    deleteMutation.mutate(id);
  };

  const validateForm = () => {
    const newErrors = {};

    const toolCode = formData.tool_code?.trim();
    const toolType = formData.tool_type?.trim();
    const make = formData.make?.trim();
    const model = formData.model?.trim();
    const protocol = formData.protocol?.trim();
    const ip = formData.ip_address?.trim();

    if (!toolCode) newErrors.tool_code = "Tool Code is required";

    if (!toolType) newErrors.tool_type = "Tool Type is required";

    if (!make) newErrors.make = "Make is required";

    if (!model) newErrors.model = "Model is required";

    if (!protocol) newErrors.protocol = "Protocol is required";

    if (!ip) newErrors.ip_address = "IP Address is required";

    const validToolType = TOOL_TYPE_OPTIONS.some(
      (option) => option.value === toolType
    );

    if (toolType && !validToolType) {
      newErrors.tool_type = "Invalid Tool Type selected";
    }

    const ipRegex =
      /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

    if (ip && !ipRegex.test(ip)) {
      newErrors.ip_address = "Invalid IP address format";
    }

    const duplicate = data.find(
      (t) =>
        t.tool_code?.toLowerCase() === toolCode?.toLowerCase() &&
        t.tool_id !== formData.tool_id
    );

    if (duplicate) {
      newErrors.tool_code = "Tool code already exists";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error(Object.values(newErrors)[0]);
      return false;
    }

    return true;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const payload = {
      ...formData,
      tool_code: formData.tool_code.trim(),
      tool_type: formData.tool_type,
      make: formData.make.trim(),
      model: formData.model.trim(),
      protocol: formData.protocol.trim(),
      ip_address: formData.ip_address.trim(),
      is_active: formData.is_active,
    };

    if (isEditing) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  const getToolTypeLabel = (value) => {
    return TOOL_TYPE_OPTIONS.find((x) => x.value === value)?.label || value || "-";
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
          <h4 className="fw-bold mb-1">Tool Master</h4>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              className="form-control"
              placeholder="Tool Code"
              style={{ width: 160 }}
              value={filters.tool_code}
              onChange={(e) =>
                setFilters({ ...filters, tool_code: e.target.value })
              }
            />

            <select
              className="form-select"
              style={{ width: 180 }}
              value={filters.tool_type}
              onChange={(e) =>
                setFilters({ ...filters, tool_type: e.target.value })
              }
            >
              <option value="">All Tool Types</option>
              {TOOL_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({
                  tool_code: "",
                  tool_type: "",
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
              Add Tool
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
              <th>Tool Code</th>
              <th>Type</th>
              <th>Make</th>
              <th>Model</th>
              <th>Protocol</th>
              <th>IP</th>
              <th>Status</th>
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

            {isError && (
              <tr>
                <td colSpan="9" className="text-center text-danger">
                  Error loading tools
                </td>
              </tr>
            )}

            {!isLoading &&
              filteredData.map((row, i) => (
                <tr key={row.tool_id}>
                  <td>{i + 1}</td>
                  <td>{row.tool_code}</td>
                  <td>{getToolTypeLabel(row.tool_type)}</td>
                  <td>{row.make}</td>
                  <td>{row.model}</td>
                  <td>{row.protocol}</td>
                  <td>{row.ip_address}</td>
                  <td>
                    {row.is_active ? (
                      <span className="badge bg-success">Active</span>
                    ) : (
                      <span className="badge bg-secondary">Inactive</span>
                    )}
                  </td>
                  <td className="text-end">
                    <button
                      className="btn btn-outline-secondary btn-sm me-2"
                      onClick={() => {
                        setViewData(row);
                        setShowView(true);
                      }}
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
                      onClick={() => handleDelete(row.tool_id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}

            {!isLoading && filteredData.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center text-muted py-4">
                  No tools found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ADD / EDIT MODAL */}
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
          <div className="bg-white rounded-4 shadow p-4" style={{ width: 480 }}>
            <h5 className="mb-3">{isEditing ? "Edit Tool" : "Add Tool"}</h5>

            {/* Tool Code */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Tool Code <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${errors.tool_code ? "is-invalid" : ""}`}
                value={formData.tool_code}
                disabled={isEditing}
                placeholder="Enter Tool Code"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tool_code: e.target.value,
                  })
                }
              />
              {errors.tool_code && (
                <div className="invalid-feedback">{errors.tool_code}</div>
              )}
            </div>

            {/* Tool Type Dropdown */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Tool Type <span className="text-danger">*</span>
              </label>
              <select
                className={`form-select ${errors.tool_type ? "is-invalid" : ""}`}
                value={formData.tool_type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tool_type: e.target.value,
                  })
                }
              >
                <option value="">Select Tool Type</option>
                {TOOL_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.tool_type && (
                <div className="invalid-feedback">{errors.tool_type}</div>
              )}
            </div>

            {/* Make */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Make <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${errors.make ? "is-invalid" : ""}`}
                value={formData.make}
                placeholder="Enter Make"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    make: e.target.value,
                  })
                }
              />
              {errors.make && (
                <div className="invalid-feedback">{errors.make}</div>
              )}
            </div>

            {/* Model */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Model <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${errors.model ? "is-invalid" : ""}`}
                value={formData.model}
                placeholder="Enter Model"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    model: e.target.value,
                  })
                }
              />
              {errors.model && (
                <div className="invalid-feedback">{errors.model}</div>
              )}
            </div>

            {/* Protocol */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Protocol <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${errors.protocol ? "is-invalid" : ""}`}
                value={formData.protocol}
                placeholder="Enter Protocol"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    protocol: e.target.value,
                  })
                }
              />
              {errors.protocol && (
                <div className="invalid-feedback">{errors.protocol}</div>
              )}
            </div>

            {/* IP Address */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                IP Address <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${
                  errors.ip_address ? "is-invalid" : ""
                }`}
                value={formData.ip_address}
                placeholder="Example: 192.168.1.10"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    ip_address: e.target.value,
                  })
                }
              />
              {errors.ip_address && (
                <div className="invalid-feedback">{errors.ip_address}</div>
              )}
            </div>

            {/* Active */}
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
                disabled={createMutation.isLoading || updateMutation.isLoading}
              >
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
              minWidth: 420,
              maxWidth: 600,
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
              <h5
                style={{
                  margin: 0,
                  fontWeight: 600,
                  color: "#1e293b",
                }}
              >
                Tool Details
              </h5>
            </div>

            {/* BODY */}
            <div style={{ padding: 20 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
                  gap: "14px 24px",
                }}
              >
                <div style={viewRowStyle}>
                  <span style={viewLabelStyle}>Tool Code</span>
                  <span style={viewValueStyle}>{viewData.tool_code || "-"}</span>
                </div>

                <div style={viewRowStyle}>
                  <span style={viewLabelStyle}>Tool Type</span>
                  <span style={viewValueStyle}>
                    {getToolTypeLabel(viewData.tool_type)}
                  </span>
                </div>

                <div style={viewRowStyle}>
                  <span style={viewLabelStyle}>Make</span>
                  <span style={viewValueStyle}>{viewData.make || "-"}</span>
                </div>

                <div style={viewRowStyle}>
                  <span style={viewLabelStyle}>Model</span>
                  <span style={viewValueStyle}>{viewData.model || "-"}</span>
                </div>

                <div style={viewRowStyle}>
                  <span style={viewLabelStyle}>Protocol</span>
                  <span style={viewValueStyle}>{viewData.protocol || "-"}</span>
                </div>

                <div style={viewRowStyle}>
                  <span style={viewLabelStyle}>IP Address</span>
                  <span style={viewValueStyle}>{viewData.ip_address || "-"}</span>
                </div>

                <div style={viewRowStyle}>
                  <span style={viewLabelStyle}>Status</span>
                  <span
                    style={{
                      ...viewValueStyle,
                      color: viewData.is_active ? "#166534" : "#991b1b",
                    }}
                  >
                    {viewData.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>

            {/* FOOTER */}
            <div
              style={{
                padding: "14px 20px",
                borderTop: "1px solid #f1f5f9",
                textAlign: "right",
              }}
            >
              <button
                className="btn btn-outline-secondary btn-sm px-4"
                onClick={() => setShowView(false)}
              >
                Close
              </button>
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

const viewRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  borderBottom: "1px solid #f1f5f9",
  paddingBottom: 6,
  gap: 12,
};

const viewLabelStyle = {
  fontSize: 14,
  color: "#64748b",
  fontWeight: 600,
};

const viewValueStyle = {
  fontSize: 15,
  fontWeight: 500,
  color: "#0f172a",
  textAlign: "right",
};

export default ToolMaster;