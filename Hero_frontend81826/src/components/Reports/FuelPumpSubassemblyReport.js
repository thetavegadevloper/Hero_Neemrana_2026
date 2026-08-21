
// import { useMemo, useState } from "react";
// import axios from "axios";
// import { Download, Eye, RotateCcw } from "lucide-react";
// import { useQuery, keepPreviousData } from "@tanstack/react-query";
// import API_BASE_URL from "../../config";

// const PAGE_SIZE = 50;

// const FuelPumpSubassemblyReport = () => {
//   const [filters, setFilters] = useState({
//     barcode: "",
//     station_name: "",
//     program_no: "",
//     count_value: "",
//     result_value: "",
//     result_text: "",
//     overall_status: "",
//     scan_status: "",
//     gun_interlock_bypass: "",
//     maintenance_bypass: "",
//     cycle_complete: "",
//     pass_result: "",
//     fail_result: "",
//     final_cycle_complete: "",
//     startDate: "",
//     endDate: "",
//   });

//   const [page, setPage] = useState(1);

//   // Any filter change should reset back to page 1
//   const updateFilters = (patch) => {
//     setFilters((prev) => ({ ...prev, ...patch }));
//     setPage(1);
//   };

//   const [viewRow, setViewRow] = useState(null);

//   const getStartDateTime = (date) => {
//     if (!date) return "";
//     return `${date} 00:00:00`;
//   };

//   const getEndDateTime = (date) => {
//     if (!date) return "";
//     return `${date} 23:59:59.999`;
//   };

//   const formatDateTime = (value) => {
//     if (!value) return "-";

//     const date = new Date(value);

//     if (Number.isNaN(date.getTime())) return "-";

//     return date.toLocaleString();
//   };

//   const formatValue = (value) => {
//     if (value === null || value === undefined || value === "") return "-";
//     return value;
//   };

//   const formatBoolean = (value) => {
//     if (value === true) return "YES";
//     if (value === false) return "NO";
//     return "-";
//   };

//   const getBooleanBadgeClass = (value) => {
//     if (value === true) return "bg-success";
//     if (value === false) return "bg-secondary";
//     return "bg-light text-dark";
//   };

//   const getStatusBadgeClass = (status) => {
//     const value = String(status || "").toUpperCase();

//     if (
//       value === "OK" ||
//       value === "PASS" ||
//       value === "PASSED" ||
//       value === "SUCCESS"
//     ) {
//       return "bg-success";
//     }

//     if (
//       value === "NOK" ||
//       value === "FAIL" ||
//       value === "FAILED" ||
//       value === "NG"
//     ) {
//       return "bg-danger";
//     }

//     if (value === "BYPASS" || value === "BYPASSED") {
//       return "bg-warning text-dark";
//     }

//     return "bg-secondary";
//   };

//   const buildQueryParams = () => {
//     const params = new URLSearchParams();

//     Object.entries(filters).forEach(([key, value]) => {
//       if (!value) return;

//       if (key === "startDate") {
//         params.append("startDate", getStartDateTime(value));
//         return;
//       }

//       if (key === "endDate") {
//         params.append("endDate", getEndDateTime(value));
//         return;
//       }

//       params.append(key, value);
//     });

//     params.append("page", page);
//     params.append("pageSize", PAGE_SIZE);

//     return params.toString();
//   };

//   const {
//     data: queryResult,
//     isLoading,
//     isError,
//     error,
//     isFetching,
//   } = useQuery({
//     queryKey: ["fuelPumpSubassemblyReport", filters, page],
//     queryFn: async () => {
//       const queryString = buildQueryParams();

//       const url = queryString
//         ? `${API_BASE_URL}/api/fuel-pump-subassembly/report?${queryString}`
//         : `${API_BASE_URL}/api/fuel-pump-subassembly/report`;

//       const res = await axios.get(url);

//       // Backward compatible: handles both old plain-array shape and new
//       // paginated { data, pagination } shape from the backend.
//       if (Array.isArray(res.data)) {
//         return { rows: res.data, pagination: null };
//       }

//       return {
//         rows: res.data?.data || [],
//         pagination: res.data?.pagination || null,
//       };
//     },
//     staleTime: 1000 * 30,
//     placeholderData: keepPreviousData,
//   });

//   const reportData = queryResult?.rows ?? [];
//   const paginationInfo = queryResult?.pagination;

