
// import React, { useMemo, useState } from "react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import { useQuery, keepPreviousData } from "@tanstack/react-query";
// import { RotateCcw, Download, RefreshCcw, Search } from "lucide-react";

// const getTodayDate = () => {
//   return new Date().toISOString().split("T")[0];
// };

// const getMonthStartDate = () => {
//   const date = new Date();
//   date.setDate(1);
//   return date.toISOString().split("T")[0];
// };

// const PAGE_SIZE = 50;

// const fetchStiffnessReport = async ({ queryKey }) => {
//   const [_key, filters, page] = queryKey;

//   const params = new URLSearchParams();

//   if (filters.fromDate) params.append("fromDate", filters.fromDate);
//   if (filters.toDate) params.append("toDate", filters.toDate);
//   if (filters.barcode) params.append("barcode", filters.barcode);

//   if (filters.resultText && filters.resultText !== "ALL") {
//     params.append("resultText", filters.resultText);
//   }

//   params.append("page", page);
//   params.append("pageSize", PAGE_SIZE);

//   const res = await axios.get(
//     `${API_BASE_URL}/api/stiffness-testing/report?${params.toString()}`
//   );

//   // Backward compatible: handles both old plain-array shape and new
//   // paginated { data, pagination } shape from the backend.
//   return {
//     rows: res.data?.data || [],
//     pagination: res.data?.pagination || null,
//   };
// };

// const StiffnessTestingReport = () => {
//   const [filters, setFilters] = useState({
//     fromDate: getMonthStartDate(),
//     toDate: getTodayDate(),
//     barcode: "",
//     resultText: "ALL",
//   });

//   const [appliedFilters, setAppliedFilters] = useState(filters);
//   const [page, setPage] = useState(1);

//   const {
//     data: queryResult,
//     isLoading: loading,
//     isError,
//     error,
//     isFetching,
//     refetch,
//   } = useQuery({
//     queryKey: ["stiffness-testing-report", appliedFilters, page],
//     queryFn: fetchStiffnessReport,
//     placeholderData: keepPreviousData,
//   });

//   const reportData = queryResult?.rows ?? [];
//   const paginationInfo = queryResult?.pagination;

//   const summary = useMemo(() => {
//     const okCount = reportData.filter(
//       (x) => String(x.result_text || "").toUpperCase() === "OK"
//     ).length;

//     const nokCount = reportData.filter(
//       (x) => String(x.result_text || "").toUpperCase() === "NOK"
//     ).length;

//     return {
//       total: reportData.length,
//       okCount,
//       nokCount,
//     };
//   }, [reportData]);

//   const handleSearch = () => {
//     setAppliedFilters(filters);
//     setPage(1);
//   };

//   const handleReset = () => {
//     const resetFilters = {
//       fromDate: getMonthStartDate(),
//       toDate: getTodayDate(),
//       barcode: "",
//       resultText: "ALL",
//     };

//     setFilters(resetFilters);
//     setAppliedFilters(resetFilters);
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
//     });
//   };

//   const formatNumber = (value) => {
//     if (value === null || value === undefined || value === "") return "-";
//     return Number(value).toFixed(3);
//   };

//   const getResultBadge = (resultText) => {
//     const value = String(resultText || "").toUpperCase();

//     if (value === "OK") {
//       return <span className="badge bg-success">OK</span>;
//     }

//     if (value === "NOK") {
//       return <span className="badge bg-danger">NOK</span>;
//     }

//     return <span className="badge bg-secondary">-</span>;
//   };

//   const escapeCSV = (value) => {
//     if (value === null || value === undefined) return "";

//     const stringValue = String(value).replace(/"/g, '""');

//     if (
//       stringValue.includes(",") ||
//       stringValue.includes('"') ||
//       stringValue.includes("\n")
//     ) {
//       return `"${stringValue}"`;
//     }

//     return stringValue;
//   };

