import React, { useCallback, useEffect, useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import API_BASE_URL from "../../config";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Gauge,
  Layers,
  ScanLine,
} from "lucide-react";

// =============================================================
// FIRST STAGE SCAN DASHBOARD (Engine Line / Frame Line)
//
// Single file, reused for BOTH the Engine Line first stage
// (t_engine_scan) and the Frame Line first stage (t_vin_scan).
// Which one is shown is decided purely by the `line_type` query
// param the Traceability Dashboard passes when a stage card of
// type ENGINE_SCAN / VIN_SCAN is clicked - the layout, styling
// and theme handling are identical either way.
//
// Route (suggested): /first-stage-scan/:stageId
// =============================================================

const ENGINE_SCAN_API = `${API_BASE_URL}/api/stage-flow/engine-scan`;
const VIN_SCAN_API = `${API_BASE_URL}/api/stage-flow/vin-scan`;

const THEME_STORAGE_KEY = "operatex-theme";
const THEME_EVENT = "operatex-theme-change";

const brand = {
  gold: "#f59e0b",
  red: "#dc2626",
  green: "#16a34a",
  blue: "#037e94",
  purple: "#8b5cf6",
  amber: "#f59e0b",
  gray: "#64748b",
};

const todayInput = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const displayValue = (value, fallback = "-") => {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
};

const safeArray = (value) => (Array.isArray(value) ? value : []);

const fetchApiJson = async (url, fallbackMessage) => {
  let response;

  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });
  } catch (networkError) {
    console.error("Dashboard API network error:", {
      url,
      error: networkError,
    });

    throw new Error(
      "Unable to connect to the backend server. Check API_BASE_URL and backend status."
    );
  }

  const contentType = response.headers.get("content-type") || "";
  const rawResponse = await response.text();

  let result = null;

  if (rawResponse) {
    try {
      result = JSON.parse(rawResponse);
    } catch (parseError) {
      console.error("Dashboard API returned non-JSON response:", {
        url,
        status: response.status,
        statusText: response.statusText,
        contentType,
        response: rawResponse.slice(0, 1000),
      });

      throw new Error(
        `API returned ${response.status} ${response.statusText} as HTML instead of JSON. Check the backend route and server logs.`
      );
    }
  }

  if (!response.ok) {
    throw new Error(
      result?.message ||
        result?.error ||
        `${fallbackMessage} (${response.status} ${response.statusText})`
    );
  }

  if (result?.success === false) {
    throw new Error(result?.message || result?.error || fallbackMessage);
  }

  return result || {};
};

// -------------------------------------------------------------
// Shared visual primitives (same pattern used across the other
// stage dashboards: SectionCard / SectionTitle / MetricCard).
// -------------------------------------------------------------

