
// import { useState, useMemo } from "react";
// import axios from "axios";
// import { useQuery, keepPreviousData } from "@tanstack/react-query";
// import { RotateCcw, Download } from "lucide-react";
// import API_BASE_URL from "../../config";

// const FRAME_PART_SCAN_API = `${API_BASE_URL}/api/part-scan-results/line/frame`;
// const FRAME_PART_SCAN_STAGE_API = `${API_BASE_URL}/api/part-scan-results/stages/line/frame`;
// const MODEL_MASTER_API = `${API_BASE_URL}/api/models`;

// const PartScanReport = () => {
//     const [filters, setFilters] = useState({
//         vin: "",
//         barcode: "",
//         modelCode: "",
//         stageName: "",
//         result: "",
//         line_status: "",
//         startDate: "",
//         endDate: "",
//     });

//     const [page, setPage] = useState(1);
//     const [pageSize] = useState(50);

//     const updateFilters = (patch) => {
//         setFilters((prev) => ({ ...prev, ...patch }));
//         setPage(1);
//     };

//     const [selectedRow, setSelectedRow] = useState(null);

//     /* ================= DATE HELPERS ================= */

//     const getStartDateTime = (date) => {
//         if (!date) return "";
//         return `${date} 00:00:00`;
//     };

//     const getEndDateTime = (date) => {
//         if (!date) return "";
//         return `${date} 23:59:59.999`;
//     };

//     const formatDate = (date) => {
//         if (!date) return "-";
//         const d = new Date(date);
//         return isNaN(d) ? "-" : d.toLocaleString();
//     };

//     const sanitizeFileNamePart = (value) => {
//         return String(value || "")
//             .trim()
//             .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
//             .replace(/\s+/g, "_");
//     };

//     const valueOrDash = (value) => {
//         if (value === null || value === undefined || value === "") return "-";
//         return value;
//     };

//     const yesNo = (value) => {
//         if (value === true) return "Yes";
//         if (value === false) return "No";
//         return "-";
//     };

//     const getPayloadSource = (row) => {
//         return row?.payload || row || {};
//     };

//     const getUniqueDisplayParts = (parts = []) => {
//     if (!Array.isArray(parts)) return [];

//     const getBarcodeSet = (part) => {
//         const set = new Set();

//         const add = (value) => {
//             const cleaned = String(value || "").trim().toUpperCase();
//             if (cleaned) set.add(cleaned);
//         };

//         add(part?.barcode);
//         add(part?.original_barcode);
//         add(part?.current_barcode);
//         add(part?.last_rework_barcode);

//         if (Array.isArray(part?.scans)) {
//             part.scans.forEach((scan) => {
//                 add(scan?.barcode);
//                 add(scan?.previous_barcode);
//             });
//         }

//         if (Array.isArray(part?.reworks)) {
//             part.reworks.forEach((rework) => {
//                 add(rework?.barcode);
//                 add(rework?.previous_barcode);
//             });
//         }

//         return set;
//     };

//     const isSummaryOnlyPart = (part) => {
//         return (
//             !part?.part_id &&
//             !part?.part_name &&
//             !part?.part_no
//         );
//     };

//     const finalParts = [];

//     parts.forEach((part) => {
//         const currentSet = getBarcodeSet(part);

//         const alreadyExists = finalParts.some((existingPart) => {
//             const existingSet = getBarcodeSet(existingPart);

//             return [...currentSet].some((barcode) =>
//                 existingSet.has(barcode)
//             );
//         });

//         if (isSummaryOnlyPart(part) && alreadyExists) {
//             return;
//         }

//         finalParts.push(part);
//     });

//     return finalParts;
// };

//     const normalizeStatus = (status) => {
//         const value = String(status || "").trim().toUpperCase();

//         if (value === "INTERLOCKED") return "INTERLOCK";
//         if (value === "BYPASSED") return "BYPASS";

//         return value;
//     };

//     const getEngineOrVinNo = (row) => {
//         return (
//             row.engine_no ||
//             row.vin_scan_no ||
//             row.vin_no ||
//             row.vin ||
//             row.payload?.engine_no ||
//             row.payload?.vin_no ||
//             row.payload?.vin ||
//             "-"
//         );
//     };

//     const getAllScanList = (row) => {
//         const payload = getPayloadSource(row);
//         const parts = Array.isArray(payload.parts) ? payload.parts : [];

//         return parts.flatMap((part) => {
//             const scans = Array.isArray(part?.scans) ? part.scans : [];
//             return scans;
//         });
//     };

//     const getScannedBarcode = (row) => {
//         const payload = getPayloadSource(row);
//         const allScans = getAllScanList(row);

//         const latestNestedBarcode =
//             allScans.length > 0 ? allScans[allScans.length - 1]?.barcode : "";

//         return (
//             row.scanned_barcode ||
//             row.barcode_value ||
//             payload.scanned_barcode ||
//             payload.barcode_value ||
//             latestNestedBarcode ||
//             "-"
//         );
//     };

//     const getAllBarcodeText = (row) => {
//         const payload = getPayloadSource(row);
//         const parts = Array.isArray(payload.parts) ? payload.parts : [];

//         const values = [
//             row.scanned_barcode,
//             row.barcode_value,
//             payload.scanned_barcode,
//             payload.barcode_value,
//             row.engine_no,
//             row.vin_scan_no,
//             row.vin_no,
//             payload.engine_no,
//             payload.vin_no,
//             payload.vin,
//         ];

//         parts.forEach((part) => {
//             values.push(
//                 part?.barcode,
//                 part?.original_barcode,
//                 part?.current_barcode,
//                 part?.last_rework_barcode
//             );

//             if (Array.isArray(part?.scans)) {
//                 part.scans.forEach((scan) => {
//                     values.push(scan?.barcode, scan?.previous_barcode);
//                 });
//             }

//             if (Array.isArray(part?.reworks)) {
//                 part.reworks.forEach((scan) => {
//                     values.push(scan?.barcode, scan?.previous_barcode);
//                 });
//             }
//         });

//         if (Array.isArray(payload.rework_attempts)) {
//             payload.rework_attempts.forEach((scan) => {
//                 values.push(scan?.barcode, scan?.previous_barcode);
//             });
//         }

//         return values.filter(Boolean).join(" ");
//     };

//     const getBarcodeValue = (row) => {
//         return (
//             getScannedBarcode(row) ||
//             row.engine_no ||
//             row.vin_scan_no ||
//             row.vin_no ||
//             row.payload?.engine_no ||
//             row.payload?.vin_no ||
//             row.payload?.vin ||
//             "-"
//         );
//     };

//     const getPlantName = (row) => {
//         return row.plant_name || row.payload?.plant_name || "-";
//     };

//     const getLineName = (row) => {
//         return row.line_name || row.payload?.line_name || "-";
//     };

//     const getShiftName = (row) => {
//         return row.shift_no || row.payload?.shift_no || "-";
//     };

//     const getStageNo = (row) => {
//         return row.stage_no || row.payload?.stage_no || row.seq_no || "-";
//     };

//     const getStageName = (row) => {
//         return (
//             row.stage_name ||
//             row.stage_code ||
//             row.payload?.stage_name ||
//             row.payload?.stage_code ||
//             "-"
//         );
//     };

//     const getModelName = (row) => {
//         return (
//             row.model_name ||
//             row.sku ||
//             row.payload?.model_name ||
//             row.payload?.sku ||
//             row.payload?.model_code ||
//             "-"
//         );
//     };

//     const getModelCode = (row) => {
//         return row.model_code || row.sku || row.payload?.model_code || "-";
//     };

//     const getScanTime = (row) => {
//         return (
//             row.created_at ||
//             row.event_ts ||
//             row.completed_at ||
//             row.payload?.completed_at ||
//             "-"
//         );
//     };

//     const getStageStatus = (row) => {
//         const status =
//             row.line_status ||
//             row.payload?.line_status ||
//             row.payload?.stage_status ||
//             "-";

//         const normalized = normalizeStatus(status);

//         return normalized || "-";
//     };

//     const getStageStatusBadgeClass = (row) => {
//         const status = getStageStatus(row);

//         if (status === "INTERLOCK") {
//             return "bg-warning text-dark";
//         }

//         if (status === "BYPASS") {
//             return "bg-primary";
//         }

//         if (status === "NOK") {
//             return "bg-danger";
//         }

//         if (status === "OK") {
//             return "bg-success";
//         }

//         return "bg-secondary";
//     };

//     const getResultBadgeClass = (result) => {
//         const value = String(result || "").toUpperCase();

//         if (value === "OK" || value === "PASS") return "bg-success";
//         if (value === "NOK" || value === "FAIL") return "bg-danger";

//         return "bg-secondary";
//     };

//     const getScanType = (scan, index) => {
//         const type = String(scan?.type || scan?.scan_type || "")
//             .trim()
//             .toUpperCase();

//         if (type) return type;

//         if (scan?.is_rework === true) return "REWORK";

//         if (
//             String(scan?.reason || "")
//                 .trim()
//                 .toUpperCase()
//                 .includes("REWORK")
//         ) {
//             return "REWORK";
//         }

//         if (index > 0) return "REWORK";

//         return "FIRST_SCAN";
//     };

//     const getScanTypeLabel = (scan, index) => {
//         const type = getScanType(scan, index);

//         if (type === "REWORK") return "REWORK";
//         if (type === "FIRST_SCAN") return "FIRST SCAN";

//         return type;
//     };

//     const getScanTypeBadgeClass = (scan, index) => {
//         const type = getScanType(scan, index);

//         if (type === "REWORK") return "bg-warning text-dark";
//         if (type === "FIRST_SCAN") return "bg-info text-dark";

//         return "bg-secondary";
//     };

//     const getScanRowClass = (scan, index) => {
//         return getScanType(scan, index) === "REWORK" ? "table-warning" : "";
//     };

//     const getTotalReworkCount = (row) => {
//         const payload = getPayloadSource(row);
//         const parts = Array.isArray(payload.parts) ? payload.parts : [];

//         return parts.reduce((sum, part) => {
//             const count =
//                 Number(part?.rework_count || 0) ||
//                 (Array.isArray(part?.reworks) ? part.reworks.length : 0) ||
//                 (Array.isArray(part?.scans)
//                     ? part.scans.filter((scan, index) => getScanType(scan, index) === "REWORK")
//                         .length
//                     : 0);

//             return sum + count;
//         }, 0);
//     };

//     const isRowReworked = (row) => {
//         const payload = getPayloadSource(row);
//         return payload.is_reworked === true || getTotalReworkCount(row) > 0;
//     };

//     const getOriginalPartScans = (part) => {
//   const scans = Array.isArray(part?.scans) ? part.scans : [];

//   return scans.filter((scan, index) => {
//     return getScanType(scan, index) !== "REWORK";
//   });
// };

