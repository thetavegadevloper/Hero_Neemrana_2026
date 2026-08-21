// import { useState, useMemo } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { Pencil, Trash2, Plus, RotateCcw } from "lucide-react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import { toast } from "react-toastify";

// const PLC_TAG_API = `${API_BASE_URL}/api/dataregisters-tags`;

// const ENTITY_TYPES = ["PANEL", "TOOL", "CONTROLLER"];

// const DATA_TYPES = [
//   "BOOL",
//   "INT",
//   "DINT",
//   "REAL",
//   "STRING",
//   "WORD",
//   "DWORD",
// ];

// const READ_MODES = ["READ", "WRITE", "READ_WRITE"];

// const emptyForm = {
//   plc_register_id: "",
//   entity_type: "PANEL",
//   entity_name: "",
//   entity_code: "",
//   register_address: "",
//   bit_position: "",
//   adr_length: 1,
//   data_type: "BOOL",
//   mqtt_topic: "",
//   read_mode: "READ",
//   active: true,
// };

// /* ================= API ================= */

// const fetchPlcTags = async () => {
//   const { data } = await axios.get(PLC_TAG_API);
//   return data;
// };

// const DataRegisterMaster = () => {
//   const queryClient = useQueryClient();

//   const [filters, setFilters] = useState({
//     entity_type: "",
//     search: "",
//     active: "",
//   });

//   const [formData, setFormData] = useState(emptyForm);
//   const [isEditing, setIsEditing] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [errors, setErrors] = useState({});

//   /* ================= FETCH ================= */

//   const { data: plcTags = [], isLoading } = useQuery({
//     queryKey: ["plc-tags"],
//     queryFn: fetchPlcTags,
//   });

//   /* ================= MUTATIONS ================= */

//   const createMutation = useMutation({
//     mutationFn: (newData) => axios.post(PLC_TAG_API, newData),

//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["plc-tags"] });
//       setShowModal(false);
//       toast.success("PLC tag added successfully");
//     },

//     onError: (err) => {
//       toast.error(err.response?.data?.message || "Insert failed");
//     },
//   });

//   const updateMutation = useMutation({
//     mutationFn: (updatedData) =>
//       axios.put(`${PLC_TAG_API}/${updatedData.plc_register_id}`, updatedData),

//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["plc-tags"] });
//       setShowModal(false);
//       toast.success("PLC tag updated successfully");
//     },

//     onError: (err) => {
//       toast.error(err.response?.data?.message || "Failed to update PLC tag");
//     },
//   });

//   const deleteMutation = useMutation({
//     mutationFn: (id) => axios.delete(`${PLC_TAG_API}/${id}`),

//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["plc-tags"] });
//       toast.success("PLC tag deleted successfully");
//     },

//     onError: (err) => {
//       toast.error(err.response?.data?.message || "Failed to delete PLC tag");
//     },
//   });

//   /* ================= FILTER ================= */

//   const filteredData = useMemo(() => {
//     return plcTags.filter((row) => {
//       const typeMatch = filters.entity_type
//         ? row.entity_type === filters.entity_type
//         : true;

//       const activeMatch =
//         filters.active === ""
//           ? true
//           : String(row.active) === String(filters.active);

//       const searchValue = filters.search.toLowerCase().trim();

//       const searchMatch = searchValue
//         ? [
//             row.entity_name,
//             row.entity_code,
//             row.register_address,
//             row.data_type,
//             row.mqtt_topic,
//             row.read_mode,
//           ]
//             .filter(Boolean)
//             .some((value) =>
//               String(value).toLowerCase().includes(searchValue)
//             )
//         : true;

//       return typeMatch && activeMatch && searchMatch;
//     });
//   }, [plcTags, filters]);

//   /* ================= HANDLERS ================= */

//   const handleAdd = () => {
//     setFormData(emptyForm);
//     setIsEditing(false);
//     setErrors({});
//     setShowModal(true);
//   };