//   const handleExportCSV = () => {
//     const headers = [
//       "Sr",
//       "Barcode",
//       "Station No",
//       "Load 1",
//       "Load 2",
//       "Load 3",
//       "Travel 1",
//       "Travel 2",
//       "Travel 3",
//       "Result Value",
//       "Result",
//       "Result Timestamp",
//       "Created At",
//     ];

//     const rows = reportData.map((row, index) => [
//       index + 1,
//       row.barcode || "-",
//       row.station_no,
//       row.load1,
//       row.load2,
//       row.load3,
//       row.travel1,
//       row.travel2,
//       row.travel3,
//       row.result_value,
//       row.result_text,
//       formatDateTime(row.result_timestamp),
//       formatDateTime(row.created_at),
//     ]);

//     const csvContent = [
//       headers.map(escapeCSV).join(","),
//       ...rows.map((row) => row.map(escapeCSV).join(",")),
//     ].join("\n");

//     const blob = new Blob([csvContent], {
//       type: "text/csv;charset=utf-8;",
//     });

//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");

//     link.href = url;
//     link.setAttribute(
//       "download",
//       // Note: export currently covers only the currently loaded page.
//       `Stiffness_Testing_Report_${getTodayDate()}_page${page}.csv`
//     );

//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);

//     URL.revokeObjectURL(url);
//   };

//   return (
//     <div className="container-fluid py-3">
//       {/* ================= HEADER + FILTERS ================= */}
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
//             <h4 className="fw-bold mb-1">Stiffness Testing Report</h4>

            
//           </div>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <input
//               type="date"
//               className="form-control"
//               style={{ width: 160 }}
//               value={filters.fromDate}
//               onChange={(e) =>
//                 setFilters({ ...filters, fromDate: e.target.value })
//               }
//             />

//             <input
//               type="date"
//               className="form-control"
//               style={{ width: 160 }}
//               value={filters.toDate}
//               onChange={(e) =>
//                 setFilters({ ...filters, toDate: e.target.value })
//               }
//             />

//             <input
//               className="form-control"
//               placeholder="Barcode"
//               style={{ width: 140 }}
//               value={filters.barcode}
//               onChange={(e) =>
//                 setFilters({ ...filters, barcode: e.target.value })
//               }
//             />

//             <select
//               className="form-control"
//               style={{ width: 140 }}
//               value={filters.resultText}
//               onChange={(e) =>
//                 setFilters({ ...filters, resultText: e.target.value })
//               }
//             >
//               <option value="ALL">All Result</option>
//               <option value="OK">OK</option>
//               <option value="NOK">NOK</option>
//             </select>

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={handleSearch}
//               title="Search"
//             >
//               <Search size={14} />
//             </button>

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={handleReset}
//               title="Reset"
//             >
//               <RotateCcw size={14} />
//             </button>

//             <button
//               className="btn btn-outline-secondary btn-sm"
//               onClick={() => refetch()}
//               title="Refresh"
//             >
//               <RefreshCcw size={14} />
//             </button>

//             <button
//               className="btn btn-success btn-sm d-flex align-items-center gap-1"
//               onClick={handleExportCSV}
//               disabled={reportData.length === 0}
//             >
//               <Download size={14} />
//               Export
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ================= SUMMARY CARDS ================= */}
//       <div className="row g-3 mx-1 mt-2">
//         <div className="col-md-4">
//           <div className="card shadow-sm border-0 rounded-4">
            
//           </div>
//         </div>

//         <div className="col-md-4">
//           <div className="card shadow-sm border-0 rounded-4">
            
//           </div>
//         </div>

//         <div className="col-md-4">
//           <div className="card shadow-sm border-0 rounded-4">
            
//           </div>
//         </div>
//       </div>

