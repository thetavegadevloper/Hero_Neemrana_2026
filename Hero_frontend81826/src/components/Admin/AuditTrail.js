
// import { useMemo, useState } from "react";
// import {
//   Activity,
//   Download,
//   Eye,
//   Filter,
//   RotateCcw,
//   Search,
//   ShieldCheck,
//   X,
// } from "lucide-react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import { useQuery } from "@tanstack/react-query";
// import { toast } from "react-toastify";

// const AUDIT_API = `${API_BASE_URL}/api/audit-logs`;

// const emptyFilters = {
//   search: "",
//   table_name: "",
//   action_type: "",
//   changed_by_name: "",
//   changed_by_role: "",
//   startDate: "",
//   endDate: "",
// };

// /* =========================================================
//    USER-FRIENDLY LABELS
//    Never display raw database table names on the UI.
// ========================================================= */
// const MODULE_LABELS = {
//   m_company: "Company Master",
//   company_master: "Company Master",
//   m_plant: "Plant Master",
//   m_line: "Line Master",
//   m_stage: "Stage Master",
//   m_machine: "Machine Master",
//   m_model: "Model Master",
//   model_master: "Model Master",
//   m_shift_master: "Shift Master",
//   m_user: "User Management",
//   users: "User Management",
//   user_master: "User Management",
//   m_role: "Role Management",
//   roles: "Role Management",
//   user_role_permission: "Permissions",
//   m_part: "Part Master",
//   m_operation: "Operation Master",
//   m_recipe: "Recipe Master",
//   m_route: "Route Master",
//   m_route_step: "Route Configuration",
//   m_part_barcode_rule: "Barcode Rules",
//   m_mqtt_signal_master: "Signal Master",
//   m_plc_tag_master: "PLC Tag Master",
//   m_stage_documents: "Stage Documents",
//   t_unit: "Unit Master",
//   t_part_scan: "Part Scanning",
//   t_process_result: "Process Results",
//   t_stage_rework: "Rework",
// };

// const ACTION_LABELS = {
//   INSERT: "Added",
//   UPDATE: "Updated",
//   DELETE: "Deleted",
// };

// const HIDDEN_FIELD_PATTERNS = [
//   /(^|_)id$/i,
//   /^id$/i,
//   /uuid/i,
//   /password/i,
//   /passwd/i,
//   /token/i,
//   /secret/i,
//   /authorization/i,
//   /api[_-]?key/i,
//   /connection/i,
//   /database/i,
//   /db[_-]?/i,
//   /primary[_-]?key/i,
//   /created_by/i,
//   /updated_by/i,
//   /deleted_by/i,
//   /ip[_-]?address/i,
// ];

// const SYSTEM_FIELDS = new Set([
//   "created_at",
//   "updated_at",
//   "deleted_at",
//   "created_on",
//   "updated_on",
//   "changed_at",
// ]);

// const formatDateTime = (value) => {
//   if (!value) return "-";

//   try {
//     return new Date(value).toLocaleString("en-IN", {
//       timeZone: "Asia/Kolkata",
//       year: "numeric",
//       month: "short",
//       day: "2-digit",
//       hour: "2-digit",
//       minute: "2-digit",
//       second: "2-digit",
//     });
//   } catch {
//     return "-";
//   }
// };

// const actionBadgeClass = (action) => {
//   if (action === "INSERT") return "bg-success";
//   if (action === "UPDATE") return "bg-primary";
//   if (action === "DELETE") return "bg-danger";
//   return "bg-secondary";
// };

// const humanize = (value = "") =>
//   String(value)
//     .replace(/^m_|^t_/, "")
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (char) => char.toUpperCase());

// const isSensitiveField = (fieldName = "") =>
//   HIDDEN_FIELD_PATTERNS.some((pattern) => pattern.test(String(fieldName)));

// const getModuleLabel = (tableName) =>
//   MODULE_LABELS[tableName] || humanize(tableName || "System Activity");

// const getActionLabel = (action) =>
//   ACTION_LABELS[action] || humanize(action || "Changed");

// const sanitizeValue = (value) => {
//   if (value === null || value === undefined || value === "") return "-";
//   if (typeof value === "boolean") return value ? "Yes" : "No";
//   if (typeof value === "object") return "Updated";
//   return String(value);
// };