//   const handleEdit = (row) => {
//     setFormData({
//       plc_register_id: row.plc_register_id || "",
//       entity_type: row.entity_type || "PANEL",
//       entity_name: row.entity_name || "",
//       entity_code: row.entity_code || "",
//       register_address: row.register_address || "",
//       bit_position:
//         row.bit_position === null || row.bit_position === undefined
//           ? ""
//           : row.bit_position,
//       adr_length: row.adr_length || 1,
//       data_type: row.data_type || "BOOL",
//       mqtt_topic: row.mqtt_topic || "",
//       read_mode: row.read_mode || "READ",
//       active: row.active ?? true,
//     });

//     setIsEditing(true);
//     setErrors({});
//     setShowModal(true);
//   };

//   const handleDelete = (id) => {
//     if (!window.confirm("Delete this PLC tag?")) return;
//     deleteMutation.mutate(id);
//   };

//   const updateForm = (field, value) => {
//     setFormData((prev) => ({
//       ...prev,
//       [field]: value,
//     }));

//     setErrors((prev) => ({
//       ...prev,
//       [field]: "",
//     }));
//   };

//   const validateForm = () => {
//     const newErrors = {};

//     if (!formData.entity_type) {
//       newErrors.entity_type = "Entity type is required";
//     }

//     if (!formData.entity_name?.trim()) {
//       newErrors.entity_name = "Entity name is required";
//     }

//     if (!formData.register_address?.trim()) {
//       newErrors.register_address = "Register address is required";
//     }

//     if (!formData.data_type) {
//       newErrors.data_type = "Data type is required";
//     }

//     if (!formData.read_mode) {
//       newErrors.read_mode = "Read mode is required";
//     }

//     if (
//       formData.bit_position !== "" &&
//       (Number(formData.bit_position) < 0 || Number(formData.bit_position) > 15)
//     ) {
//       newErrors.bit_position = "Bit position must be between 0 and 15";
//     }

//     if (
//       formData.adr_length === "" ||
//       Number(formData.adr_length) <= 0 ||
//       Number.isNaN(Number(formData.adr_length))
//     ) {
//       newErrors.adr_length = "Address length must be greater than 0";
//     }

//     const duplicate = plcTags.find((row) => {
//       const sameEntityCode =
//         String(row.entity_code || "").toLowerCase().trim() ===
//         String(formData.entity_code || "").toLowerCase().trim();

//       const sameRegister =
//         String(row.register_address || "").toLowerCase().trim() ===
//         String(formData.register_address || "").toLowerCase().trim();

//       const sameBit =
//         String(row.bit_position ?? "") === String(formData.bit_position ?? "");

//       const differentRecord =
//         row.plc_register_id !== formData.plc_register_id;

//       return (
//         formData.entity_code &&
//         sameEntityCode &&
//         sameRegister &&
//         sameBit &&
//         differentRecord
//       );
//     });

//     if (duplicate) {
//       newErrors.register_address =
//         "Same entity code, register address and bit already exists";
//     }

//     setErrors(newErrors);

//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSave = () => {
//     if (!validateForm()) return;

//     const payload = {
//       ...formData,
//       entity_type: formData.entity_type?.trim().toUpperCase(),
//       entity_name: formData.entity_name?.trim(),
//       entity_code: formData.entity_code?.trim() || null,
//       register_address: formData.register_address?.trim(),
//       bit_position:
//         formData.bit_position === "" || formData.bit_position === null
//           ? null
//           : Number(formData.bit_position),
//       adr_length: Number(formData.adr_length || 1),
//       data_type: formData.data_type?.trim().toUpperCase(),
//       mqtt_topic: formData.mqtt_topic?.trim() || null,
//       read_mode: formData.read_mode?.trim().toUpperCase(),
//       active: Boolean(formData.active),
//     };

//     if (isEditing) {
//       updateMutation.mutate(payload);
//     } else {
//       createMutation.mutate(payload);
//     }
//   };

//   const resetFilters = () => {
//     setFilters({
//       entity_type: "",
//       search: "",
//       active: "",
//     });
//   };

//   /* ================= UI ================= */

//   return (
//     <div className="container-fluid py-3">
//       {/* HEADER */}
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
//           <div>
//             <h4 className="fw-bold mb-1">PLC Tag Master</h4>
//             <div className="text-muted small">
          