// const getPartReworkScans = (part) => {
//   if (Array.isArray(part?.reworks) && part.reworks.length > 0) {
//     return part.reworks;
//   }

//   const scans = Array.isArray(part?.scans) ? part.scans : [];

//   return scans.filter((scan, index) => {
//     return getScanType(scan, index) === "REWORK";
//   });
// };

// const getAllPartReworkDetails = (detail) => {
//   const parts = Array.isArray(detail?.parts) ? detail.parts : [];

//   return parts
//     .map((part, index) => {
//       const reworks = getPartReworkScans(part);

//       if (!reworks.length) return null;

//       const rows = reworks.map((rework, rowIndex) => ({
//         type: "REWORK",

//         part_no: part?.part_no || "-",
//         part_name: part?.part_name || "-",
//         required_qty: part?.required_qty ?? "-",
//         scanned_qty: part?.scanned_qty ?? "-",
//         rework_count:
//           Number(part?.rework_count || 0) || reworks.length || 0,

//         reason: rework?.reason || part?.reason || "REWORK",
//         result: rework?.result || part?.result || "-",

//         previous_barcode:
//           rework?.previous_barcode ||
//           part?.original_barcode ||
//           part?.barcode ||
//           "-",

//         barcode:
//           rework?.barcode ||
//           part?.current_barcode ||
//           part?.last_rework_barcode ||
//           "-",

//         timestamp:
//           rework?.timestamp ||
//           part?.reworked_at ||
//           detail?.last_rework_at ||
//           null,
//       }));

//       return {
//         rework_no: index + 1,
//         part_no: part?.part_no || "-",
//         part_name: part?.part_name || "-",
//         required_qty: part?.required_qty ?? "-",
//         scanned_qty: part?.scanned_qty ?? "-",
//         rework_count:
//           Number(part?.rework_count || 0) || reworks.length || 0,
//         reason: rows[0]?.reason || "REWORK",
//         result: rows.every(
//           (row) => String(row.result).toUpperCase() === "OK"
//         )
//           ? "OK"
//           : rows[0]?.result || "-",
//         timestamp: rows[rows.length - 1]?.timestamp,
//         rows,
//       };
//     })
//     .filter(Boolean);
// };
//     /* ================= FETCH STAGES ================= */

//     const { data: stages = [], isLoading: isStagesLoading } = useQuery({
//         queryKey: ["framePartScanStages"],
//         queryFn: async () => {
//             const res = await axios.get(FRAME_PART_SCAN_STAGE_API);
//             return Array.isArray(res.data) ? res.data : res.data?.data || [];
//         },
//     });

//     /* ================= FETCH MODEL MASTER ================= */

//     const { data: modelMasterRows = [], isLoading: isModelsLoading } = useQuery({
//         queryKey: ["modelMasterForFramePartScanReport"],
//         queryFn: async () => {
//             const res = await axios.get(MODEL_MASTER_API);
//             return Array.isArray(res.data) ? res.data : res.data?.data || [];
//         },
//         staleTime: 5 * 60 * 1000,
//     });

//     const modelOptions = useMemo(() => {
//         const map = new Map();

//         modelMasterRows.forEach((model) => {
//             if (!model?.model_code) return;

//             if (model.is_active !== undefined && model.is_active !== true) {
//                 return;
//             }

//             if (!map.has(model.model_code)) {
//                 map.set(model.model_code, {
//                     model_id: model.model_id || model.id,
//                     model_code: model.model_code,
//                     model_name: model.model_name || model.model_code,
//                 });
//             }
//         });

//         return Array.from(map.values()).sort((a, b) =>
//             String(a.model_name).localeCompare(String(b.model_name)),
//         );
//     }, [modelMasterRows]);

//     /* ================= FETCH FRAME PART SCAN DATA ================= */

//     const { data: queryResult, isLoading, isFetching } = useQuery({
//         queryKey: [
//             "framePartScanResults",
//             filters.startDate,
//             filters.endDate,
//             filters.stageName,
//             filters.vin,
//             filters.barcode,
//             filters.modelCode,
//             filters.result,
//             filters.line_status,
//             page,
//             pageSize,
//         ],
//         queryFn: async () => {
//             const params = new URLSearchParams();

//             if (filters.startDate && filters.endDate) {
//                 params.append("startDate", getStartDateTime(filters.startDate));
//                 params.append("endDate", getEndDateTime(filters.endDate));
//             }

//             if (filters.stageName) {
//                 params.append("stage_name", filters.stageName);
//             }

//             if (filters.vin && filters.vin.trim()) {
//                 params.append("vin_no", filters.vin.trim());
//             }

//             if (filters.barcode && filters.barcode.trim()) {
//                 params.append("barcode_value", filters.barcode.trim());
//             }

//             if (filters.modelCode) {
//                 params.append("model_code", filters.modelCode);
//             }

//             if (filters.result) {
//                 params.append("result", filters.result);
//             }

//             if (filters.line_status) {
//                 params.append("line_status", filters.line_status);
//             }

//             params.append("page", page);
//             params.append("pageSize", pageSize);

//             const queryString = params.toString();

//             const url = queryString
//                 ? `${FRAME_PART_SCAN_API}?${queryString}`
//                 : FRAME_PART_SCAN_API;

//             const res = await axios.get(url);

//             const rawRows = Array.isArray(res.data) ? res.data : res.data?.data || [];
//             const pagination = Array.isArray(res.data) ? null : res.data?.pagination || null;

//             const rows = [...rawRows].sort((a, b) => {
//                 const dateA = new Date(getScanTime(a) || 0).getTime();
//                 const dateB = new Date(getScanTime(b) || 0).getTime();
//                 return dateB - dateA;
//             });

//             return { rows, pagination };
//         },
//         placeholderData: keepPreviousData,
//     });

//     const scans = queryResult?.rows ?? [];
//     const paginationInfo = queryResult?.pagination;

//     /* ================= PART_SCAN STAGE OPTIONS ================= */

//     const stageOptions = useMemo(() => {
//         const map = new Map();

//         stages.forEach((stage) => {
//             const stageName = String(stage.stage_name || "").trim().toUpperCase();
//             const stageCode = String(stage.stage_code || "").trim().toUpperCase();
//             const stageType = String(stage.stage_type || "").trim().toUpperCase();

//             // ✅ Frame Part Scan report: show only PART_SCAN stages
//             if (stageType !== "PART_SCAN") {
//                 return;
//             }

//             // ✅ Hide UNRESERVED stages
//             if (
//                 stageName.includes("UNRESERVED") ||
//                 stageCode.includes("UNRESERVED") ||
//                 stageType.includes("UNRESERVED")
//             ) {
//                 return;
//             }

//             if (!stage.stage_name || stage.stage_name === "-") return;

//             const key = stage.stage_id || `${stage.stage_no}-${stage.stage_name}`;

//             if (!map.has(key)) {
//                 map.set(key, {
//                     stage_id: stage.stage_id,
//                     stage_no: stage.stage_no,
//                     stage_code: stage.stage_code,
//                     stage_name: stage.stage_name,
//                     stage_type: stage.stage_type,
//                 });
//             }
//         });

//         return Array.from(map.values()).sort(
//             (a, b) => Number(a.stage_no || 0) - Number(b.stage_no || 0)
//         );
//     }, [stages]);

//     /* ================= CLIENT SIDE FILTER ================= */

//     const filteredData = useMemo(() => {
//         return scans.filter((row) => {
//             const rowStageName =
//                 row.stage_name ||
//                 row.stage_code ||
//                 row.payload?.stage_name ||
//                 row.payload?.stage_code ||
//                 "";

//             const selectedStage = stageOptions.find(
//                 (stage) => stage.stage_name === filters.stageName
//             );

//             const rowStageNo = String(
//                 row.stage_no || row.payload?.stage_no || row.seq_no || ""
//             );

//             const selectedStageNo = String(selectedStage?.stage_no || "");

//             const stageMatch = filters.stageName
//                 ? rowStageName === filters.stageName || rowStageNo === selectedStageNo
//                 : true;

//             const rowResult = String(row.result || row.payload?.result || "")
//                 .trim()
//                 .toUpperCase();

//             const selectedResult = String(filters.result || "").trim().toUpperCase();

//             const resultMatch = selectedResult ? rowResult === selectedResult : true;

//             const rowStatus = normalizeStatus(getStageStatus(row));
//             const selectedStatus = normalizeStatus(filters.line_status);

//             const statusMatch = selectedStatus ? rowStatus === selectedStatus : true;

//             const modelMatch = filters.modelCode
//                 ? String(getModelCode(row)) === String(filters.modelCode)
//                 : true;

//             const vinMatch = (getEngineOrVinNo(row) || "")
//                 .toLowerCase()
//                 .includes(filters.vin.toLowerCase());

//             const barcodeMatch = getAllBarcodeText(row)
//                 .toLowerCase()
//                 .includes(filters.barcode.toLowerCase());

//             return (
//                 vinMatch &&
//                 barcodeMatch &&
//                 stageMatch &&
//                 resultMatch &&
//                 statusMatch &&
//                 modelMatch
//             );
//         });
//     }, [scans, filters, stageOptions]);

//     /* ================= CSV EXPORT HELPERS ================= */

//     const getExportFileName = () => {
//         const parts = ["Frame_Line_Part_Scan_Report"];

//         if (filters.stageName) {
//             parts.push(sanitizeFileNamePart(filters.stageName));
//         }

//         if (filters.vin) {
//             parts.push(`FRAME_${sanitizeFileNamePart(filters.vin)}`);
//         }

//         if (filters.barcode) {
//             parts.push(`BARCODE_${sanitizeFileNamePart(filters.barcode)}`);
//         }

//         if (filters.modelCode) {
//             parts.push(`Model_${sanitizeFileNamePart(filters.modelCode)}`);
//         }

//         if (filters.result) {
//             parts.push(sanitizeFileNamePart(filters.result));
//         }

//         if (filters.line_status) {
//             parts.push(sanitizeFileNamePart(filters.line_status));
//         }

//         if (filters.startDate && filters.endDate) {
//             parts.push(`${filters.startDate}_to_${filters.endDate}`);
//         } else if (filters.startDate) {
//             parts.push(`from_${filters.startDate}`);
//         } else if (filters.endDate) {
//             parts.push(`upto_${filters.endDate}`);
//         } else {
//             parts.push(new Date().toISOString().slice(0, 10));
//         }

//         parts.push(`page${page}`);

//         return `${parts.filter(Boolean).join("_")}.csv`;
//     };

//     const convertToCSV = (rows) => {
//         if (!rows.length) return "";

//         const headers = Object.keys(rows[0]);

//         const escapeCSVValue = (value) => {
//             if (value === null || value === undefined) return '""';
//             return `"${String(value).replace(/"/g, '""')}"`;
//         };

//         const csvRows = [
//             headers.map(escapeCSVValue).join(","),
//             ...rows.map((row) =>
//                 headers.map((header) => escapeCSVValue(row[header])).join(",")
//             ),
//         ];

//         return csvRows.join("\n");
//     };

//     const getMaxPartsCount = () => {
//         let max = 0;

//         filteredData.forEach((row) => {
//             const payload = getPayloadSource(row);
//             const count = payload.parts?.length || 0;
//             if (count > max) max = count;
//         });

//         return max;
//     };

//     const getMaxScansPerPart = () => {
//         let max = 0;

//         filteredData.forEach((row) => {
//             const payload = getPayloadSource(row);
//             const parts = payload.parts || [];

//             parts.forEach((part) => {
//                 const count = part?.scans?.length || 0;
//                 if (count > max) max = count;
//             });
//         });

//         return max;
//     };

//     const buildExportRows = () => {
//         const rows = [];
//         const maxParts = getMaxPartsCount();
//         const maxScans = getMaxScansPerPart();

//         filteredData.forEach((row, rowIndex) => {
//             const payload = getPayloadSource(row);

//             const exportRow = {
//                 "Sr No.": rowIndex + 1,
//                 "Plant Name": getPlantName(row),
//                 "Line Name": getLineName(row),
//                 Shift: getShiftName(row),
//                 "Stage No": getStageNo(row),
//                 "Stage Name": getStageName(row),
//                 "Model Name": getModelName(row),
//                 "Model Code": getModelCode(row),
//                 "VIN": getEngineOrVinNo(row),
//                 Operation: row.operation_name || "PART_SCAN",
//                 Result: row.result || payload.result || "-",
//                 "Stage Status": getStageStatus(row),
//                 "Latest Scanned Barcode": getScannedBarcode(row),
//                 "Is Reworked": isRowReworked(row) ? "Yes" : "No",
//                 "Total Rework Count": getTotalReworkCount(row),
//                 "Part No": payload.part_no || row.part_no || "-",
//                 "Part Name": payload.part_name || row.part_name || "-",
//                 Identifier: payload.identifier || row.identifier || "-",
//                 "Required Qty": payload.required_qty ?? row.required_qty ?? "-",
//                 "Regex Pattern": payload.regex_pattern || row.regex_pattern || "-",
//                 "Effective Regex Pattern":
//                     payload.effective_regex_pattern ||
//                     row.effective_regex_pattern ||
//                     "-",
//                 "Min Length": payload.min_len ?? row.min_len ?? "-",
//                 "Max Length": payload.max_len ?? row.max_len ?? "-",
//                 "Allow Duplicate": yesNo(
//                     payload.allow_duplicate ?? row.allow_duplicate
//                 ),
//                 Reason: payload.reason || row.reason || "-",
//                 "Scan Time": formatDate(getScanTime(row)),
//             };

//             const parts = payload.parts || [];

//             for (let i = 1; i <= maxParts; i++) {
//                 const part = parts[i - 1];

//                 exportRow[`Part ${i} No`] = part?.part_no || "-";
//                 exportRow[`Part ${i} Required Qty`] = part?.required_qty ?? "-";
//                 exportRow[`Part ${i} Scanned Qty`] = part?.scanned_qty ?? "-";
//                 exportRow[`Part ${i} Rework Count`] = part?.rework_count ?? 0;
//                 exportRow[`Part ${i} Previous Barcode`] = part?.original_barcode || "-";
//                 exportRow[`Part ${i} Current Barcode`] = part?.current_barcode || "-";


//                 for (let j = 1; j <= maxScans; j++) {
//                     const scan = part?.scans?.[j - 1];

//                     exportRow[`Part ${i} Scan ${j} Type`] = scan
//                         ? getScanTypeLabel(scan, j - 1)
//                         : "-";

//                     exportRow[`Part ${i} Scan ${j} Barcode`] = scan?.barcode || "-";



//                     exportRow[`Part ${i} Scan ${j} Result`] = scan?.result || "-";

//                     exportRow[`Part ${i} Scan ${j} Time`] = scan?.timestamp
//                         ? formatDate(scan.timestamp)
//                         : "-";
//                 }
//             }

//             rows.push(exportRow);
//         });

//         return rows;
//     };

//     const handleExportCSV = () => {
//         if (!filteredData.length) {
//             alert("No data available to export.");
//             return;
//         }

//         const exportRows = buildExportRows();

//         if (!exportRows.length) {
//             alert("No data available to export.");
//             return;
//         }

//         const csvContent = convertToCSV(exportRows);

//         const blob = new Blob([csvContent], {
//             type: "text/csv;charset=utf-8;",
//         });

//         const url = window.URL.createObjectURL(blob);
//         const link = document.createElement("a");

//         link.href = url;
//         link.setAttribute("download", getExportFileName());

//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);

//         window.URL.revokeObjectURL(url);
//     };

//     /* ================= RESET FILTERS ================= */

//     const resetFilters = () => {
//         setFilters({
//             vin: "",
//             barcode: "",
//             modelCode: "",
//             stageName: "",
//             result: "",
//             line_status: "",
//             startDate: "",
//             endDate: "",
//         });
//         setPage(1);
//     };

//     /* ================= MODAL RENDER ================= */

//     const renderScanDetailsModal = () => {
//         if (!selectedRow) return null;

//         const detail = getPayloadSource(selectedRow);
//         const displayParts = getUniqueDisplayParts(detail.parts);

//         const hasPartsPayload =
//     Array.isArray(displayParts) && displayParts.length > 0;

//         const hasPatternPayload = Boolean(
//             detail.scanned_barcode ||
//             detail.regex_pattern ||
//             detail.effective_regex_pattern ||
//             detail.part_no ||
//             detail.part_name ||
//             detail.identifier ||
//             detail.requirement_id ||
//             detail.vin_identifier_id
//         );

//         const resultValue = detail.result || selectedRow.result || "-";
// const rowReworked = isRowReworked(selectedRow);
// const rowReworkCount = getTotalReworkCount(selectedRow);
// const partReworkDetails = getAllPartReworkDetails({
//   ...detail,
//   parts: typeof displayParts !== "undefined" ? displayParts : detail.parts,
// });

//         return (
//             <div
//                 className="modal d-block"
//                 tabIndex="-1"
//                 style={{ background: "rgba(0,0,0,0.45)" }}
//             >
//                 <div className="modal-dialog modal-xl">
//                     <div className="modal-content rounded-4">
//                         <div className="modal-header">
//                             <div>
//                                 <h5 className="modal-title fw-bold mb-1">Scan Details</h5>
//                                 <div className="text-muted small">
//                                     {getStageName(selectedRow)}{" "}
//                                     {getStageNo(selectedRow) !== "-"
//                                         ? `- ST${getStageNo(selectedRow)}`
//                                         : ""}
//                                 </div>
//                             </div>

//                             <button
//                                 className="btn-close"
//                                 onClick={() => setSelectedRow(null)}
//                             />
//                         </div>

//                         <div className="modal-body">
//                             <div className="row g-3">
//                                 <div className="col-md-4">
//                                     <b>Plant:</b> {getPlantName(selectedRow)}
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Line:</b> {getLineName(selectedRow)}
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Shift:</b> {getShiftName(selectedRow)}
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Model Code:</b> {getModelCode(selectedRow)}
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Sequence No:</b> {selectedRow.seq_no || "-"}
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Stage No:</b> {getStageNo(selectedRow)}
//                                 </div>

//                                 <div className="col-md-6">
//                                     <b>Stage Name:</b> {getStageName(selectedRow)}
//                                 </div>

//                                 <div className="col-md-6">
//                                     <b>VIN:</b> {getEngineOrVinNo(selectedRow)}
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Result:</b>{" "}
//                                     <span className={`badge ${getResultBadgeClass(resultValue)}`}>
//                                         {resultValue}
//                                     </span>
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Stage Status:</b>{" "}
//                                     <span
//                                         className={`badge ${getStageStatusBadgeClass(selectedRow)}`}
//                                     >
//                                         {getStageStatus(selectedRow)}
//                                     </span>
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Scan Time:</b> {formatDate(getScanTime(selectedRow))}
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Latest Barcode:</b> {getScannedBarcode(selectedRow)}
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Rework Status:</b> {rowReworked ? "REWORKED" : "NO REWORK"}
//                                 </div>

//                                 <div className="col-md-4">
//                                     <b>Rework Count:</b> {rowReworkCount}
//                                 </div>

//                                 {hasPatternPayload && (
//                                     <div className="col-md-12 mt-3">
//                                         <div
//                                             className="border rounded-4 p-3"
//                                             style={{ background: "#f8f9fa" }}
//                                         >
//                                             <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
//                                                 <h6 className="fw-bold mb-0">
//                                                     Harness / Pattern Details
//                                                 </h6>

//                                                 <span
//                                                     className={`badge ${getResultBadgeClass(
//                                                         resultValue
//                                                     )}`}
//                                                 >
//                                                     {resultValue}
//                                                 </span>
//                                             </div>

//                                             <div className="row g-3">
//                                                 <div className="col-md-4">
//                                                     <b>VIN:</b> {valueOrDash(detail.vin)}
//                                                 </div>

//                                                 <div className="col-md-4">
//                                                     <b>Identifier:</b>{" "}
//                                                     {valueOrDash(detail.identifier)}
//                                                 </div>



//                                                 <div className="col-md-4">
//                                                     <b>Model Code:</b>{" "}
//                                                     {valueOrDash(detail.model_code)}
//                                                 </div>

//                                                 <div className="col-md-4">
//                                                     <b>Part No:</b> {valueOrDash(detail.part_no)}
//                                                 </div>

//                                                 <div className="col-md-4">
//                                                     <b>Part Name:</b> {valueOrDash(detail.part_name)}
//                                                 </div>

//                                                 <div className="col-md-4">
//                                                     <b>Required Qty:</b>{" "}
//                                                     {valueOrDash(detail.required_qty)}
//                                                 </div>

//                                                 <div className="col-md-4">
//                                                     <b>Completed:</b>{" "}
//                                                     {detail.completed_at
//                                                         ? formatDate(detail.completed_at)
//                                                         : "-"}
//                                                 </div>

//                                                 <div className="col-md-12">
//                                                     <b>Scanned Barcode:</b>

//                                                     <div className="mt-1">
//                                                         <code
//                                                             className="d-block p-2 rounded"
//                                                             style={{
//                                                                 background: "#faf7f7",
//                                                                 color: "#090909",
//                                                                 border: "1px solid #dee2e6",
//                                                                 wordBreak: "break-all",
//                                                             }}
//                                                         >
//                                                             {valueOrDash(detail.scanned_barcode)}
//                                                         </code>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 )}

//                                 {hasPartsPayload && (
//                                     <div className="col-md-12 mt-3">
//                                         <div
//                                             className="border rounded-4 p-3"
//                                             style={{ background: "#f8f9fa" }}
//                                         >
//                                             <h6 className="fw-bold mb-3">Original Part Details</h6>

//                                             <div
//                                                 style={{
//                                                     maxHeight: "450px",
//                                                     overflowY: "auto",
//                                                     paddingRight: "5px",
//                                                 }}
//                                             >
//                                                 {displayParts.map((part, index) => {
//                                                     const partReworkCount =
//                                                         Number(part?.rework_count || 0) ||
//                                                         (Array.isArray(part?.reworks)
//                                                             ? part.reworks.length
//                                                             : 0);

//                                                     return (
//                                                         <div
//                                                             key={index}
//                                                             className="border rounded-3 p-3 mb-3"
//                                                             style={{ background: "#ffffff" }}
//                                                         >
//                                                             <div className="d-flex justify-content-between flex-wrap gap-2">
//                                                                 <div>
//                                                                     <b>Part Code:</b> {part.part_no || "-"}
//                                                                 </div>

//                                                                 <div>
//               <b>Part Name:</b> {part.part_name || "-"}
//             </div>

//                                                                 <div>
//                                                                     <b>Required:</b> {part.required_qty ?? "-"}
//                                                                 </div>

//                                                                 <div>
//                                                                     <b>Scanned:</b> {part.scanned_qty ?? "-"}
//                                                                 </div>

                                                                
//                                                             </div>

//                                                             {(part.original_barcode ||
//                                                                 part.current_barcode ||
//                                                                 part.last_rework_barcode) && (
//                                                                     <div className="row g-2 mt-2">
//                                                                     </div>
//                                                                 )}

//                                                             <div className="mt-3">
//                                                                 <table className="table table-sm table-bordered mb-0">
//                                                                     <thead>
//                                                                         <tr>
//                                                                             <th style={{ width: 130 }}>Type</th>
//                                                                             <th>Barcode</th>

//                                                                             <th>Result</th>
//                                                                             <th>Time</th>
//                                                                         </tr>
//                                                                     </thead>

//                                                                     <tbody>
//   {getOriginalPartScans(part).map((scan, i) => (
//     <tr key={i}>
//       <td>{getScanTypeLabel(scan, i)}</td>

//       <td>{scan.barcode || "-"}</td>

//       <td>
//         <span className={`badge ${getResultBadgeClass(scan.result)}`}>
//           {scan.result || "-"}
//         </span>
//       </td>

//       <td>{scan.timestamp ? formatDate(scan.timestamp) : "-"}</td>
//     </tr>
//   ))}

//   {!getOriginalPartScans(part).length && (
//     <tr>
//       <td colSpan="4" className="text-center text-muted">
//         No original scan records found
//       </td>
//     </tr>
//   )}
// </tbody>
//                                                                 </table>
//                                                             </div>
//                                                         </div>
//                                                     );
//                                                 })}
//                                             </div>
//                                         </div>
//                                     </div>
//                                 )}

//                                 {partReworkDetails.length > 0 && (
//   <div className="col-md-12 mt-3">
//     <div
//       className="border rounded-4 p-3"
//       style={{ background: "#f8f9fa" }}
//     >
//       <h6 className="fw-bold mb-3">Rework Details</h6>

//       {partReworkDetails.map((reworkGroup, index) => (
//         <div
//           key={index}
//           className="border rounded-3 p-3 mb-3"
//           style={{ background: "#ffffff" }}
//         >
//           <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
//             <div>
//               <b>Part Code:</b> {reworkGroup.part_no || "-"}
//             </div>

//             <div>
//               <b>Part Name:</b> {reworkGroup.part_name || "-"}
//             </div>

//             <div>
//               <b>Required:</b> {reworkGroup.required_qty ?? "-"}
//             </div>

//             <div>
//               <b>Scanned:</b> {reworkGroup.scanned_qty ?? "-"}
//             </div>

           

//             <div>
//               <span className={`badge ${getResultBadgeClass(reworkGroup.result)}`}>
//                 {reworkGroup.result || "-"}
//               </span>
//             </div>
//           </div>

//           <div className="small text-muted mb-2">
//             Reason: {reworkGroup.reason || "-"}
//           </div>

//           <table className="table table-sm table-bordered mb-0">
//             <thead>
//               <tr>
//                 <th style={{ width: 130 }}>Type</th>

//                 <th> Barcode</th>
//                 <th style={{ width: 100 }}>Result</th>
//                 <th style={{ width: 180 }}>Time</th>
//               </tr>
//             </thead>

//             <tbody>
//               {reworkGroup.rows.map((row, rowIndex) => (
//                 <tr key={rowIndex}>
//                   <td>{row.type || "REWORK"}</td>

                

//                   <td>{row.barcode || "-"}</td>

//                   <td>
//                     <span className={`badge ${getResultBadgeClass(row.result)}`}>
//                       {row.result || "-"}
//                     </span>
//                   </td>

//                   <td>{row.timestamp ? formatDate(row.timestamp) : "-"}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       ))}
//     </div>
//   </div>
// )}

//                                 {!hasPatternPayload && !hasPartsPayload && (
//                                     <div className="col-md-12">
//                                         <div className="text-muted text-center py-3 border rounded-3">
//                                             No payload details available
//                                         </div>
//                                     </div>
//                                 )}
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         );
//     };

//     return (
//         <div
//             className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2"
//             style={{ maxHeight: "900px", overflowY: "auto" }}
//         >
//             {/* ================= HEADER ================= */}

//             <div
//                 className="card shadow-sm rounded-4 mb-2 mx-2"
//                 style={{
//                     borderLeft: "5px solid #dc3545",
//                     borderTop: 0,
//                     borderRight: 0,
//                     borderBottom: 0,
//                 }}
//             >
//                 <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//                     <h4 className="fw-bold mb-1">Frame Line Part Scan Report</h4>

//                     <div className="d-flex gap-2 flex-wrap align-items-center">
//                         <input
//                             type="date"
//                             className="form-control"
//                             style={{ width: 160 }}
//                             value={filters.startDate}
//                             onChange={(e) => updateFilters({ startDate: e.target.value })}
//                         />

//                         <input
//                             type="date"
//                             className="form-control"
//                             style={{ width: 160 }}
//                             value={filters.endDate}
//                             onChange={(e) => updateFilters({ endDate: e.target.value })}
//                         />

//                         <input
//                             className="form-control"
//                             placeholder="Frame No"
//                             style={{ width: 140 }}
//                             value={filters.vin}
//                             onChange={(e) => updateFilters({ vin: e.target.value })}
//                         />

//                         <input
//                             className="form-control"
//                             placeholder="Barcode"
//                             style={{ width: 150 }}
//                             value={filters.barcode}
//                             onChange={(e) => updateFilters({ barcode: e.target.value })}
//                         />

//                         <select
//                             className="form-control"
//                             style={{ width: 130 }}
//                             value={filters.modelCode}
//                             onChange={(e) => updateFilters({ modelCode: e.target.value })}
//                             disabled={isModelsLoading}
//                         >
//                             <option value="">
//                                 {isModelsLoading ? "Loading Models..." : "All Models"}
//                             </option>

//                             {modelOptions.map((model) => (
//                                 <option
//                                     key={model.model_id || model.model_code}
//                                     value={model.model_code}
//                                 >
//                                     {model.model_name}
//                                     {model.model_name !== model.model_code
//                                         ? ` (${model.model_code})`
//                                         : ""}
//                                 </option>
//                             ))}
//                         </select>

//                         <select
//                             className="form-control"
//                             style={{ width: 150 }}
//                             value={filters.stageName}
//                             onChange={(e) => updateFilters({ stageName: e.target.value })}
//                         >
//                             <option value="">
//                                 {isStagesLoading ? "Loading Stages..." : "Frame Stages"}
//                             </option>

//                             {stageOptions.map((stage) => (
//                                 <option
//                                     key={stage.stage_id || stage.stage_no || stage.stage_name}
//                                     value={stage.stage_name}
//                                 >
//                                     {stage.stage_name}
//                                     {stage.stage_no ? ` - ST${stage.stage_no}` : ""}
//                                 </option>
//                             ))}
//                         </select>

//                         <select
//                             className="form-control"
//                             style={{ width: 120 }}
//                             value={filters.result}
//                             onChange={(e) => updateFilters({ result: e.target.value })}
//                         >
//                             <option value="">All Result</option>
//                             <option value="OK">OK</option>
//                             <option value="NOK">NOK</option>
//                         </select>

//                         <select
//                             className="form-control"
//                             style={{ width: 140 }}
//                             value={filters.line_status}
//                             onChange={(e) => updateFilters({ line_status: e.target.value })}
//                         >
//                             <option value="">Stage Status</option>
//                             <option value="INTERLOCK">INTERLOCK</option>
//                             <option value="BYPASS">BYPASS</option>
//                         </select>

//                         <button
//                             className="btn btn-success btn-sm d-flex align-items-center justify-content-center"
//                             style={{
//                                 width: 38,
//                                 height: 38,
//                             }}
//                             onClick={handleExportCSV}
//                             title="Download Report (current page)"
//                         >
//                             <Download size={14} />
//                         </button>

//                         <button
//                             className="btn btn-sm d-flex align-items-center justify-content-center"
//                             style={{
//                                 background: "#d3e7f3",
//                                 width: 38,
//                                 height: 38,
//                             }}
//                             onClick={resetFilters}
//                             title="Reset Filters"
//                         >
//                             <RotateCcw size={14} />
//                         </button>
//                     </div>
//                 </div>
//             </div>

//             {/* ================= TABLE ================= */}

//             <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//                 <table className="table table-bordered align-middle mb-0">
//                     <thead className="border-bottom">
//                         <tr className="text-muted">
//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Sr
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Plant
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Line
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Shift
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Stage No
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Stage Name
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Model
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 VIN
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Result
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Rework
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Stage Status
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 Scan Time
//                             </th>

//                             <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
//                                 View
//                             </th>
//                         </tr>
//                     </thead>

//                     <tbody>
//                         {isLoading && (
//                             <tr>
//                                 <td colSpan="13" className="text-center py-4">
//                                     Loading...
//                                 </td>
//                             </tr>
//                         )}

//                         {!isLoading &&
//                             filteredData.map((row, i) => {
//                                 const totalRework = getTotalReworkCount(row);

//                                 return (
//                                     <tr key={row.scan_id || row.id || i}>
//                                         <td>{i + 1}</td>
//                                         <td>{getPlantName(row)}</td>
//                                         <td>{getLineName(row)}</td>
//                                         <td>{getShiftName(row)}</td>
//                                         <td>{getStageNo(row)}</td>
//                                         <td>{getStageName(row)}</td>
//                                         <td>{getModelName(row)}</td>
//                                         <td>{getEngineOrVinNo(row)}</td>

//                                         <td>
//                                             <span
//                                                 className={`badge ${getResultBadgeClass(
//                                                     row.result || row.payload?.result
//                                                 )}`}
//                                             >
//                                                 {row.result || row.payload?.result || "-"}
//                                             </span>
//                                         </td>

//                                         <td>
//                                             <span
//                                                 className={`badge ${totalRework > 0
//                                                     ? "bg-warning text-dark"
//                                                     : "bg-secondary"
//                                                     }`}
//                                             >
//                                                 {totalRework > 0 ? `YES ` : "NO"}
//                                             </span>
//                                         </td>

//                                         <td>
//                                             <span className={`badge ${getStageStatusBadgeClass(row)}`}>
//                                                 {getStageStatus(row)}
//                                             </span>
//                                         </td>

//                                         <td>{formatDate(getScanTime(row))}</td>

//                                         <td>
//                                             <button
//                                                 className="btn btn-sm btn-primary"
//                                                 onClick={() => setSelectedRow(row)}
//                                             >
//                                                 View
//                                             </button>
//                                         </td>
//                                     </tr>
//                                 );
//                             })}

//                         {!isLoading && filteredData.length === 0 && (
//                             <tr>
//                                 <td colSpan="13" className="text-center text-muted py-4">
//                                     No farme line part scan records found
//                                 </td>
//                             </tr>
//                         )}
//                     </tbody>
//                 </table>

//                 {paginationInfo && (
//                     <div className="d-flex justify-content-between align-items-center px-3 py-2 flex-wrap gap-2">
//                         <div className="text-muted small">
//                             Showing{" "}
//                             {paginationInfo.totalCount === 0
//                                 ? 0
//                                 : (paginationInfo.page - 1) * paginationInfo.pageSize + 1}
//                             –
//                             {Math.min(
//                                 paginationInfo.page * paginationInfo.pageSize,
//                                 paginationInfo.totalCount,
//                             )}{" "}
//                             of {paginationInfo.totalCount} records
//                             {isFetching ? " (refreshing...)" : ""}
//                         </div>

//                         <div className="d-flex align-items-center gap-2">
//                             <button
//                                 className="btn btn-outline-secondary btn-sm"
//                                 disabled={page <= 1 || isFetching}
//                                 onClick={() => setPage((p) => Math.max(1, p - 1))}
//                             >
//                                 Previous
//                             </button>

//                             <span className="small">
//                                 Page {paginationInfo.page} of {paginationInfo.totalPages || 1}
//                             </span>

//                             <button
//                                 className="btn btn-outline-secondary btn-sm"
//                                 disabled={
//                                     page >= (paginationInfo.totalPages || 1) || isFetching
//                                 }
//                                 onClick={() => setPage((p) => p + 1)}
//                             >
//                                 Next
//                             </button>
//                         </div>
//                     </div>
//                 )}
//             </div>

//             {renderScanDetailsModal()}
//         </div>
//     );
// };

// export default PartScanReport;


// code with pagination and export all functionality 


import { useState, useMemo } from "react";
import axios from "axios";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { RotateCcw, Download } from "lucide-react";
import API_BASE_URL from "../../config";

const FRAME_PART_SCAN_API = `${API_BASE_URL}/api/part-scan-results/line/frame`;
const FRAME_PART_SCAN_STAGE_API = `${API_BASE_URL}/api/part-scan-results/stages/line/frame`;
const MODEL_MASTER_API = `${API_BASE_URL}/api/models`;

const PartScanReport = () => {
    const [filters, setFilters] = useState({
        vin: "",
        barcode: "",
        modelCode: "",
        stageName: "",
        result: "",
        line_status: "",
        startDate: "",
        endDate: "",
    });

    const [page, setPage] = useState(1);
    const [pageSize] = useState(50);

    const updateFilters = (patch) => {
        setFilters((prev) => ({ ...prev, ...patch }));
        setPage(1);
    };

    const [selectedRow, setSelectedRow] = useState(null);

    /* ================= DATE HELPERS ================= */

    const getStartDateTime = (date) => {
        if (!date) return "";
        return `${date} 00:00:00`;
    };

    const getEndDateTime = (date) => {
        if (!date) return "";
        return `${date} 23:59:59.999`;
    };

    const formatDate = (date) => {
        if (!date) return "-";
        const d = new Date(date);
        return isNaN(d) ? "-" : d.toLocaleString();
    };

    const sanitizeFileNamePart = (value) => {
        return String(value || "")
            .trim()
            .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
            .replace(/\s+/g, "_");
    };

    const valueOrDash = (value) => {
        if (value === null || value === undefined || value === "") return "-";
        return value;
    };

    const yesNo = (value) => {
        if (value === true) return "Yes";
        if (value === false) return "No";
        return "-";
    };

    const getPayloadSource = (row) => {
        return row?.payload || row || {};
    };

    const getUniqueDisplayParts = (parts = []) => {
    if (!Array.isArray(parts)) return [];

    const getBarcodeSet = (part) => {
        const set = new Set();

        const add = (value) => {
            const cleaned = String(value || "").trim().toUpperCase();
            if (cleaned) set.add(cleaned);
        };

        add(part?.barcode);
        add(part?.original_barcode);
        add(part?.current_barcode);
        add(part?.last_rework_barcode);

        if (Array.isArray(part?.scans)) {
            part.scans.forEach((scan) => {
                add(scan?.barcode);
                add(scan?.previous_barcode);
            });
        }

        if (Array.isArray(part?.reworks)) {
            part.reworks.forEach((rework) => {
                add(rework?.barcode);
                add(rework?.previous_barcode);
            });
        }

        return set;
    };

    const isSummaryOnlyPart = (part) => {
        return (
            !part?.part_id &&
            !part?.part_name &&
            !part?.part_no
        );
    };

    const finalParts = [];

    parts.forEach((part) => {
        const currentSet = getBarcodeSet(part);

        const alreadyExists = finalParts.some((existingPart) => {
            const existingSet = getBarcodeSet(existingPart);

            return [...currentSet].some((barcode) =>
                existingSet.has(barcode)
            );
        });

        if (isSummaryOnlyPart(part) && alreadyExists) {
            return;
        }

        finalParts.push(part);
    });

    return finalParts;
};

    const normalizeStatus = (status) => {
        const value = String(status || "").trim().toUpperCase();

        if (value === "INTERLOCKED") return "INTERLOCK";
        if (value === "BYPASSED") return "BYPASS";

        return value;
    };

    const getEngineOrVinNo = (row) => {
        return (
            row.engine_no ||
            row.vin_scan_no ||
            row.vin_no ||
            row.vin ||
            row.payload?.engine_no ||
            row.payload?.vin_no ||
            row.payload?.vin ||
            "-"
        );
    };

    const getAllScanList = (row) => {
        const payload = getPayloadSource(row);
        const parts = Array.isArray(payload.parts) ? payload.parts : [];

        return parts.flatMap((part) => {
            const scans = Array.isArray(part?.scans) ? part.scans : [];
            return scans;
        });
    };

    const getScannedBarcode = (row) => {
        const payload = getPayloadSource(row);
        const allScans = getAllScanList(row);

        const latestNestedBarcode =
            allScans.length > 0 ? allScans[allScans.length - 1]?.barcode : "";

        return (
            row.scanned_barcode ||
            row.barcode_value ||
            payload.scanned_barcode ||
            payload.barcode_value ||
            latestNestedBarcode ||
            "-"
        );
    };

    const getAllBarcodeText = (row) => {
        const payload = getPayloadSource(row);
        const parts = Array.isArray(payload.parts) ? payload.parts : [];

        const values = [
            row.scanned_barcode,
            row.barcode_value,
            payload.scanned_barcode,
            payload.barcode_value,
            row.engine_no,
            row.vin_scan_no,
            row.vin_no,
            payload.engine_no,
            payload.vin_no,
            payload.vin,
        ];

        parts.forEach((part) => {
            values.push(
                part?.barcode,
                part?.original_barcode,
                part?.current_barcode,
                part?.last_rework_barcode
            );

            if (Array.isArray(part?.scans)) {
                part.scans.forEach((scan) => {
                    values.push(scan?.barcode, scan?.previous_barcode);
                });
            }

            if (Array.isArray(part?.reworks)) {
                part.reworks.forEach((scan) => {
                    values.push(scan?.barcode, scan?.previous_barcode);
                });
            }
        });

        if (Array.isArray(payload.rework_attempts)) {
            payload.rework_attempts.forEach((scan) => {
                values.push(scan?.barcode, scan?.previous_barcode);
            });
        }

        return values.filter(Boolean).join(" ");
    };

    const getBarcodeValue = (row) => {
        return (
            getScannedBarcode(row) ||
            row.engine_no ||
            row.vin_scan_no ||
            row.vin_no ||
            row.payload?.engine_no ||
            row.payload?.vin_no ||
            row.payload?.vin ||
            "-"
        );
    };

    const getPlantName = (row) => {
        return row.plant_name || row.payload?.plant_name || "-";
    };

    const getLineName = (row) => {
        return row.line_name || row.payload?.line_name || "-";
    };

    const getShiftName = (row) => {
        return row.shift_no || row.payload?.shift_no || "-";
    };

    const getStageNo = (row) => {
        return row.stage_no || row.payload?.stage_no || row.seq_no || "-";
    };

    const getStageName = (row) => {
        return (
            row.stage_name ||
            row.stage_code ||
            row.payload?.stage_name ||
            row.payload?.stage_code ||
            "-"
        );
    };

    const getModelName = (row) => {
        return (
            row.model_name ||
            row.sku ||
            row.payload?.model_name ||
            row.payload?.sku ||
            row.payload?.model_code ||
            "-"
        );
    };

    const getModelCode = (row) => {
        return row.model_code || row.sku || row.payload?.model_code || "-";
    };

    const getScanTime = (row) => {
        return (
            row.created_at ||
            row.event_ts ||
            row.completed_at ||
            row.payload?.completed_at ||
            "-"
        );
    };

    const getStageStatus = (row) => {
        const status =
            row.line_status ||
            row.payload?.line_status ||
            row.payload?.stage_status ||
            "-";

        const normalized = normalizeStatus(status);

        return normalized || "-";
    };

    const getStageStatusBadgeClass = (row) => {
        const status = getStageStatus(row);

        if (status === "INTERLOCK") {
            return "bg-warning text-dark";
        }

        if (status === "BYPASS") {
            return "bg-primary";
        }

        if (status === "NOK") {
            return "bg-danger";
        }

        if (status === "OK") {
            return "bg-success";
        }

        return "bg-secondary";
    };

    const getResultBadgeClass = (result) => {
        const value = String(result || "").toUpperCase();

        if (value === "OK" || value === "PASS") return "bg-success";
        if (value === "NOK" || value === "FAIL") return "bg-danger";

        return "bg-secondary";
    };

    const getScanType = (scan, index) => {
        const type = String(scan?.type || scan?.scan_type || "")
            .trim()
            .toUpperCase();

        if (type) return type;

        if (scan?.is_rework === true) return "REWORK";

        if (
            String(scan?.reason || "")
                .trim()
                .toUpperCase()
                .includes("REWORK")
        ) {
            return "REWORK";
        }

        if (index > 0) return "REWORK";

        return "FIRST_SCAN";
    };

    const getScanTypeLabel = (scan, index) => {
        const type = getScanType(scan, index);

        if (type === "REWORK") return "REWORK";
        if (type === "FIRST_SCAN") return "FIRST SCAN";

        return type;
    };

    const getScanTypeBadgeClass = (scan, index) => {
        const type = getScanType(scan, index);

        if (type === "REWORK") return "bg-warning text-dark";
        if (type === "FIRST_SCAN") return "bg-info text-dark";

        return "bg-secondary";
    };

    const getScanRowClass = (scan, index) => {
        return getScanType(scan, index) === "REWORK" ? "table-warning" : "";
    };

    const getTotalReworkCount = (row) => {
        const payload = getPayloadSource(row);
        const parts = Array.isArray(payload.parts) ? payload.parts : [];

        return parts.reduce((sum, part) => {
            const count =
                Number(part?.rework_count || 0) ||
                (Array.isArray(part?.reworks) ? part.reworks.length : 0) ||
                (Array.isArray(part?.scans)
                    ? part.scans.filter((scan, index) => getScanType(scan, index) === "REWORK")
                        .length
                    : 0);

            return sum + count;
        }, 0);
    };

    const isRowReworked = (row) => {
        const payload = getPayloadSource(row);
        return payload.is_reworked === true || getTotalReworkCount(row) > 0;
    };

    const getOriginalPartScans = (part) => {
  const scans = Array.isArray(part?.scans) ? part.scans : [];

  return scans.filter((scan, index) => {
    return getScanType(scan, index) !== "REWORK";
  });
};

const getPartReworkScans = (part) => {
  if (Array.isArray(part?.reworks) && part.reworks.length > 0) {
    return part.reworks;
  }

  const scans = Array.isArray(part?.scans) ? part.scans : [];

  return scans.filter((scan, index) => {
    return getScanType(scan, index) === "REWORK";
  });
};

const getAllPartReworkDetails = (detail) => {
  const parts = Array.isArray(detail?.parts) ? detail.parts : [];

  return parts
    .map((part, index) => {
      const reworks = getPartReworkScans(part);

      if (!reworks.length) return null;

      const rows = reworks.map((rework, rowIndex) => ({
        type: "REWORK",

        part_no: part?.part_no || "-",
        part_name: part?.part_name || "-",
        required_qty: part?.required_qty ?? "-",
        scanned_qty: part?.scanned_qty ?? "-",
        rework_count:
          Number(part?.rework_count || 0) || reworks.length || 0,

        reason: rework?.reason || part?.reason || "REWORK",
        result: rework?.result || part?.result || "-",

        previous_barcode:
          rework?.previous_barcode ||
          part?.original_barcode ||
          part?.barcode ||
          "-",

        barcode:
          rework?.barcode ||
          part?.current_barcode ||
          part?.last_rework_barcode ||
          "-",

        timestamp:
          rework?.timestamp ||
          part?.reworked_at ||
          detail?.last_rework_at ||
          null,
      }));

      return {
        rework_no: index + 1,
        part_no: part?.part_no || "-",
        part_name: part?.part_name || "-",
        required_qty: part?.required_qty ?? "-",
        scanned_qty: part?.scanned_qty ?? "-",
        rework_count:
          Number(part?.rework_count || 0) || reworks.length || 0,
        reason: rows[0]?.reason || "REWORK",
        result: rows.every(
          (row) => String(row.result).toUpperCase() === "OK"
        )
          ? "OK"
          : rows[0]?.result || "-",
        timestamp: rows[rows.length - 1]?.timestamp,
        rows,
      };
    })
    .filter(Boolean);
};
    /* ================= FETCH STAGES ================= */

    const { data: stages = [], isLoading: isStagesLoading } = useQuery({
        queryKey: ["framePartScanStages"],
        queryFn: async () => {
            const res = await axios.get(FRAME_PART_SCAN_STAGE_API);
            return Array.isArray(res.data) ? res.data : res.data?.data || [];
        },
    });

    /* ================= FETCH MODEL MASTER ================= */

    const { data: modelMasterRows = [], isLoading: isModelsLoading } = useQuery({
        queryKey: ["modelMasterForFramePartScanReport"],
        queryFn: async () => {
            const res = await axios.get(MODEL_MASTER_API);
            return Array.isArray(res.data) ? res.data : res.data?.data || [];
        },
        staleTime: 5 * 60 * 1000,
    });

    const modelOptions = useMemo(() => {
        const map = new Map();

        modelMasterRows.forEach((model) => {
            if (!model?.model_code) return;

            if (model.is_active !== undefined && model.is_active !== true) {
                return;
            }

            if (!map.has(model.model_code)) {
                map.set(model.model_code, {
                    model_id: model.model_id || model.id,
                    model_code: model.model_code,
                    model_name: model.model_name || model.model_code,
                });
            }
        });

        return Array.from(map.values()).sort((a, b) =>
            String(a.model_name).localeCompare(String(b.model_name)),
        );
    }, [modelMasterRows]);

    /* ================= FETCH FRAME PART SCAN DATA ================= */

    const { data: queryResult, isLoading, isFetching } = useQuery({
        queryKey: [
            "framePartScanResults",
            filters.startDate,
            filters.endDate,
            filters.stageName,
            filters.vin,
            filters.barcode,
            filters.modelCode,
            filters.result,
            filters.line_status,
            page,
            pageSize,
        ],
        queryFn: async () => {
            const params = new URLSearchParams();

            if (filters.startDate && filters.endDate) {
                params.append("startDate", getStartDateTime(filters.startDate));
                params.append("endDate", getEndDateTime(filters.endDate));
            }

            if (filters.stageName) {
                params.append("stage_name", filters.stageName);
            }

            if (filters.vin && filters.vin.trim()) {
                params.append("vin_no", filters.vin.trim());
            }

            if (filters.barcode && filters.barcode.trim()) {
                params.append("barcode_value", filters.barcode.trim());
            }

            if (filters.modelCode) {
                params.append("model_code", filters.modelCode);
            }

            if (filters.result) {
                params.append("result", filters.result);
            }

            if (filters.line_status) {
                params.append("line_status", filters.line_status);
            }

            params.append("page", page);
            params.append("pageSize", pageSize);

            const queryString = params.toString();

            const url = queryString
                ? `${FRAME_PART_SCAN_API}?${queryString}`
                : FRAME_PART_SCAN_API;

            const res = await axios.get(url);

            const rawRows = Array.isArray(res.data) ? res.data : res.data?.data || [];
            const pagination = Array.isArray(res.data) ? null : res.data?.pagination || null;

            const rows = [...rawRows].sort((a, b) => {
                const dateA = new Date(getScanTime(a) || 0).getTime();
                const dateB = new Date(getScanTime(b) || 0).getTime();
                return dateB - dateA;
            });

            return { rows, pagination };
        },
        placeholderData: keepPreviousData,
    });

    const scans = queryResult?.rows ?? [];
    const paginationInfo = queryResult?.pagination;

    /* ================= PART_SCAN STAGE OPTIONS ================= */

    const stageOptions = useMemo(() => {
        const map = new Map();

        stages.forEach((stage) => {
            const stageName = String(stage.stage_name || "").trim().toUpperCase();
            const stageCode = String(stage.stage_code || "").trim().toUpperCase();
            const stageType = String(stage.stage_type || "").trim().toUpperCase();

            // ✅ Frame Part Scan report: show only PART_SCAN stages
            if (stageType !== "PART_SCAN") {
                return;
            }

            // ✅ Hide UNRESERVED stages
            if (
                stageName.includes("UNRESERVED") ||
                stageCode.includes("UNRESERVED") ||
                stageType.includes("UNRESERVED")
            ) {
                return;
            }

            if (!stage.stage_name || stage.stage_name === "-") return;

            const key = stage.stage_id || `${stage.stage_no}-${stage.stage_name}`;

            if (!map.has(key)) {
                map.set(key, {
                    stage_id: stage.stage_id,
                    stage_no: stage.stage_no,
                    stage_code: stage.stage_code,
                    stage_name: stage.stage_name,
                    stage_type: stage.stage_type,
                });
            }
        });

        return Array.from(map.values()).sort(
            (a, b) => Number(a.stage_no || 0) - Number(b.stage_no || 0)
        );
    }, [stages]);

    /* ================= CLIENT SIDE FILTER ================= */

    const filteredData = useMemo(() => {
        return scans.filter((row) => {
            const rowStageName =
                row.stage_name ||
                row.stage_code ||
                row.payload?.stage_name ||
                row.payload?.stage_code ||
                "";

            const selectedStage = stageOptions.find(
                (stage) => stage.stage_name === filters.stageName
            );

            const rowStageNo = String(
                row.stage_no || row.payload?.stage_no || row.seq_no || ""
            );

            const selectedStageNo = String(selectedStage?.stage_no || "");

            const stageMatch = filters.stageName
                ? rowStageName === filters.stageName || rowStageNo === selectedStageNo
                : true;

            const rowResult = String(row.result || row.payload?.result || "")
                .trim()
                .toUpperCase();

            const selectedResult = String(filters.result || "").trim().toUpperCase();

            const resultMatch = selectedResult ? rowResult === selectedResult : true;

            const rowStatus = normalizeStatus(getStageStatus(row));
            const selectedStatus = normalizeStatus(filters.line_status);

            const statusMatch = selectedStatus ? rowStatus === selectedStatus : true;

            const modelMatch = filters.modelCode
                ? String(getModelCode(row)) === String(filters.modelCode)
                : true;

            const vinMatch = (getEngineOrVinNo(row) || "")
                .toLowerCase()
                .includes(filters.vin.toLowerCase());

            const barcodeMatch = getAllBarcodeText(row)
                .toLowerCase()
                .includes(filters.barcode.toLowerCase());

            return (
                vinMatch &&
                barcodeMatch &&
                stageMatch &&
                resultMatch &&
                statusMatch &&
                modelMatch
            );
        });
    }, [scans, filters, stageOptions]);

    /* ================= CSV EXPORT HELPERS ================= */

    const getExportFileName = () => {
        const parts = ["Frame_Line_Part_Scan_Report"];

        if (filters.stageName) {
            parts.push(sanitizeFileNamePart(filters.stageName));
        }

        if (filters.vin) {
            parts.push(`FRAME_${sanitizeFileNamePart(filters.vin)}`);
        }

        if (filters.barcode) {
            parts.push(`BARCODE_${sanitizeFileNamePart(filters.barcode)}`);
        }

        if (filters.modelCode) {
            parts.push(`Model_${sanitizeFileNamePart(filters.modelCode)}`);
        }

        if (filters.result) {
            parts.push(sanitizeFileNamePart(filters.result));
        }

        if (filters.line_status) {
            parts.push(sanitizeFileNamePart(filters.line_status));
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

    const getMaxPartsCount = (data) => {
    let max = 0;

    data.forEach((row) => {
        const payload = getPayloadSource(row);
        const count = payload.parts?.length || 0;

        if (count > max) {
            max = count;
        }
    });

    return max;
};

   const getMaxScansPerPart = (data) => {
    let max = 0;

    data.forEach((row) => {
        const payload = getPayloadSource(row);
        const parts = payload.parts || [];

        parts.forEach((part) => {
            const count = part?.scans?.length || 0;

            if (count > max) {
                max = count;
            }
        });
    });

    return max;
};

    const buildExportRows = (data) => {
    const rows = [];

    const maxParts =
        getMaxPartsCount(data);

    const maxScans =
        getMaxScansPerPart(data);

    data.forEach((row, rowIndex) => {
            const payload = getPayloadSource(row);

            const exportRow = {
                "Sr No.": rowIndex + 1,
                "Plant Name": getPlantName(row),
                "Line Name": getLineName(row),
                Shift: getShiftName(row),
                "Stage No": getStageNo(row),
                "Stage Name": getStageName(row),
                "Model Name": getModelName(row),
                "Model Code": getModelCode(row),
                "VIN": getEngineOrVinNo(row),
                Operation: row.operation_name || "PART_SCAN",
                Result: row.result || payload.result || "-",
                "Stage Status": getStageStatus(row),
                "Latest Scanned Barcode": getScannedBarcode(row),
                "Is Reworked": isRowReworked(row) ? "Yes" : "No",
                "Total Rework Count": getTotalReworkCount(row),
                "Part No": payload.part_no || row.part_no || "-",
                "Part Name": payload.part_name || row.part_name || "-",
                Identifier: payload.identifier || row.identifier || "-",
                "Required Qty": payload.required_qty ?? row.required_qty ?? "-",
                "Regex Pattern": payload.regex_pattern || row.regex_pattern || "-",
                "Effective Regex Pattern":
                    payload.effective_regex_pattern ||
                    row.effective_regex_pattern ||
                    "-",
                "Min Length": payload.min_len ?? row.min_len ?? "-",
                "Max Length": payload.max_len ?? row.max_len ?? "-",
                "Allow Duplicate": yesNo(
                    payload.allow_duplicate ?? row.allow_duplicate
                ),
                Reason: payload.reason || row.reason || "-",
                "Scan Time": formatDate(getScanTime(row)),
            };

            const parts = payload.parts || [];

            for (let i = 1; i <= maxParts; i++) {
                const part = parts[i - 1];

                exportRow[`Part ${i} No`] = part?.part_no || "-";
                exportRow[`Part ${i} Required Qty`] = part?.required_qty ?? "-";
                exportRow[`Part ${i} Scanned Qty`] = part?.scanned_qty ?? "-";
                exportRow[`Part ${i} Rework Count`] = part?.rework_count ?? 0;
                exportRow[`Part ${i} Previous Barcode`] = part?.original_barcode || "-";
                exportRow[`Part ${i} Current Barcode`] = part?.current_barcode || "-";


                for (let j = 1; j <= maxScans; j++) {
                    const scan = part?.scans?.[j - 1];

                    exportRow[`Part ${i} Scan ${j} Type`] = scan
                        ? getScanTypeLabel(scan, j - 1)
                        : "-";

                    exportRow[`Part ${i} Scan ${j} Barcode`] = scan?.barcode || "-";



                    exportRow[`Part ${i} Scan ${j} Result`] = scan?.result || "-";

                    exportRow[`Part ${i} Scan ${j} Time`] = scan?.timestamp
                        ? formatDate(scan.timestamp)
                        : "-";
                }
            }

            rows.push(exportRow);
        });

        return rows;
    };

 const handleExportCSV = async () => {
    try {
        const params = new URLSearchParams();

        // =============================
        // DATE FILTER
        // =============================
        if (
            filters.startDate &&
            filters.endDate
        ) {
            params.append(
                "startDate",
                getStartDateTime(filters.startDate)
            );

            params.append(
                "endDate",
                getEndDateTime(filters.endDate)
            );
        }

        // =============================
        // STAGE FILTER
        // =============================
        if (filters.stageName) {
            params.append(
                "stage_name",
                filters.stageName
            );
        }

        // =============================
        // FRAME / VIN FILTER
        // =============================
        if (
            filters.vin &&
            filters.vin.trim()
        ) {
            params.append(
                "vin_no",
                filters.vin.trim()
            );
        }

        // =============================
        // BARCODE FILTER
        // =============================
        if (
            filters.barcode &&
            filters.barcode.trim()
        ) {
            params.append(
                "barcode_value",
                filters.barcode.trim()
            );
        }

        // =============================
        // MODEL FILTER
        // =============================
        if (filters.modelCode) {
            params.append(
                "model_code",
                filters.modelCode
            );
        }

        // =============================
        // RESULT FILTER
        // =============================
        if (filters.result) {
            params.append(
                "result",
                filters.result
            );
        }

        // =============================
        // STAGE STATUS FILTER
        // =============================
        if (filters.line_status) {
            params.append(
                "line_status",
                filters.line_status
            );
        }

        // =============================
        // IMPORTANT
        // GET ALL MATCHING RECORDS
        // =============================
        params.append(
            "exportAll",
            "true"
        );

        const queryString =
            params.toString();

        const exportUrl =
            `${FRAME_PART_SCAN_API}?${queryString}`;

        console.log(
            "Frame Part Scan Export URL:",
            exportUrl
        );

        // =============================
        // FETCH ALL MATCHING DATA
        // =============================
        const res =
            await axios.get(exportUrl);

        let exportData =
            Array.isArray(res.data)
                ? res.data
                : res.data?.data || [];

        // =============================
        // SAME SORTING AS TABLE
        // =============================
        exportData = [
            ...exportData
        ].sort((a, b) => {
            const dateA =
                new Date(
                    getScanTime(a) || 0
                ).getTime();

            const dateB =
                new Date(
                    getScanTime(b) || 0
                ).getTime();

            return dateB - dateA;
        });

        if (!exportData.length) {
            alert(
                "No data available to export."
            );
            return;
        }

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
            convertToCSV(exportRows);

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
            "Frame Part Scan export failed:",
            error
        );

        alert(
            "Failed to export report."
        );
    }
};

    /* ================= RESET FILTERS ================= */

    const resetFilters = () => {
        setFilters({
            vin: "",
            barcode: "",
            modelCode: "",
            stageName: "",
            result: "",
            line_status: "",
            startDate: "",
            endDate: "",
        });
        setPage(1);
    };

    /* ================= MODAL RENDER ================= */

    const renderScanDetailsModal = () => {
        if (!selectedRow) return null;

        const detail = getPayloadSource(selectedRow);
        const displayParts = getUniqueDisplayParts(detail.parts);

        const hasPartsPayload =
    Array.isArray(displayParts) && displayParts.length > 0;

        const hasPatternPayload = Boolean(
            detail.scanned_barcode ||
            detail.regex_pattern ||
            detail.effective_regex_pattern ||
            detail.part_no ||
            detail.part_name ||
            detail.identifier ||
            detail.requirement_id ||
            detail.vin_identifier_id
        );

        const resultValue = detail.result || selectedRow.result || "-";
const rowReworked = isRowReworked(selectedRow);
const rowReworkCount = getTotalReworkCount(selectedRow);
const partReworkDetails = getAllPartReworkDetails({
  ...detail,
  parts: typeof displayParts !== "undefined" ? displayParts : detail.parts,
});

        return (
            <div
                className="modal d-block"
                tabIndex="-1"
                style={{ background: "rgba(0,0,0,0.45)" }}
            >
                <div className="modal-dialog modal-xl">
                    <div className="modal-content rounded-4">
                        <div className="modal-header">
                            <div>
                                <h5 className="modal-title fw-bold mb-1">Scan Details</h5>
                                <div className="text-muted small">
                                    {getStageName(selectedRow)}{" "}
                                    {getStageNo(selectedRow) !== "-"
                                        ? `- ST${getStageNo(selectedRow)}`
                                        : ""}
                                </div>
                            </div>

                            <button
                                className="btn-close"
                                onClick={() => setSelectedRow(null)}
                            />
                        </div>

                        <div className="modal-body">
                            <div className="row g-3">
                                <div className="col-md-4">
                                    <b>Plant:</b> {getPlantName(selectedRow)}
                                </div>

                                <div className="col-md-4">
                                    <b>Line:</b> {getLineName(selectedRow)}
                                </div>

                                <div className="col-md-4">
                                    <b>Shift:</b> {getShiftName(selectedRow)}
                                </div>

                                <div className="col-md-4">
                                    <b>Model Code:</b> {getModelCode(selectedRow)}
                                </div>

                                <div className="col-md-4">
                                    <b>Sequence No:</b> {selectedRow.seq_no || "-"}
                                </div>

                                <div className="col-md-4">
                                    <b>Stage No:</b> {getStageNo(selectedRow)}
                                </div>

                                <div className="col-md-6">
                                    <b>Stage Name:</b> {getStageName(selectedRow)}
                                </div>

                                <div className="col-md-6">
                                    <b>VIN:</b> {getEngineOrVinNo(selectedRow)}
                                </div>

                                <div className="col-md-4">
                                    <b>Result:</b>{" "}
                                    <span className={`badge ${getResultBadgeClass(resultValue)}`}>
                                        {resultValue}
                                    </span>
                                </div>

                                <div className="col-md-4">
                                    <b>Stage Status:</b>{" "}
                                    <span
                                        className={`badge ${getStageStatusBadgeClass(selectedRow)}`}
                                    >
                                        {getStageStatus(selectedRow)}
                                    </span>
                                </div>

                                <div className="col-md-4">
                                    <b>Scan Time:</b> {formatDate(getScanTime(selectedRow))}
                                </div>

                                <div className="col-md-4">
                                    <b>Latest Barcode:</b> {getScannedBarcode(selectedRow)}
                                </div>

                                <div className="col-md-4">
                                    <b>Rework Status:</b> {rowReworked ? "REWORKED" : "NO REWORK"}
                                </div>

                                <div className="col-md-4">
                                    <b>Rework Count:</b> {rowReworkCount}
                                </div>

                                {hasPatternPayload && (
                                    <div className="col-md-12 mt-3">
                                        <div
                                            className="border rounded-4 p-3"
                                            style={{ background: "#f8f9fa" }}
                                        >
                                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                                <h6 className="fw-bold mb-0">
                                                    Harness / Pattern Details
                                                </h6>

                                                <span
                                                    className={`badge ${getResultBadgeClass(
                                                        resultValue
                                                    )}`}
                                                >
                                                    {resultValue}
                                                </span>
                                            </div>

                                            <div className="row g-3">
                                                <div className="col-md-4">
                                                    <b>VIN:</b> {valueOrDash(detail.vin)}
                                                </div>

                                                <div className="col-md-4">
                                                    <b>Identifier:</b>{" "}
                                                    {valueOrDash(detail.identifier)}
                                                </div>



                                                <div className="col-md-4">
                                                    <b>Model Code:</b>{" "}
                                                    {valueOrDash(detail.model_code)}
                                                </div>

                                                <div className="col-md-4">
                                                    <b>Part No:</b> {valueOrDash(detail.part_no)}
                                                </div>

                                                <div className="col-md-4">
                                                    <b>Part Name:</b> {valueOrDash(detail.part_name)}
                                                </div>

                                                <div className="col-md-4">
                                                    <b>Required Qty:</b>{" "}
                                                    {valueOrDash(detail.required_qty)}
                                                </div>

                                                <div className="col-md-4">
                                                    <b>Completed:</b>{" "}
                                                    {detail.completed_at
                                                        ? formatDate(detail.completed_at)
                                                        : "-"}
                                                </div>

                                                <div className="col-md-12">
                                                    <b>Scanned Barcode:</b>

                                                    <div className="mt-1">
                                                        <code
                                                            className="d-block p-2 rounded"
                                                            style={{
                                                                background: "#faf7f7",
                                                                color: "#090909",
                                                                border: "1px solid #dee2e6",
                                                                wordBreak: "break-all",
                                                            }}
                                                        >
                                                            {valueOrDash(detail.scanned_barcode)}
                                                        </code>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {hasPartsPayload && (
                                    <div className="col-md-12 mt-3">
                                        <div
                                            className="border rounded-4 p-3"
                                            style={{ background: "#f8f9fa" }}
                                        >
                                            <h6 className="fw-bold mb-3">Original Part Details</h6>

                                            <div
                                                style={{
                                                    maxHeight: "450px",
                                                    overflowY: "auto",
                                                    paddingRight: "5px",
                                                }}
                                            >
                                                {displayParts.map((part, index) => {
                                                    const partReworkCount =
                                                        Number(part?.rework_count || 0) ||
                                                        (Array.isArray(part?.reworks)
                                                            ? part.reworks.length
                                                            : 0);

                                                    return (
                                                        <div
                                                            key={index}
                                                            className="border rounded-3 p-3 mb-3"
                                                            style={{ background: "#ffffff" }}
                                                        >
                                                            <div className="d-flex justify-content-between flex-wrap gap-2">
                                                                <div>
                                                                    <b>Part Code:</b> {part.part_no || "-"}
                                                                </div>

                                                                <div>
              <b>Part Name:</b> {part.part_name || "-"}
            </div>

                                                                <div>
                                                                    <b>Required:</b> {part.required_qty ?? "-"}
                                                                </div>

                                                                <div>
                                                                    <b>Scanned:</b> {part.scanned_qty ?? "-"}
                                                                </div>

                                                                
                                                            </div>

                                                            {(part.original_barcode ||
                                                                part.current_barcode ||
                                                                part.last_rework_barcode) && (
                                                                    <div className="row g-2 mt-2">
                                                                    </div>
                                                                )}

                                                            <div className="mt-3">
                                                                <table className="table table-sm table-bordered mb-0">
                                                                    <thead>
                                                                        <tr>
                                                                            <th style={{ width: 130 }}>Type</th>
                                                                            <th>Barcode</th>

                                                                            <th>Result</th>
                                                                            <th>Time</th>
                                                                        </tr>
                                                                    </thead>

                                                                    <tbody>
  {getOriginalPartScans(part).map((scan, i) => (
    <tr key={i}>
      <td>{getScanTypeLabel(scan, i)}</td>

      <td>{scan.barcode || "-"}</td>

      <td>
        <span className={`badge ${getResultBadgeClass(scan.result)}`}>
          {scan.result || "-"}
        </span>
      </td>

      <td>{scan.timestamp ? formatDate(scan.timestamp) : "-"}</td>
    </tr>
  ))}

  {!getOriginalPartScans(part).length && (
    <tr>
      <td colSpan="4" className="text-center text-muted">
        No original scan records found
      </td>
    </tr>
  )}
</tbody>
                                                                </table>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {partReworkDetails.length > 0 && (
  <div className="col-md-12 mt-3">
    <div
      className="border rounded-4 p-3"
      style={{ background: "#f8f9fa" }}
    >
      <h6 className="fw-bold mb-3">Rework Details</h6>

      {partReworkDetails.map((reworkGroup, index) => (
        <div
          key={index}
          className="border rounded-3 p-3 mb-3"
          style={{ background: "#ffffff" }}
        >
          <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <b>Part Code:</b> {reworkGroup.part_no || "-"}
            </div>

            <div>
              <b>Part Name:</b> {reworkGroup.part_name || "-"}
            </div>

            <div>
              <b>Required:</b> {reworkGroup.required_qty ?? "-"}
            </div>

            <div>
              <b>Scanned:</b> {reworkGroup.scanned_qty ?? "-"}
            </div>

           

            <div>
              <span className={`badge ${getResultBadgeClass(reworkGroup.result)}`}>
                {reworkGroup.result || "-"}
              </span>
            </div>
          </div>

          <div className="small text-muted mb-2">
            Reason: {reworkGroup.reason || "-"}
          </div>

          <table className="table table-sm table-bordered mb-0">
            <thead>
              <tr>
                <th style={{ width: 130 }}>Type</th>

                <th> Barcode</th>
                <th style={{ width: 100 }}>Result</th>
                <th style={{ width: 180 }}>Time</th>
              </tr>
            </thead>

            <tbody>
              {reworkGroup.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <td>{row.type || "REWORK"}</td>

                

                  <td>{row.barcode || "-"}</td>

                  <td>
                    <span className={`badge ${getResultBadgeClass(row.result)}`}>
                      {row.result || "-"}
                    </span>
                  </td>

                  <td>{row.timestamp ? formatDate(row.timestamp) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  </div>
)}

                                {!hasPatternPayload && !hasPartsPayload && (
                                    <div className="col-md-12">
                                        <div className="text-muted text-center py-3 border rounded-3">
                                            No payload details available
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div
            className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2"
            style={{ maxHeight: "900px", overflowY: "auto" }}
        >
            {/* ================= HEADER ================= */}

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
                    <h4 className="fw-bold mb-1">Frame Line Part Scan Report</h4>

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
                            placeholder="Frame No"
                            style={{ width: 140 }}
                            value={filters.vin}
                            onChange={(e) => updateFilters({ vin: e.target.value })}
                        />

                        <input
                            className="form-control"
                            placeholder="Barcode"
                            style={{ width: 150 }}
                            value={filters.barcode}
                            onChange={(e) => updateFilters({ barcode: e.target.value })}
                        />

                        <select
                            className="form-control"
                            style={{ width: 130 }}
                            value={filters.modelCode}
                            onChange={(e) => updateFilters({ modelCode: e.target.value })}
                            disabled={isModelsLoading}
                        >
                            <option value="">
                                {isModelsLoading ? "Loading Models..." : "All Models"}
                            </option>

                            {modelOptions.map((model) => (
                                <option
                                    key={model.model_id || model.model_code}
                                    value={model.model_code}
                                >
                                    {model.model_name}
                                    {model.model_name !== model.model_code
                                        ? ` (${model.model_code})`
                                        : ""}
                                </option>
                            ))}
                        </select>

                        <select
                            className="form-control"
                            style={{ width: 150 }}
                            value={filters.stageName}
                            onChange={(e) => updateFilters({ stageName: e.target.value })}
                        >
                            <option value="">
                                {isStagesLoading ? "Loading Stages..." : "Frame Stages"}
                            </option>

                            {stageOptions.map((stage) => (
                                <option
                                    key={stage.stage_id || stage.stage_no || stage.stage_name}
                                    value={stage.stage_name}
                                >
                                    {stage.stage_name}
                                    {stage.stage_no ? ` - ST${stage.stage_no}` : ""}
                                </option>
                            ))}
                        </select>

                        <select
                            className="form-control"
                            style={{ width: 120 }}
                            value={filters.result}
                            onChange={(e) => updateFilters({ result: e.target.value })}
                        >
                            <option value="">All Result</option>
                            <option value="OK">OK</option>
                            <option value="NOK">NOK</option>
                        </select>

                        <select
                            className="form-control"
                            style={{ width: 140 }}
                            value={filters.line_status}
                            onChange={(e) => updateFilters({ line_status: e.target.value })}
                        >
                            <option value="">Stage Status</option>
                            <option value="INTERLOCK">INTERLOCK</option>
                            <option value="BYPASS">BYPASS</option>
                        </select>

                        <button
                            className="btn btn-success btn-sm d-flex align-items-center justify-content-center"
                            style={{
                                width: 38,
                                height: 38,
                            }}
                            onClick={handleExportCSV}
                            title="Export all matching records"
                        >
                            <Download size={14} />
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

            {/* ================= TABLE ================= */}

            <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
                <table className="table table-bordered align-middle mb-0">
                    <thead className="border-bottom">
                        <tr className="text-muted">
                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Sr
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Plant
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Line
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Shift
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Stage No
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Stage Name
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Model
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                VIN
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Result
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Rework
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Stage Status
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                Scan Time
                            </th>

                            <th style={{ position: "sticky", top: 0, background: "#fff", zIndex: 2 }}>
                                View
                            </th>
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
                            filteredData.map((row, i) => {
                                const totalRework = getTotalReworkCount(row);

                                return (
                                    <tr key={row.scan_id || row.id || i}>
                                        <td>{i + 1}</td>
                                        <td>{getPlantName(row)}</td>
                                        <td>{getLineName(row)}</td>
                                        <td>{getShiftName(row)}</td>
                                        <td>{getStageNo(row)}</td>
                                        <td>{getStageName(row)}</td>
                                        <td>{getModelName(row)}</td>
                                        <td>{getEngineOrVinNo(row)}</td>

                                        <td>
                                            <span
                                                className={`badge ${getResultBadgeClass(
                                                    row.result || row.payload?.result
                                                )}`}
                                            >
                                                {row.result || row.payload?.result || "-"}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`badge ${totalRework > 0
                                                    ? "bg-warning text-dark"
                                                    : "bg-secondary"
                                                    }`}
                                            >
                                                {totalRework > 0 ? `YES ` : "NO"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`badge ${getStageStatusBadgeClass(row)}`}>
                                                {getStageStatus(row)}
                                            </span>
                                        </td>

                                        <td>{formatDate(getScanTime(row))}</td>

                                        <td>
                                            <button
                                                className="btn btn-sm btn-primary"
                                                onClick={() => setSelectedRow(row)}
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}

                        {!isLoading && filteredData.length === 0 && (
                            <tr>
                                <td colSpan="13" className="text-center text-muted py-4">
                                    No farme line part scan records found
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

            {renderScanDetailsModal()}
        </div>
    );
};

export default PartScanReport;