// const getSafeChangedFields = (row) => {
//   const fields = Array.isArray(row?.changed_columns) ? row.changed_columns : [];

//   return fields
//     .filter((field) => !isSensitiveField(field))
//     .filter((field) => !SYSTEM_FIELDS.has(field))
//     .map(humanize);
// };

// const buildSafeChanges = (row) => {
//   const oldData =
//     row?.old_data && typeof row.old_data === "object" ? row.old_data : {};
//   const newData =
//     row?.new_data && typeof row.new_data === "object" ? row.new_data : {};

//   const changedFields = Array.isArray(row?.changed_columns)
//     ? row.changed_columns
//     : Array.from(new Set([...Object.keys(oldData), ...Object.keys(newData)]));

//   return changedFields
//     .filter((field) => !isSensitiveField(field))
//     .filter((field) => !SYSTEM_FIELDS.has(field))
//     .map((field) => ({
//       field,
//       label: humanize(field),
//       before: sanitizeValue(oldData[field]),
//       after: sanitizeValue(newData[field]),
//     }))
//     .filter((item) => item.before !== item.after);
// };

// const getActivityDescription = (row) => {
//   const moduleName = getModuleLabel(row?.table_name);
//   const action = getActionLabel(row?.action_type).toLowerCase();
//   const fields = getSafeChangedFields(row);

//   if (row?.action_type === "UPDATE" && fields.length > 0) {
//     const visible = fields.slice(0, 2).join(", ");
//     const more = fields.length > 2 ? ` and ${fields.length - 2} more` : "";
//     return `${moduleName} ${action}: ${visible}${more}`;
//   }

//   return `${moduleName} record ${action}`;
// };

// const AuditTrail = () => {
//   const [filters, setFilters] = useState(emptyFilters);
//   const [draftFilters, setDraftFilters] = useState(emptyFilters);
//   const [selectedLog, setSelectedLog] = useState(null);

//   const queryParams = useMemo(
//     () => ({
//       ...filters,
//       page: 1,
//       limit: 5000,
//     }),
//     [filters]
//   );

//   const {
//     data: logsResponse,
//     isLoading,
//     isFetching,
//     refetch,
//   } = useQuery({
//     queryKey: ["audit-logs", queryParams],
//     queryFn: async () => {
//       const res = await axios.get(AUDIT_API, { params: queryParams });
//       return res.data;
//     },
//     placeholderData: (previousData) => previousData,
//   });

//   const { data: filterResponse } = useQuery({
//     queryKey: ["audit-log-filters"],
//     queryFn: async () => {
//       const res = await axios.get(`${AUDIT_API}/filters`);
//       return res.data;
//     },
//   });

//   const { data: summaryResponse } = useQuery({
//     queryKey: ["audit-log-summary"],
//     queryFn: async () => {
//       const res = await axios.get(`${AUDIT_API}/summary`);
//       return res.data;
//     },
//   });

//   const logs = logsResponse?.data || [];
//   const total = logsResponse?.total || 0;

//   const filterOptions = filterResponse?.data || {
//     tables: [],
//     users: [],
//     roles: [],
//     actions: ["INSERT", "UPDATE", "DELETE"],
//   };

//   const summary = summaryResponse?.data || {
//     total_logs: 0,
//     today_logs: 0,
//     insert_logs: 0,
//     update_logs: 0,
//     delete_logs: 0,
//   };

//   const moduleOptions = useMemo(() => {
//     const unique = new Map();

//     (filterOptions.tables || []).forEach((table) => {
//       const label = getModuleLabel(table);
//       if (!unique.has(table)) unique.set(table, label);
//     });

//     return Array.from(unique.entries()).sort((a, b) =>
//       a[1].localeCompare(b[1])
//     );
//   }, [filterOptions.tables]);

//   const updateDraft = (key, value) => {
//     setDraftFilters((prev) => ({ ...prev, [key]: value }));
//   };

//   const handleApplyFilters = () => {
//     setFilters(draftFilters);
//   };

//   const handleResetFilters = () => {
//     setDraftFilters(emptyFilters);
//     setFilters(emptyFilters);
//   };