//             </div>
//           </div>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <select
//               className="form-control"
//               style={{ width: 160 }}
//               value={filters.entity_type}
//               onChange={(e) =>
//                 setFilters({
//                   ...filters,
//                   entity_type: e.target.value,
//                 })
//               }
//             >
//               <option value="">All Types</option>
//               {ENTITY_TYPES.map((type) => (
//                 <option key={type} value={type}>
//                   {type}
//                 </option>
//               ))}
//             </select>

//             <select
//               className="form-control"
//               style={{ width: 150 }}
//               value={filters.active}
//               onChange={(e) =>
//                 setFilters({
//                   ...filters,
//                   active: e.target.value,
//                 })
//               }
//             >
//               <option value="">All Status</option>
//               <option value="true">Active</option>
//               <option value="false">Inactive</option>
//             </select>

//             <input
//               className="form-control"
//               placeholder="Search register / topic"
//               style={{ width: 220 }}
//               value={filters.search}
//               onChange={(e) =>
//                 setFilters({
//                   ...filters,
//                   search: e.target.value,
//                 })
//               }
//             />

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={resetFilters}
//               title="Reset Filters"
//             >
//               <RotateCcw size={14} />
//             </button>

//             <button
//               className="btn btn-danger btn-sm d-flex align-items-center gap-1"
//               onClick={handleAdd}
//             >
//               <Plus size={14} />
//               Add PLC Tag
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* TABLE */}
//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//         <table className="table table-bordered align-middle mb-0">
//           <thead>
//             <tr className="text-muted">
//               <th>Sr</th>
//               <th>Type</th>
//               <th>Entity Name</th>
//               <th>Entity Code</th>
//               <th>Register</th>
//               <th>Bit</th>
//               <th>Length</th>
//               <th>Data Type</th>
//               <th>MQTT Topic</th>
//               <th>Mode</th>
//               <th>Status</th>
//               <th>Created</th>
//               <th className="text-end">Actions</th>
//             </tr>
//           </thead>

//           <tbody>
//             {isLoading && (
//               <tr>
//                 <td colSpan="13" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!isLoading &&
//               filteredData.map((row, i) => (
//                 <tr key={row.plc_register_id}>
//                   <td>{i + 1}</td>

//                   <td>
//                     <span
//                       className={
//                         row.entity_type === "TOOL"
//                           ? "badge bg-primary"
//                           : "badge bg-info text-dark"
//                       }
//                     >
//                       {row.entity_type}
//                     </span>
//                   </td>

//                   <td className="fw-semibold">{row.entity_name || "-"}</td>

//                   <td>{row.entity_code || "-"}</td>

//                   <td>
//                     <span className="fw-semibold">
//                       {row.register_address || "-"}
//                     </span>
//                   </td>

//                   <td>
//                     {row.bit_position === null ||
//                     row.bit_position === undefined
//                       ? "-"
//                       : row.bit_position}
//                   </td>

//                   <td>{row.adr_length || "-"}</td>

//                   <td>{row.data_type || "-"}</td>

//                   <td>
//                     <span className="small">
//                       {row.mqtt_topic || "-"}
//                     </span>
//                   </td>

//                   <td>{row.read_mode || "-"}</td>

//                   <td>
//                     {row.active ? (
//                       <span className="badge bg-success">Active</span>
//                     ) : (
//                       <span className="badge bg-secondary">Inactive</span>
//                     )}
//                   </td>

//                   <td>
//                     {row.created_at
//                       ? new Date(row.created_at).toLocaleString()
//                       : "-"}
//                   </td>

//                   <td className="text-end">
//                     <button
//                       className="btn btn-outline-primary btn-sm me-2"
//                       onClick={() => handleEdit(row)}
//                     >
//                       <Pencil size={14} />
//                     </button>

//                     <button
//                       className="btn btn-outline-danger btn-sm"
//                       onClick={() => handleDelete(row.plc_register_id)}
//                     >
//                       <Trash2 size={14} />
//                     </button>
//                   </td>
//                 </tr>
//               ))}

