import React, { useMemo, useState } from "react";
import axios from "axios";
import { Download, RotateCcw, Search } from "lucide-react";

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:5003";

const EngineReportPage = () => {
  const [engineNo, setEngineNo] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const formatDateTime = (dateValue) => {
    if (!dateValue) return "-";

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString();
  };

  const sanitizeFileNamePart = (value) => {
    return String(value || "")
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .replace(/\s+/g, "_");
  };

  const getBadgeClass = (value) => {
    const status = String(value || "").toUpperCase();

    if (status === "OK" || status === "PASS") return "bg-success";
    if (status === "NOK" || status === "FAIL" || status === "NG")
      return "bg-danger";
    if (status === "PROCESS") return "bg-info text-dark";
    if (status === "PART_SCAN") return "bg-primary";
    if (status === "INTERLOCK" || status === "INTERLOCKED")
      return "bg-warning text-dark";
    if (status === "BYPASS" || status === "BYPASSED") return "bg-primary";

    return "bg-secondary";
  };

  const fetchReport = async () => {
    if (!engineNo.trim()) {
      setError("Please enter EIN / VIN");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setReport(null);

      const response = await axios.get(
        `${API_BASE_URL}/api/engine-report/${encodeURIComponent(
          engineNo.trim()
        )}`
      );

      if (response.data?.success) {
        setReport(response.data);
      } else {
        setError(response.data?.message || "Failed to fetch engine report");
      }
    } catch (err) {
      console.error("Engine report fetch error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong while fetching report"
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadCsv = async () => {
    if (!engineNo.trim()) {
      setError("Please enter Engine No / EIN");
      return;
    }

    try {
      setDownloading(true);
      setError("");

      const response = await axios.get(
        `${API_BASE_URL}/api/engine-report/${encodeURIComponent(
          engineNo.trim()
        )}/csv`,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: "text/csv;charset=utf-8;",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      const today = new Date().toISOString().slice(0, 10);
      const safeEngineNo = sanitizeFileNamePart(engineNo);

      link.href = url;
      link.setAttribute(
        "download",
        `Engine_Report_${safeEngineNo}_${today}.csv`
      );

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("CSV download error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to download CSV report"
      );
    } finally {
      setDownloading(false);
    }
  };

  const resetPage = () => {
    setEngineNo("");
    setReport(null);
    setError("");
  };

  const records = useMemo(() => {
    const rows = report?.records || [];

    return [...rows].sort((a, b) => {
      const stageA = Number(a.stage_no);
      const stageB = Number(b.stage_no);

      const sortA = Number.isFinite(stageA) ? stageA : 999999;
      const sortB = Number.isFinite(stageB) ? stageB : 999999;

      if (sortA !== sortB) return sortA - sortB;

      return new Date(a.created_at || 0) - new Date(b.created_at || 0);
    });
  }, [report]);

  return (
    <div
      className="card shadow-sm border-0 rounded-4 my-4 mx-2"
      style={{
        maxHeight: "900px",
        overflowY: "auto",
        background: "#f8f9fa",
      }}
    >
      {/* ================= HEADER ================= */}

      <div
        className="card shadow-sm rounded-4 mb-2 mx-2 mt-2"
        style={{
          borderLeft: "5px solid #dc3545",
          borderTop: 0,
          borderRight: 0,
          borderBottom: 0,
        }}
      >
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h4 className="fw-bold mb-1">EIN/VIN Complete Report</h4>
            
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              className="form-control"
              placeholder="Enter EIN / VIN"
              style={{ width: 260 }}
              value={engineNo}
              onChange={(e) => setEngineNo(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  fetchReport();
                }
              }}
            />

            <button
              className="btn btn-primary btn-sm d-flex align-items-center justify-content-center gap-1"
              style={{
                height: 38,
                minWidth: 95,
              }}
              onClick={fetchReport}
              disabled={loading}
            >
              <Search size={14} />
              {loading ? "Loading" : "Search"}
            </button>

            <button
              className="btn btn-success btn-sm d-flex align-items-center justify-content-center gap-1"
              style={{
                height: 38,
                minWidth: 105,
              }}
              onClick={downloadCsv}
              disabled={!report || downloading}
              title="Download CSV Report"
            >
              <Download size={14} />
              {downloading ? "Exporting" : "Export"}
            </button>

            <button
              className="btn btn-sm d-flex align-items-center justify-content-center"
              style={{
                background: "#d3e7f3",
                width: 38,
                height: 38,
              }}
              onClick={resetPage}
              title="Reset"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ================= ERROR ================= */}

      {error && <div className="alert alert-danger mx-2 my-3">{error}</div>}

      {/* ================= SUMMARY CARDS ================= */}

      {report && (
        <div className="row g-3 mx-2 my-3">
          <SummaryCard title="Engine No" value={report.engineNo || engineNo} />

          <SummaryCard
            title="Total Records"
            value={report.summary?.totalRecords || 0}
          />

          <SummaryCard
            title="Process Records"
            value={report.summary?.totalProcess || 0}
          />

          <SummaryCard
            title="Part Scan Records"
            value={report.summary?.totalPartScan || 0}
          />

          <SummaryCard
            title="OK"
            value={report.summary?.okCount || 0}
            color="success"
          />

          <SummaryCard
            title="NOK"
            value={report.summary?.nokCount || 0}
            color="danger"
          />
        </div>
      )}

      {/* ================= TABLE ================= */}

      {report && (
        <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
          <div className="card-header bg-white d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-0">Engine Stage-Wise Report</h5>
              
            </div>

            <span className="badge bg-dark">
              Total Records: {records.length}
            </span>
          </div>

          <table className="table table-bordered table-hover align-middle mb-0">
            <thead className="border-bottom">
              <tr className="text-muted">
                <th>Sr</th>
                <th>Engine No</th>
                <th>Stage No</th>
                <th>Stage Name</th>
               
             
                <th>Process Data / Barcode</th>
           
                <th>LSL</th>
                <th>USL</th>
                <th>Result</th>
            
               
                <th>Time</th>
              </tr>
            </thead>

            <tbody>
              {records.length === 0 && (
                <tr>
                  <td colSpan="14" className="text-center text-muted py-4">
                    No records found for this engine number
                  </td>
                </tr>
              )}

              {records.map((row, index) => (
                <tr key={row.id || index}>
                  <td>{index + 1}</td>

                  <td className="fw-semibold">{row.engine_no || "-"}</td>

                  <td>{row.stage_no || "-"}</td>

                  <td style={{ minWidth: 180 }}>
                    {row.stage_name || "-"}
                  </td>

               

                 

                  <td style={{ minWidth: 360, whiteSpace: "normal" }}>
                    {row.data || "-"}
                  </td>

                 

                  <td>{row.lsl ?? "-"}</td>

                  <td>{row.usl ?? "-"}</td>

                  <td>
                    <span className={`badge ${getBadgeClass(row.result)}`}>
                      {row.result || "-"}
                    </span>
                  </td>

                 

                  

                  <td>{formatDateTime(row.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= EMPTY STATE ================= */}

      {!report && !loading && !error && (
        <div className="text-center text-muted py-5">
          Enter EIN/VIN and click Search to view the report.
        </div>
      )}
    </div>
  );
};

const SummaryCard = ({ title, value, color = "dark" }) => {
  const colorClass =
    color === "success"
      ? "text-success"
      : color === "danger"
      ? "text-danger"
      : "text-dark";

  return (
    <div className="col-xl-2 col-lg-3 col-md-4 col-sm-6">
      <div className="card shadow-sm border-0 rounded-4 h-100">
        <div className="card-body">
          <div className="text-muted small fw-semibold">{title}</div>
          <h5 className={`fw-bold mb-0 mt-2 ${colorClass}`}>{value}</h5>
        </div>
      </div>
    </div>
  );
};

export default EngineReportPage;