//   const handleRefresh = async () => {
//     await refetch();
//     toast.success("Activity history refreshed");
//   };

//   const handleExportCsv = async () => {
//     try {
//       const res = await axios.get(AUDIT_API, {
//         params: { ...filters, page: 1, limit: 5000 },
//       });

//       const exportRows = res.data?.data || [];

//       if (exportRows.length === 0) {
//         toast.info("No records available for export");
//         return;
//       }

//       // Export only business-safe, user-facing information.
//       const headers = [
//         "Date & Time",
//         "User",
//         "Role",
//         "IP Address",
//         "Activity",
//         "Module",
//         "Description",
//         "Changed Fields",
//       ];

//       const csvRows = exportRows.map((row) => [
//         formatDateTime(row.changed_at),
//         row.changed_by_name || "System User",
//         row.changed_by_role || "Not Available",
//         row.ip_address || "-",
//         getActionLabel(row.action_type),
//         getModuleLabel(row.table_name),
//         getActivityDescription(row),
//         getSafeChangedFields(row).join(" | ") || "-",
//       ]);

//       const csv = [headers, ...csvRows]
//         .map((row) =>
//           row
//             .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
//             .join(",")
//         )
//         .join("\n");

//       const blob = new Blob([csv], {
//         type: "text/csv;charset=utf-8;",
//       });

//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = `user_activity_${new Date()
//         .toISOString()
//         .slice(0, 10)}.csv`;
//       link.click();
//       URL.revokeObjectURL(url);

//       toast.success("User activity exported successfully");
//     } catch (error) {
//       console.error("Export failed:", error);
//       toast.error("Failed to export user activity");
//     }
//   };

//   const selectedChanges = selectedLog ? buildSafeChanges(selectedLog) : [];

//   return (
//     <div className="container-fluid py-3">
//       <div
//         className="card shadow-sm rounded-4 mb-2 mx-2"
//         style={{
//           borderLeft: "5px solid #dc3545",
//           borderTop: 0,
//           borderRight: 0,
//           borderBottom: 0,
//         }}
//       >
//         <div className="card-body">
//           <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
//             <div>
//               <div className="d-flex align-items-center gap-2">
//                 <ShieldCheck size={24} color="#dc3545" />
//                 <h4 className="fw-bold mb-0">Audit Trail</h4>
//               </div>
//               <small className="text-muted">
//                 Track user-wise add, update, and delete activities across the traceability system.
//               </small>
//             </div>

//         </div>
//       </div>
//       </div>

//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//         <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 px-3 py-3 border-bottom">
//           <div className="d-flex align-items-center gap-2">
//             <Activity size={18} color="#dc3545" />
//             <h6 className="fw-bold mb-0">Activity Records</h6>
//           </div>

//           <small className="text-muted fw-semibold">
//             Total Records: {total}
//           </small>
//         </div>

//         <table className="table table-bordered align-middle mb-0">
//           <thead className="border-bottom">
//             <tr className="text-muted">
//               <th style={{ width: 60 }}>Sr</th>
//               <th style={{ minWidth: 180 }}>Date &amp; Time</th>
//               <th style={{ minWidth: 150 }}>User</th>
//               <th style={{ minWidth: 120 }}>Role</th>
//               <th style={{ minWidth: 150 }}>IP Address</th>
//               <th style={{ minWidth: 110 }}>Activity</th>
//               <th style={{ minWidth: 170 }}>Module</th>
//               <th style={{ minWidth: 300 }}>Description</th>
//               <th style={{ width: 80 }} className="text-center">
//                 Details
//               </th>
//             </tr>
//           </thead>

//           <tbody>
//             {isLoading && (
//               <tr>
//                 <td colSpan="9" className="text-center py-4">
//                   Loading user activity...
//                 </td>
//               </tr>
//             )}

//             {!isLoading &&
//               logs.map((row, i) => (
//                 <tr key={row.audit_id || `${row.changed_at}-${i}`}>
//                   <td>{i + 1}</td>

//                   <td>{formatDateTime(row.changed_at)}</td>

//                   <td>
//                     <div className="fw-semibold">
//                       {row.changed_by_name || "System User"}
//                     </div>
//                   </td>

//                   <td>{row.changed_by_role || "-"}</td>