//             {!isLoading && filteredData.length === 0 && (
//               <tr>
//                 <td colSpan="13" className="text-center text-muted py-4">
//                   No PLC tag records found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* MODAL */}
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
//             padding: 16,
//           }}
//         >
//           <div
//             className="bg-white rounded-4 shadow p-4"
//             style={{
//               width: "760px",
//               maxWidth: "100%",
//               maxHeight: "90vh",
//               overflowY: "auto",
//             }}
//           >
//             <div className="d-flex justify-content-between align-items-start mb-3">
//               <div>
//                 <h5 className="mb-1">
//                   {isEditing ? "Edit PLC Tag" : "Add PLC Tag"}
//                 </h5>
//                 <div className="text-muted small">
//                   Add PLC register details for panel/tool active state
//                 </div>
//               </div>

//               <button
//                 className="btn btn-sm btn-light"
//                 onClick={() => setShowModal(false)}
//               >
//                 ✕
//               </button>
//             </div>

//             <div className="row g-3">
//               {/* ENTITY TYPE */}
//               <div className="col-12 col-md-6">
//                 <label className="form-label">Entity Type</label>
//                 <select
//                   className="form-control"
//                   value={formData.entity_type}
//                   onChange={(e) =>
//                     updateForm("entity_type", e.target.value)
//                   }
//                 >
//                   {ENTITY_TYPES.map((type) => (
//                     <option key={type} value={type}>
//                       {type}
//                     </option>
//                   ))}
//                 </select>

//                 {errors.entity_type && (
//                   <div className="text-danger small">
//                     {errors.entity_type}
//                   </div>
//                 )}
//               </div>

//               {/* ENTITY NAME */}
//               <div className="col-12 col-md-6">
//                 <label className="form-label">Entity Name</label>
//                 <input
//                   className="form-control"
                 
//                   value={formData.entity_name}
//                   onChange={(e) =>
//                     updateForm("entity_name", e.target.value)
//                   }
//                 />

//                 {errors.entity_name && (
//                   <div className="text-danger small">
//                     {errors.entity_name}
//                   </div>
//                 )}
//               </div>

//               {/* ENTITY CODE */}
//               <div className="col-12 col-md-6">
//                 <label className="form-label">Entity Code</label>
//                 <input
//                   className="form-control"
                 
//                   value={formData.entity_code}
//                   onChange={(e) =>
//                     updateForm("entity_code", e.target.value)
//                   }
//                 />
//               </div>

//               {/* REGISTER ADDRESS */}
//               <div className="col-12 col-md-6">
//                 <label className="form-label">Register Address</label>
//                 <input
//                   className="form-control"
                
//                   value={formData.register_address}
//                   onChange={(e) =>
//                     updateForm("register_address", e.target.value)
//                   }
//                 />

//                 {errors.register_address && (
//                   <div className="text-danger small">
//                     {errors.register_address}
//                   </div>
//                 )}
//               </div>

//               {/* BIT POSITION */}
//               <div className="col-12 col-md-4">
//                 <label className="form-label">Bit Position</label>
//                 <input
//                   type="number"
//                   className="form-control"
                
//                   value={formData.bit_position}
//                   onChange={(e) =>
//                     updateForm("bit_position", e.target.value)
//                   }
//                 />

//                 {errors.bit_position && (
//                   <div className="text-danger small">
//                     {errors.bit_position}
//                   </div>
//                 )}
//               </div>

//               {/* ADDRESS LENGTH */}
//               <div className="col-12 col-md-4">
//                 <label className="form-label">Address Length</label>
//                 <input
//                   type="number"
//                   className="form-control"
//                   value={formData.adr_length}
//                   onChange={(e) =>
//                     updateForm("adr_length", e.target.value)
//                   }
//                 />

//                 {errors.adr_length && (
//                   <div className="text-danger small">
//                     {errors.adr_length}
//                   </div>
//                 )}
//               </div>

//               {/* DATA TYPE */}
//               <div className="col-12 col-md-4">
//                 <label className="form-label">Data Type</label>
//                 <select
//                   className="form-control"
//                   value={formData.data_type}
//                   onChange={(e) =>
//                     updateForm("data_type", e.target.value)
//                   }
//                 >
//                   {DATA_TYPES.map((type) => (
//                     <option key={type} value={type}>
//                       {type}
//                     </option>
//                   ))}
//                 </select>

//                 {errors.data_type && (
//                   <div className="text-danger small">
//                     {errors.data_type}
//                   </div>
//                 )}
//               </div>