//   const stationOptions = useMemo(() => {
//     return [
//       ...new Set(reportData.map((row) => row.station_name).filter(Boolean)),
//     ];
//   }, [reportData]);

//   const overallStatusOptions = useMemo(() => {
//     return [
//       ...new Set(reportData.map((row) => row.overall_status).filter(Boolean)),
//     ];
//   }, [reportData]);

//   const resultTextOptions = useMemo(() => {
//     return [
//       ...new Set(reportData.map((row) => row.result_text).filter(Boolean)),
//     ];
//   }, [reportData]);

//   const resetFilters = () => {
//     setFilters({
//       barcode: "",
//       station_name: "",
//       program_no: "",
//       count_value: "",
//       result_value: "",
//       result_text: "",
//       overall_status: "",
//       scan_status: "",
//       gun_interlock_bypass: "",
//       maintenance_bypass: "",
//       cycle_complete: "",
//       pass_result: "",
//       fail_result: "",
//       final_cycle_complete: "",
//       startDate: "",
//       endDate: "",
//     });
//     setPage(1);
//   };

//   const sanitizeFileNamePart = (value) => {
//     return String(value || "")
//       .trim()
//       .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
//       .replace(/\s+/g, "_");
//   };

//   const getExportFileName = () => {
//     const parts = ["Fuel_Pump_Subassembly_Report"];

//     if (filters.barcode) {
//       parts.push(`Barcode_${sanitizeFileNamePart(filters.barcode)}`);
//     }

//     if (filters.station_name) {
//       parts.push(sanitizeFileNamePart(filters.station_name));
//     }

//     if (filters.overall_status) {
//       parts.push(sanitizeFileNamePart(filters.overall_status));
//     }

//     if (filters.startDate && filters.endDate) {
//       parts.push(`${filters.startDate}_to_${filters.endDate}`);
//     } else if (filters.startDate) {
//       parts.push(`from_${filters.startDate}`);
//     } else if (filters.endDate) {
//       parts.push(`upto_${filters.endDate}`);
//     } else {
//       parts.push(new Date().toISOString().slice(0, 10));
//     }

//     parts.push(`page${page}`);

//     return `${parts.filter(Boolean).join("_")}.csv`;
//   };

//   const convertToCSV = (rows) => {
//     if (!rows.length) return "";

//     const headers = Object.keys(rows[0]);

//     const escapeCSVValue = (value) => {
//       if (value === null || value === undefined) return '""';

//       return `"${String(value).replace(/"/g, '""')}"`;
//     };

//     const csvRows = [
//       headers.map(escapeCSVValue).join(","),
//       ...rows.map((row) =>
//         headers.map((header) => escapeCSVValue(row[header])).join(",")
//       ),
//     ];

//     return csvRows.join("\n");
//   };

//   const buildExportRows = () => {
//     return reportData.map((row, index) => ({
//       "Sr No.": index + 1,
//       "Station Name": row.station_name || "-",
      
//       Barcode: row.barcode || "-",
      
      
      
//       "Overall Status": row.overall_status || "-",
//       Torque1: formatValue(row.torque1),
//       Torque2: formatValue(row.torque2),
//       Torque3: formatValue(row.torque3),
//       Torque4: formatValue(row.torque4),
//       Torque5: formatValue(row.torque5),
//       Torque6: formatValue(row.torque6),
//       Angle1: formatValue(row.angle1),
//       Angle2: formatValue(row.angle2),
//       Angle3: formatValue(row.angle3),
//       Angle4: formatValue(row.angle4),
//       Angle5: formatValue(row.angle5),
//       Angle6: formatValue(row.angle6),
//       "Result Timestamp": formatDateTime(row.result_timestamp),
     
//     }));
//   };

//   const handleExportCSV = () => {
//     if (!reportData.length) {
//       alert("No data available to export.");
//       return;
//     }

//     const exportRows = buildExportRows();
//     const csvContent = convertToCSV(exportRows);

//     const blob = new Blob([csvContent], {
//       type: "text/csv;charset=utf-8;",
//     });

//     const url = window.URL.createObjectURL(blob);

//     const link = document.createElement("a");
//     link.href = url;
//     link.setAttribute("download", getExportFileName());

//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);

//     window.URL.revokeObjectURL(url);
//   };

//   const renderBooleanBadge = (value) => {
//     return (
//       <span className={`badge ${getBooleanBadgeClass(value)}`}>
//         {formatBoolean(value)}
//       </span>
//     );
//   };