const SectionCard = ({ children, className = "", style = {} }) => (
  <div
    className={`stage-section-card ${className}`}
    style={{
      background: "var(--stage-card-bg)",
      borderRadius: 8,
      border: "1px solid var(--stage-border)",
      borderTop: "4px solid var(--stage-accent)",
      boxShadow: "var(--stage-card-shadow)",
      color: "var(--stage-text)",
      position: "relative",
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

const SectionTitle = ({ title, subtitle, right, icon: Icon = BarChart3 }) => (
  <div className="stage-section-title d-flex align-items-start justify-content-between flex-wrap gap-2 mb-2">
    <div className="d-flex align-items-start gap-2" style={{ minWidth: 0 }}>
      {Icon && (
        <span className="stage-section-icon">
          <Icon size={18} strokeWidth={2.2} />
        </span>
      )}
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 16,
            fontWeight: 800,
            color: "var(--stage-text)",
            letterSpacing: "0.035em",
            textTransform: "uppercase",
            lineHeight: 1.15,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "var(--stage-muted)",
              marginTop: 3,
              lineHeight: 1.35,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
    {right}
  </div>
);

const MetricCard = ({ title, value, subtitle, accent = brand.gold, icon: Icon = Gauge }) => (
  <div
    className="industrial-metric-card"
    style={{
      minHeight: 92,
      borderRadius: 6,
      padding: "12px 14px",
      overflow: "hidden",
      position: "relative",
      background: "var(--stage-card-bg)",
      color: "var(--stage-text)",
      border: "1px solid var(--stage-border)",
      borderLeft: `4px solid ${accent}`,
      boxShadow: "var(--stage-card-shadow)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
    }}
  >
    <div style={{ minWidth: 0 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          marginBottom: 8,
        }}
      >
        {Icon && <Icon size={17} color={accent} strokeWidth={2.25} />}
        <div
          style={{
            fontSize: 11,
            fontWeight: 800,
            color: "var(--stage-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {title}
        </div>
      </div>

      {subtitle && (
        <div
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            color: "var(--stage-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.03em",
          }}
        >
          {subtitle}
        </div>
      )}
    </div>

    <div
      style={{
        fontSize: "clamp(30px, 2.6vw, 40px)",
        fontWeight: 900,
        color: "var(--stage-text)",
        letterSpacing: "-0.03em",
        lineHeight: 1,
        flex: "0 0 auto",
      }}
    >
      {displayValue(value)}
    </div>
  </div>
);

// -------------------------------------------------------------
// Hourly Actual vs Blankpitch chart (SVG, same visual language
// as the other industrial-chart-card components).
// -------------------------------------------------------------
const HourlyScanChart = ({ data = [], isLoading = false, error = "", accent }) => {
  const [hoverIndex, setHoverIndex] = useState(null);

  const chartData = safeArray(data);
  const maxValue = Math.max(
    ...chartData.map((item) => Number(item.actual || 0) + Number(item.blankpitch || 0)),
    1
  );

  const hovered = hoverIndex !== null ? chartData[hoverIndex] : null;

  const chartLeft = 50;
  const chartRight = 735;
  const chartBase = 198;
  const chartHeight = 145;
  const availableWidth = chartRight - chartLeft;

  return (
    <SectionCard className="industrial-chart-card" style={{ padding: 12, height: 375, minHeight: 375 }}>
      <SectionTitle
        title="Hourly Scan Trend"
        icon={BarChart3}
        subtitle="Actual scans vs blankpitch, within the selected shift."
      />

      <div className="industrial-chart-body" onMouseLeave={() => setHoverIndex(null)}>
        {hovered && (
          <div className="industrial-tooltip">
            <div className="industrial-tooltip-title">{hovered.hour}</div>
            <div className="industrial-tooltip-row">
              Actual: <strong>{hovered.actual}</strong>
            </div>
            <div className="industrial-tooltip-row">
              Blankpitch: <strong>{hovered.blankpitch}</strong>
            </div>
          </div>
        )}

        <svg viewBox="0 0 760 250" className="industrial-svg-chart">
          {[0, 1, 2, 3, 4].map((gridIndex) => (
            <line
              key={gridIndex}
              x1={chartLeft}
              y1={30 + gridIndex * 42}
              x2={chartRight}
              y2={30 + gridIndex * 42}
              stroke="var(--stage-grid)"
            />
          ))}

          {isLoading ? (
            <text x="380" y="125" textAnchor="middle" className="industrial-chart-message">
              Loading hourly scan data...
            </text>
          ) : error ? (
            <text x="380" y="125" textAnchor="middle" className="industrial-chart-message industrial-chart-error">
              {error}
            </text>
          ) : chartData.length === 0 ? (
            <text x="380" y="125" textAnchor="middle" className="industrial-chart-message">
              No hourly scan data available
            </text>
          ) : (
            chartData.map((item, index) => {
              const actual = Number(item.actual || 0);
              const blankpitch = Number(item.blankpitch || 0);

              const groupWidth = availableWidth / chartData.length;
              const centerX = chartLeft + groupWidth * index + groupWidth / 2;
              const barWidth = Math.min(22, Math.max(12, groupWidth * 0.27));

              const actualX = centerX - barWidth - 3;
              const blankX = centerX + 3;

              const actualHeight = (actual / maxValue) * chartHeight;
              const blankHeight = (blankpitch / maxValue) * chartHeight;

              return (
                <g key={`${item.hour}-${index}`} onMouseEnter={() => setHoverIndex(index)}>
                  <rect x={centerX - groupWidth / 2} y="18" width={groupWidth} height="205" fill="transparent" />

                  <rect
                    x={actualX}
                    y={chartBase - actualHeight}
                    width={barWidth}
                    height={actualHeight}
                    rx="3"
                    fill={accent}
                  />
                  {actual > 0 && (
                    <text
                      x={actualX + barWidth / 2}
                      y={chartBase - actualHeight - 7}
                      textAnchor="middle"
                      className="industrial-value-label"
                    >
                      {actual}
                    </text>
                  )}

                  <rect
                    x={blankX}
                    y={chartBase - blankHeight}
                    width={barWidth}
                    height={blankHeight}
                    rx="3"
                    fill={brand.amber}
                  />
                  {blankpitch > 0 && (
                    <text
                      x={blankX + barWidth / 2}
                      y={chartBase - blankHeight - 7}
                      textAnchor="middle"
                      className="industrial-value-label"
                    >
                      {blankpitch}
                    </text>
                  )}

                  <text x={centerX} y="226" textAnchor="middle" className="industrial-axis-label">
                    {item.hour}
                  </text>
                </g>
              );
            })
          )}
        </svg>
      </div>

      <div className="industrial-chart-legend">
        {[
          ["Actual", accent],
          ["Blankpitch", brand.amber],
        ].map(([label, color]) => (
          <div key={label} className="industrial-legend-item">
            <span style={{ background: color }} />
            {label}
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

// -------------------------------------------------------------
// Model-wise Actual Scanned chart (blankpitch has no model, so
// this is a single-series bar chart).
// -------------------------------------------------------------
const ModelWiseScanChart = ({ data = [], isLoading = false, error = "", accent, identifierLabel }) => {
  const [hoverIndex, setHoverIndex] = useState(null);

  const rows = safeArray(data);
  const maxValue = Math.max(...rows.map((item) => Number(item.actual || 0)), 1);
  const hovered = hoverIndex !== null ? rows[hoverIndex] : null;

  const chartLeft = 50;
  const chartRight = 735;
  const chartBase = 198;
  const chartHeight = 145;
  const availableWidth = chartRight - chartLeft;

  return (
    <SectionCard className="industrial-chart-card" style={{ padding: 12, height: 375, minHeight: 375 }}>
      <SectionTitle
        title="Model-wise Production"
        icon={Layers}
        subtitle={`Actual ${identifierLabel} scanned per model, within the selected shift.`}
      />

      <div className="industrial-chart-body" onMouseLeave={() => setHoverIndex(null)}>
        {hovered && (
          <div className="industrial-tooltip">
            <div className="industrial-tooltip-title">{hovered.model_name}</div>
            <div className="industrial-tooltip-row">
              Actual: <strong>{hovered.actual}</strong>
            </div>
          </div>
        )}

        <svg viewBox="0 0 760 250" className="industrial-svg-chart">
          {[0, 1, 2, 3, 4].map((gridIndex) => (
            <line
              key={gridIndex}
              x1={chartLeft}
              y1={30 + gridIndex * 42}
              x2={chartRight}
              y2={30 + gridIndex * 42}
              stroke="var(--stage-grid)"
            />
          ))}

          {isLoading ? (
            <text x="380" y="125" textAnchor="middle" className="industrial-chart-message">
              Loading model-wise production...
            </text>
          ) : error ? (
            <text x="380" y="125" textAnchor="middle" className="industrial-chart-message industrial-chart-error">
              {error}
            </text>
          ) : rows.length === 0 ? (
            <text x="380" y="125" textAnchor="middle" className="industrial-chart-message">
              No model production data available
            </text>
          ) : (
            rows.map((item, index) => {
              const actual = Number(item.actual || 0);
              const groupWidth = availableWidth / rows.length;
              const centerX = chartLeft + groupWidth * index + groupWidth / 2;
              const barWidth = Math.min(34, Math.max(18, groupWidth * 0.36));
              const barHeight = (actual / maxValue) * chartHeight;

              return (
                <g key={`${item.model_code}-${index}`} onMouseEnter={() => setHoverIndex(index)}>
                  <rect x={centerX - groupWidth / 2} y="18" width={groupWidth} height="205" fill="transparent" />

                  <rect
                    x={centerX - barWidth / 2}
                    y={chartBase - barHeight}
                    width={barWidth}
                    height={barHeight}
                    rx="4"
                    fill={accent}
                    opacity={hoverIndex === index ? 1 : 0.9}
                  />

                  <text
                    x={centerX}
                    y={chartBase - barHeight - 8}
                    textAnchor="middle"
                    className="industrial-value-label"
                  >
                    {actual}
                  </text>

                  <text x={centerX} y="226" textAnchor="middle" className="industrial-axis-label">
                    {String(item.model_name || item.model_code || "-").slice(0, 14)}
                  </text>
                </g>
              );
            })
          )}
        </svg>
      </div>
    </SectionCard>
  );
};

// -------------------------------------------------------------
// Shift-wise breakdown table (whole day, all shifts).
// -------------------------------------------------------------
const ShiftWiseTable = ({ rows = [], isLoading, currentShiftNo }) => (
  <SectionCard style={{ overflow: "hidden" }}>
    <div className="stage-table-titlebar">
      <div className="stage-table-title">Shift-wise Breakdown</div>
    </div>

    <div className="table-responsive custom-scroll" style={{ maxHeight: 320 }}>
      <table className="table stage-table mb-0">
        <thead>
          <tr>
            <th>SHIFT</th>
            <th>ACTUAL</th>
            <th>BLANKPITCH</th>
            <th>TOTAL</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan="4">Loading shift-wise data...</td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan="4">No shift data found for this date.</td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.shift_no}>
                <td style={{ fontWeight: 800, color: "var(--stage-accent)" }}>
                  {row.shift_name}
                  {String(row.shift_no) === String(currentShiftNo) ? " • Running" : ""}
                </td>
                <td>{row.actual}</td>
                <td>{row.blankpitch}</td>
                <td style={{ fontWeight: 800 }}>{row.actual + row.blankpitch}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </SectionCard>
);

// =============================================================
// MAIN COMPONENT
// =============================================================
const FirstStageScanDashboard = () => {
  const navigate = useNavigate();
  const { stageId } = useParams();
  const [searchParams] = useSearchParams();

  const lineType = String(searchParams.get("line_type") || "engine").toLowerCase();
  const isVinLine = lineType === "frame" || lineType === "vin";

  const config = isVinLine
    ? {
        endpoint: VIN_SCAN_API,
        label: "Frame Line",
        identifierLabel: "VIN",
        accent: brand.purple,
      }
    : {
        endpoint: ENGINE_SCAN_API,
        label: "Engine Line",
        identifierLabel: "Engine",
        accent: brand.blue,
      };

  const stageNameFromQuery = searchParams.get("stage_name") || "First Stage Scan";

  const [currentTime, setCurrentTime] = useState("");
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  });

  const [date, setDate] = useState(todayInput());
  const [shiftNo, setShiftNo] = useState("");
  const [modelCode, setModelCode] = useState("");

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    const tick = () => {
      setCurrentTime(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncTheme = () => {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      setTheme(saved === "light" || saved === "dark" ? saved : "dark");
    };
    window.addEventListener("storage", syncTheme);
    window.addEventListener(THEME_EVENT, syncTheme);
    return () => {
      window.removeEventListener("storage", syncTheme);
      window.removeEventListener(THEME_EVENT, syncTheme);
    };
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setApiError("");

      const params = new URLSearchParams({ date });
      if (shiftNo) params.set("shift_no", shiftNo);
      if (modelCode) params.set("model_code", modelCode);

      const result = await fetchApiJson(
        `${config.endpoint}?${params.toString()}`,
        `Failed to fetch ${config.label} scan dashboard`
      );

      setData(result);
    } catch (error) {
      console.error("fetchDashboard error:", error);
      setApiError(error.message || "Unable to load scan dashboard");
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [config.endpoint, config.label, date, shiftNo, modelCode]);

  useEffect(() => {
    fetchDashboard();
    const refresh = setInterval(fetchDashboard, 20000);
    return () => clearInterval(refresh);
  }, [fetchDashboard]);

  const modelOptions = useMemo(() => {
    const seen = new Map();
    safeArray(data?.model_wise).forEach((m) => {
      if (!seen.has(m.model_code)) seen.set(m.model_code, m.model_name);
    });
    return Array.from(seen, ([code, name]) => ({ code, name }));
  }, [data]);

  const kpi = data?.kpi || { actual_scanned: 0, blankpitch_count: 0, total_scans: 0 };
  const shift = data?.shift || null;
  const currentShiftNo = shift?.shift_no;
  const currentShiftLabel = shift?.shift_name ? `Current Shift - ${shift.shift_name}` : "Current Shift";

  return (
    <div className="stage-dashboard-root" data-theme={theme}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&display=swap');

        .stage-dashboard-root, .stage-dashboard-root * {
          font-family: 'Montserrat', 'Inter', Arial, sans-serif !important;
          box-sizing: border-box;
        }

        .stage-dashboard-root[data-theme="dark"] {
          --stage-page-bg: #0b1220;
          --stage-card-bg: #172033;
          --stage-elevated: #1e293b;
          --stage-border: rgba(255,255,255,0.08);
          --stage-border-soft: rgba(255,255,255,0.06);
          --stage-text: #f8fafc;
          --stage-muted: #94a3b8;
          --stage-soft-text: #cbd5e1;
          --stage-grid: rgba(148,163,184,0.16);
          --stage-input-bg: #111827;
          --stage-table-head-bg: #111827;
          --stage-table-row-bg: #172033;
          --stage-table-row-alt-bg: #1e293b;
          --stage-table-row-hover: rgba(30,199,241,0.08);
          --stage-accent: ${config.accent};
          --stage-accent-soft: ${config.accent}22;
          --stage-accent-border: ${config.accent}48;
          --stage-card-shadow: 0 10px 28px rgba(0,0,0,0.24);
        }

        .stage-dashboard-root[data-theme="light"] {
          --stage-page-bg: #eef1f6;
          --stage-card-bg: #ffffff;
          --stage-elevated: #f8fafc;
          --stage-border: #dde3ec;
          --stage-border-soft: #e8edf4;
          --stage-text: #0f172a;
          --stage-muted: #64748b;
          --stage-soft-text: #475569;
          --stage-grid: #e8edf4;
          --stage-input-bg: #f8fafc;
          --stage-table-head-bg: #f8fafc;
          --stage-table-row-bg: #ffffff;
          --stage-table-row-alt-bg: #f8fafc;
          --stage-table-row-hover: #f1f5f9;
          --stage-accent: ${config.accent};
          --stage-accent-soft: ${config.accent}18;
          --stage-accent-border: ${config.accent}40;
          --stage-card-shadow: none;
        }

        .stage-dashboard-root {
          min-height: 100vh;
          background: var(--stage-page-bg);
          color: var(--stage-text);
          padding: 8px 0 24px;
          font-size: 13px;
          font-weight: 600;
        }

        .container-fluid { padding-left: 10px !important; padding-right: 10px !important; }

        .stage-topbar {
          min-height: 78px;
          padding: 12px 14px;
          margin: 0 0 10px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          background: var(--stage-card-bg);
          border: 1px solid var(--stage-border);
          border-radius: 8px;
          border-top: 4px solid var(--stage-accent);
          box-shadow: var(--stage-card-shadow);
        }

        .stage-title-zone { display: flex; align-items: center; gap: 11px; min-width: 0; }

        .stage-square-button, .stage-mini-icon {
          width: 34px; height: 34px; border-radius: 7px;
          display: inline-flex; align-items: center; justify-content: center;
          background: var(--stage-elevated); border: 1px solid var(--stage-border);
          color: var(--stage-accent); flex: 0 0 auto;
        }
        .stage-square-button { cursor: pointer; }

        .stage-page-eyebrow {
          font-size: 11px; font-weight: 800; color: var(--stage-muted);
          letter-spacing: 0.10em; text-transform: uppercase; line-height: 1;
        }

        .stage-primary-row { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }

        .stage-main-stage-name {
          margin: 0; font-size: clamp(20px, 2vw, 28px); font-weight: 900;
          line-height: 1.05; letter-spacing: -0.02em; color: var(--stage-text);
        }

        .stage-no-chip {
          border-radius: 6px; padding: 6px 10px; background: var(--stage-accent-soft);
          border: 1px solid var(--stage-accent-border); color: var(--stage-accent);
          font-size: 12px; font-weight: 900; letter-spacing: 0.045em; text-transform: uppercase;
        }

        .stage-line-meta {
          font-size: 12px; font-weight: 750; color: var(--stage-soft-text);
          text-transform: uppercase; letter-spacing: 0.03em; margin-top: 3px;
        }

        .stage-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

        .stage-input, .stage-live-badge, .stage-time-badge {
          height: 34px; border-radius: 6px; padding: 0 12px; font-size: 12px;
          font-weight: 700; background: var(--stage-input-bg); border: 1px solid var(--stage-border);
          color: var(--stage-text); outline: none;
        }

        .stage-live-badge {
          display: inline-flex; align-items: center; gap: 6px;
          color: #16a34a; background: rgba(22,163,74,0.10); border-color: rgba(22,163,74,0.28);
          white-space: nowrap;
        }
        .stage-live-badge.is-error { color: #ef4444; background: rgba(239,68,68,0.10); border-color: rgba(239,68,68,0.28); }

        .kpi-strip { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 10px; margin-top: 10px; }

        .stage-section-card { border-radius: 8px; }
        .stage-section-icon {
          width: 28px; height: 28px; border-radius: 7px; display: inline-flex; align-items: center; justify-content: center;
          background: var(--stage-accent-soft); border: 1px solid var(--stage-accent-border); color: var(--stage-accent);
        }

        .industrial-chart-body { position: relative; height: 300px; }
        .industrial-svg-chart { width: 100%; height: 282px; display: block; }
        .industrial-tooltip {
          position: absolute; right: 10px; top: 4px; z-index: 5;
          background: rgba(5,15,25,0.96); color: #ffffff; border-radius: 5px; padding: 9px 11px;
          min-width: 190px; border: 1px solid rgba(255,255,255,0.14);
        }
        .industrial-tooltip-title { font-size: 13px; font-weight: 900; text-transform: uppercase; }
        .industrial-tooltip-row { font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.84); margin-top: 4px; }
        .industrial-axis-label { font-size: 11px; font-weight: 700; fill: var(--stage-muted); }
        .industrial-value-label { font-size: 12px; font-weight: 800; fill: var(--stage-text); }
        .industrial-chart-message { font-size: 14px; font-weight: 800; fill: var(--stage-muted); }
        .industrial-chart-error { fill: #ef4444; }
        .industrial-chart-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-top: 4px; }
        .industrial-legend-item { font-size: 12px; font-weight: 800; color: var(--stage-soft-text); line-height: 1; }
        .industrial-legend-item span { display: inline-block; width: 12px; height: 12px; margin-right: 5px; vertical-align: -2px; }

        .stage-table-titlebar { padding: 10px 12px; background: var(--stage-card-bg); border-bottom: 1px solid var(--stage-border-soft); }
        .stage-table-title { font-size: 15px; font-weight: 900; letter-spacing: 0.035em; text-transform: uppercase; color: var(--stage-text); }
        .stage-table { min-width: 480px; margin-bottom: 0; }
        .stage-table thead th {
          position: sticky; top: 0; z-index: 3; background: var(--stage-table-head-bg);
          color: var(--stage-soft-text); font-size: 11px; font-weight: 900; letter-spacing: 0.055em;
          padding: 10px 12px; text-transform: uppercase; border-color: var(--stage-border-soft);
        }
        .stage-table tbody td {
          padding: 10px 12px; font-size: 13px; font-weight: 700; color: var(--stage-soft-text);
          background: var(--stage-table-row-bg); border-color: var(--stage-border-soft); vertical-align: middle;
        }
        .stage-table tbody tr:nth-child(even) td { background: var(--stage-table-row-alt-bg); }
        .stage-table tbody tr:hover td { background: var(--stage-table-row-hover); }

        .custom-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
        .custom-scroll::-webkit-scrollbar-track { background: var(--stage-page-bg); }
        .custom-scroll::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.55); border-radius: 999px; }

        @media (max-width: 900px) {
          .kpi-strip { grid-template-columns: repeat(2, minmax(0,1fr)); }
        }
        @media (max-width: 560px) {
          .kpi-strip { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="container-fluid px-0">
        <header className="stage-topbar">
          <div className="stage-title-zone">
            <button type="button" className="stage-square-button" onClick={() => navigate(-1)}>
              <ArrowLeft size={17} strokeWidth={2.2} />
            </button>
            <span className="stage-mini-icon">
              <ScanLine size={17} strokeWidth={2.2} />
            </span>
            <div style={{ minWidth: 0 }}>
              <div className="stage-page-eyebrow">First Stage Scan Dashboard</div>
              <div className="stage-primary-row">
                <span className="stage-no-chip">{config.label}</span>
                <h1 className="stage-main-stage-name">{stageNameFromQuery}</h1>
              </div>
              <div className="stage-line-meta">{config.identifierLabel} scans vs blankpitch</div>
            </div>
          </div>

          <div className="stage-actions">
            <input
              type="date"
              className="stage-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <select
              className="stage-input"
              value={shiftNo}
              onChange={(e) => setShiftNo(e.target.value)}
            >
              <option value="">{currentShiftLabel}</option>
              {safeArray(data?.shift_wise).map((s) => (
                <option key={s.shift_no} value={s.shift_no}>
                  {s.shift_name}
                </option>
              ))}
            </select>

            <select
              className="stage-input"
              value={modelCode}
              onChange={(e) => setModelCode(e.target.value)}
            >
              <option value="">All Models</option>
              {modelOptions.map((m) => (
                <option key={m.code} value={m.code}>
                  {m.name}
                </option>
              ))}
            </select>

            <span className={`stage-live-badge ${apiError ? "is-error" : ""}`}>
              <Activity size={13} strokeWidth={2.1} />
              {isLoading ? "Syncing" : apiError ? "API Error" : `Live${shift ? ` · ${shift.shift_name}` : ""}`}
            </span>
            <span className="stage-time-badge">{currentTime}</span>
          </div>
        </header>

        {apiError && (
          <div
            className="mt-2 mb-2"
            style={{
              borderRadius: 6,
              padding: "10px 12px",
              background: "rgba(239,68,68,0.10)",
              color: "#fecaca",
              border: "1px solid rgba(239,68,68,0.28)",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {apiError}
          </div>
        )}

        <div className="kpi-strip">
          <MetricCard
            title={`Actual ${config.identifierLabel} Scanned`}
            value={kpi.actual_scanned}
            subtitle="Selected shift"
            accent={config.accent}
            icon={ScanLine}
          />
          <MetricCard
            title="Blankpitch Count"
            value={kpi.blankpitch_count}
            subtitle="Selected shift"
            accent={brand.amber}
            icon={Layers}
          />
          <MetricCard
            title="Total Scans"
            value={kpi.total_scans}
            subtitle="Selected shift"
            accent={brand.gray}
            icon={Gauge}
          />
        </div>

        <div className="row g-2 mt-1">
          <div className="col-12 col-xl-6">
            <HourlyScanChart
              data={data?.hourly}
              isLoading={isLoading}
              error={apiError}
              accent={config.accent}
            />
          </div>
          <div className="col-12 col-xl-6">
            <ModelWiseScanChart
              data={data?.model_wise}
              isLoading={isLoading}
              error={apiError}
              accent={config.accent}
              identifierLabel={config.identifierLabel}
            />
          </div>
        </div>

        <div className="mt-2">
          <ShiftWiseTable
            rows={safeArray(data?.shift_wise)}
            isLoading={isLoading}
            currentShiftNo={currentShiftNo}
          />
        </div>
      </div>
    </div>
  );
};

export default FirstStageScanDashboard;