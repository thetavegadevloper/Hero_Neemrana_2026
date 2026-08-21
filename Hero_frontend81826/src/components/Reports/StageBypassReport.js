// // src/pages/reports/BypassLogReport.jsx

// import { useMemo, useState } from "react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import { useQuery } from "@tanstack/react-query";
// import { RotateCcw } from "lucide-react";

// const BypassLogReport = () => {
//   const [searchText, setSearchText] = useState("");
//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");

//   const { data: logs = [], isLoading } = useQuery({
//     queryKey: ["bypass-log-report", fromDate, toDate],
//     queryFn: async () => {
//       const res = await axios.get(
//         `${API_BASE_URL}/api/stage-events/bypass-logs/all`,
//         {
//           params: {
//             from_date: fromDate || undefined,
//             to_date: toDate || undefined,
//           },
//         }
//       );

//       return Array.isArray(res.data) ? res.data : res.data?.data || [];
//     },
//   });

// //   const filteredLogs = useMemo(() => {
// //     const q = searchText.trim().toLowerCase();

// //     if (!q) return logs;

// //     return logs.filter((row) =>
// //       [
// //         row.stage_no,
// //         row.stage_code,
// //         row.stage_name,
// //         row.operation_name,
// //         row.model_code,
// //         row.reason,
// //         row.bypassed_by,
// //         row.bypassed_by_name,
// //       ]
// //         .join(" ")
// //         .toLowerCase()
// //         .includes(q)
// //     );
// //   }, [logs, searchText]);


// const filteredLogs = useMemo(() => {
//   const q = searchText.trim().toLowerCase();

//   if (!q) return logs;

//   return logs.filter((row) =>
//     [
//       row.engine_no,          // ✅ Added Engine No search
//       row.stage_no,
//       row.stage_code,
//       row.stage_name,
//       row.operation_name,
//       row.model_code,
//       row.reason,
//       row.bypassed_by,
//       row.bypassed_by_name,
//     ]
//       .filter(Boolean)
//       .join(" ")
//       .toLowerCase()
//       .includes(q)
//   );
// }, [logs, searchText]);

//   const resetFilters = () => {
//     setSearchText("");
//     setFromDate("");
//     setToDate("");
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
//     });
//   };

//   return (
//     <div className="container-fluid py-3">
//       <style>
//         {`
          
//           .status-pill.on {
//             background: #fee2e2;
//             color: #b91c1c;
//           }

//           .status-pill.off {
//             background: #dcfce7;
//             color: #166534;
//           }

//         .report-table th {
//   white-space: nowrap;
//   font-size: 15px;
//   font-weight: 800;
//   padding: 12px 10px;
// }

// .report-table td {
//   font-size: 15px;
//   font-weight: 500;
//   vertical-align: middle;
//   padding: 12px 10px;
// }

// .status-pill {
//   padding: 7px 14px;
//   border-radius: 999px;
//   font-size: 13px;
//   font-weight: 700;
//   display: inline-block;
// }
//         `}
//       </style>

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
//             <h4 className="fw-bold mb-1">Bypass Log Report</h4>
//           </div>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <input
//               type="date"
//               className="form-control"
//               style={{ width: 160 }}
//               value={fromDate}
//               onChange={(e) => setFromDate(e.target.value)}
//             />

//             <input
//               type="date"
//               className="form-control"
//               style={{ width: 160 }}
//               value={toDate}
//               onChange={(e) => setToDate(e.target.value)}
//             />

//             <input
//   className="form-control"
//   placeholder="Search engine / stage / user / reason"
//   style={{ width: 280 }}
//   value={searchText}
//   onChange={(e) => setSearchText(e.target.value)}
// />

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={resetFilters}
//             >
//               <RotateCcw size={14} />
//             </button>
//           </div>
//         </div>
//       </div>

//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//         <table className="table table-bordered align-middle mb-0 report-table">
//           <thead className="border-bottom">
//             <tr className="text-muted">
//               <th>Sr</th>
//               <th>EIN/VIN No</th>
              
//               <th>Stage No</th>
          
//               <th>Stage Name</th>
           
             
//               <th>Status</th>
//               <th>Reason</th>
             
//               <th>User Name</th>
//               <th>Date Time</th>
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
//               filteredLogs.map((row, index) => {
//                 const isBypassed =
//                   row.allow_bypass === true ||
//                   row.allow_bypass === 1 ||
//                   row.allow_bypass === "1";

//                 return (
//                   <tr key={row.bypass_log_id || index}>
//                     <td>{index + 1}</td>

//                     <td>
//   <span className="fw-semibold text-primary">
//     {row.engine_no || "-"}
//   </span>
// </td>
                    
//                     <td>{row.stage_no ?? "-"}</td>
                 
//                     <td>{row.stage_name || "-"}</td>
                   
                  
//                     <td>
//                       <span className={`status-pill ${isBypassed ? "on" : "off"}`}>
//                         {isBypassed ? "BYPASS ON" : "BYPASS OFF"}
//                       </span>
//                     </td>
//                     <td>{row.reason || "-"}</td>



