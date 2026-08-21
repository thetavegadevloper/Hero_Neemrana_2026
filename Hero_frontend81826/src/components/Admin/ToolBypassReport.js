// src/pages/reports/ToolBypassReport.jsx

import { useMemo, useState } from "react";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";

import API_BASE_URL from "../../config";

const ToolBypassReport = () => {
  const [searchText, setSearchText] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const {
    data: logs = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: [
      "tool-bypass-report",
      fromDate,
      toDate,
    ],

    queryFn: async () => {
      const response = await axios.get(
        `${API_BASE_URL}/api/tool-bypass-report/all`,
        {
          params: {
            from_date: fromDate || undefined,
            to_date: toDate || undefined,
          },
        }
      );

      return Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
    },
  });

  const filteredLogs = useMemo(() => {
    const query = searchText
      .trim()
      .toLowerCase();

    if (!query) {
      return logs;
    }

    return logs.filter((row) =>
      [
        row.tool_code,
        row.tool_name,
        row.action,
        row.reason,
        row.changed_by,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [logs, searchText]);

  const resetFilters = () => {
    setSearchText("");
    setFromDate("");
    setToDate("");
  };

  const formatDateTime = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const getBypassStatus = (row) => {
    const action = String(
      row.action || ""
    ).toUpperCase();

    if (action === "BYPASS") {
      return {
        label: "BYPASSED",
        className: "on",
      };
    }

    if (action === "INTERLOCK") {
      return {
        label: "INTERLOCKED",
        className: "off",
      };
    }

    const requestedIsBypassed =
      row.requested_is_bypassed === true ||
      row.requested_is_bypassed === 1 ||
      row.requested_is_bypassed === "1" ||
      row.requested_is_bypassed === "true";

    return requestedIsBypassed
      ? {
          label: "BYPASSED",
          className: "on",
        }
      : {
          label: "INTERLOCKED",
          className: "off",
        };
  };

  return (
    <div className="container-fluid py-3">
      <style>
        {`
          .tool-bypass-report-table th {
            white-space: nowrap;
            font-size: 15px;
            font-weight: 800;
            padding: 12px 10px;
            vertical-align: middle;
          }

          .tool-bypass-report-table td {
            font-size: 15px;
            font-weight: 500;
            vertical-align: middle;
            padding: 12px 10px;
          }

          .tool-status-pill {
            display: inline-block;
            min-width: 120px;
            padding: 7px 14px;
            border-radius: 999px;
            font-size: 13px;
            font-weight: 700;
            text-align: center;
          }

          .tool-status-pill.on {
            background: #fee2e2;
            color: #b91c1c;
          }

          .tool-status-pill.off {
            background: #dcfce7;
            color: #166534;
          }

          .tool-code-value {
            color: #0d6efd;
            font-weight: 700;
          }

          .tool-name-value {
            color: #25354d;
            font-weight: 600;
          }

          .tool-reason-cell {
            min-width: 220px;
            max-width: 420px;
            white-space: normal;
            word-break: break-word;
          }

          .tool-user-cell {
            min-width: 160px;
            font-weight: 600;
          }

          .tool-date-cell {
            min-width: 215px;
            white-space: nowrap;
          }

          .tool-report-header-card {
            border-left: 5px solid #dc3545 !important;
            border-top: 0 !important;
            border-right: 0 !important;
            border-bottom: 0 !important;
          }

          .tool-report-reset-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 38px;
            height: 38px;
            background: #d3e7f3;
            border: 0;
            border-radius: 6px;
          }

          .tool-report-reset-button:hover {
            background: #bddaea;
          }

          @media (max-width: 768px) {
            .tool-report-filter-input {
              width: 100% !important;
            }
          }
        `}
      </style>

      <div className="card shadow-sm rounded-4 mb-2 mx-2 tool-report-header-card">
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h4 className="fw-bold mb-1">
              Tool Bypass Report
            </h4>
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              type="date"
              className="form-control tool-report-filter-input"
              style={{ width: 160 }}
              value={fromDate}
              onChange={(event) =>
                setFromDate(event.target.value)
              }
              title="From date"
            />

            <input
              type="date"
              className="form-control tool-report-filter-input"
              style={{ width: 160 }}
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) =>
                setToDate(event.target.value)
              }
              title="To date"
            />

            <input
              type="text"
              className="form-control tool-report-filter-input"
              placeholder="Search tool / user / reason"
              style={{ width: 280 }}
              value={searchText}
              onChange={(event) =>
                setSearchText(
                  event.target.value
                )
              }
            />

            <button
              type="button"
              className="tool-report-reset-button"
              onClick={resetFilters}
              title="Reset filters"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
        <table className="table table-bordered align-middle mb-0 tool-bypass-report-table">
          <thead className="border-bottom">
            <tr className="text-muted">
              <th>Sr</th>
              <th>Tool Code</th>
            
              <th>Status</th>
              <th>Reason</th>
              <th>User Name</th>
              <th>Date Time</th>
            </tr>
          </thead>

          <tbody>
            {isLoading && (
              <tr>
                <td
                  colSpan="7"
                  className="text-center py-4"
                >
                  Loading...
                </td>
              </tr>
            )}

            {!isLoading && isError && (
              <tr>
                <td
                  colSpan="7"
                  className="text-center text-danger py-4"
                >
                  {error?.response?.data
                    ?.message ||
                    "Failed to load tool bypass logs"}
                </td>
              </tr>
            )}

            {!isLoading &&
              !isError &&
              filteredLogs.map(
                (row, index) => {
                  const status =
                    getBypassStatus(row);

                  return (
                    <tr
                      key={
                        row.log_id || index
                      }
                    >
                      <td>{index + 1}</td>

                      <td>
                        <span className="tool-code-value">
                          {row.tool_code ||
                            "-"}
                        </span>
                      </td>


                      <td>
                        <span
                          className={`tool-status-pill ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>

                      <td className="tool-reason-cell">
                        {row.reason || "-"}
                      </td>

                      <td className="tool-user-cell">
                        {row.changed_by ||
                          "-"}
                      </td>

                      <td className="tool-date-cell">
                        {formatDateTime(
                          row.changed_at
                        )}
                      </td>
                    </tr>
                  );
                }
              )}

            {!isLoading &&
              !isError &&
              filteredLogs.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center text-muted py-4"
                  >
                    No tool bypass logs found
                  </td>
                </tr>
              )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ToolBypassReport;