//                   <td className="text-muted">
//                     {row.ip_address || "-"}
//                   </td>

//                   <td>
//                     <span
//                       className={`badge ${actionBadgeClass(row.action_type)}`}
//                     >
//                       {getActionLabel(row.action_type)}
//                     </span>
//                   </td>

//                   <td className="fw-semibold">
//                     {getModuleLabel(row.table_name)}
//                   </td>

//                   <td className="text-muted">
//                     {getActivityDescription(row)}
//                   </td>

//                   <td className="text-center">
//                     <button
//                       className="btn btn-outline-secondary btn-sm"
//                       onClick={() => setSelectedLog(row)}
//                       title="View safe activity details"
//                     >
//                       <Eye size={14} />
//                     </button>
//                   </td>
//                 </tr>
//               ))}

//             {!isLoading && logs.length === 0 && (
//               <tr>
//                 <td colSpan="9" className="text-center text-muted py-4">
//                   No activity records found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//       </div>

//       {selectedLog && (
//         <div
//           style={{
//             position: "fixed",
//             inset: 0,
//             background: "rgba(15, 23, 42, 0.45)",
//             backdropFilter: "blur(4px)",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             zIndex: 1050,
//             padding: 16,
//           }}
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) setSelectedLog(null);
//           }}
//         >
//           <div
//             style={{
//               width: "min(900px, 96vw)",
//               maxHeight: "90vh",
//               borderRadius: 16,
//               background: "#ffffff",
//               boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
//               overflow: "hidden",
//             }}
//           >
//             <div
//               style={{
//                 padding: "16px 20px",
//                 background: "#f8fafc",
//                 borderBottom: "3px solid #f32c1e",
//               }}
//               className="d-flex justify-content-between align-items-center gap-3"
//             >
//               <div>
//                 <h5 className="fw-bold mb-1">Activity Details</h5>
//                 <small className="text-muted">
//                   {getModuleLabel(selectedLog.table_name)} |{" "}
//                   {getActionLabel(selectedLog.action_type)} |{" "}
//                   {formatDateTime(selectedLog.changed_at)}
//                 </small>
//               </div>

//               <button
//                 className="btn btn-outline-secondary btn-sm"
//                 onClick={() => setSelectedLog(null)}
//               >
//                 <X size={15} />
//               </button>
//             </div>

//             <div
//               style={{
//                 padding: 20,
//                 overflow: "auto",
//                 maxHeight: "calc(90vh - 78px)",
//               }}
//             >
//               <div className="row g-3 mb-3">
//                 <div className="col-md-4 col-xl">
//                   <div className="border rounded-4 p-3 bg-light h-100">
//                     <small className="text-muted fw-semibold">User</small>
//                     <div className="fw-bold">
//                       {selectedLog.changed_by_name || "System User"}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="col-md-4 col-xl">
//                   <div className="border rounded-4 p-3 bg-light h-100">
//                     <small className="text-muted fw-semibold">Role</small>
//                     <div className="fw-bold">
//                       {selectedLog.changed_by_role || "-"}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="col-md-4 col-xl">
//                   <div className="border rounded-4 p-3 bg-light h-100">
//                     <small className="text-muted fw-semibold">IP Address</small>
//                     <div className="fw-bold text-break">
//                       {selectedLog.ip_address || "-"}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="col-md-4 col-xl">
//                   <div className="border rounded-4 p-3 bg-light h-100">
//                     <small className="text-muted fw-semibold">Module</small>
//                     <div className="fw-bold">
//                       {getModuleLabel(selectedLog.table_name)}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="col-md-4 col-xl">
//                   <div className="border rounded-4 p-3 bg-light h-100">
//                     <small className="text-muted fw-semibold">Activity</small>
//                     <div>
//                       <span
//                         className={`badge ${actionBadgeClass(
//                           selectedLog.action_type
//                         )}`}
//                       >
//                         {getActionLabel(selectedLog.action_type)}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               <div className="border rounded-4 p-3 mb-3">
//                 <small className="text-muted fw-semibold">Summary</small>
//                 <div className="fw-semibold mt-1">
//                   {getActivityDescription(selectedLog)}
//                 </div>
//               </div>