//               {/* MQTT TOPIC */}
//               <div className="col-12 col-md-8">
//                 <label className="form-label">MQTT Topic</label>
//                 <input
//                   className="form-control"
               
//                   value={formData.mqtt_topic}
//                   onChange={(e) =>
//                     updateForm("mqtt_topic", e.target.value)
//                   }
//                 />
//               </div>

//               {/* READ MODE */}
//               <div className="col-12 col-md-4">
//                 <label className="form-label">Read Mode</label>
//                 <select
//                   className="form-control"
//                   value={formData.read_mode}
//                   onChange={(e) =>
//                     updateForm("read_mode", e.target.value)
//                   }
//                 >
//                   {READ_MODES.map((mode) => (
//                     <option key={mode} value={mode}>
//                       {mode}
//                     </option>
//                   ))}
//                 </select>

//                 {errors.read_mode && (
//                   <div className="text-danger small">
//                     {errors.read_mode}
//                   </div>
//                 )}
//               </div>

//               {/* ACTIVE */}
//               <div className="col-12">
//                 <div className="form-check mt-2">
//                   <input
//                     className="form-check-input"
//                     type="checkbox"
//                     checked={formData.active}
//                     onChange={(e) =>
//                       updateForm("active", e.target.checked)
//                     }
//                   />
//                   <label className="form-check-label">Active</label>
//                 </div>
//               </div>
//             </div>

//             <div className="d-flex justify-content-end gap-2 mt-4">
//               <button
//                 className="btn btn-secondary"
//                 onClick={() => setShowModal(false)}
//               >
//                 Cancel
//               </button>

//               <button
//                 className="btn btn-danger"
//                 onClick={handleSave}
//                 disabled={createMutation.isPending || updateMutation.isPending}
//               >
//                 {createMutation.isPending || updateMutation.isPending
//                   ? "Saving..."
//                   : "Save"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DataRegisterMaster;



import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, RotateCcw } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { toast } from "react-toastify";

const PLC_TAG_API = `${API_BASE_URL}/api/dataregisters-tags`;
const LINE_API = `${API_BASE_URL}/api/lines`;

const DATA_TYPES = [
  "BOOL",
  "INT",
  "DINT",
  "REAL",
  "STRING",
  "WORD",
  "DWORD",
];

const READ_MODES = ["READ", "WRITE", "READ_WRITE"];

const emptyForm = {
  plc_register_id: "",
  line_id: "",
  entity_type: "",
  entity_name: "",
  entity_code: "",
  register_address: "",
  bit_position: "",
  adr_length: 1,
  data_type: "BOOL",
  mqtt_topic: "",
  read_mode: "READ",
  active: true,
};

/* ================= API ================= */

const fetchPlcTags = async () => {
  const { data } = await axios.get(PLC_TAG_API);
  return data;
};

const fetchLines = async () => {
  const { data } = await axios.get(LINE_API);
  return data;
};