//       {/* ================= TABLE ================= */}
//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-0 mx-2">
//         <table className="table table-bordered align-middle mb-0">
//           <thead className="border-bottom">
//             <tr className="text-muted">
//               <th>Sr No.</th>
//               <th>Barcode</th>
//               <th>Station No</th>
//               <th>Load 1</th>
//               <th>Travel 1</th>
//               <th>Load 2</th>
//               <th>Travel 2</th>
//               <th>Load 3</th>
//               <th>Travel 3</th>
             
//               <th>Result Value</th>
//               <th>Result</th>
//               <th>Result Time</th>
             
//             </tr>
//           </thead>

//           <tbody>
//             {loading && (
//               <tr>
//                 <td colSpan="13" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!loading && isError && (
//               <tr>
//                 <td colSpan="13" className="text-center text-danger py-4">
//                   {error?.message || "Failed to load stiffness report"}
//                 </td>
//               </tr>
//             )}

//             {!loading &&
//               !isError &&
//               reportData.map((row, index) => (
//                 <tr key={row.id}>
//                   <td>{index + 1}</td>
//                   <td className="fw-semibold">{row.barcode || "-"}</td>
//                   <td>{row.station_no}</td>
//                   <td>{formatNumber(row.load1)}</td>
//                    <td>{formatNumber(row.travel1)}</td>
//                   <td>{formatNumber(row.load2)}</td>
//                   <td>{formatNumber(row.travel2)}</td>
//                   <td>{formatNumber(row.load3)}</td>
//                   <td>{formatNumber(row.travel3)}</td>
                 
                  
//                   <td>{row.result_value ?? "-"}</td>
//                   <td>{getResultBadge(row.result_text)}</td>
//                   <td>{formatDateTime(row.result_timestamp)}</td>
                 
//                 </tr>
//               ))}

//             {!loading && !isError && reportData.length === 0 && (
//               <tr>
//                 <td colSpan="13" className="text-center text-muted py-4">
//                   No stiffness testing records found
//                 </td>
//               </tr>
//             )}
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
//     </div>
//   );
// };

// export default StiffnessTestingReport;




// code with pagination + export all functionality


import React, { useMemo, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { RotateCcw, Download, RefreshCcw, Search } from "lucide-react";

const getTodayDate = () => {
  return new Date().toISOString().split("T")[0];
};

const getMonthStartDate = () => {
  const date = new Date();
  date.setDate(1);
  return date.toISOString().split("T")[0];
};

const PAGE_SIZE = 50;

const fetchStiffnessReport = async ({ queryKey }) => {
  const [_key, filters, page] = queryKey;

  const params = new URLSearchParams();

  if (filters.fromDate) params.append("fromDate", filters.fromDate);
  if (filters.toDate) params.append("toDate", filters.toDate);
  if (filters.barcode) params.append("barcode", filters.barcode);

  if (filters.resultText && filters.resultText !== "ALL") {
    params.append("resultText", filters.resultText);
  }

  params.append("page", page);
  params.append("pageSize", PAGE_SIZE);

  const res = await axios.get(
    `${API_BASE_URL}/api/stiffness-testing/report?${params.toString()}`
  );

  // Backward compatible: handles both old plain-array shape and new
  // paginated { data, pagination } shape from the backend.
  return {
    rows: res.data?.data || [],
    pagination: res.data?.pagination || null,
  };
};

const StiffnessTestingReport = () => {
  const [filters, setFilters] = useState({
    fromDate: getMonthStartDate(),
    toDate: getTodayDate(),
    barcode: "",
    resultText: "ALL",
  });

  const [appliedFilters, setAppliedFilters] = useState(filters);
  const [page, setPage] = useState(1);

  const {
    data: queryResult,
    isLoading: loading,
    isError,
    error,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["stiffness-testing-report", appliedFilters, page],
    queryFn: fetchStiffnessReport,
    placeholderData: keepPreviousData,
  });

  const reportData = queryResult?.rows ?? [];
  const paginationInfo = queryResult?.pagination;

  const summary = useMemo(() => {
    const okCount = reportData.filter(
      (x) => String(x.result_text || "").toUpperCase() === "OK"
    ).length;

    const nokCount = reportData.filter(
      (x) => String(x.result_text || "").toUpperCase() === "NOK"
    ).length;

    return {
      total: reportData.length,
      okCount,
      nokCount,
    };
  }, [reportData]);

  const handleSearch = () => {
    setAppliedFilters(filters);
    setPage(1);
  };

  const handleReset = () => {
    const resetFilters = {
      fromDate: getMonthStartDate(),
      toDate: getTodayDate(),
      barcode: "",
      resultText: "ALL",
    };

    setFilters(resetFilters);
    setAppliedFilters(resetFilters);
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

  const formatNumber = (value) => {
    if (value === null || value === undefined || value === "") return "-";
    return Number(value).toFixed(3);
  };

  const getResultBadge = (resultText) => {
    const value = String(resultText || "").toUpperCase();

    if (value === "OK") {
      return <span className="badge bg-success">OK</span>;
    }

    if (value === "NOK") {
      return <span className="badge bg-danger">NOK</span>;
    }

    return <span className="badge bg-secondary">-</span>;
  };

  const escapeCSV = (value) => {
    if (value === null || value === undefined) return "";

    const stringValue = String(value).replace(/"/g, '""');

    if (
      stringValue.includes(",") ||
      stringValue.includes('"') ||
      stringValue.includes("\n")
    ) {
      return `"${stringValue}"`;
    }

    return stringValue;
  };

 const handleExportCSV = async () => {
  try {
    const params =
      new URLSearchParams();

    // IMPORTANT:
    // Use appliedFilters, not filters.
    // This ensures export matches
    // the currently searched table.

    if (appliedFilters.fromDate) {
      params.append(
        "fromDate",
        appliedFilters.fromDate
      );
    }

    if (appliedFilters.toDate) {
      params.append(
        "toDate",
        appliedFilters.toDate
      );
    }

    if (
      appliedFilters.barcode &&
      appliedFilters.barcode.trim()
    ) {
      params.append(
        "barcode",
        appliedFilters.barcode.trim()
      );
    }

    if (
      appliedFilters.resultText &&
      appliedFilters.resultText !== "ALL"
    ) {
      params.append(
        "resultText",
        appliedFilters.resultText
      );
    }

    // ===================================
    // GET ALL MATCHING RECORDS
    // ===================================
    params.append(
      "exportAll",
      "true"
    );

    const exportUrl =
      `${API_BASE_URL}/api/stiffness-testing/report?${params.toString()}`;

    console.log(
      "Stiffness Export URL:",
      exportUrl
    );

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

    const headers = [
      "Sr",
      "Barcode",
      "Station No",
      "Load 1",
      "Load 2",
      "Load 3",
      "Travel 1",
      "Travel 2",
      "Travel 3",
      "Result Value",
      "Result",
      "Result Timestamp",
      "Created At",
    ];

    const rows =
      exportData.map(
        (row, index) => [
          index + 1,
          row.barcode || "-",
          row.station_no,
          row.load1,
          row.load2,
          row.load3,
          row.travel1,
          row.travel2,
          row.travel3,
          row.result_value,
          row.result_text,
          formatDateTime(
            row.result_timestamp
          ),
          formatDateTime(
            row.created_at
          ),
        ]
      );

    const csvContent = [
      headers
        .map(escapeCSV)
        .join(","),

      ...rows.map(
        (row) =>
          row
            .map(escapeCSV)
            .join(",")
      ),
    ].join("\n");

    const blob =
      new Blob(
        [csvContent],
        {
          type:
            "text/csv;charset=utf-8;",
        }
      );

    const url =
      URL.createObjectURL(
        blob
      );

    const link =
      document.createElement("a");

    link.href = url;

    link.setAttribute(
      "download",
      `Stiffness_Testing_Report_${getTodayDate()}.csv`
    );

    document.body.appendChild(
      link
    );

    link.click();

    document.body.removeChild(
      link
    );

    URL.revokeObjectURL(url);
  } catch (error) {
    console.error(
      "Stiffness report export failed:",
      error
    );

    alert(
      "Failed to export stiffness testing report."
    );
  }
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
            <h4 className="fw-bold mb-1">Stiffness Testing Report</h4>

            
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              type="date"
              className="form-control"
              style={{ width: 160 }}
              value={filters.fromDate}
              onChange={(e) =>
                setFilters({ ...filters, fromDate: e.target.value })
              }
            />

            <input
              type="date"
              className="form-control"
              style={{ width: 160 }}
              value={filters.toDate}
              onChange={(e) =>
                setFilters({ ...filters, toDate: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Barcode"
              style={{ width: 140 }}
              value={filters.barcode}
              onChange={(e) =>
                setFilters({ ...filters, barcode: e.target.value })
              }
            />

            <select
              className="form-control"
              style={{ width: 140 }}
              value={filters.resultText}
              onChange={(e) =>
                setFilters({ ...filters, resultText: e.target.value })
              }
            >
              <option value="ALL">All Result</option>
              <option value="OK">OK</option>
              <option value="NOK">NOK</option>
            </select>

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={handleSearch}
              title="Search"
            >
              <Search size={14} />
            </button>

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={handleReset}
              title="Reset"
            >
              <RotateCcw size={14} />
            </button>

            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => refetch()}
              title="Refresh"
            >
              <RefreshCcw size={14} />
            </button>

            <button
              className="btn btn-success btn-sm d-flex align-items-center gap-1"
              onClick={handleExportCSV}
              disabled={reportData.length === 0}
            >
              <Download size={14} />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* ================= SUMMARY CARDS ================= */}
      <div className="row g-3 mx-1 mt-2">
        <div className="col-md-4">
          <div className="card shadow-sm border-0 rounded-4">
            
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0 rounded-4">
            
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0 rounded-4">
            
          </div>
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <div className="table-responsive card shadow-sm border-0 rounded-4 my-0 mx-2">
        <table className="table table-bordered align-middle mb-0">
          <thead className="border-bottom">
            <tr className="text-muted">
              <th>Sr No.</th>
              <th>Barcode</th>
              <th>Station No</th>
              <th>Load 1</th>
              <th>Travel 1</th>
              <th>Load 2</th>
              <th>Travel 2</th>
              <th>Load 3</th>
              <th>Travel 3</th>
             
              <th>Result Value</th>
              <th>Result</th>
              <th>Result Time</th>
             
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan="13" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!loading && isError && (
              <tr>
                <td colSpan="13" className="text-center text-danger py-4">
                  {error?.message || "Failed to load stiffness report"}
                </td>
              </tr>
            )}

            {!loading &&
              !isError &&
              reportData.map((row, index) => (
                <tr key={row.id}>
                  <td>{index + 1}</td>
                  <td className="fw-semibold">{row.barcode || "-"}</td>
                  <td>{row.station_no}</td>
                  <td>{formatNumber(row.load1)}</td>
                   <td>{formatNumber(row.travel1)}</td>
                  <td>{formatNumber(row.load2)}</td>
                  <td>{formatNumber(row.travel2)}</td>
                  <td>{formatNumber(row.load3)}</td>
                  <td>{formatNumber(row.travel3)}</td>
                 
                  
                  <td>{row.result_value ?? "-"}</td>
                  <td>{getResultBadge(row.result_text)}</td>
                  <td>{formatDateTime(row.result_timestamp)}</td>
                 
                </tr>
              ))}

            {!loading && !isError && reportData.length === 0 && (
              <tr>
                <td colSpan="13" className="text-center text-muted py-4">
                  No stiffness testing records found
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

export default StiffnessTestingReport;