//               <div className="border rounded-4 overflow-hidden">
//                 <div className="px-3 py-2 bg-light border-bottom fw-bold">
//                   Changes
//                 </div>

//                 {selectedChanges.length > 0 ? (
//                   <div className="table-responsive">
//                     <table className="table table-bordered align-middle mb-0">
//                       <thead>
//                         <tr>
//                           <th>Field</th>
//                           <th>Previous Value</th>
//                           <th>New Value</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {selectedChanges.map((change) => (
//                           <tr key={change.field}>
//                             <td className="fw-semibold">{change.label}</td>
//                             <td className="text-muted text-break">
//                               {change.before}
//                             </td>
//                             <td className="text-break">{change.after}</td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 ) : (
//                   <div className="p-4 text-center text-muted">
//                     No user-facing field changes are available for this activity.
//                   </div>
//                 )}
//               </div>

//               <div className="text-end mt-4">
//                 <button
//                   className="btn btn-outline-secondary btn-sm px-4"
//                   onClick={() => setSelectedLog(null)}
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
   
//   );
// };

// export default AuditTrail;



import { useMemo, useState } from "react";
import {
  Activity,
  Download,
  Eye,
  Filter,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { toast } from "react-toastify";

const AUDIT_API = `${API_BASE_URL}/api/audit-logs`;
const PAGE_SIZE = 50;
// Backend clamps `limit` to a max of 500 per request, so exporting the
// full filtered set requires looping through pages at that cap.
const EXPORT_PAGE_SIZE = 500;

const emptyFilters = {
  search: "",
  table_name: "",
  action_type: "",
  changed_by_name: "",
  changed_by_role: "",
  startDate: "",
  endDate: "",
};

/* =========================================================
   USER-FRIENDLY LABELS
   Never display raw database table names on the UI.
========================================================= */
const MODULE_LABELS = {
  m_company: "Company Master",
  company_master: "Company Master",
  m_plant: "Plant Master",
  m_line: "Line Master",
  m_stage: "Stage Master",
  m_machine: "Machine Master",
  m_model: "Model Master",
  model_master: "Model Master",
  m_shift_master: "Shift Master",
  m_user: "User Management",
  users: "User Management",
  user_master: "User Management",
  m_role: "Role Management",
  roles: "Role Management",
  user_role_permission: "Permissions",
  m_part: "Part Master",
  m_operation: "Operation Master",
  m_recipe: "Recipe Master",
  m_route: "Route Master",
  m_route_step: "Route Configuration",
  m_part_barcode_rule: "Barcode Rules",
  m_mqtt_signal_master: "Signal Master",
  m_plc_tag_master: "PLC Tag Master",
  m_stage_documents: "Stage Documents",
  t_unit: "Unit Master",
  t_part_scan: "Part Scanning",
  t_process_result: "Process Results",
  t_stage_rework: "Rework",
};

const ACTION_LABELS = {
  INSERT: "Added",
  UPDATE: "Updated",
  DELETE: "Deleted",
};

const HIDDEN_FIELD_PATTERNS = [
  /(^|_)id$/i,
  /^id$/i,
  /uuid/i,
  /password/i,
  /passwd/i,
  /token/i,
  /secret/i,
  /authorization/i,
  /api[_-]?key/i,
  /connection/i,
  /database/i,
  /db[_-]?/i,
  /primary[_-]?key/i,
  /created_by/i,
  /updated_by/i,
  /deleted_by/i,
  /ip[_-]?address/i,
];

const SYSTEM_FIELDS = new Set([
  "created_at",
  "updated_at",
  "deleted_at",
  "created_on",
  "updated_on",
  "changed_at",
]);

const formatDateTime = (value) => {
  if (!value) return "-";

  try {
    return new Date(value).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return "-";
  }
};

const actionBadgeClass = (action) => {
  if (action === "INSERT") return "bg-success";
  if (action === "UPDATE") return "bg-primary";
  if (action === "DELETE") return "bg-danger";
  return "bg-secondary";
};

const humanize = (value = "") =>
  String(value)
    .replace(/^m_|^t_/, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const isSensitiveField = (fieldName = "") =>
  HIDDEN_FIELD_PATTERNS.some((pattern) => pattern.test(String(fieldName)));

const getModuleLabel = (tableName) =>
  MODULE_LABELS[tableName] || humanize(tableName || "System Activity");

const getActionLabel = (action) =>
  ACTION_LABELS[action] || humanize(action || "Changed");

const sanitizeValue = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return "Updated";
  return String(value);
};

const getSafeChangedFields = (row) => {
  const fields = Array.isArray(row?.changed_columns) ? row.changed_columns : [];

  return fields
    .filter((field) => !isSensitiveField(field))
    .filter((field) => !SYSTEM_FIELDS.has(field))
    .map(humanize);
};

const buildSafeChanges = (row) => {
  const oldData =
    row?.old_data && typeof row.old_data === "object" ? row.old_data : {};
  const newData =
    row?.new_data && typeof row.new_data === "object" ? row.new_data : {};

  const changedFields = Array.isArray(row?.changed_columns)
    ? row.changed_columns
    : Array.from(new Set([...Object.keys(oldData), ...Object.keys(newData)]));

  return changedFields
    .filter((field) => !isSensitiveField(field))
    .filter((field) => !SYSTEM_FIELDS.has(field))
    .map((field) => ({
      field,
      label: humanize(field),
      before: sanitizeValue(oldData[field]),
      after: sanitizeValue(newData[field]),
    }))
    .filter((item) => item.before !== item.after);
};

const getActivityDescription = (row) => {
  const moduleName = getModuleLabel(row?.table_name);
  const action = getActionLabel(row?.action_type).toLowerCase();
  const fields = getSafeChangedFields(row);

  if (row?.action_type === "UPDATE" && fields.length > 0) {
    const visible = fields.slice(0, 2).join(", ");
    const more = fields.length > 2 ? ` and ${fields.length - 2} more` : "";
    return `${moduleName} ${action}: ${visible}${more}`;
  }

  return `${moduleName} record ${action}`;
};

const AuditTrail = () => {
  const [filters, setFilters] = useState(emptyFilters);
  const [draftFilters, setDraftFilters] = useState(emptyFilters);
  const [selectedLog, setSelectedLog] = useState(null);
  const [page, setPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);

  const queryParams = useMemo(
    () => ({
      ...filters,
      page,
      limit: PAGE_SIZE,
    }),
    [filters, page]
  );

  const {
    data: logsResponse,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["audit-logs", queryParams],
    queryFn: async () => {
      const res = await axios.get(AUDIT_API, { params: queryParams });
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  const { data: filterResponse } = useQuery({
    queryKey: ["audit-log-filters"],
    queryFn: async () => {
      const res = await axios.get(`${AUDIT_API}/filters`);
      return res.data;
    },
  });

  const { data: summaryResponse } = useQuery({
    queryKey: ["audit-log-summary"],
    queryFn: async () => {
      const res = await axios.get(`${AUDIT_API}/summary`);
      return res.data;
    },
  });

  const logs = logsResponse?.data || [];
  const total = logsResponse?.total || 0;
  const totalPages = logsResponse?.totalPages || 1;

  const filterOptions = filterResponse?.data || {
    tables: [],
    users: [],
    roles: [],
    actions: ["INSERT", "UPDATE", "DELETE"],
  };

  const summary = summaryResponse?.data || {
    total_logs: 0,
    today_logs: 0,
    insert_logs: 0,
    update_logs: 0,
    delete_logs: 0,
  };

  const moduleOptions = useMemo(() => {
    const unique = new Map();

    (filterOptions.tables || []).forEach((table) => {
      const label = getModuleLabel(table);
      if (!unique.has(table)) unique.set(table, label);
    });

    return Array.from(unique.entries()).sort((a, b) =>
      a[1].localeCompare(b[1])
    );
  }, [filterOptions.tables]);

  const updateDraft = (key, value) => {
    setDraftFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = () => {
    setFilters(draftFilters);
    setPage(1);
  };

  const handleResetFilters = () => {
    setDraftFilters(emptyFilters);
    setFilters(emptyFilters);
    setPage(1);
  };

  const handleRefresh = async () => {
    await refetch();
    toast.success("Activity history refreshed");
  };

  // Loops through every page (at the backend's 500-per-request cap) so
  // Export covers the FULL filtered dataset, not just the currently
  // displayed page or a single 500-row snapshot.
  const fetchAllFilteredLogs = async () => {
    const allRows = [];
    let currentPage = 1;
    let pagesTotal = 1;

    do {
      const res = await axios.get(AUDIT_API, {
        params: { ...filters, page: currentPage, limit: EXPORT_PAGE_SIZE },
      });

      const rows = res.data?.data || [];
      allRows.push(...rows);

      pagesTotal = res.data?.totalPages || 1;
      currentPage++;
    } while (currentPage <= pagesTotal);

    return allRows;
  };

  const handleExportCsv = async () => {
    setIsExporting(true);

    try {
      const exportRows = await fetchAllFilteredLogs();

      if (exportRows.length === 0) {
        toast.info("No records available for export");
        return;
      }

      // Export only business-safe, user-facing information.
      const headers = [
        "Date & Time",
        "User",
        "Role",
        "IP Address",
        "Activity",
        "Module",
        "Description",
        "Changed Fields",
      ];

      const csvRows = exportRows.map((row) => [
        formatDateTime(row.changed_at),
        row.changed_by_name || "System User",
        row.changed_by_role || "Not Available",
        row.ip_address || "-",
        getActionLabel(row.action_type),
        getModuleLabel(row.table_name),
        getActivityDescription(row),
        getSafeChangedFields(row).join(" | ") || "-",
      ]);

      const csv = [headers, ...csvRows]
        .map((row) =>
          row
            .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
            .join(",")
        )
        .join("\n");

      const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `user_activity_${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);

      toast.success("User activity exported successfully");
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Failed to export user activity");
    } finally {
      setIsExporting(false);
    }
  };

  const selectedChanges = selectedLog ? buildSafeChanges(selectedLog) : [];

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
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <div className="d-flex align-items-center gap-2">
                <ShieldCheck size={24} color="#dc3545" />
                <h4 className="fw-bold mb-0">Audit Trail</h4>
              </div>
              <small className="text-muted">
                Track user-wise add, update, and delete activities across the traceability system.
              </small>
            </div>

            <button
              className="btn btn-success btn-sm d-flex align-items-center gap-1"
              onClick={handleExportCsv}
              disabled={isExporting}
              title="Export all filtered records"
            >
              <Download size={14} />
              {isExporting ? "Exporting..." : "Export"}
            </button>
        </div>
      </div>
      </div>

      <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 px-3 py-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <Activity size={18} color="#dc3545" />
            <h6 className="fw-bold mb-0">Activity Records</h6>
          </div>

          <small className="text-muted fw-semibold">
            Total Records: {total}
          </small>
        </div>

        <table className="table table-bordered align-middle mb-0">
          <thead className="border-bottom">
            <tr className="text-muted">
              <th style={{ width: 60 }}>Sr</th>
              <th style={{ minWidth: 180 }}>Date &amp; Time</th>
              <th style={{ minWidth: 150 }}>User</th>
              <th style={{ minWidth: 120 }}>Role</th>
              <th style={{ minWidth: 150 }}>IP Address</th>
              <th style={{ minWidth: 110 }}>Activity</th>
              <th style={{ minWidth: 170 }}>Module</th>
              <th style={{ minWidth: 300 }}>Description</th>
              <th style={{ width: 80 }} className="text-center">
                Details
              </th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td colSpan="9" className="text-center py-4">
                  Loading user activity...
                </td>
              </tr>
            )}

            {!isLoading &&
              logs.map((row, i) => (
                <tr key={row.audit_id || `${row.changed_at}-${i}`}>
                  <td>{(page - 1) * PAGE_SIZE + i + 1}</td>

                  <td>{formatDateTime(row.changed_at)}</td>

                  <td>
                    <div className="fw-semibold">
                      {row.changed_by_name || "System User"}
                    </div>
                  </td>

                  <td>{row.changed_by_role || "-"}</td>

                  <td className="text-muted">
                    {row.ip_address || "-"}
                  </td>

                  <td>
                    <span
                      className={`badge ${actionBadgeClass(row.action_type)}`}
                    >
                      {getActionLabel(row.action_type)}
                    </span>
                  </td>

                  <td className="fw-semibold">
                    {getModuleLabel(row.table_name)}
                  </td>

                  <td className="text-muted">
                    {getActivityDescription(row)}
                  </td>

                  <td className="text-center">
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => setSelectedLog(row)}
                      title="View safe activity details"
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}

            {!isLoading && logs.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center text-muted py-4">
                  No activity records found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {total > 0 && (
          <div className="d-flex justify-content-between align-items-center px-3 py-2 flex-wrap gap-2">
            <div className="text-muted small">
              Showing {(page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, total)} of {total} records
              {isFetching ? " (refreshing...)" : ""}
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>

              <span className="small">
                Page {page} of {totalPages}
              </span>

              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedLog && (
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
            padding: 16,
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedLog(null);
          }}
        >
          <div
            style={{
              width: "min(900px, 96vw)",
              maxHeight: "90vh",
              borderRadius: 16,
              background: "#ffffff",
              boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "16px 20px",
                background: "#f8fafc",
                borderBottom: "3px solid #f32c1e",
              }}
              className="d-flex justify-content-between align-items-center gap-3"
            >
              <div>
                <h5 className="fw-bold mb-1">Activity Details</h5>
                <small className="text-muted">
                  {getModuleLabel(selectedLog.table_name)} |{" "}
                  {getActionLabel(selectedLog.action_type)} |{" "}
                  {formatDateTime(selectedLog.changed_at)}
                </small>
              </div>

              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setSelectedLog(null)}
              >
                <X size={15} />
              </button>
            </div>

            <div
              style={{
                padding: 20,
                overflow: "auto",
                maxHeight: "calc(90vh - 78px)",
              }}
            >
              <div className="row g-3 mb-3">
                <div className="col-md-4 col-xl">
                  <div className="border rounded-4 p-3 bg-light h-100">
                    <small className="text-muted fw-semibold">User</small>
                    <div className="fw-bold">
                      {selectedLog.changed_by_name || "System User"}
                    </div>
                  </div>
                </div>

                <div className="col-md-4 col-xl">
                  <div className="border rounded-4 p-3 bg-light h-100">
                    <small className="text-muted fw-semibold">Role</small>
                    <div className="fw-bold">
                      {selectedLog.changed_by_role || "-"}
                    </div>
                  </div>
                </div>

                <div className="col-md-4 col-xl">
                  <div className="border rounded-4 p-3 bg-light h-100">
                    <small className="text-muted fw-semibold">IP Address</small>
                    <div className="fw-bold text-break">
                      {selectedLog.ip_address || "-"}
                    </div>
                  </div>
                </div>

                <div className="col-md-4 col-xl">
                  <div className="border rounded-4 p-3 bg-light h-100">
                    <small className="text-muted fw-semibold">Module</small>
                    <div className="fw-bold">
                      {getModuleLabel(selectedLog.table_name)}
                    </div>
                  </div>
                </div>

                <div className="col-md-4 col-xl">
                  <div className="border rounded-4 p-3 bg-light h-100">
                    <small className="text-muted fw-semibold">Activity</small>
                    <div>
                      <span
                        className={`badge ${actionBadgeClass(
                          selectedLog.action_type
                        )}`}
                      >
                        {getActionLabel(selectedLog.action_type)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border rounded-4 p-3 mb-3">
                <small className="text-muted fw-semibold">Summary</small>
                <div className="fw-semibold mt-1">
                  {getActivityDescription(selectedLog)}
                </div>
              </div>

              <div className="border rounded-4 overflow-hidden">
                <div className="px-3 py-2 bg-light border-bottom fw-bold">
                  Changes
                </div>

                {selectedChanges.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-bordered align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Field</th>
                          <th>Previous Value</th>
                          <th>New Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedChanges.map((change) => (
                          <tr key={change.field}>
                            <td className="fw-semibold">{change.label}</td>
                            <td className="text-muted text-break">
                              {change.before}
                            </td>
                            <td className="text-break">{change.after}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 text-center text-muted">
                    No user-facing field changes are available for this activity.
                  </div>
                )}
              </div>

              <div className="text-end mt-4">
                <button
                  className="btn btn-outline-secondary btn-sm px-4"
                  onClick={() => setSelectedLog(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
   
  );
};

export default AuditTrail;
