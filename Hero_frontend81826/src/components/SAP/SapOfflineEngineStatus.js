
// import { useMemo, useState } from "react";
// import { useQuery } from "@tanstack/react-query";
// import { Eye, RefreshCcw, RotateCcw } from "lucide-react";
// import axios from "axios";
// import API_BASE_URL from "../../config";

// const emptyFilters = {
//   engine_no: "",
//   model_code: "",
//   line_code: "",
//   overall_status: "",
//   sap_api_status: "",
//   sap_offline_checked: "",
//   api_hit: "",
//   fromDate: "",
//   toDate: "",
// };

// const fetchSapOfflineEngines = async ({ queryKey }) => {
//   const [, filters, page, limit] = queryKey;

//   const params = {
//     page,
//     limit,
//   };

//   Object.entries(filters).forEach(([key, value]) => {
//     if (!value) return;

//     if (key === "fromDate") {
//       params[key] = `${value}T00:00:00`;
//     } else if (key === "toDate") {
//       params[key] = `${value}T23:59:59`;
//     } else {
//       params[key] = value;
//     }
//   });

//   const { data } = await axios.get(`${API_BASE_URL}/api/sap-offline-engines`, {
//     params,
//   });

//   return data;
// };

// const SapOfflineEngineStatus = () => {
//   const [filters, setFilters] = useState(emptyFilters);
//   const [page, setPage] = useState(1);
//   const [limit] = useState(50);
//   const [selectedRow, setSelectedRow] = useState(null);

//   const {
//     data: offlineResponse,
//     isLoading,
//     isFetching,
//     refetch,
//   } = useQuery({
//     queryKey: ["sap-offline-engines", filters, page, limit],
//     queryFn: fetchSapOfflineEngines,
//     keepPreviousData: true,
//   });

//   const rows = offlineResponse?.data || [];
//   const total = offlineResponse?.total || 0;
//   const totalPages = offlineResponse?.totalPages || 1;

//   const currentPageRows = useMemo(() => {
//     return rows.map((row, index) => ({
//       ...row,
//       sr_no: (page - 1) * limit + index + 1,
//     }));
//   }, [rows, page, limit]);

//   const handleFilterChange = (key, value) => {
//     setPage(1);
//     setFilters((prev) => ({
//       ...prev,
//       [key]: value,
//     }));
//   };

//   const handleReset = () => {
//     setFilters(emptyFilters);
//     setPage(1);
//   };

//   const formatDateTime = (value) => {
//     if (!value) return "-";

//     return new Date(value).toLocaleString("en-IN", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//       second: "2-digit",
//       hour12: true,
//     });
//   };

//   const parseJsonValue = (value) => {
//     if (!value) return null;

//     if (typeof value === "object") {
//       return value;
//     }

//     try {
//       return JSON.parse(value);
//     } catch (error) {
//       return null;
//     }
//   };

//   const makeArray = (value) => {
//     if (!value) return [];

//     if (Array.isArray(value)) {
//       return value;
//     }

//     if (typeof value === "object") {
//       if (Array.isArray(value.data)) return value.data;
//       if (Array.isArray(value.response)) return value.response;
//       if (Array.isArray(value.stages)) return value.stages;
//       if (Array.isArray(value.stage_details)) return value.stage_details;

//       return [value];
//     }

//     return [];
//   };

//   const formatTableValue = (value) => {
//     if (value === true) {
//       return <span className="badge bg-success">True</span>;
//     }

//     if (value === false) {
//       return <span className="badge bg-secondary">False</span>;
//     }

//     if (value === null || value === undefined || value === "") {
//       return "-";
//     }

//     if (typeof value === "object") {
//       return JSON.stringify(value);
//     }

//     return String(value);
//   };

//   const getOverallBadge = (status) => {
//     if (status === "OK") {
//       return <span className="badge bg-success">OK</span>;
//     }

//     if (status === "NOK") {
//       return <span className="badge bg-danger">NOK</span>;
//     }

//     return <span className="badge bg-secondary">-</span>;
//   };

//   const getBoolBadge = (value) => {
//     if (value === true) {
//       return <span className="badge bg-success">True</span>;
//     }

//     if (value === false) {
//       return <span className="badge bg-secondary">False</span>;
//     }

//     return <span className="badge bg-light text-dark border">-</span>;
//   };

//   const getApiStatusBadge = (status) => {
//     if (!status) {
//       return <span className="badge bg-light text-dark border">Pending</span>;
//     }

//     const value = String(status).toLowerCase();

//     if (value.includes("success") || value.includes("ok") || value.includes("saved")) {
//       return <span className="badge bg-success">{status}</span>;
//     }

//     if (value.includes("fail") || value.includes("error") || value.includes("nok")) {
//       return <span className="badge bg-danger">{status}</span>;
//     }

//     return <span className="badge bg-warning text-dark">{status}</span>;
//   };

//   const getStatusBadge = (status) => {
//     if (!status) {
//       return <span className="badge bg-light text-dark border">-</span>;
//     }

//     const value = String(status).toLowerCase();

//     if (
//       value === "ok" ||
//       value === "true" ||
//       value.includes("success") ||
//       value.includes("saved")
//     ) {
//       return <span className="badge bg-success">{String(status)}</span>;
//     }

//     if (
//       value === "nok" ||
//       value === "false" ||
//       value.includes("fail") ||
//       value.includes("error")
//     ) {
//       return <span className="badge bg-danger">{String(status)}</span>;
//     }

//     return <span className="badge bg-secondary">{String(status)}</span>;
//   };

//   const getStageField = (stage, camelKey, snakeKey, fallbackKey = null) => {
//     if (!stage) return null;

//     if (stage[camelKey] !== undefined) return stage[camelKey];
//     if (stage[snakeKey] !== undefined) return stage[snakeKey];
//     if (fallbackKey && stage[fallbackKey] !== undefined) return stage[fallbackKey];

//     return null;
//   };

//   const sapApiResponseRows = selectedRow
//     ? makeArray(parseJsonValue(selectedRow.sap_api_response))
//     : [];

//   const stageDetailsRows = selectedRow
//     ? makeArray(parseJsonValue(selectedRow.stage_details))
//     : [];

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
//         <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//           <div>
//             <h4 className="fw-bold mb-1">SAP Offline Status</h4>
//           </div>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <input
//               className="form-control"
//               placeholder="Engine"
//               style={{ width: 170 }}
//               value={filters.engine_no}
//               onChange={(e) => handleFilterChange("engine_no", e.target.value)}
//             />

//             <input
//               type="date"
//               className="form-control"
//               style={{ width: 150 }}
//               value={filters.fromDate}
//               onChange={(e) => handleFilterChange("fromDate", e.target.value)}
//             />

//             <input
//               type="date"
//               className="form-control"
//               style={{ width: 150 }}
//               value={filters.toDate}
//               onChange={(e) => handleFilterChange("toDate", e.target.value)}
//             />

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={handleReset}
//               title="Reset Filters"
//             >
//               <RotateCcw size={14} />
//             </button>

//             <button
//               className="btn btn-danger btn-sm d-flex align-items-center gap-1"
//               onClick={() => refetch()}
//               title="Refresh"
//             >
//               <RefreshCcw size={14} />
//               Refresh
//             </button>
//           </div>
//         </div>
//       </div>

//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//         <table className="table table-bordered align-middle mb-0">
//           <thead>
//             <tr className="text-muted">
//               <th>Sr</th>
//               <th>Engine / VIN</th>
//               <th>Model</th>
//               <th>SAP Stage</th>
//               <th>Required</th>
//               <th>OK</th>
//               <th>NOK</th>
//               <th>Overall</th>
//               <th>Offline Checked</th>
//               <th>SAP API Status</th>
//               <th>Checked At</th>
//               <th className="text-end">View</th>
//             </tr>
//           </thead>

//           <tbody>
//             {isLoading && (
//               <tr>
//                 <td colSpan="12" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!isLoading &&
//               currentPageRows.map((row) => (
//                 <tr key={row.sap_log_id}>
//                   <td>{row.sr_no}</td>
//                   <td className="fw-semibold">{row.engine_no || "-"}</td>
//                   <td>{row.model_code || "-"}</td>
//                   <td>{row.sap_stage_no || "-"}</td>
//                   <td>{row.required_stage_count ?? 0}</td>
//                   <td>{row.ok_stage_count ?? 0}</td>
//                   <td>{row.nok_stage_count ?? 0}</td>
//                   <td>{getOverallBadge(row.overall_status)}</td>
//                   <td>{getBoolBadge(row.sap_offline_checked)}</td>
//                   <td>{getApiStatusBadge(row.sap_api_status)}</td>
//                   <td>{formatDateTime(row.checked_at)}</td>
//                   <td className="text-end">
//                     <button
//                       className="btn btn-outline-danger btn-sm"
//                       onClick={() => setSelectedRow(row)}
//                     >
//                       <Eye size={14} />
//                     </button>
//                   </td>
//                 </tr>
//               ))}

//             {!isLoading && currentPageRows.length === 0 && (
//               <tr>
//                 <td colSpan="12" className="text-center text-muted py-4">
//                   No SAP offline engine records found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//         <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 p-3 border-top">
//           <small className="text-muted">
//             Showing {currentPageRows.length} of {total} records
//             {isFetching ? " | Refreshing..." : ""}
//           </small>

//           <div className="d-flex align-items-center gap-2">
//             <button
//               className="btn btn-outline-secondary btn-sm"
//               disabled={page <= 1}
//               onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
//             >
//               Previous
//             </button>

//             <span className="small text-muted">
//               Page {page} of {totalPages}
//             </span>

//             <button
//               className="btn btn-outline-secondary btn-sm"
//               disabled={page >= totalPages}
//               onClick={() => setPage((prev) => prev + 1)}
//             >
//               Next
//             </button>
//           </div>
//         </div>
//       </div>

//       {selectedRow && (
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
//               width: 1100,
//               maxWidth: "100%",
//               maxHeight: "90vh",
//               overflowY: "auto",
//             }}
//           >
//             <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
//               <div>
//                 <h5 className="mb-1">SAP Offline Details</h5>
//                 <small className="text-muted">
//                   Engine / VIN: {selectedRow.engine_no || "-"}
//                 </small>
//               </div>

//               <button
//                 className="btn btn-secondary"
//                 onClick={() => setSelectedRow(null)}
//               >
//                 Close
//               </button>
//             </div>

//             <div className="row g-3 mb-3">
//               <div className="col-md-4">
//                 <label className="form-label text-muted">Model</label>
//                 <div className="fw-semibold">{selectedRow.model_code || "-"}</div>
//               </div>

             

//               <div className="col-md-4">
//                 <label className="form-label text-muted">SAP Stage</label>
//                 <div className="fw-semibold">
//                   {selectedRow.sap_stage_no || "-"}
//                 </div>
//               </div>

//               <div className="col-md-4">
//                 <label className="form-label text-muted">Overall Status</label>
//                 <div>{getOverallBadge(selectedRow.overall_status)}</div>
//               </div>

//               <div className="col-md-4">
//                 <label className="form-label text-muted">SAP Offline Checked</label>
//                 <div>{getBoolBadge(selectedRow.sap_offline_checked)}</div>
//               </div>

              

//               <div className="col-md-4">
//                 <label className="form-label text-muted">Required Stages</label>
//                 <div className="fw-semibold">
//                   {selectedRow.required_stage_count ?? 0}
//                 </div>
//               </div>

//               <div className="col-md-4">
//                 <label className="form-label text-muted">OK Stages</label>
//                 <div className="fw-semibold text-success">
//                   {selectedRow.ok_stage_count ?? 0}
//                 </div>
//               </div>

              
//             </div>

//             <div className="mb-3">
//               <label className="form-label text-muted">SAP Status</label>
//               <div>{getApiStatusBadge(selectedRow.sap_api_status)}</div>
//             </div>

//             {/* <div className="mb-3">
//               <label className="form-label text-muted">Skip Reason</label>
//               <div className="border rounded-3 p-2 bg-light">
//                 {selectedRow.skip_reason || "-"}
//               </div>
//             </div> */}

//             {/* <div className="mb-3">
//               <label className="form-label text-muted">SAP API Response</label>

//               <div className="table-responsive border rounded-3">
//                 <table className="table table-bordered table-sm align-middle mb-0">
//                   <thead className="table-light">
//                     <tr>
//                       <th>Sr</th>
//                       <th>E Code</th>
//                       <th>Section Vol</th>
//                       <th>Dispatch Vol</th>
//                       <th>Date</th>
//                       <th>Time</th>
//                       <th>Status</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {sapApiResponseRows.length > 0 ? (
//                       sapApiResponseRows.map((item, index) => (
//                         <tr key={index}>
//                           <td>{index + 1}</td>
//                           <td>{formatTableValue(item.e_code)}</td>
//                           <td>{formatTableValue(item.sectvol)}</td>
//                           <td>{formatTableValue(item.disvol)}</td>
//                           <td>{formatTableValue(item.zdate)}</td>
//                           <td>{formatTableValue(item.ztime)}</td>
//                           <td>{getStatusBadge(item.status)}</td>
//                         </tr>
//                       ))
//                     ) : (
//                       <tr>
//                         <td colSpan="7" className="text-center text-muted py-3">
//                           No SAP API response found
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div> */}

//             <div className="mb-3">
//               <label className="form-label text-muted">Stage Details</label>

//               <div
//                 className="table-responsive border rounded-3"
//                 style={{ maxHeight: 360, overflowY: "auto" }}
//               >
//                 <table className="table table-bordered table-sm align-middle mb-0">
//                   <thead
//                     className="table-light"
//                     style={{
//                       position: "sticky",
//                       top: 0,
//                       zIndex: 1,
//                     }}
//                   >
//                     <tr>
//                       <th>Sr</th>
//                       <th>Stage No</th>
//                       <th>Stage Name</th>
                    
                   
//                       <th>DB Result</th>
//                       <th>Final Status</th>
//                       <th>Reason</th>
//                       <th>Is OK</th>
//                     </tr>
//                   </thead>

//                   <tbody>
//                     {stageDetailsRows.length > 0 ? (
//                       stageDetailsRows.map((stage, index) => {
//                         const stageNo = getStageField(stage, "stageNo", "stage_no");
//                         const stageName = getStageField(stage, "stageName", "stage_name");
                        
                       
//                         const dbResult = getStageField(stage, "dbResult", "db_result");
//                         const finalStatus = getStageField(
//                           stage,
//                           "finalStatus",
//                           "final_status"
//                         );
//                         const reason = getStageField(stage, "reason", "reason");
//                         const isOk = getStageField(stage, "isOk", "is_ok");

//                         return (
//                           <tr key={index}>
//                             <td>{index + 1}</td>
//                             <td>{formatTableValue(stageNo)}</td>
//                             <td>{formatTableValue(stageName)}</td>
                          
                          
                       
//                             <td>{getStatusBadge(dbResult)}</td>
//                             <td>{getStatusBadge(finalStatus)}</td>
//                             <td>{formatTableValue(reason)}</td>
//                             <td>{formatTableValue(isOk)}</td>
//                           </tr>
//                         );
//                       })
//                     ) : (
//                       <tr>
//                         <td colSpan="11" className="text-center text-muted py-3">
//                           No stage details found
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>

//             <div className="d-flex justify-content-end">
              
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default SapOfflineEngineStatus;








import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, RefreshCcw, RotateCcw } from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";

const emptyFilters = {
  engine_no: "",
  model_code: "",
  line_code: "",
  line_type: "ALL",
  overall_status: "",
  sap_api_status: "",
  sap_offline_checked: "",
  api_hit: "",
  fromDate: "",
  toDate: "",
};


const buildSapOfflineParams = (
  filters,
  page,
  limit,
  identifierField
) => {
  const params = {
    page,
    limit,
  };

  Object.entries(filters).forEach(([key, value]) => {
    if (
      value === "" ||
      value === null ||
      value === undefined
    ) {
      return;
    }

    // Frontend-only filter. Do not send it to the APIs.
    if (key === "line_type") {
      return;
    }

    // Engine and Frame APIs use different identifier fields.
    if (key === "engine_no") {
      params[identifierField] = value;
      return;
    }

    if (key === "fromDate") {
      params.fromDate = `${value}T00:00:00`;
      return;
    }

    if (key === "toDate") {
      params.toDate = `${value}T23:59:59`;
      return;
    }

    params[key] = value;
  });

  return params;
};

const getApiPayload = (result) => {
  if (
    result.status !== "fulfilled" ||
    !result.value
  ) {
    return {};
  }

  return result.value.data || {};
};

const getApiRows = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  const possibleRows = [
    payload?.data,
    payload?.rows,
    payload?.records,
    payload?.logs,
    payload?.vins,
    payload?.data?.data,
    payload?.data?.rows,
    payload?.data?.records,
  ];

  return (
    possibleRows.find((value) =>
      Array.isArray(value)
    ) || []
  );
};

const getApiTotal = (payload, rows) => {
  const total = Number(
    payload?.total ??
      payload?.pagination?.total ??
      payload?.data?.total ??
      payload?.data?.pagination?.total
  );

  return Number.isFinite(total)
    ? total
    : rows.length;
};

const getApiTotalPages = (
  payload,
  total,
  limit
) => {
  const totalPages = Number(
    payload?.totalPages ??
      payload?.total_pages ??
      payload?.pagination?.totalPages ??
      payload?.pagination?.total_pages ??
      payload?.data?.totalPages ??
      payload?.data?.pagination?.totalPages
  );

  if (
    Number.isFinite(totalPages) &&
    totalPages > 0
  ) {
    return totalPages;
  }

  return Math.max(
    Math.ceil(total / limit),
    1
  );
};

const normalizeSapRow = (
  row,
  lineType,
  index
) => {
  const identifier =
    row.engine_no ||
    row.vin_no ||
    row.frame_no ||
    "";

  return {
    ...row,

    // Allows existing Engine/VIN UI code to work for Frame records.
    engine_no: identifier,

    model_code:
      row.model_code ||
      row.engine_model ||
      row.model ||
      "",

    checked_at:
      row.checked_at ||
      row.created_at ||
      row.updated_at ||
      null,

    line_type: lineType,

    row_key: `${lineType}-${
      row.sap_log_id ||
      row.log_id ||
      identifier ||
      index
    }-${row.checked_at || row.created_at || ""}`,
  };
};

const fetchSapOfflineReports = async ({
  queryKey,
}) => {
  const [, filters, page, limit] = queryKey;

  const selectedLine =
    filters.line_type || "ALL";

  const fetchEngine =
    selectedLine === "ALL" ||
    selectedLine === "ENGINE";

  const fetchFrame =
    selectedLine === "ALL" ||
    selectedLine === "FRAME";

  /*
   * When showing both lines, each API gets half the
   * page limit so the combined page stays near 50 rows.
   */
  const apiLimit =
    selectedLine === "ALL"
      ? Math.ceil(limit / 2)
      : limit;

  const engineParams = buildSapOfflineParams(
    filters,
    page,
    apiLimit,
    "engine_no"
  );

  const frameParams = buildSapOfflineParams(
    filters,
    page,
    apiLimit,
    "vin_no"
  );

  const [engineResult, frameResult] =
    await Promise.allSettled([
      fetchEngine
        ? axios.get(
            `${API_BASE_URL}/api/sap-offline-engines`,
            {
              params: engineParams,
            }
          )
        : Promise.resolve(null),

      fetchFrame
        ? axios.get(
            `${API_BASE_URL}/api/sap-offline-vins`,
            {
              params: frameParams,
            }
          )
        : Promise.resolve(null),
    ]);

  const apiErrors = [];

  if (
    fetchEngine &&
    engineResult.status === "rejected"
  ) {
    apiErrors.push(
      engineResult.reason?.response?.data?.message ||
        engineResult.reason?.message ||
        "Unable to load Engine SAP records."
    );
  }

  if (
    fetchFrame &&
    frameResult.status === "rejected"
  ) {
    apiErrors.push(
      frameResult.reason?.response?.data?.message ||
        frameResult.reason?.message ||
        "Unable to load Frame SAP records."
    );
  }

  if (
    fetchEngine &&
    fetchFrame &&
    engineResult.status === "rejected" &&
    frameResult.status === "rejected"
  ) {
    throw new Error(
      apiErrors.join(" ")
    );
  }

  const enginePayload =
    getApiPayload(engineResult);

  const framePayload =
    getApiPayload(frameResult);

  const rawEngineRows = fetchEngine
    ? getApiRows(enginePayload)
    : [];

  const rawFrameRows = fetchFrame
    ? getApiRows(framePayload)
    : [];

  const engineRows = rawEngineRows.map(
    (row, index) =>
      normalizeSapRow(
        row,
        "ENGINE",
        index
      )
  );

  const frameRows = rawFrameRows.map(
    (row, index) =>
      normalizeSapRow(
        row,
        "FRAME",
        index
      )
  );

  const engineTotal = fetchEngine
    ? getApiTotal(
        enginePayload,
        engineRows
      )
    : 0;

  const frameTotal = fetchFrame
    ? getApiTotal(
        framePayload,
        frameRows
      )
    : 0;

  const engineTotalPages = fetchEngine
    ? getApiTotalPages(
        enginePayload,
        engineTotal,
        apiLimit
      )
    : 1;

  const frameTotalPages = fetchFrame
    ? getApiTotalPages(
        framePayload,
        frameTotal,
        apiLimit
      )
    : 1;

  const combinedRows = [
    ...engineRows,
    ...frameRows,
  ].sort((first, second) => {
    const firstTime = first.checked_at
      ? new Date(first.checked_at).getTime()
      : 0;

    const secondTime = second.checked_at
      ? new Date(second.checked_at).getTime()
      : 0;

    return secondTime - firstTime;
  });

  const previousEngineRecords =
    fetchEngine
      ? Math.min(
          (page - 1) * apiLimit,
          engineTotal
        )
      : 0;

  const previousFrameRecords =
    fetchFrame
      ? Math.min(
          (page - 1) * apiLimit,
          frameTotal
        )
      : 0;

  return {
    data: combinedRows,
    total: engineTotal + frameTotal,
    totalPages: Math.max(
      engineTotalPages,
      frameTotalPages,
      1
    ),
    previousRecordCount:
      previousEngineRecords +
      previousFrameRecords,
    apiErrors,
  };
};

const SapOfflineEngineStatus = () => {
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [limit] = useState(50);
  const [selectedRow, setSelectedRow] = useState(null);

 const {
  data: offlineResponse,
  isLoading,
  isFetching,
  isError,
  error,
  refetch,
} = useQuery({
  queryKey: [
    "sap-offline-reports",
    filters,
    page,
    limit,
  ],
  queryFn: fetchSapOfflineReports,
  keepPreviousData: true,
});

  const rows = offlineResponse?.data || [];
  const total = offlineResponse?.total || 0;
  const totalPages = offlineResponse?.totalPages || 1;

 const currentPageRows = useMemo(() => {
  const previousRecordCount =
    offlineResponse?.previousRecordCount || 0;

  return rows.map((row, index) => ({
    ...row,
    sr_no:
      previousRecordCount +
      index +
      1,
  }));
}, [
  rows,
  offlineResponse?.previousRecordCount,
]);


  const handleFilterChange = (key, value) => {
    setPage(1);
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    setPage(1);
  };

  const formatDateTime = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const parseJsonValue = (value) => {
    if (!value) return null;

    if (typeof value === "object") {
      return value;
    }

    try {
      return JSON.parse(value);
    } catch (error) {
      return null;
    }
  };

  const makeArray = (value) => {
    if (!value) return [];

    if (Array.isArray(value)) {
      return value;
    }

    if (typeof value === "object") {
      if (Array.isArray(value.data)) return value.data;
      if (Array.isArray(value.response)) return value.response;
      if (Array.isArray(value.stages)) return value.stages;
      if (Array.isArray(value.stage_details)) return value.stage_details;

      return [value];
    }

    return [];
  };

  const formatTableValue = (value) => {
    if (value === true) {
      return <span className="badge bg-success">True</span>;
    }

    if (value === false) {
      return <span className="badge bg-secondary">False</span>;
    }

    if (value === null || value === undefined || value === "") {
      return "-";
    }

    if (typeof value === "object") {
      return JSON.stringify(value);
    }

    return String(value);
  };

  const getOverallBadge = (status) => {
    if (status === "OK") {
      return <span className="badge bg-success">OK</span>;
    }

    if (status === "NOK") {
      return <span className="badge bg-danger">NOK</span>;
    }

    return <span className="badge bg-secondary">-</span>;
  };

  const getBoolBadge = (value) => {
    if (value === true) {
      return <span className="badge bg-success">True</span>;
    }

    if (value === false) {
      return <span className="badge bg-secondary">False</span>;
    }

    return <span className="badge bg-light text-dark border">-</span>;
  };

  const getApiStatusBadge = (status) => {
    if (!status) {
      return <span className="badge bg-light text-dark border">Pending</span>;
    }

    const value = String(status).toLowerCase();

    if (value.includes("success") || value.includes("ok") || value.includes("saved")) {
      return <span className="badge bg-success">{status}</span>;
    }

    if (value.includes("fail") || value.includes("error") || value.includes("nok")) {
      return <span className="badge bg-danger">{status}</span>;
    }

    return <span className="badge bg-warning text-dark">{status}</span>;
  };

  const getStatusBadge = (status) => {
    if (!status) {
      return <span className="badge bg-light text-dark border">-</span>;
    }

    const value = String(status).toLowerCase();

    if (
      value === "ok" ||
      value === "true" ||
      value.includes("success") ||
      value.includes("saved")
    ) {
      return <span className="badge bg-success">{String(status)}</span>;
    }

    if (
      value === "nok" ||
      value === "false" ||
      value.includes("fail") ||
      value.includes("error")
    ) {
      return <span className="badge bg-danger">{String(status)}</span>;
    }

    return <span className="badge bg-secondary">{String(status)}</span>;
  };

  const getStageField = (stage, camelKey, snakeKey, fallbackKey = null) => {
    if (!stage) return null;

    if (stage[camelKey] !== undefined) return stage[camelKey];
    if (stage[snakeKey] !== undefined) return stage[snakeKey];
    if (fallbackKey && stage[fallbackKey] !== undefined) return stage[fallbackKey];

    return null;
  };

  

  const stageDetailsRows = selectedRow
    ? makeArray(parseJsonValue(selectedRow.stage_details))
    : [];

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
          <div>
            <h4 className="fw-bold mb-1">
  SAP Offline Engine & Frame Reports
</h4>
          </div>



          <div className="d-flex gap-2 flex-wrap align-items-center">

            <select
  className="form-select"
  style={{ width: 145 }}
  value={filters.line_type}
  onChange={(e) =>
    handleFilterChange(
      "line_type",
      e.target.value
    )
  }
>
  <option value="ALL">All Lines</option>
  <option value="ENGINE">
    Engine Line
  </option>
  <option value="FRAME">
    Frame Line
  </option>
</select>

            <input
              className="form-control"
              placeholder="Engine / Frame"
              style={{ width: 170 }}
              value={filters.engine_no}
              onChange={(e) => handleFilterChange("engine_no", e.target.value)}
            />

            <input
              type="date"
              className="form-control"
              style={{ width: 150 }}
              value={filters.fromDate}
              onChange={(e) => handleFilterChange("fromDate", e.target.value)}
            />

            <input
              type="date"
              className="form-control"
              style={{ width: 150 }}
              value={filters.toDate}
              onChange={(e) => handleFilterChange("toDate", e.target.value)}
            />

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={handleReset}
              title="Reset Filters"
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-danger btn-sm d-flex align-items-center gap-1"
              onClick={() => refetch()}
              title="Refresh"
            >
              <RefreshCcw size={14} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
        <table className="table table-bordered align-middle mb-0">
          <thead>
            <tr className="text-muted">
              <th>Sr</th>
              <th>Engine / Frame</th>
              <th>Line</th>
              <th>Model</th>
            
              <th>Required</th>
              <th>OK</th>
              <th>NOK</th>
              <th>Overall</th>
              <th>Offline Checked</th>
           
              <th>Checked At</th>
              <th className="text-end">View</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td colSpan="13" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading &&
  !isError &&
  currentPageRows.map((row) => (
                <tr key={row.row_key}>
                  <td>{row.sr_no}</td>
                  <td className="fw-semibold">{row.engine_no || "-"}</td>
                  <td>
  <span
    className={`badge ${
      row.line_type === "FRAME"
        ? "bg-primary"
        : "bg-dark"
    }`}
  >
    {row.line_type}
  </span>
</td>
                  <td>{row.model_code || "-"}</td>
                  
                  <td>{row.required_stage_count ?? 0}</td>
                  <td>{row.ok_stage_count ?? 0}</td>
                  <td>{row.nok_stage_count ?? 0}</td>
                  <td>{getOverallBadge(row.overall_status)}</td>
                  <td>{getBoolBadge(row.sap_offline_checked)}</td>
                
                  <td>{formatDateTime(row.checked_at)}</td>
                  <td className="text-end">
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => setSelectedRow(row)}
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}

            {!isLoading &&
  !isError &&
  currentPageRows.length === 0 && (
              <tr>
                <td colSpan="13" className="text-center text-muted py-4">
                  No SAP offline engine records found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 p-3 border-top">
          <small className="text-muted">
            Showing {currentPageRows.length} of {total} records
            {isFetching ? " | Refreshing..." : ""}
          </small>

          <div className="d-flex align-items-center gap-2">
            <button
              className="btn btn-outline-secondary btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            >
              Previous
            </button>

            <span className="small text-muted">
              Page {page} of {totalPages}
            </span>

            <button
              className="btn btn-outline-secondary btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {selectedRow && (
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
              width: 1100,
              maxWidth: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
              <div>
                <h5 className="mb-1">SAP Offline Details</h5>
                <small className="text-muted">
                  Engine / VIN: {selectedRow.engine_no || "-"}
                </small>
              </div>

              <button
                className="btn btn-secondary"
                onClick={() => setSelectedRow(null)}
              >
                Close
              </button>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label text-muted">Model</label>
                <div className="fw-semibold">{selectedRow.model_code || "-"}</div>
              </div>

              <div className="col-md-4">
  <label className="form-label text-muted">
    Line
  </label>

  <div>
    <span
      className={`badge ${
        selectedRow.line_type === "FRAME"
          ? "bg-primary"
          : "bg-dark"
      }`}
    >
      {selectedRow.line_type || "-"}
    </span>
  </div>
</div>

             

              <div className="col-md-4">
                <label className="form-label text-muted">SAP Stage</label>
                <div className="fw-semibold">
                  {selectedRow.sap_stage_no || "-"}
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label text-muted">Overall Status</label>
                <div>{getOverallBadge(selectedRow.overall_status)}</div>
              </div>

              <div className="col-md-4">
                <label className="form-label text-muted">SAP Offline Checked</label>
                <div>{getBoolBadge(selectedRow.sap_offline_checked)}</div>
              </div>

              

              <div className="col-md-4">
                <label className="form-label text-muted">Required Stages</label>
                <div className="fw-semibold">
                  {selectedRow.required_stage_count ?? 0}
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label text-muted">OK Stages</label>
                <div className="fw-semibold text-success">
                  {selectedRow.ok_stage_count ?? 0}
                </div>
              </div>

              
            </div>

            <div className="mb-3">
              <label className="form-label text-muted">SAP Status</label>
              <div>{getApiStatusBadge(selectedRow.sap_api_status)}</div>
            </div>

          

            <div className="mb-3">
              <label className="form-label text-muted">Stage Details</label>

              <div
                className="table-responsive border rounded-3"
                style={{ maxHeight: 360, overflowY: "auto" }}
              >
                <table className="table table-bordered table-sm align-middle mb-0">
                  <thead
                    className="table-light"
                    style={{
                      position: "sticky",
                      top: 0,
                      zIndex: 1,
                    }}
                  >
                    <tr>
                      <th>Sr</th>
                      <th>Stage No</th>
                      <th>Stage Name</th>
                    
                   
                   
                      <th>Final Status</th>
                      <th>Reason</th>
                      <th>Is OK</th>
                    </tr>
                  </thead>

                  <tbody>
                    {stageDetailsRows.length > 0 ? (
                      stageDetailsRows.map((stage, index) => {
                        const stageNo = getStageField(stage, "stageNo", "stage_no");
                        const stageName = getStageField(stage, "stageName", "stage_name");
                        
                       
                        const dbResult = getStageField(stage, "dbResult", "db_result");
                        const finalStatus = getStageField(
                          stage,
                          "finalStatus",
                          "final_status"
                        );
                        const reason = getStageField(stage, "reason", "reason");
                        const isOk = getStageField(stage, "isOk", "is_ok");

                        return (
                          <tr key={index}>
                            <td>{index + 1}</td>
                            <td>{formatTableValue(stageNo)}</td>
                            <td>{formatTableValue(stageName)}</td>
                          
                          
                       
                           
                            <td>{getStatusBadge(finalStatus)}</td>
                            <td>{formatTableValue(reason)}</td>
                            <td>{formatTableValue(isOk)}</td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="7" className="text-center text-muted py-3">
                          No stage details found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="d-flex justify-content-end">
              
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SapOfflineEngineStatus;