// <td>{row.bypassed_by_name || "-"}</td>
// <td>{formatDateTime(row.bypassed_at)}</td>
//                   </tr>
//                 );
//               })}

//             {!isLoading && filteredLogs.length === 0 && (
//               <tr>
//                 <td colSpan="12" className="text-center text-muted py-4">
//                   No bypass logs found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default BypassLogReport;


// Code with all working + pagination added

import { useMemo, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";

const PAGE_SIZE = 50;

const BypassLogReport = () => {
  const [searchText, setSearchText] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const updateFromDate = (value) => {
    setFromDate(value);
    setPage(1);
  };

  const updateToDate = (value) => {
    setToDate(value);
    setPage(1);
  };

  const { data: queryResult, isLoading, isFetching } = useQuery({
    queryKey: ["bypass-log-report", fromDate, toDate, page],
    queryFn: async () => {
      const res = await axios.get(
        `${API_BASE_URL}/api/stage-events/bypass-logs/all`,
        {
          params: {
            from_date: fromDate || undefined,
            to_date: toDate || undefined,
            page,
            pageSize: PAGE_SIZE,
          },
        }
      );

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
    placeholderData: keepPreviousData,
  });

  const logs = queryResult?.rows ?? [];
  const paginationInfo = queryResult?.pagination;

  // NOTE: this search only filters the currently-loaded page of results.
  // The backend doesn't have a general text-search parameter (it only
  // supports filtering by engine_no, line_id, model_code, route_step_id,
  // stage_no, allow_bypass, from_date, to_date), so a full cross-page
  // search would need a backend change. Ask if you want that wired up.
  const filteredLogs = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    if (!q) return logs;

    return logs.filter((row) =>
      [
        row.engine_no,
        row.stage_no,
        row.stage_code,
        row.stage_name,
        row.operation_name,
        row.model_code,
        row.reason,
        row.bypassed_by,
        row.bypassed_by_name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [logs, searchText]);

  const resetFilters = () => {
    setSearchText("");
    setFromDate("");
    setToDate("");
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
    });
  };

  return (
    <div className="container-fluid py-3">
      <style>
        {`
          
          .status-pill.on {
            background: #fee2e2;
            color: #b91c1c;
          }

          .status-pill.off {
            background: #dcfce7;
            color: #166534;
          }

        .report-table th {
  white-space: nowrap;
  font-size: 15px;
  font-weight: 800;
  padding: 12px 10px;
}

.report-table td {
  font-size: 15px;
  font-weight: 500;
  vertical-align: middle;
  padding: 12px 10px;
}

.status-pill {
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  display: inline-block;
}
        `}
      </style>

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
            <h4 className="fw-bold mb-1">Bypass Log Report</h4>
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              type="date"
              className="form-control"
              style={{ width: 160 }}
              value={fromDate}
              onChange={(e) => updateFromDate(e.target.value)}
            />

            <input
              type="date"
              className="form-control"
              style={{ width: 160 }}
              value={toDate}
              onChange={(e) => updateToDate(e.target.value)}
            />

            <input
  className="form-control"
  placeholder="Search engine / stage / user / reason (current page)"
  style={{ width: 300 }}
  value={searchText}
  onChange={(e) => setSearchText(e.target.value)}
/>

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={resetFilters}
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
        <table className="table table-bordered align-middle mb-0 report-table">
          <thead className="border-bottom">
            <tr className="text-muted">
              <th>Sr</th>
              <th>Engine No</th>
              
              <th>Stage No</th>
          
              <th>Stage Name</th>
           
             
              <th>Status</th>
              <th>Reason</th>
             
              <th>User Name</th>
              <th>Date Time</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td colSpan="12" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading &&
              filteredLogs.map((row, index) => {
                const isBypassed =
                  row.allow_bypass === true ||
                  row.allow_bypass === 1 ||
                  row.allow_bypass === "1";

                return (
                  <tr key={row.bypass_log_id || index}>
                    <td>{index + 1}</td>

                    <td>
  <span className="fw-semibold text-primary">
    {row.engine_no || "-"}
  </span>
</td>
                    
                    <td>{row.stage_no ?? "-"}</td>
                 
                    <td>{row.stage_name || "-"}</td>
                   
                  
                    <td>
                      <span className={`status-pill ${isBypassed ? "on" : "off"}`}>
                        {isBypassed ? "BYPASS ON" : "BYPASS OFF"}
                      </span>
                    </td>
                    <td>{row.reason || "-"}</td>



<td>{row.bypassed_by_name || "-"}</td>
<td>{formatDateTime(row.bypassed_at)}</td>
                  </tr>
                );
              })}

            {!isLoading && filteredLogs.length === 0 && (
              <tr>
                <td colSpan="12" className="text-center text-muted py-4">
                  No bypass logs found
                </td>
              </tr>
            )}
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
    </div>
  );
};

export default BypassLogReport;