//   return (
//     <div
//       className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2"
//       style={{ maxHeight: "900px", overflowY: "auto" }}
//     >
//       <div
//         className="card shadow-sm rounded-4 mb-2 mx-2 mt-2"
//         style={{
//           borderLeft: "5px solid #dc3545",
//         }}
//       >
//         <div className="card-body">
//           <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
//             <div>
//               <h4 className="fw-bold mb-1">Fuel Pump Subassembly Reports</h4>
              
//             </div>

//             <div className="d-flex gap-2 flex-wrap align-items-center">
//               <input
//                 type="date"
//                 className="form-control"
//                 style={{ width: 160 }}
//                 value={filters.startDate}
//                 onChange={(e) => updateFilters({ startDate: e.target.value })}
//               />

//               <input
//                 type="date"
//                 className="form-control"
//                 style={{ width: 160 }}
//                 value={filters.endDate}
//                 onChange={(e) => updateFilters({ endDate: e.target.value })}
//               />

//               <input
//                 className="form-control"
//                 placeholder="Barcode"
//                 style={{ width: 180 }}
//                 value={filters.barcode}
//                 onChange={(e) => updateFilters({ barcode: e.target.value })}
//               />

              

//               <datalist id="station-options">
//                 {stationOptions.map((station) => (
//                   <option key={station} value={station} />
//                 ))}
//               </datalist>

              

             

              

              

//               <datalist id="result-text-options">
//                 {resultTextOptions.map((item) => (
//                   <option key={item} value={item} />
//                 ))}
//               </datalist>

//               <input
//                 className="form-control"
//                 placeholder="Overall Status"
//                 list="overall-status-options"
//                 style={{ width: 170 }}
//                 value={filters.overall_status}
//                 onChange={(e) =>
//                   updateFilters({ overall_status: e.target.value })
//                 }
//               />

//               <datalist id="overall-status-options">
//                 {overallStatusOptions.map((item) => (
//                   <option key={item} value={item} />
//                 ))}
//               </datalist>

              

              

            

              

              

              

              

//               <button
//                 className="btn btn-success btn-sm d-flex align-items-center justify-content-center gap-1"
//                 style={{
//                   height: 38,
//                   minWidth: 95,
//                 }}
//                 onClick={handleExportCSV}
//                 title="Download CSV report (current page)"
//               >
//                 <Download size={14} />
//                 Export
//               </button>

//               <button
//                 className="btn btn-sm d-flex align-items-center justify-content-center"
//                 style={{
//                   background: "#d3e7f3",
//                   width: 38,
//                   height: 38,
//                 }}
//                 onClick={resetFilters}
//                 title="Reset Filters"
//               >
//                 <RotateCcw size={14} />
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {isError && (
//         <div className="alert alert-danger mx-3 my-2">
//           Failed to load report data: {error?.message || "Unknown error"}
//         </div>
//       )}

//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-1 mx-2">
//         <table className="table table-bordered align-middle mb-0">
//           <thead className="border-bottom">
//             <tr className="text-muted">
//               <th>Sr No.</th>
//               <th>Station</th>
//               <th>Barcode</th>
              
             
//               {/* <th>Scan</th>
//               <th>Gun Bypass</th>
//               <th>Maint. Bypass</th>
//               <th>Cycle</th>
//               <th>Pass</th>
//               <th>Fail</th>
//               <th>Final Cycle</th> */}
//               {/* <th>Result Text</th> */}
//               <th>Overall Status</th>
//               <th>Torque 1</th>
//               <th>Torque 2</th>
//               <th>Torque 3</th>
//               <th>Torque 4</th>
//               <th>Torque 5</th>
//               <th>Torque 6</th>
//               <th>Result Time</th>
//               <th>View</th>
//             </tr>
//           </thead>

//           <tbody>
//             {isLoading && (
//               <tr>
//                 <td colSpan="22" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!isLoading && reportData.length === 0 && (
//               <tr>
//                 <td colSpan="22" className="text-center py-4 text-muted">
//                   No records found
//                 </td>
//               </tr>
//             )}

//             {!isLoading &&
//               reportData.map((row, index) => (
//                 <tr key={row.id || index}>
//                   <td>{index + 1}</td>
//                   <td>{row.station_name || "-"}</td>
//                   <td>{row.barcode || "-"}</td>
                  
                

//                   {/* <td>{renderBooleanBadge(row.scan_status)}</td>
//                   <td>{renderBooleanBadge(row.gun_interlock_bypass)}</td>
//                   <td>{renderBooleanBadge(row.maintenance_bypass)}</td>
//                   <td>{renderBooleanBadge(row.cycle_complete)}</td>
//                   <td>{renderBooleanBadge(row.pass_result)}</td>
//                   <td>{renderBooleanBadge(row.fail_result)}</td>
//                   <td>{renderBooleanBadge(row.final_cycle_complete)}</td> */}

//                   {/* <td>{row.result_text || "-"}</td> */}

//                   <td>
//                     <span
//                       className={`badge ${getStatusBadgeClass(
//                         row.overall_status
//                       )}`}
//                     >
//                       {row.overall_status || "-"}
//                     </span>
//                   </td>

//                   <td>{formatValue(row.torque1)}</td>
//                   <td>{formatValue(row.torque2)}</td>
//                   <td>{formatValue(row.torque3)}</td>
//                   <td>{formatValue(row.torque4)}</td>
//                   <td>{formatValue(row.torque5)}</td>
//                   <td>{formatValue(row.torque6)}</td>

//                   <td>
//                     {formatDateTime(row.result_timestamp || row.created_at)}
//                   </td>

//                   <td>
//                     <button
//                       className="btn btn-outline-primary btn-sm"
//                       onClick={() => setViewRow(row)}
//                     >
//                       <Eye size={14} />
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//           </tbody>
//         </table>

//         {paginationInfo && (
//           <div className="d-flex justify-content-between align-items-center px-3 py-2 flex-wrap gap-2">
//             <div className="text-muted small">
//               Showing{" "}
//               {paginationInfo.totalCount === 0
//                 ? 0
//                 : (paginationInfo.page - 1) * paginationInfo.pageSize + 1}
//               –
//               {Math.min(
//                 paginationInfo.page * paginationInfo.pageSize,
//                 paginationInfo.totalCount,
//               )}{" "}
//               of {paginationInfo.totalCount} records
//               {isFetching ? " (refreshing...)" : ""}
//             </div>

//             <div className="d-flex align-items-center gap-2">
//               <button
//                 className="btn btn-outline-secondary btn-sm"
//                 disabled={page <= 1 || isFetching}
//                 onClick={() => setPage((p) => Math.max(1, p - 1))}
//               >
//                 Previous
//               </button>

//               <span className="small">
//                 Page {paginationInfo.page} of {paginationInfo.totalPages || 1}
//               </span>

//               <button
//                 className="btn btn-outline-secondary btn-sm"
//                 disabled={
//                   page >= (paginationInfo.totalPages || 1) || isFetching
//                 }
//                 onClick={() => setPage((p) => p + 1)}
//               >
//                 Next
//               </button>
//             </div>
//           </div>
//         )}
//       </div>

//       {viewRow && (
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
//               width: 950,
//               maxWidth: "95vw",
//               maxHeight: "85vh",
//               overflowY: "auto",
//             }}
//           >
//             <div className="d-flex justify-content-between align-items-center mb-3">
//               <div>
//                 <h5 className="mb-1 fw-semibold">
//                   Fuel Pump Details
//                 </h5>

//                 <div style={{ fontSize: 12, color: "#6c757d" }}>
//                   Barcode: {viewRow.barcode || "-"} | Station:{" "}
//                   {viewRow.station_name || "-"} 
//                 </div>
//               </div>

//               <button
//                 className="btn btn-secondary btn-sm"
//                 onClick={() => setViewRow(null)}
//               >
//                 Close
//               </button>
//             </div>

//             <div
//               className="mb-4 p-3 rounded-3"
//               style={{
//                 border: "1px solid #dee2e6",
//                 background: "#fafafa",
//               }}
//             >
//               <h6 className="fw-bold mb-3">Cycle Status</h6>

//               <table className="table table-bordered table-sm bg-white mb-0">
//                 <tbody>
                  

                  

//                   <tr>
                    
                    
//                     <th>Overall Status</th>
//                     <td>
//                       <span
//                         className={`badge ${getStatusBadgeClass(
//                           viewRow.overall_status
//                         )}`}
//                       >
//                         {viewRow.overall_status || "-"}
//                       </span>
//                     </td>
//                     <th>Result Timestamp</th>
//                     <td>{formatDateTime(viewRow.result_timestamp)}</td>
//                   </tr>

//                   <tr>
                    
                    
//                   </tr>

//                   <tr>
                    
                    
//                   </tr>
//                 </tbody>
//               </table>
//             </div>

//             <div
//               className="mb-4 p-3 rounded-3"
//               style={{
//                 border: "1px solid #dee2e6",
//                 background: "#fafafa",
//               }}
//             >
//               <h6 className="fw-bold mb-3">Torque & Angle Details</h6>

//               <table className="table table-bordered table-sm bg-white mb-0">
//                 <thead>
//                   <tr>
//                     <th>Bolt No.</th>
//                     <th>Torque</th>
//                     <th>Angle</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {[1, 2, 3, 4, 5, 6].map((no) => (
//                     <tr key={no}>
//                       <td>Bolt {no}</td>
//                       <td>{formatValue(viewRow[`torque${no}`])}</td>
//                       <td>{formatValue(viewRow[`angle${no}`])}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default FuelPumpSubassemblyReport;





// code with pagination and export all functionality


import { useMemo, useState } from "react";
import axios from "axios";
import { Download, Eye, RotateCcw } from "lucide-react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import API_BASE_URL from "../../config";

const PAGE_SIZE = 50;

const FuelPumpSubassemblyReport = () => {
  const [filters, setFilters] = useState({
    barcode: "",
    station_name: "",
    program_no: "",
    count_value: "",
    result_value: "",
    result_text: "",
    overall_status: "",
    scan_status: "",
    gun_interlock_bypass: "",
    maintenance_bypass: "",
    cycle_complete: "",
    pass_result: "",
    fail_result: "",
    final_cycle_complete: "",
    startDate: "",
    endDate: "",
  });

  const [page, setPage] = useState(1);

  // Any filter change should reset back to page 1
  const updateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const [viewRow, setViewRow] = useState(null);

  const getStartDateTime = (date) => {
    if (!date) return "";
    return `${date} 00:00:00`;
  };

  const getEndDateTime = (date) => {
    if (!date) return "";
    return `${date} 23:59:59.999`;
  };

  const formatDateTime = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString();
  };

  const formatValue = (value) => {
    if (value === null || value === undefined || value === "") return "-";
    return value;
  };

  const formatBoolean = (value) => {
    if (value === true) return "YES";
    if (value === false) return "NO";
    return "-";
  };

  const getBooleanBadgeClass = (value) => {
    if (value === true) return "bg-success";
    if (value === false) return "bg-secondary";
    return "bg-light text-dark";
  };

  const getStatusBadgeClass = (status) => {
    const value = String(status || "").toUpperCase();

    if (
      value === "OK" ||
      value === "PASS" ||
      value === "PASSED" ||
      value === "SUCCESS"
    ) {
      return "bg-success";
    }

    if (
      value === "NOK" ||
      value === "FAIL" ||
      value === "FAILED" ||
      value === "NG"
    ) {
      return "bg-danger";
    }

    if (value === "BYPASS" || value === "BYPASSED") {
      return "bg-warning text-dark";
    }

    return "bg-secondary";
  };

  const buildQueryParams = () => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (!value) return;

      if (key === "startDate") {
        params.append("startDate", getStartDateTime(value));
        return;
      }

      if (key === "endDate") {
        params.append("endDate", getEndDateTime(value));
        return;
      }

      params.append(key, value);
    });

    params.append("page", page);
    params.append("pageSize", PAGE_SIZE);

    return params.toString();
  };

  const {
    data: queryResult,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ["fuelPumpSubassemblyReport", filters, page],
    queryFn: async () => {
      const queryString = buildQueryParams();

      const url = queryString
        ? `${API_BASE_URL}/api/fuel-pump-subassembly/report?${queryString}`
        : `${API_BASE_URL}/api/fuel-pump-subassembly/report`;

      const res = await axios.get(url);

      // Backward compatible: handles both old plain-array shape and new
      // paginated { data, pagination } shape from the backend.
      if (Array.isArray(res.data)) {
        return { rows: res.data, pagination: null };
      }

      return {
        rows: res.data?.data || [],
        pagination: res.data?.pagination || null,
      };
    },
    staleTime: 1000 * 30,
    placeholderData: keepPreviousData,
  });

  const reportData = queryResult?.rows ?? [];
  const paginationInfo = queryResult?.pagination;

  const stationOptions = useMemo(() => {
    return [
      ...new Set(reportData.map((row) => row.station_name).filter(Boolean)),
    ];
  }, [reportData]);

  const overallStatusOptions = useMemo(() => {
    return [
      ...new Set(reportData.map((row) => row.overall_status).filter(Boolean)),
    ];
  }, [reportData]);

  const resultTextOptions = useMemo(() => {
    return [
      ...new Set(reportData.map((row) => row.result_text).filter(Boolean)),
    ];
  }, [reportData]);

  const resetFilters = () => {
    setFilters({
      barcode: "",
      station_name: "",
      program_no: "",
      count_value: "",
      result_value: "",
      result_text: "",
      overall_status: "",
      scan_status: "",
      gun_interlock_bypass: "",
      maintenance_bypass: "",
      cycle_complete: "",
      pass_result: "",
      fail_result: "",
      final_cycle_complete: "",
      startDate: "",
      endDate: "",
    });
    setPage(1);
  };

  const sanitizeFileNamePart = (value) => {
    return String(value || "")
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .replace(/\s+/g, "_");
  };

  const getExportFileName = () => {
    const parts = ["Fuel_Pump_Subassembly_Report"];

    if (filters.barcode) {
      parts.push(`Barcode_${sanitizeFileNamePart(filters.barcode)}`);
    }

    if (filters.station_name) {
      parts.push(sanitizeFileNamePart(filters.station_name));
    }

    if (filters.overall_status) {
      parts.push(sanitizeFileNamePart(filters.overall_status));
    }

    if (filters.startDate && filters.endDate) {
      parts.push(`${filters.startDate}_to_${filters.endDate}`);
    } else if (filters.startDate) {
      parts.push(`from_${filters.startDate}`);
    } else if (filters.endDate) {
      parts.push(`upto_${filters.endDate}`);
    } else {
      parts.push(new Date().toISOString().slice(0, 10));
    }

   

    return `${parts.filter(Boolean).join("_")}.csv`;
  };

  const convertToCSV = (rows) => {
    if (!rows.length) return "";

    const headers = Object.keys(rows[0]);

    const escapeCSVValue = (value) => {
      if (value === null || value === undefined) return '""';

      return `"${String(value).replace(/"/g, '""')}"`;
    };

    const csvRows = [
      headers.map(escapeCSVValue).join(","),
      ...rows.map((row) =>
        headers.map((header) => escapeCSVValue(row[header])).join(",")
      ),
    ];

    return csvRows.join("\n");
  };

const buildExportRows = (data) => {
  return data.map((row, index) => ({
      "Sr No.": index + 1,
      "Station Name": row.station_name || "-",
      
      Barcode: row.barcode || "-",
      
      
      
      "Overall Status": row.overall_status || "-",
      Torque1: formatValue(row.torque1),
      Torque2: formatValue(row.torque2),
      Torque3: formatValue(row.torque3),
      Torque4: formatValue(row.torque4),
      Torque5: formatValue(row.torque5),
      Torque6: formatValue(row.torque6),
      Angle1: formatValue(row.angle1),
      Angle2: formatValue(row.angle2),
      Angle3: formatValue(row.angle3),
      Angle4: formatValue(row.angle4),
      Angle5: formatValue(row.angle5),
      Angle6: formatValue(row.angle6),
      "Result Timestamp": formatDateTime(row.result_timestamp),
     
    }));
  };

const handleExportCSV = async () => {
  try {
    const params =
      new URLSearchParams();

    // ==========================================
    // SAME FILTERS AS TABLE
    // ==========================================

    Object.entries(filters).forEach(
      ([key, value]) => {
        if (
          value === undefined ||
          value === null ||
          value === ""
        ) {
          return;
        }

        if (key === "startDate") {
          params.append(
            "startDate",
            getStartDateTime(value)
          );

          return;
        }

        if (key === "endDate") {
          params.append(
            "endDate",
            getEndDateTime(value)
          );

          return;
        }

        params.append(
          key,
          value
        );
      }
    );

    // ==========================================
    // IMPORTANT
    // NO PAGE / PAGE SIZE FOR EXPORT
    // ==========================================

    params.append(
      "exportAll",
      "true"
    );

    const queryString =
      params.toString();

    const exportUrl =
      `${API_BASE_URL}/api/fuel-pump-subassembly/report?${queryString}`;

    console.log(
      "Fuel Pump Export URL:",
      exportUrl
    );

    // ==========================================
    // FETCH ALL MATCHING RECORDS
    // ==========================================

    const res =
      await axios.get(exportUrl);

    const exportData =
      Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];

    if (!exportData.length) {
      alert(
        "No data available to export."
      );

      return;
    }

    // ==========================================
    // BUILD EXPORT FROM ALL DATA
    // ==========================================

    const exportRows =
      buildExportRows(
        exportData
      );

    if (!exportRows.length) {
      alert(
        "No data available to export."
      );

      return;
    }

    const csvContent =
      convertToCSV(
        exportRows
      );

    const blob =
      new Blob(
        [csvContent],
        {
          type:
            "text/csv;charset=utf-8;",
        }
      );

    const url =
      window.URL.createObjectURL(
        blob
      );

    const link =
      document.createElement("a");

    link.href = url;

    link.setAttribute(
      "download",
      getExportFileName()
    );

    document.body.appendChild(
      link
    );

    link.click();

    document.body.removeChild(
      link
    );

    window.URL.revokeObjectURL(
      url
    );
  } catch (error) {
    console.error(
      "Fuel Pump report export failed:",
      error
    );

    alert(
      "Failed to export Fuel Pump report."
    );
  }
};

  const renderBooleanBadge = (value) => {
    return (
      <span className={`badge ${getBooleanBadgeClass(value)}`}>
        {formatBoolean(value)}
      </span>
    );
  };

  return (
    <div
      className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2"
      style={{ maxHeight: "900px", overflowY: "auto" }}
    >
      <div
        className="card shadow-sm rounded-4 mb-2 mx-2 mt-2"
        style={{
          borderLeft: "5px solid #dc3545",
        }}
      >
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <h4 className="fw-bold mb-1">Fuel Pump Subassembly Reports</h4>
              
            </div>

            <div className="d-flex gap-2 flex-wrap align-items-center">
              <input
                type="date"
                className="form-control"
                style={{ width: 160 }}
                value={filters.startDate}
                onChange={(e) => updateFilters({ startDate: e.target.value })}
              />

              <input
                type="date"
                className="form-control"
                style={{ width: 160 }}
                value={filters.endDate}
                onChange={(e) => updateFilters({ endDate: e.target.value })}
              />

              <input
                className="form-control"
                placeholder="Barcode"
                style={{ width: 180 }}
                value={filters.barcode}
                onChange={(e) => updateFilters({ barcode: e.target.value })}
              />

              

              <datalist id="station-options">
                {stationOptions.map((station) => (
                  <option key={station} value={station} />
                ))}
              </datalist>

              

             

              

              

              <datalist id="result-text-options">
                {resultTextOptions.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>

              <input
                className="form-control"
                placeholder="Overall Status"
                list="overall-status-options"
                style={{ width: 170 }}
                value={filters.overall_status}
                onChange={(e) =>
                  updateFilters({ overall_status: e.target.value })
                }
              />

              <datalist id="overall-status-options">
                {overallStatusOptions.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>

              

              

            

              

              

              

              

              <button
                className="btn btn-success btn-sm d-flex align-items-center justify-content-center gap-1"
                style={{
                  height: 38,
                  minWidth: 95,
                }}
                onClick={handleExportCSV}
                title="Export all matching records"
              >
                <Download size={14} />
                Export
              </button>

              <button
                className="btn btn-sm d-flex align-items-center justify-content-center"
                style={{
                  background: "#d3e7f3",
                  width: 38,
                  height: 38,
                }}
                onClick={resetFilters}
                title="Reset Filters"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {isError && (
        <div className="alert alert-danger mx-3 my-2">
          Failed to load report data: {error?.message || "Unknown error"}
        </div>
      )}

      <div className="table-responsive card shadow-sm border-0 rounded-4 my-1 mx-2">
        <table className="table table-bordered align-middle mb-0">
          <thead className="border-bottom">
            <tr className="text-muted">
              <th>Sr No.</th>
              <th>Station</th>
              <th>Barcode</th>
              
             
              {/* <th>Scan</th>
              <th>Gun Bypass</th>
              <th>Maint. Bypass</th>
              <th>Cycle</th>
              <th>Pass</th>
              <th>Fail</th>
              <th>Final Cycle</th> */}
              {/* <th>Result Text</th> */}
              <th>Overall Status</th>
              <th>Torque 1</th>
              <th>Torque 2</th>
              <th>Torque 3</th>
              <th>Torque 4</th>
              <th>Torque 5</th>
              <th>Torque 6</th>
              <th>Result Time</th>
              <th>View</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td colSpan="22" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading && reportData.length === 0 && (
              <tr>
                <td colSpan="22" className="text-center py-4 text-muted">
                  No records found
                </td>
              </tr>
            )}

            {!isLoading &&
              reportData.map((row, index) => (
                <tr key={row.id || index}>
                  <td>{index + 1}</td>
                  <td>{row.station_name || "-"}</td>
                  <td>{row.barcode || "-"}</td>
                  
                

                  {/* <td>{renderBooleanBadge(row.scan_status)}</td>
                  <td>{renderBooleanBadge(row.gun_interlock_bypass)}</td>
                  <td>{renderBooleanBadge(row.maintenance_bypass)}</td>
                  <td>{renderBooleanBadge(row.cycle_complete)}</td>
                  <td>{renderBooleanBadge(row.pass_result)}</td>
                  <td>{renderBooleanBadge(row.fail_result)}</td>
                  <td>{renderBooleanBadge(row.final_cycle_complete)}</td> */}

                  {/* <td>{row.result_text || "-"}</td> */}

                  <td>
                    <span
                      className={`badge ${getStatusBadgeClass(
                        row.overall_status
                      )}`}
                    >
                      {row.overall_status || "-"}
                    </span>
                  </td>

                  <td>{formatValue(row.torque1)}</td>
                  <td>{formatValue(row.torque2)}</td>
                  <td>{formatValue(row.torque3)}</td>
                  <td>{formatValue(row.torque4)}</td>
                  <td>{formatValue(row.torque5)}</td>
                  <td>{formatValue(row.torque6)}</td>

                  <td>
                    {formatDateTime(row.result_timestamp || row.created_at)}
                  </td>

                  <td>
                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => setViewRow(row)}
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        {paginationInfo && (
          <div className="d-flex justify-content-between align-items-center px-3 py-2 flex-wrap gap-2">
            <div className="text-muted small">
              Showing{" "}
              {paginationInfo.totalCount === 0
                ? 0
                : (paginationInfo.page - 1) * paginationInfo.pageSize + 1}
              –
              {Math.min(
                paginationInfo.page * paginationInfo.pageSize,
                paginationInfo.totalCount,
              )}{" "}
              of {paginationInfo.totalCount} records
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
                Page {paginationInfo.page} of {paginationInfo.totalPages || 1}
              </span>

              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={
                  page >= (paginationInfo.totalPages || 1) || isFetching
                }
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {viewRow && (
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
              width: 950,
              maxWidth: "95vw",
              maxHeight: "85vh",
              overflowY: "auto",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="mb-1 fw-semibold">
                  Fuel Pump Details
                </h5>

                <div style={{ fontSize: 12, color: "#6c757d" }}>
                  Barcode: {viewRow.barcode || "-"} | Station:{" "}
                  {viewRow.station_name || "-"} 
                </div>
              </div>

              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setViewRow(null)}
              >
                Close
              </button>
            </div>

            <div
              className="mb-4 p-3 rounded-3"
              style={{
                border: "1px solid #dee2e6",
                background: "#fafafa",
              }}
            >
              <h6 className="fw-bold mb-3">Cycle Status</h6>

              <table className="table table-bordered table-sm bg-white mb-0">
                <tbody>
                  

                  

                  <tr>
                    
                    
                    <th>Overall Status</th>
                    <td>
                      <span
                        className={`badge ${getStatusBadgeClass(
                          viewRow.overall_status
                        )}`}
                      >
                        {viewRow.overall_status || "-"}
                      </span>
                    </td>
                    <th>Result Timestamp</th>
                    <td>{formatDateTime(viewRow.result_timestamp)}</td>
                  </tr>

                  <tr>
                    
                    
                  </tr>

                  <tr>
                    
                    
                  </tr>
                </tbody>
              </table>
            </div>

            <div
              className="mb-4 p-3 rounded-3"
              style={{
                border: "1px solid #dee2e6",
                background: "#fafafa",
              }}
            >
              <h6 className="fw-bold mb-3">Torque & Angle Details</h6>

              <table className="table table-bordered table-sm bg-white mb-0">
                <thead>
                  <tr>
                    <th>Bolt No.</th>
                    <th>Torque</th>
                    <th>Angle</th>
                  </tr>
                </thead>

                <tbody>
                  {[1, 2, 3, 4, 5, 6].map((no) => (
                    <tr key={no}>
                      <td>Bolt {no}</td>
                      <td>{formatValue(viewRow[`torque${no}`])}</td>
                      <td>{formatValue(viewRow[`angle${no}`])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FuelPumpSubassemblyReport;