const DataRegisterMaster = () => {
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    line_id: "",
    entity_type: "",
    search: "",
    active: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [errors, setErrors] = useState({});

  /* ================= FETCH ================= */

  const { data: plcTags = [], isLoading } = useQuery({
    queryKey: ["plc-tags"],
    queryFn: fetchPlcTags,
  });

  const { data: lines = [] } = useQuery({
    queryKey: ["lines"],
    queryFn: fetchLines,
  });

  /* ================= MUTATIONS ================= */

  const createMutation = useMutation({
    mutationFn: (newData) => axios.post(PLC_TAG_API, newData),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plc-tags"] });
      setShowModal(false);
      toast.success("PLC tag added successfully");
    },

    onError: (err) => {
      toast.error(err.response?.data?.message || "Insert failed");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (updatedData) =>
      axios.put(`${PLC_TAG_API}/${updatedData.plc_register_id}`, updatedData),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plc-tags"] });
      setShowModal(false);
      toast.success("PLC tag updated successfully");
    },

    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to update PLC tag");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => axios.delete(`${PLC_TAG_API}/${id}`),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plc-tags"] });
      toast.success("PLC tag deleted successfully");
    },

    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to delete PLC tag");
    },
  });

  /* ================= HELPERS ================= */

  const getLineLabel = (row) => {
    if (row?.line_name || row?.line_code) {
      return row.line_name || row.line_code;
    }

    const foundLine = lines.find((line) => line.line_id === row?.line_id);
    return foundLine?.line_name || foundLine?.line_code || "-";
  };

  /* ================= FILTER ================= */

  const filteredData = useMemo(() => {
    return plcTags.filter((row) => {
      const lineMatch = filters.line_id
        ? row.line_id === filters.line_id
        : true;

      const typeMatch = filters.entity_type
        ? String(row.entity_type || "")
            .toLowerCase()
            .includes(filters.entity_type.toLowerCase())
        : true;

      const activeMatch =
        filters.active === ""
          ? true
          : String(row.active) === String(filters.active);

      const searchValue = filters.search.toLowerCase().trim();

      const searchMatch = searchValue
        ? [
            row.line_name,
            row.line_code,
            row.entity_type,
            row.entity_name,
            row.entity_code,
            row.register_address,
            row.data_type,
            row.mqtt_topic,
            row.read_mode,
          ]
            .filter(Boolean)
            .some((value) =>
              String(value).toLowerCase().includes(searchValue)
            )
        : true;

      return lineMatch && typeMatch && activeMatch && searchMatch;
    });
  }, [plcTags, lines, filters]);

  /* ================= HANDLERS ================= */

  const handleAdd = () => {
    setFormData(emptyForm);
    setIsEditing(false);
    setErrors({});
    setShowModal(true);
  };

  const handleEdit = (row) => {
    setFormData({
      plc_register_id: row.plc_register_id || "",
      line_id: row.line_id || "",
      entity_type: row.entity_type || "",
      entity_name: row.entity_name || "",
      entity_code: row.entity_code || "",
      register_address: row.register_address || "",
      bit_position:
        row.bit_position === null || row.bit_position === undefined
          ? ""
          : row.bit_position,
      adr_length: row.adr_length || 1,
      data_type: row.data_type || "BOOL",
      mqtt_topic: row.mqtt_topic || "",
      read_mode: row.read_mode || "READ",
      active: row.active ?? true,
    });

    setIsEditing(true);
    setErrors({});
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this PLC tag?")) return;
    deleteMutation.mutate(id);
  };

  const updateForm = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.line_id) {
      newErrors.line_id = "Line is required";
    }

    if (!formData.entity_type?.trim()) {
      newErrors.entity_type = "Entity type is required";
    }

    if (!formData.entity_name?.trim()) {
      newErrors.entity_name = "Entity name is required";
    }

    if (!formData.register_address?.trim()) {
      newErrors.register_address = "Register address is required";
    }

    if (!formData.data_type) {
      newErrors.data_type = "Data type is required";
    }

    if (!formData.read_mode) {
      newErrors.read_mode = "Read mode is required";
    }

    if (
      formData.bit_position !== "" &&
      (Number(formData.bit_position) < 0 || Number(formData.bit_position) > 15)
    ) {
      newErrors.bit_position = "Bit position must be between 0 and 15";
    }

    if (
      formData.adr_length === "" ||
      Number(formData.adr_length) <= 0 ||
      Number.isNaN(Number(formData.adr_length))
    ) {
      newErrors.adr_length = "Address length must be greater than 0";
    }

    const duplicate = plcTags.find((row) => {
      const sameLine = String(row.line_id || "") === String(formData.line_id || "");

      const sameEntityCode =
        String(row.entity_code || "").toLowerCase().trim() ===
        String(formData.entity_code || "").toLowerCase().trim();

      const sameRegister =
        String(row.register_address || "").toLowerCase().trim() ===
        String(formData.register_address || "").toLowerCase().trim();

      const sameBit =
        String(row.bit_position ?? "") === String(formData.bit_position ?? "");

      const differentRecord =
        row.plc_register_id !== formData.plc_register_id;

      return (
        formData.entity_code &&
        sameLine &&
        sameEntityCode &&
        sameRegister &&
        sameBit &&
        differentRecord
      );
    });

    if (duplicate) {
      newErrors.register_address =
        "Same line, entity code, register address and bit already exists";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const payload = {
      ...formData,
      line_id: formData.line_id,
      entity_type: formData.entity_type?.trim(),
      entity_name: formData.entity_name?.trim(),
      entity_code: formData.entity_code?.trim() || null,
      register_address: formData.register_address?.trim(),
      bit_position:
        formData.bit_position === "" || formData.bit_position === null
          ? null
          : Number(formData.bit_position),
      adr_length: Number(formData.adr_length || 1),
      data_type: formData.data_type?.trim().toUpperCase(),
      mqtt_topic: formData.mqtt_topic?.trim() || null,
      read_mode: formData.read_mode?.trim().toUpperCase(),
      active: Boolean(formData.active),
    };

    if (isEditing) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  const resetFilters = () => {
    setFilters({
      line_id: "",
      entity_type: "",
      search: "",
      active: "",
    });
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
          <div>
            <h4 className="fw-bold mb-1">Data Register Master Mapping</h4>
            <div className="text-muted small">
              Configure line-wise data registers and MQTT topics
            </div>
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <select
              className="form-control"
              style={{ width: 180 }}
              value={filters.line_id}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  line_id: e.target.value,
                })
              }
            >
              <option value="">All Lines</option>
              {lines.map((line) => (
                <option key={line.line_id} value={line.line_id}>
                  {line.line_name || line.line_code || line.line_id}
                </option>
              ))}
            </select>

            <input
              className="form-control"
              placeholder="Entity Type"
              style={{ width: 160 }}
              value={filters.entity_type}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  entity_type: e.target.value,
                })
              }
            />

            <select
              className="form-control"
              style={{ width: 150 }}
              value={filters.active}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  active: e.target.value,
                })
              }
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>

            <input
              className="form-control"
              placeholder="Search register / topic"
              style={{ width: 220 }}
              value={filters.search}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  search: e.target.value,
                })
              }
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={resetFilters}
              title="Reset Filters"
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={handleAdd}
            >
              <Plus size={14} />
              Add PLC Tag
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
              <th>Line</th>
              <th>Type</th>
              <th>Entity Name</th>
              <th>Entity Code</th>
              <th>Register</th>
            
              <th>Length</th>
              <th>Data Type</th>
              <th>MQTT Topic</th>
              <th>Mode</th>
              <th>Status</th>
              <th>Created</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td colSpan="14" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading &&
              filteredData.map((row, i) => (
                <tr key={row.plc_register_id}>
                  <td>{i + 1}</td>

                  <td className="fw-semibold">
                    {getLineLabel(row)}
                  </td>

                  <td>
                    <span className="badge bg-primary">
                      {row.entity_type || "-"}
                    </span>
                  </td>

                  <td className="fw-semibold">{row.entity_name || "-"}</td>

                  <td>{row.entity_code || "-"}</td>

                  <td>
                    <span className="fw-semibold">
                      {row.register_address || "-"}
                    </span>
                  </td>

                  <td>{row.adr_length || "-"}</td>

                  <td>{row.data_type || "-"}</td>

                  <td>
                    <span className="small">
                      {row.mqtt_topic || "-"}
                    </span>
                  </td>

                  <td>{row.read_mode || "-"}</td>

                  <td>
                    {row.active ? (
                      <span className="badge bg-success">Active</span>
                    ) : (
                      <span className="badge bg-secondary">Inactive</span>
                    )}
                  </td>

                  <td>
                    {row.created_at
                      ? new Date(row.created_at).toLocaleString()
                      : "-"}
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
                      onClick={() => handleDelete(row.plc_register_id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}

            {!isLoading && filteredData.length === 0 && (
              <tr>
                <td colSpan="14" className="text-center text-muted py-4">
                  No PLC tag records found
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
            padding: 16,
          }}
        >
          <div
            className="bg-white rounded-4 shadow p-4"
            style={{
              width: "760px",
              maxWidth: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h5 className="mb-1">
                  {isEditing ? "Edit PLC Tag" : "Add PLC Tag"}
                </h5>
                <div className="text-muted small">
                  First select line, then configure data register details
                </div>
              </div>

              <button
                className="btn btn-sm btn-light"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="row g-3">
              {/* LINE NAME - FIRST FIELD */}
              <div className="col-12 col-md-6">
                <label className="form-label">Line Name</label>
                <select
                  className="form-control"
                  value={formData.line_id}
                  onChange={(e) => updateForm("line_id", e.target.value)}
                >
                  <option value="">Select Line</option>
                  {lines.map((line) => (
                    <option key={line.line_id} value={line.line_id}>
                      {line.line_name || line.line_code || line.line_id}
                    </option>
                  ))}
                </select>

                {errors.line_id && (
                  <div className="text-danger small">
                    {errors.line_id}
                  </div>
                )}
              </div>

              {/* ENTITY TYPE */}
              <div className="col-12 col-md-6">
                <label className="form-label">Entity Type</label>
                <input
                  className="form-control"
                  placeholder="Example: PANEL / TOOL / CONTROLLER"
                  value={formData.entity_type}
                  onChange={(e) =>
                    updateForm("entity_type", e.target.value)
                  }
                />

                {errors.entity_type && (
                  <div className="text-danger small">
                    {errors.entity_type}
                  </div>
                )}
              </div>

              {/* ENTITY NAME */}
              <div className="col-12 col-md-6">
                <label className="form-label">Entity Name</label>
                <input
                  className="form-control"
                  value={formData.entity_name}
                  onChange={(e) =>
                    updateForm("entity_name", e.target.value)
                  }
                />

                {errors.entity_name && (
                  <div className="text-danger small">
                    {errors.entity_name}
                  </div>
                )}
              </div>

              {/* ENTITY CODE */}
              <div className="col-12 col-md-6">
                <label className="form-label">Entity Code</label>
                <input
                  className="form-control"
                  value={formData.entity_code}
                  onChange={(e) =>
                    updateForm("entity_code", e.target.value)
                  }
                />
              </div>

              {/* REGISTER ADDRESS */}
              <div className="col-12 col-md-6">
                <label className="form-label">Register Address</label>
                <input
                  className="form-control"
                  value={formData.register_address}
                  onChange={(e) =>
                    updateForm("register_address", e.target.value)
                  }
                />

                {errors.register_address && (
                  <div className="text-danger small">
                    {errors.register_address}
                  </div>
                )}
              </div>

              {/* BIT POSITION */}
              <div className="col-12 col-md-6">
                <label className="form-label">Bit Position</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.bit_position}
                  onChange={(e) =>
                    updateForm("bit_position", e.target.value)
                  }
                />

                {errors.bit_position && (
                  <div className="text-danger small">
                    {errors.bit_position}
                  </div>
                )}
              </div>

              {/* ADDRESS LENGTH */}
              <div className="col-12 col-md-4">
                <label className="form-label">Address Length</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.adr_length}
                  onChange={(e) =>
                    updateForm("adr_length", e.target.value)
                  }
                />

                {errors.adr_length && (
                  <div className="text-danger small">
                    {errors.adr_length}
                  </div>
                )}
              </div>

              {/* DATA TYPE */}
              <div className="col-12 col-md-4">
                <label className="form-label">Data Type</label>
                <select
                  className="form-control"
                  value={formData.data_type}
                  onChange={(e) =>
                    updateForm("data_type", e.target.value)
                  }
                >
                  {DATA_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

                {errors.data_type && (
                  <div className="text-danger small">
                    {errors.data_type}
                  </div>
                )}
              </div>

              {/* READ MODE */}
              <div className="col-12 col-md-4">
                <label className="form-label">Read Mode</label>
                <select
                  className="form-control"
                  value={formData.read_mode}
                  onChange={(e) =>
                    updateForm("read_mode", e.target.value)
                  }
                >
                  {READ_MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>

                {errors.read_mode && (
                  <div className="text-danger small">
                    {errors.read_mode}
                  </div>
                )}
              </div>

              {/* MQTT TOPIC */}
              <div className="col-12">
                <label className="form-label">MQTT Topic</label>
                <input
                  className="form-control"
                  value={formData.mqtt_topic}
                  onChange={(e) =>
                    updateForm("mqtt_topic", e.target.value)
                  }
                />
              </div>

              {/* ACTIVE */}
              <div className="col-12">
                <div className="form-check mt-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={formData.active}
                    onChange={(e) =>
                      updateForm("active", e.target.checked)
                    }
                  />
                  <label className="form-check-label">Active</label>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button
                className="btn btn-danger"
                onClick={handleSave}
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving..."
                  : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataRegisterMaster;