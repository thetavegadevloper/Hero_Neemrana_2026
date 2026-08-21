
// const db = require("../db");

// /* =====================================================
//    COMMON SELECT FIELDS
// ===================================================== */
// const baseSelect = `
//   scan_id,
//   event_ts,
//   unit_id,
//   route_step_id,
//   part_id,
//   barcode_value,
//   result,
//   reason,
//   vin_no,
//   line_status,
//   shift_no,
//   payload,
//   created_at
// `;

// const baseSelectWithAlias = `
//   ps.scan_id,
//   ps.event_ts,
//   ps.unit_id,
//   ps.route_step_id,
//   ps.part_id,
//   ps.barcode_value,
//   ps.result,
//   ps.reason,
//   ps.vin_no,
//   ps.line_status,
//   ps.shift_no,
//   ps.payload,
//   ps.created_at
// `;

// /* =====================================================
//    GET ALL PART SCANS
// ===================================================== */
// exports.getAllPartScans = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT ${baseSelect}
//       FROM public.t_part_scan
//       ORDER BY created_at DESC
//     `);

//     res.json(result.rows);
//   } catch (error) {
//     console.error("getAllPartScans error:", error);
//     res.status(500).json({ message: "Error fetching part scans" });
//   }
// };

// /* =====================================================
//    GET PART SCAN BY ID
// ===================================================== */
// // exports.getPartScanById = async (req, res) => {
// //   try {
// //     const { scan_id } = req.params;

// //     const result = await db.query(
// //       `SELECT ${baseSelect}
// //        FROM public.t_part_scan
// //        WHERE scan_id = $1`,
// //       [scan_id]
// //     );

// //     if (result.rows.length === 0) {
// //       return res.status(404).json({ message: "Part scan not found" });
// //     }

// //     res.json(result.rows[0]);
// //   } catch (error) {
// //     console.error("getPartScanById error:", error);
// //     res.status(500).json({ message: "Error fetching part scan" });
// //   }
// // };

// /* =====================================================
//    GET PART SCAN BY ID
// ===================================================== */
// exports.getPartScanById = async (req, res) => {
//   try {
//     const { scan_id } = req.params;

//     // scan_id in t_part_scan is BIGINT.
//     // Prevent UUID or other invalid values from reaching PostgreSQL.
//     if (!scan_id || !/^\d+$/.test(String(scan_id).trim())) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid scan_id. scan_id must be a numeric value.",
//         received_scan_id: scan_id,
//       });
//     }

//     const result = await db.query(
//       `
//       SELECT ${baseSelect}
//       FROM public.t_part_scan
//       WHERE scan_id = $1
//       `,
//       [scan_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Part scan not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: result.rows[0],
//     });

//   } catch (error) {
//     console.error("getPartScanById error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Error fetching part scan",
//       error: error.message,
//     });
//   }
// };


// const cleanUpper = (value) => String(value || "").trim().toUpperCase();

// const safeJsonArray = (value) => (Array.isArray(value) ? value : []);

// const barcodeExistsInPart = (part, cleanBarcode) => {
//   const directBarcode =
//     cleanUpper(part?.barcode) === cleanBarcode;

//   const scanBarcode = safeJsonArray(part?.scans).some(
//     (s) => cleanUpper(s?.barcode) === cleanBarcode
//   );

//   const reworkBarcode = safeJsonArray(part?.reworks).some(
//     (r) => cleanUpper(r?.barcode) === cleanBarcode
//   );

//   return directBarcode || scanBarcode || reworkBarcode;
// };

// const normalizeExistingScans = (part) => {
//   const scans = safeJsonArray(part?.scans);

//   if (scans.length > 0) {
//     return scans;
//   }

//   if (part?.barcode) {
//     return [
//       {
//         barcode: part.barcode,
//         result: part.result || "OK",
//         reason: part.reason || null,
//         type: "FIRST_SCAN",
//         timestamp: part.timestamp || new Date().toISOString(),
//       },
//     ];
//   }

//   return [];
// };

// const checkBarcodeUsedOnOtherVin = async (barcode, vinNo) => {
//   const result = await db.query(
//     `
//     SELECT
//       ps.scan_id,
//       COALESCE(ps.vin_no, ps.payload->>'vin') AS used_on_vin,
//       ps.route_step_id,
//       ps.barcode_value,
//       ps.created_at
//     FROM public.t_part_scan ps
//     WHERE
//     (
//       UPPER(TRIM(COALESCE(ps.barcode_value, ''))) = $1

//       OR EXISTS (
//         SELECT 1
//         FROM jsonb_array_elements(
//           COALESCE(ps.payload->'parts', '[]'::jsonb)
//         ) AS part_item
//         WHERE
//           UPPER(TRIM(COALESCE(part_item->>'barcode', ''))) = $1

//           OR EXISTS (
//             SELECT 1
//             FROM jsonb_array_elements(
//               COALESCE(part_item->'scans', '[]'::jsonb)
//             ) AS scan_item
//             WHERE UPPER(TRIM(COALESCE(scan_item->>'barcode', ''))) = $1
//           )

//           OR EXISTS (
//             SELECT 1
//             FROM jsonb_array_elements(
//               COALESCE(part_item->'reworks', '[]'::jsonb)
//             ) AS rework_item
//             WHERE UPPER(TRIM(COALESCE(rework_item->>'barcode', ''))) = $1
//           )
//       )

//       OR EXISTS (
//         SELECT 1
//         FROM jsonb_array_elements(
//           COALESCE(ps.payload->'rework_attempts', '[]'::jsonb)
//         ) AS rework_attempt
//         WHERE UPPER(TRIM(COALESCE(rework_attempt->>'barcode', ''))) = $1
//       )
//     )
//     AND COALESCE(ps.vin_no, ps.payload->>'vin') <> $2
//     LIMIT 1
//     `,
//     [barcode, vinNo]
//   );

//   return result.rows[0] || null;
// };




// // controller with rework + Old modules 
// exports.createPartScan = async (req, res) => {
//   try {
//     const {
//   event_ts,
//   unit_id,
//   route_step_id,
//   part_id,
//   barcode_value,
//   result,
//   reason,
//   vin_no,
//   line_status,
//   shift_no,
//   payload,
//   is_rework,
//   rework_type,
// } = req.body;

//     const isFinalSummaryPayload =
//       payload &&
//       typeof payload === "object" &&
//       Array.isArray(payload.parts);

//     if (!unit_id || !route_step_id || !barcode_value || !result || !vin_no) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "unit_id, route_step_id, barcode_value, result, vin_no are required",
//       });
//     }

//     if (!isFinalSummaryPayload && !part_id) {
//       return res.status(400).json({
//         success: false,
//         message: "part_id is required for individual part scan",
//       });
//     }

//     const cleanVin = String(vin_no).trim();
//     const cleanBarcode = String(barcode_value).trim();
//     const cleanBarcodeUpper = cleanUpper(cleanBarcode);

//     const cleanLineStatus = String(line_status || "INTERLOCK")
//   .trim()
//   .toUpperCase();

// const normalizedReworkType = String(rework_type || "")
//   .trim()
//   .toUpperCase();

// const isExplicitRework =
//   is_rework === true ||
//   String(is_rework || "").trim().toLowerCase() === "true" ||
//   normalizedReworkType === "REWORK" ||
//   normalizedReworkType === "INLINE_REWORK";

// let finalShiftNo = shift_no || null;

// if (!finalShiftNo) {
//   const shiftResult = await db.query(`
//     SELECT shift_no
//     FROM public.m_shift_master
//     WHERE is_active = true
//       AND (
//         (
//           shift_start_time <= shift_end_time
//           AND CURRENT_TIME >= shift_start_time
//           AND CURRENT_TIME <= shift_end_time
//         )
//         OR
//         (
//           shift_start_time > shift_end_time
//           AND (
//             CURRENT_TIME >= shift_start_time
//             OR CURRENT_TIME <= shift_end_time
//           )
//         )
//       )
//     LIMIT 1;
//   `);

//   finalShiftNo = shiftResult.rows[0]?.shift_no || null;
// }

//     const [unitCheck, routeCheck] = await Promise.all([
//       db.query(`SELECT 1 FROM public.t_unit WHERE unit_id = $1`, [unit_id]),
//       db.query(
//         `SELECT 1 FROM public.m_route_step WHERE route_step_id = $1`,
//         [route_step_id]
//       ),
//     ]);

//     if (!unitCheck.rows.length) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid unit_id",
//       });
//     }

//     if (!routeCheck.rows.length) {
//   return res.status(400).json({
//     success: false,
//     message: "Invalid route_step_id",
//   });
// }

// /* =====================================================
//    NORMAL SCAN COMPLETION LOCK

//    Once all parts are completed for a VIN/EIN and stage,
//    normal scanning must not be allowed again.

//    Browser refresh cannot bypass this validation because
//    the completion status is checked from the database.

//    Explicit inline rework is still allowed.
// ===================================================== */
// if (!isFinalSummaryPayload && !isExplicitRework) {
//   const completedResult = await db.query(
//     `
//     SELECT
//       scan_id,
//       vin_no,
//       route_step_id,
//       payload->>'completed_at' AS completed_at
//     FROM public.t_part_scan
//     WHERE vin_no = $1
//       AND route_step_id = $2
//       AND UPPER(
//         TRIM(
//           COALESCE(payload->>'result', '')
//         )
//       ) = 'PASS'
//     LIMIT 1
//     `,
//     [cleanVin, route_step_id]
//   );

//   if (completedResult.rows.length > 0) {
//     return res.status(409).json({
//       success: false,
//       code: "UNIT_STAGE_ALREADY_COMPLETED",
//       already_scanned: true,
//       message: "Already scanned for this engine/frame at this stage",
//       vin_no: cleanVin,
//       route_step_id,
//       scan_id: completedResult.rows[0].scan_id,
//       completed_at: completedResult.rows[0].completed_at,
//     });
//   }
// }

// let finalPayload;

//     let dbPartId = part_id || null;
//     let message = "Part scan saved";
//     let statusCode = 201;
//     let isRework = false;

//     /* =====================================================
//        CASE 1: FINAL SUMMARY PAYLOAD
//     ===================================================== */
//     if (isFinalSummaryPayload) {
//   const nowIso = new Date().toISOString();

//   const existingResult = await db.query(
//     `
//     SELECT *
//     FROM public.t_part_scan
//     WHERE vin_no = $1
//       AND route_step_id = $2
//     LIMIT 1
//     `,
//     [cleanVin, route_step_id]
//   );

//   const incomingParts = Array.isArray(payload.parts) ? payload.parts : [];

//   // FIRST TIME SAVE
//   if (existingResult.rows.length === 0) {
//     const normalizedParts = incomingParts.map((part) => {
//       const scans = Array.isArray(part.scans) ? part.scans : [];
//       const firstBarcode = scans[0]?.barcode || null;
//       const latestBarcode = scans[scans.length - 1]?.barcode || firstBarcode;

//       return {
//         ...part,
//         original_barcode: part.original_barcode || firstBarcode,
//         current_barcode: part.current_barcode || latestBarcode,
//         is_reworked: false,
//         rework_count: 0,
//         scans: scans.map((scan) => ({
//           ...scan,
//           type: scan.type || "FIRST_SCAN",
//           is_rework: false,
//         })),
//         reworks: [],
//       };
//     });

//     finalPayload = {
//       ...payload,
//       vin: payload.vin || cleanVin,
//       route_step_id: payload.route_step_id || route_step_id,
//       result: payload.result || result,
//       completed_at: payload.completed_at || nowIso,
//       parts: normalizedParts,
//       wrong_attempts: payload.wrong_attempts || [],
//       rework_attempts: payload.rework_attempts || [],
//     };

//     message = "Final part scan summary saved";
//     statusCode = 201;
//   } else {
//     // SECOND TIME SAME VIN/STAGE — MERGE OLD + NEW
//     const existingRow = existingResult.rows[0];
//     const oldPayload = existingRow.payload || {};
//     const oldParts = Array.isArray(oldPayload.parts) ? oldPayload.parts : [];

//     const updatedParts = [...oldParts];
//     const reworkAttempts = Array.isArray(oldPayload.rework_attempts)
//       ? [...oldPayload.rework_attempts]
//       : [];

//     let anyRework = false;

//     for (const incomingPart of incomingParts) {
//       const incomingScans = Array.isArray(incomingPart.scans)
//         ? incomingPart.scans
//         : [];

//       if (incomingScans.length === 0) continue;

//       const incomingLatestScan = incomingScans[incomingScans.length - 1];
//       const incomingBarcode = String(incomingLatestScan?.barcode || "").trim();

//       if (!incomingBarcode) continue;

//       const incomingBarcodeUpper = incomingBarcode.toUpperCase();

//       // IMPORTANT:
//       // Frontend payload has part_no like L/R, not always part_id.
//       const existingPartIndex = updatedParts.findIndex((oldPart) => {
//         const samePartId =
//           oldPart.part_id &&
//           incomingPart.part_id &&
//           String(oldPart.part_id) === String(incomingPart.part_id);

//         const samePartNo =
//           oldPart.part_no &&
//           incomingPart.part_no &&
//           String(oldPart.part_no).trim().toUpperCase() ===
//             String(incomingPart.part_no).trim().toUpperCase();

//         const samePartName =
//           oldPart.part_name &&
//           incomingPart.part_name &&
//           String(oldPart.part_name).trim().toUpperCase() ===
//             String(incomingPart.part_name).trim().toUpperCase();

//         return samePartId || samePartNo || samePartName;
//       });

//       // New part not present in old payload
//       if (existingPartIndex < 0) {
//         updatedParts.push({
//           ...incomingPart,
//           original_barcode: incomingBarcode,
//           current_barcode: incomingBarcode,
//           is_reworked: false,
//           rework_count: 0,
//           scans: incomingScans.map((scan) => ({
//             ...scan,
//             type: scan.type || "FIRST_SCAN",
//             is_rework: false,
//           })),
//           reworks: [],
//         });

//         continue;
//       }

//       const oldPart = updatedParts[existingPartIndex];
//       const oldScans = Array.isArray(oldPart.scans) ? oldPart.scans : [];
//       const oldReworks = Array.isArray(oldPart.reworks) ? oldPart.reworks : [];

//       const barcodeAlreadyExistsInSamePart = oldScans.some(
//         (scan) =>
//           String(scan?.barcode || "").trim().toUpperCase() ===
//           incomingBarcodeUpper
//       );

//       // Same barcode already exists; do not duplicate
//       if (barcodeAlreadyExistsInSamePart) {
//         continue;
//       }

//       // New barcode for same part = REWORK
//       anyRework = true;

//       const originalBarcode =
//         oldPart.original_barcode ||
//         oldPart.barcode ||
//         oldScans[0]?.barcode ||
//         null;

//       const previousBarcode =
//         oldPart.current_barcode ||
//         oldScans[oldScans.length - 1]?.barcode ||
//         oldPart.barcode ||
//         null;

//       const reworkScan = {
//         ...incomingLatestScan,
//         barcode: incomingBarcode,
//         result: incomingLatestScan.result || "OK",
//         type: "REWORK",
//         is_rework: true,
//         previous_barcode: previousBarcode,
//         timestamp: incomingLatestScan.timestamp || nowIso,
//       };

//       updatedParts[existingPartIndex] = {
//         ...oldPart,

//         // old barcode safe
//         barcode: oldPart.barcode || originalBarcode,
//         original_barcode: originalBarcode,

//         // latest barcode
//         current_barcode: incomingBarcode,
//         last_rework_barcode: incomingBarcode,

//         result: incomingLatestScan.result || oldPart.result || "OK",
//         reason: "REWORK",

//         is_reworked: true,
//         rework_count: oldReworks.length + 1,
//         reworked_at: nowIso,

//         scanned_qty: incomingPart.scanned_qty || oldPart.scanned_qty,
//         required_qty: incomingPart.required_qty || oldPart.required_qty,

//         // OLD + NEW both
//         scans: [...oldScans, reworkScan],

//         // only rework scans
//         reworks: [...oldReworks, reworkScan],
//       };

//       reworkAttempts.push({
//         part_id: incomingPart.part_id || oldPart.part_id || null,
//         part_no: incomingPart.part_no || oldPart.part_no || null,
//         part_name: incomingPart.part_name || oldPart.part_name || null,
//         barcode: incomingBarcode,
//         result: incomingLatestScan.result || "OK",
//         reason: "REWORK",
//         type: "REWORK",
//         previous_barcode: previousBarcode,
//         route_step_id,
//         timestamp: nowIso,
//       });
//     }

//     finalPayload = {
//       ...oldPayload,
//       vin: payload.vin || oldPayload.vin || cleanVin,
//       route_step_id: payload.route_step_id || oldPayload.route_step_id || route_step_id,
//       stage_no: payload.stage_no || oldPayload.stage_no,
//       result: payload.result || oldPayload.result || result,
//       completed_at: nowIso,

//       is_reworked: anyRework || oldPayload.is_reworked || false,
//       last_rework_at: anyRework ? nowIso : oldPayload.last_rework_at,

//       parts: updatedParts,
//       wrong_attempts: [
//         ...(Array.isArray(oldPayload.wrong_attempts)
//           ? oldPayload.wrong_attempts
//           : []),
//         ...(Array.isArray(payload.wrong_attempts)
//           ? payload.wrong_attempts
//           : []),
//       ],
//       rework_attempts: reworkAttempts,
//     };

//     message = anyRework
//       ? "Final summary merged and rework barcode added"
//       : "Final summary already exists, duplicate ignored";

//     statusCode = 200;
//     isRework = anyRework;
//   }
// } else {
//       /* =====================================================
//          CASE 2: INDIVIDUAL PART SCAN / REWORK SCAN
//       ===================================================== */

//       const partCheck = await db.query(
//         `
//         SELECT part_id, part_no, part_name
//         FROM public.m_part
//         WHERE part_id = $1
//         `,
//         [part_id]
//       );

//       if (!partCheck.rows.length) {
//         return res.status(400).json({
//           success: false,
//           message: "Invalid part_id",
//         });
//       }

//       const partInfo = partCheck.rows[0];

//       const ruleResult = await db.query(
//   `
//   SELECT allow_duplicate
//   FROM public.m_part_barcode_rule
//   WHERE part_id = $1
//     AND is_active = true
//   LIMIT 1
//   `,
//   [part_id]
// );

// const allowDuplicate = ruleResult.rows[0]?.allow_duplicate === true;

//       const existingResult = await db.query(
//         `
//         SELECT *
//         FROM public.t_part_scan
//         WHERE vin_no = $1
//           AND route_step_id = $2
//         LIMIT 1
//         `,
//         [cleanVin, route_step_id]
//       );

//       /*
//         Important:
//         Before saving this barcode, check whether it is already used
//         on any OTHER engine/VIN.
//       */
//       if (!allowDuplicate) {
//   const usedOnOtherVin = await checkBarcodeUsedOnOtherVin(
//     cleanBarcodeUpper,
//     cleanVin
//   );

//   if (usedOnOtherVin) {
//     return res.status(409).json({
//       success: false,
//       duplicate: true,
//       message: "This barcode is already used on another engine/VIN",
//       used_on_vin: usedOnOtherVin.used_on_vin,
//       scan_id: usedOnOtherVin.scan_id,
//     });
//   }
// }

//       const newScan = {
//         barcode: cleanBarcode,
//         result,
//         reason: reason || null,
//         type: "FIRST_SCAN",
//         is_rework: false,
//         timestamp: new Date().toISOString(),
//       };

//       const newPart = {
//         part_id,
//         part_no: partInfo.part_no || null,
//         part_name: partInfo.part_name || null,
//         barcode: cleanBarcode,
//         result,
//         reason: reason || null,
//         timestamp: new Date().toISOString(),
//         is_reworked: false,
//         rework_count: 0,
//         scans: [newScan],
//         reworks: [],
//       };

//       /* ================= FIRST TIME ROW ================= */
//       if (existingResult.rows.length === 0) {
//         finalPayload = {
//           vin: cleanVin,
//           route_step_id,
//           result,
//           completed_at: new Date().toISOString(),
//           parts: [newPart],
//           wrong_attempts: [],
//           rework_attempts: [],
//         };

//         message = "First part inserted for engine";
//         statusCode = 201;
//       } else {
//         /* ================= EXISTING ROW FOUND ================= */

//         const existingRow = existingResult.rows[0];
//         const oldPayload = existingRow.payload || {};
//         const oldParts = safeJsonArray(oldPayload.parts);

//         /*
//           Same barcode already exists in same engine/VIN row.
//           This is actual duplicate, so ignore.
//         */
//         const sameBarcodeExistsInSameVin = oldParts.some((p) =>
//           barcodeExistsInPart(p, cleanBarcodeUpper)
//         );

//         if (sameBarcodeExistsInSameVin) {
//           return res.status(200).json({
//             success: true,
//             message: "Duplicate barcode ignored for this engine/VIN",
//             duplicate: true,
//             is_rework: false,
//             data: existingRow,
//           });
//         }

//         /*
//           Same part_id already exists.
//           New barcode is not used anywhere else.
//           So this is REWORK scan.
//         */
//         const existingPartIndex = oldParts.findIndex(
//           (p) => p?.part_id && String(p.part_id) === String(part_id)
//         );

//         if (existingPartIndex >= 0) {
//   isRework = true;

//   const nowIso = new Date().toISOString();

//   const oldPart = oldParts[existingPartIndex];

//   const existingScans = normalizeExistingScans(oldPart);
//   const existingReworks = safeJsonArray(oldPart.reworks);

//   const originalBarcode =
//     oldPart.original_barcode ||
//     oldPart.barcode ||
//     existingScans?.[0]?.barcode ||
//     null;

//   const reworkScan = {
//     barcode: cleanBarcode,
//     result,
//     reason: reason || "REWORK",
//     type: "REWORK",
//     is_rework: true,
//     previous_barcode: originalBarcode,
//     timestamp: nowIso,
//   };

//   const updatedPart = {
//     ...oldPart,

//     // old barcode yaha preserve rahega
//     barcode: originalBarcode,
//     original_barcode: originalBarcode,

//     // latest/new barcode yaha dikhega
//     current_barcode: cleanBarcode,
//     last_rework_barcode: cleanBarcode,

//     result,
//     reason: reason || "REWORK",

//     is_reworked: true,
//     rework_count: existingReworks.length + 1,
//     reworked_at: nowIso,

//     // yaha OLD + NEW dono barcode rahenge
//     scans: [...existingScans, reworkScan],

//     // yaha sirf rework entries rahengi
//     reworks: [...existingReworks, reworkScan],
//   };

//   const updatedParts = [...oldParts];
//   updatedParts[existingPartIndex] = updatedPart;

//   const oldReworkAttempts = safeJsonArray(oldPayload.rework_attempts);

//   finalPayload = {
//     ...oldPayload,
//     vin: cleanVin,
//     route_step_id,
//     result,
//     completed_at: nowIso,

//     is_reworked: true,
//     last_rework_at: nowIso,

//     parts: updatedParts,

//     rework_attempts: [
//       ...oldReworkAttempts,
//       {
//         part_id,
//         part_no: partInfo.part_no || null,
//         part_name: partInfo.part_name || null,
//         barcode: cleanBarcode,
//         result,
//         reason: reason || "REWORK",
//         route_step_id,
//         timestamp: nowIso,
//       },
//     ],
//   };

//   message = "Rework part scan saved in existing engine/VIN row";
//   statusCode = 200;
// }

// else {
//   finalPayload = {
//     ...oldPayload,
//     vin: cleanVin,
//     route_step_id,
//     result,
//     completed_at: new Date().toISOString(),
//     parts: [...oldParts, newPart],
//     rework_attempts: safeJsonArray(oldPayload.rework_attempts),
//     wrong_attempts: safeJsonArray(oldPayload.wrong_attempts),
//   };

//   message = "New part appended to existing engine/VIN row";
//   statusCode = 200;
// }

//       }
//     }

//     /* ================= UPSERT ================= */
//     const resultDb = await db.query(
//       `
//       INSERT INTO public.t_part_scan
//       (
//         event_ts,
//         unit_id,
//         route_step_id,
//         part_id,
//         barcode_value,
//         result,
//         reason,
//         vin_no,
//         line_status,
//         shift_no,
//         payload
//       )
//       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
//       ON CONFLICT (vin_no, route_step_id)
// DO UPDATE
// SET
//   event_ts = EXCLUDED.event_ts,
//   unit_id = EXCLUDED.unit_id,
//   part_id = EXCLUDED.part_id,
//   barcode_value = EXCLUDED.barcode_value,
//   result = EXCLUDED.result,
//   reason = EXCLUDED.reason,
//   line_status = EXCLUDED.line_status,
//   shift_no = EXCLUDED.shift_no,
//   payload = EXCLUDED.payload
// RETURNING *;
//       `,
//       [
//         event_ts || new Date(),
//         unit_id,
//         route_step_id,
//         dbPartId,
//         cleanBarcode,
//         result,
//         isRework ? reason || "REWORK" : reason || null,
//         cleanVin,
//         cleanLineStatus,
//         finalShiftNo,
//         finalPayload,
//       ]
//     );

//     return res.status(statusCode).json({
//       success: true,
//       message,
//       duplicate: false,
//       is_rework: isRework,
//       data: resultDb.rows[0],
//     });
//   } catch (error) {
//     console.error("createPartScan error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Error creating/updating part scan",
//       error: error.message,
//     });
//   }
// };


// /* =====================================================
//    UPDATE / APPEND PAYLOAD (REWORK SUPPORT)
// ===================================================== */
// exports.appendPayloadAttempt = async (req, res) => {
//   try {
//     const { scan_id } = req.params;
//     const { barcode, result, reason } = req.body;

//     if (!barcode || !result) {
//       return res.status(400).json({
//         message: "barcode and result required",
//       });
//     }

//     const newAttempt = {
//       barcode,
//       result,
//       reason: reason || null,
//       timestamp: new Date().toISOString(),
//     };

//     const resultDb = await db.query(
//       `
//       UPDATE public.t_part_scan
//       SET payload = jsonb_set(
//         COALESCE(payload, '{}'::jsonb),
//         '{attempts}',
//         COALESCE(payload->'attempts', '[]'::jsonb) || $1::jsonb
//       )
//       WHERE scan_id = $2
//       RETURNING *
//       `,
//       [JSON.stringify([newAttempt]), scan_id]
//     );

//     if (!resultDb.rows.length) {
//       return res.status(404).json({ message: "Scan not found" });
//     }

//     res.json(resultDb.rows[0]);
//   } catch (error) {
//     console.error("appendPayloadAttempt error:", error);
//     res.status(500).json({ message: "Error updating payload" });
//   }
// };

// /* =====================================================
//    DELETE PART SCAN
// ===================================================== */
// exports.deletePartScan = async (req, res) => {
//   try {
//     const { scan_id } = req.params;

//     const result = await db.query(
//       `DELETE FROM public.t_part_scan
//        WHERE scan_id = $1
//        RETURNING scan_id`,
//       [scan_id]
//     );

//     if (!result.rows.length) {
//       return res.status(404).json({ message: "Part scan not found" });
//     }

//     res.json({ message: "Deleted successfully" });
//   } catch (error) {
//     console.error("deletePartScan error:", error);
//     res.status(500).json({ message: "Error deleting part scan" });
//   }
// };

// exports.getPartScanWithJoins = async (req, res) => {
//   try {
//     const {
//       vin_no,
//       model_code,
//       startDate,
//       endDate,
//       stage_id,
//       stage_name,
//       stage_no,
//     } = req.query;

//     let query = `
//       SELECT
//         ${baseSelectWithAlias},

//         u.serial_no,

//         m.model_code,
//         m.model_name,

//         rs.seq_no,
//         rs.allow_bypass,

//         s.stage_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,

//         part.part_no,
//         part.part_name,

//         p.plant_name,
//         l.line_name,

//         op.operation_name

//       FROM public.t_part_scan ps

//       LEFT JOIN public.t_unit u
//         ON ps.unit_id = u.unit_id

//       LEFT JOIN public.m_model m
//         ON u.model_id = m.model_id

//       LEFT JOIN public.m_route_step rs
//         ON ps.route_step_id = rs.route_step_id

//       LEFT JOIN public.m_stage s
//         ON rs.stage_id = s.stage_id

//       LEFT JOIN public.m_line l
//         ON s.line_id = l.line_id

//       LEFT JOIN public.m_plant p
//         ON l.plant_id = p.plant_id

//       LEFT JOIN public.m_part part
//         ON ps.part_id = part.part_id

//       LEFT JOIN public.m_operation op
//         ON rs.operation_id = op.operation_id

//       WHERE 1=1
//     `;

//     const params = [];
//     let i = 1;

//     if (vin_no) {
//       query += ` AND ps.vin_no ILIKE $${i++}`;
//       params.push(`%${vin_no}%`);
//     }

//     if (model_code) {
//       query += ` AND m.model_code = $${i++}`;
//       params.push(model_code);
//     }

//     if (stage_id) {
//       query += ` AND s.stage_id = $${i++}`;
//       params.push(stage_id);
//     }

//     if (stage_name) {
//       query += ` AND s.stage_name ILIKE $${i++}`;
//       params.push(`%${stage_name}%`);
//     }

//     if (stage_no) {
//       query += ` AND s.stage_no = $${i++}`;
//       params.push(stage_no);
//     }

//     if (startDate && endDate) {
//       query += ` AND ps.event_ts BETWEEN $${i} AND $${i + 1}`;
//       params.push(startDate, endDate);
//       i += 2;
//     }

//     query += ` ORDER BY ps.created_at DESC LIMIT 500`;

//     const result = await db.query(query, params);

//     res.json(result.rows);
//   } catch (error) {
//     console.error("getPartScanWithJoins error:", error);
//     res.status(500).json({
//       message: "Error fetching joined data",
//       error: error.message,
//     });
//   }
// };


// /* =====================================================
//    GET PART SCANS BY LINE — NOW PAGINATED
//    lineType = engine / frame / line_code / line_id
//    Query params: page (default 1), pageSize (default 50, max 500)
// ===================================================== */
// exports.getPartScansByLine = async (req, res) => {
//   try {
//     const { lineType } = req.params;

//     const {
//       vin_no,
//       model_code,
//       startDate,
//       endDate,
//       stage_id,
//       stage_name,
//       stage_no,
//       result,
//       line_status,
//       shift_no,
//       barcode_value,
//       page,
//       pageSize,
//     } = req.query;

//     if (!lineType) {
//       return res.status(400).json({
//         success: false,
//         message: "lineType is required. Use engine or frame.",
//       });
//     }

//     const cleanLineType = String(lineType).trim().toLowerCase();

//     // ---- Pagination params (validated / clamped) ----
//     const pageNum = Math.max(1, parseInt(page, 10) || 1);
//     const pageSizeNum = Math.min(500, Math.max(1, parseInt(pageSize, 10) || 50));
//     const offset = (pageNum - 1) * pageSizeNum;

//     // ---- Shared FROM/JOIN body used by both COUNT and DATA queries ----
//     const fromAndJoins = `
//       FROM public.t_part_scan ps

//       LEFT JOIN public.t_unit u
//         ON ps.unit_id = u.unit_id

//       LEFT JOIN public.m_model m
//         ON u.model_id = m.model_id

//       LEFT JOIN public.m_route_step rs
//         ON ps.route_step_id = rs.route_step_id

//       LEFT JOIN public.m_stage s
//         ON rs.stage_id = s.stage_id

//       LEFT JOIN public.m_line l
//         ON l.line_id = COALESCE(s.line_id, u.line_id)

//       LEFT JOIN public.m_plant p
//         ON l.plant_id = p.plant_id

//       LEFT JOIN public.m_part part
//         ON ps.part_id = part.part_id

//       LEFT JOIN public.m_operation op
//         ON rs.operation_id = op.operation_id

//       WHERE 1=1
//     `;

//     const params = [];
//     let i = 1;
//     let whereClause = "";

//     /* ===============================
//        LINE FILTER
//        engine -> Engine line / 041
//        frame  -> Frame/VIN line / 042
//     ================================ */
//     if (cleanLineType === "engine") {
//       whereClause += `
//         AND (
//           l.line_name ILIKE $${i}
//           OR l.line_code ILIKE $${i + 1}
//         )
//       `;
//       params.push("%engine%", "%041%");
//       i += 2;
//     } else if (cleanLineType === "frame") {
//       whereClause += `
//         AND (
//           l.line_name ILIKE $${i}
//           OR l.line_name ILIKE $${i + 1}
//           OR l.line_code ILIKE $${i + 2}
//         )
//       `;
//       params.push("%frame%", "%vin%", "%042%");
//       i += 3;
//     } else {
//       whereClause += `
//         AND (
//           CAST(l.line_id AS TEXT) = $${i}
//           OR l.line_code ILIKE $${i + 1}
//           OR l.line_name ILIKE $${i + 2}
//         )
//       `;
//       params.push(cleanLineType, `%${cleanLineType}%`, `%${cleanLineType}%`);
//       i += 3;
//     }

//     /* ===== ENGINE / VIN FILTER ===== */
//     if (vin_no) {
//       whereClause += ` AND ps.vin_no ILIKE $${i}`;
//       params.push(`%${vin_no}%`);
//       i++;
//     }

//     /* ===== BARCODE FILTER ===== */
//     if (barcode_value) {
//       whereClause += ` AND ps.barcode_value ILIKE $${i}`;
//       params.push(`%${barcode_value}%`);
//       i++;
//     }

//     /* ===== MODEL FILTER ===== */
//     if (model_code) {
//       whereClause += ` AND m.model_code = $${i}`;
//       params.push(model_code);
//       i++;
//     }

//     /* ===== STAGE FILTERS ===== */
//     if (stage_id) {
//       whereClause += ` AND s.stage_id = $${i}`;
//       params.push(stage_id);
//       i++;
//     }

//     if (stage_name) {
//       whereClause += ` AND s.stage_name ILIKE $${i}`;
//       params.push(`%${stage_name}%`);
//       i++;
//     }

//     if (stage_no) {
//       whereClause += ` AND s.stage_no = $${i}`;
//       params.push(stage_no);
//       i++;
//     }

//     /* ===== RESULT FILTER ===== */
//     if (result) {
//       whereClause += ` AND ps.result = $${i}`;
//       params.push(String(result).trim().toUpperCase());
//       i++;
//     }

//     /* ===== LINE STATUS FILTER ===== */
//     if (line_status) {
//       const cleanStatus = String(line_status).trim().toUpperCase();

//       if (cleanStatus === "INTERLOCK" || cleanStatus === "INTERLOCKED") {
//         whereClause += ` AND UPPER(COALESCE(ps.line_status, '')) IN ('INTERLOCK', 'INTERLOCKED')`;
//       } else if (cleanStatus === "BYPASS" || cleanStatus === "BYPASSED") {
//         whereClause += ` AND UPPER(COALESCE(ps.line_status, '')) IN ('BYPASS', 'BYPASSED')`;
//       } else {
//         whereClause += ` AND UPPER(COALESCE(ps.line_status, '')) = $${i}`;
//         params.push(cleanStatus);
//         i++;
//       }
//     }

//     /* ===== SHIFT FILTER ===== */
//     if (shift_no) {
//       whereClause += ` AND ps.shift_no = $${i}`;
//       params.push(shift_no);
//       i++;
//     }

//     /* ===== DATE FILTER ===== */
//     if (startDate && endDate) {
//       whereClause += ` AND ps.event_ts BETWEEN $${i} AND $${i + 1}`;
//       params.push(startDate, endDate);
//       i += 2;
//     }

//     // ---- 1) COUNT query (same filters, no SELECT list / ORDER BY needed) ----
//     const countQuery = `SELECT COUNT(*) AS total ${fromAndJoins} ${whereClause}`;
//     const countResult = await db.query(countQuery, params);
//     const totalCount = parseInt(countResult.rows[0].total, 10);

//     // ---- 2) DATA query (full SELECT list + ORDER BY + LIMIT/OFFSET) ----
//     const dataQuery = `
//       SELECT
//         ${baseSelectWithAlias},

//         u.serial_no,

//         m.model_code,
//         m.model_name,

//         rs.seq_no,
//         rs.allow_bypass,

//         s.stage_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,

//         part.part_no,
//         part.part_name,

//         p.plant_name,

//         l.line_id,
//         l.line_code,
//         l.line_name,

//         op.operation_name

//       ${fromAndJoins}
//       ${whereClause}
//       ORDER BY ps.created_at DESC
//       LIMIT $${i} OFFSET $${i + 1}
//     `;

//     const dataParams = [...params, pageSizeNum, offset];
//     const resultDb = await db.query(dataQuery, dataParams);

//     return res.json({
//       success: true,
//       line: cleanLineType,
//       data: resultDb.rows,
//       pagination: {
//         page: pageNum,
//         pageSize: pageSizeNum,
//         totalCount,
//         totalPages: Math.ceil(totalCount / pageSizeNum),
//       },
//     });
//   } catch (error) {
//     console.error("getPartScansByLine error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Error fetching line-wise part scan data",
//       error: error.message,
//     });
//   }
// };



//   /* =====================================================
//     CHECK DUPLICATE BARCODE (MODEL BASED)
//   ===================================================== */
//   exports.checkPartScanByModelAndBarcode = async (req, res) => {
//     try {
//       const { model_code, barcode_value } = req.query;

//       if (!model_code || !barcode_value) {
//         return res.status(400).json({
//           message: "model_code and barcode_value required",
//         });
//       }

//       const result = await db.query(
//         `
//         SELECT 1
//         FROM public.t_part_scan ps
//         JOIN public.t_unit u ON ps.unit_id = u.unit_id
//         JOIN public.m_model m ON u.model_id = m.model_id
//         WHERE m.model_code = $1
//         AND ps.barcode_value = $2
//         LIMIT 1
//         `,
//         [model_code, barcode_value]
//       );

//       res.json({ exists: result.rows.length > 0 });
//     } catch (error) {
//       console.error("duplicate check error:", error);
//       res.status(500).json({ message: "Server error" });
//     }
//   };


//   exports.checkDuplicateByVin = async (req, res) => {
//     try {
//       const { barcode_value, vin_no } = req.query;

//       if (!barcode_value || !vin_no) {
//         return res.status(400).json({
//           message: "barcode_value and vin_no required",
//         });
//       }

//       const cleanBarcode = String(barcode_value).trim().toUpperCase();
//       const cleanVin = String(vin_no).trim();

//       const result = await db.query(
//         `
//         SELECT 1
//         FROM public.t_part_scan,
//             jsonb_array_elements(
//               COALESCE(payload->'parts', '[]'::jsonb)
//             ) AS part
//         WHERE vin_no = $1
//         AND UPPER(part->>'barcode') = $2
//         LIMIT 1
//         `,
//         [cleanVin, cleanBarcode]
//       );

//       return res.json({
//         exists: result.rows.length > 0,
//       });

//     } catch (error) {
//       console.error("checkDuplicateByVin error:", error);
//       res.status(500).json({ message: "Server error" });
//     }
//   };

// exports.checkBarcodeAlreadyUsed = async (req, res) => {
//   try {
//     const { barcode_value, vin_no } = req.query;

//     if (!barcode_value) {
//       return res.status(400).json({
//         success: false,
//         message: "barcode_value required",
//       });
//     }

//     const cleanBarcode = String(barcode_value).trim().toUpperCase();
//     const cleanVin = vin_no ? String(vin_no).trim() : null;

//     const result = await db.query(
//       `
//       SELECT
//         ps.scan_id,
//         COALESCE(ps.vin_no, ps.payload->>'vin') AS used_on_vin,
//         ps.created_at,
//         ps.payload->>'stage_no' AS payload_stage_no,
//         scan_item->>'barcode' AS matched_barcode
//       FROM public.t_part_scan ps
//       CROSS JOIN LATERAL jsonb_array_elements(
//         COALESCE(ps.payload->'parts', '[]'::jsonb)
//       ) AS part_item
//       CROSS JOIN LATERAL jsonb_array_elements(
//         COALESCE(part_item->'scans', '[]'::jsonb)
//       ) AS scan_item
//       WHERE UPPER(TRIM(scan_item->>'barcode')) = $1
//       AND (
//         $2::text IS NULL
//         OR COALESCE(ps.vin_no, ps.payload->>'vin') <> $2
//       )
//       LIMIT 1
//       `,
//       [cleanBarcode, cleanVin]
//     );

//     if (result.rows.length > 0) {
//       return res.json({
//         success: true,
//         exists: true,
//         used_on_vin: result.rows[0].used_on_vin,
//         scan_id: result.rows[0].scan_id,
//         matched_barcode: result.rows[0].matched_barcode,
//         stage_no: result.rows[0].payload_stage_no,
//       });
//     }

//     return res.json({
//       success: true,
//       exists: false,
//     });
//   } catch (error) {
//     console.error("checkBarcodeAlreadyUsed error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };


// exports.getEngineVinScansForPartReport = async (req, res) => {
//   try {
//     const { startDate, endDate, stage_name } = req.query;

//     const params = [];
//     let engineWhere = `WHERE 1=1`;
//     let vinWhere = `WHERE 1=1`;
//     let i = 1;

//     /* ================= DATE FILTER ================= */

//     if (startDate && endDate) {
//       engineWhere += ` AND e.created_at BETWEEN $${i} AND $${i + 1}`;
//       vinWhere += ` AND v.created_at BETWEEN $${i} AND $${i + 1}`;
//       params.push(startDate, endDate);
//       i += 2;
//     }

//     /* ================= STAGE FILTER ================= */

//     if (stage_name) {
//       engineWhere += ` AND s.stage_name ILIKE $${i}`;
//       vinWhere += ` AND s.stage_name ILIKE $${i}`;
//       params.push(`%${stage_name}%`);
//       i++;
//     }

//     const query = `
//       /* =====================================================
//          ENGINE NUMBER SCANNING
//          Stage ID: eee0589e-2844-4a9b-a20d-d1152a5e1e1f
//       ===================================================== */

//       SELECT
//         e.eng_id::text AS scan_id,
//         e.created_at AS event_ts,
//         NULL::uuid AS unit_id,
//         NULL::uuid AS route_step_id,
//         NULL::uuid AS part_id,

//         e.engine_no AS barcode_value,
//         'OK' AS result,
//         NULL::text AS reason,
//         e.engine_no AS vin_no,
//         'OK' AS line_status,

//         sh.shift_no,
//         sh.shift_name,

//         jsonb_build_object(
//           'vin', e.engine_no,
//           'engine_no', e.engine_no,
//           'sku', e.sku,
//           'stage_no', s.stage_no,
//           'stage_code', s.stage_code,
//           'stage_name', s.stage_name,
//           'plant_name', p.plant_name,
//           'line_name', l.line_name,
//           'shift_no', sh.shift_no,
//           'shift_name', sh.shift_name,
//           'result', 'OK',
//           'completed_at', e.created_at,
//           'parts', jsonb_build_array(
//             jsonb_build_object(
//               'part_no', 'ENGINE_NUMBER',
//               'part_name', 'Engine Number Scanning',
//               'required_qty', 1,
//               'scanned_qty', 1,
//               'scans', jsonb_build_array(
//                 jsonb_build_object(
//                   'barcode', e.engine_no,
//                   'result', 'OK',
//                   'timestamp', e.created_at
//                 )
//               )
//             )
//           )
//         ) AS payload,

//         e.created_at,

//         NULL::text AS serial_no,

//         e.sku AS model_code,
//         e.sku AS model_name,

//         s.stage_no AS seq_no,
//         false AS allow_bypass,

//         s.stage_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,

//         'ENGINE_NUMBER' AS part_no,
//         'Engine Number Scanning' AS part_name,

//         p.plant_name,
//         l.line_name,

//         'ENGINE_SCAN' AS operation_name,

//         e.engine_no AS engine_no,
//         NULL::text AS vin_scan_no,
//         e.sku AS sku

//       FROM public.t_engine_scan e

//       LEFT JOIN public.m_stage s
//         ON s.stage_id = 'eee0589e-2844-4a9b-a20d-d1152a5e1e1f'::uuid

//       LEFT JOIN public.m_line l
//         ON s.line_id = l.line_id

//       LEFT JOIN public.m_plant p
//         ON l.plant_id = p.plant_id

//       LEFT JOIN public.m_shift_master sh
//         ON (
//           (
//             sh.shift_start_time <= sh.shift_end_time
//             AND e.created_at::time >= sh.shift_start_time
//             AND e.created_at::time <= sh.shift_end_time
//           )
//           OR
//           (
//             sh.shift_start_time > sh.shift_end_time
//             AND (
//               e.created_at::time >= sh.shift_start_time
//               OR e.created_at::time <= sh.shift_end_time
//             )
//           )
//         )

//       ${engineWhere}


//       UNION ALL


//       /* =====================================================
//          CHESIS / VIN SCANNING
//          Stage ID: ababb156-2322-48c3-8ca9-03a50e7e7e7f
//       ===================================================== */

//       SELECT
//         v.vin_id::text AS scan_id,
//         v.created_at AS event_ts,
//         NULL::uuid AS unit_id,
//         NULL::uuid AS route_step_id,
//         NULL::uuid AS part_id,

//         v.vin_no AS barcode_value,
//         'OK' AS result,
//         NULL::text AS reason,
//         v.vin_no AS vin_no,
//         'OK' AS line_status,

//         sh.shift_no,
//         sh.shift_name,

//         jsonb_build_object(
//           'vin', v.vin_no,
//           'vin_no', v.vin_no,
//           'model_code', v.model_code,
//           'stage_no', s.stage_no,
//           'stage_code', s.stage_code,
//           'stage_name', s.stage_name,
//           'plant_name', p.plant_name,
//           'line_name', l.line_name,
//           'shift_no', sh.shift_no,
//           'shift_name', sh.shift_name,
//           'result', 'OK',
//           'completed_at', v.created_at,
//           'parts', jsonb_build_array(
//             jsonb_build_object(
//               'part_no', 'VIN_NUMBER',
//               'part_name', 'Chesis / VIN Scanning',
//               'required_qty', 1,
//               'scanned_qty', 1,
//               'scans', jsonb_build_array(
//                 jsonb_build_object(
//                   'barcode', v.vin_no,
//                   'result', 'OK',
//                   'timestamp', v.created_at
//                 )
//               )
//             )
//           )
//         ) AS payload,

//         v.created_at,

//         NULL::text AS serial_no,

//         v.model_code AS model_code,
//         v.model_code AS model_name,

//         s.stage_no AS seq_no,
//         false AS allow_bypass,

//         s.stage_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,

//         'VIN_NUMBER' AS part_no,
//         'Chesis / VIN Scanning' AS part_name,

//         p.plant_name,
//         l.line_name,

//         'VIN_SCAN' AS operation_name,

//         NULL::text AS engine_no,
//         v.vin_no AS vin_scan_no,
//         NULL::text AS sku

//       FROM public.t_vin_scan v

//       LEFT JOIN public.m_stage s
//         ON s.stage_id = 'ababb156-2322-48c3-8ca9-03a50e7e7e7f'::uuid

//       LEFT JOIN public.m_line l
//         ON s.line_id = l.line_id

//       LEFT JOIN public.m_plant p
//         ON l.plant_id = p.plant_id

//       LEFT JOIN public.m_shift_master sh
//         ON (
//           (
//             sh.shift_start_time <= sh.shift_end_time
//             AND v.created_at::time >= sh.shift_start_time
//             AND v.created_at::time <= sh.shift_end_time
//           )
//           OR
//           (
//             sh.shift_start_time > sh.shift_end_time
//             AND (
//               v.created_at::time >= sh.shift_start_time
//               OR v.created_at::time <= sh.shift_end_time
//             )
//           )
//         )

//       ${vinWhere}

//       ORDER BY created_at DESC
//       LIMIT 500;
//     `;

//     const result = await db.query(query, params);

//     return res.json(result.rows);
//   } catch (error) {
//     console.error("getEngineVinScansForPartReport error:", error);
//     return res.status(500).json({
//       message: "Error fetching engine/vin scan data",
//       error: error.message,
//     });
//   }
// };


// exports.getPartScanStagesByLine = async (req, res) => {
//   try {
//     const { lineType } = req.params;

//     if (!lineType) {
//       return res.status(400).json({
//         success: false,
//         message: "lineType is required",
//       });
//     }

//     const cleanLineType = String(lineType).trim().toLowerCase();

//     let query = `
//       SELECT
//         s.stage_id,
//         s.stage_no,
//         s.stage_code,
//         s.stage_name,
//         s.stage_type,
//         l.line_id,
//         l.line_code,
//         l.line_name
//       FROM public.m_stage s
//       LEFT JOIN public.m_line l
//         ON s.line_id = l.line_id
//       WHERE 1=1
//     `;

//     const params = [];
//     let i = 1;

//     if (cleanLineType === "engine") {
//       query += `
//         AND (
//           l.line_name ILIKE $${i}
//           OR l.line_code ILIKE $${i + 1}
//         )
//       `;
//       params.push("%engine%", "%041%");
//       i += 2;
//     } else if (cleanLineType === "frame") {
//       query += `
//         AND (
//           l.line_name ILIKE $${i}
//           OR l.line_name ILIKE $${i + 1}
//           OR l.line_code ILIKE $${i + 2}
//         )
//       `;
//       params.push("%frame%", "%vin%", "%042%");
//       i += 3;
//     } else {
//       query += `
//         AND (
//           CAST(l.line_id AS TEXT) = $${i}
//           OR l.line_code ILIKE $${i + 1}
//           OR l.line_name ILIKE $${i + 2}
//         )
//       `;
//       params.push(cleanLineType, `%${cleanLineType}%`, `%${cleanLineType}%`);
//       i += 3;
//     }

//     // ✅ Do not return UNRESERVED stages
//     query += `
//       AND COALESCE(s.stage_name, '') NOT ILIKE '%unreserved%'
//       AND COALESCE(s.stage_code, '') NOT ILIKE '%unreserved%'
//       AND COALESCE(s.stage_type::text, '') NOT ILIKE '%unreserved%'
//     `;

//     query += `
//       ORDER BY s.stage_no ASC, s.stage_name ASC
//     `;

//     const result = await db.query(query, params);

//     return res.json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     });
//   } catch (error) {
//     console.error("getPartScanStagesByLine error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Error fetching part scan stages",
//       error: error.message,
//     });
//   }
// };

// /* =====================================================
//    CHECK WHETHER VIN/EIN IS ALREADY COMPLETED AT STAGE
// ===================================================== */
// exports.checkPartScanCompletionStatus = async (req, res) => {
//   try {
//     const { vin_no, route_step_id } = req.query;

//     if (!vin_no || !route_step_id) {
//       return res.status(400).json({
//         success: false,
//         message: "vin_no and route_step_id are required",
//       });
//     }

//     const cleanVin = String(vin_no).trim();

//     const result = await db.query(
//       `
//       SELECT
//         scan_id,
//         vin_no,
//         route_step_id,
//         result,
//         payload->>'result' AS final_result,
//         payload->>'completed_at' AS completed_at
//       FROM public.t_part_scan
//       WHERE TRIM(vin_no) = $1
//         AND route_step_id = $2
//         AND UPPER(
//           TRIM(
//             COALESCE(payload->>'result', '')
//           )
//         ) = 'PASS'
//       LIMIT 1
//       `,
//       [cleanVin, route_step_id],
//     );

//     if (result.rows.length > 0) {
//       return res.status(200).json({
//         success: true,
//         completed: true,
//         already_scanned: true,
//         message: "Already scanned for this engine/frame at this stage",
//         data: result.rows[0],
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       completed: false,
//       already_scanned: false,
//       message: "Scanning is allowed",
//     });
//   } catch (error) {
//     console.error("checkPartScanCompletionStatus error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Error checking part scan completion status",
//       error: error.message,
//     });
//   }
// };



// code with pagination + export all functionality



const db = require("../db");

/* =====================================================
   COMMON SELECT FIELDS
===================================================== */
const baseSelect = `
  scan_id,
  event_ts,
  unit_id,
  route_step_id,
  part_id,
  barcode_value,
  result,
  reason,
  vin_no,
  line_status,
  shift_no,
  payload,
  created_at
`;

const baseSelectWithAlias = `
  ps.scan_id,
  ps.event_ts,
  ps.unit_id,
  ps.route_step_id,
  ps.part_id,
  ps.barcode_value,
  ps.result,
  ps.reason,
  ps.vin_no,
  ps.line_status,
  ps.shift_no,
  ps.payload,
  ps.created_at
`;

/* =====================================================
   GET ALL PART SCANS
===================================================== */
exports.getAllPartScans = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT ${baseSelect}
      FROM public.t_part_scan
      ORDER BY created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("getAllPartScans error:", error);
    res.status(500).json({ message: "Error fetching part scans" });
  }
};

/* =====================================================
   GET PART SCAN BY ID
===================================================== */
// exports.getPartScanById = async (req, res) => {
//   try {
//     const { scan_id } = req.params;

//     const result = await db.query(
//       `SELECT ${baseSelect}
//        FROM public.t_part_scan
//        WHERE scan_id = $1`,
//       [scan_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Part scan not found" });
//     }

//     res.json(result.rows[0]);
//   } catch (error) {
//     console.error("getPartScanById error:", error);
//     res.status(500).json({ message: "Error fetching part scan" });
//   }
// };

/* =====================================================
   GET PART SCAN BY ID
===================================================== */
exports.getPartScanById = async (req, res) => {
  try {
    const { scan_id } = req.params;

    // scan_id in t_part_scan is BIGINT.
    // Prevent UUID or other invalid values from reaching PostgreSQL.
    if (!scan_id || !/^\d+$/.test(String(scan_id).trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid scan_id. scan_id must be a numeric value.",
        received_scan_id: scan_id,
      });
    }

    const result = await db.query(
      `
      SELECT ${baseSelect}
      FROM public.t_part_scan
      WHERE scan_id = $1
      `,
      [scan_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Part scan not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });

  } catch (error) {
    console.error("getPartScanById error:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching part scan",
      error: error.message,
    });
  }
};


const cleanUpper = (value) => String(value || "").trim().toUpperCase();

const safeJsonArray = (value) => (Array.isArray(value) ? value : []);

const barcodeExistsInPart = (part, cleanBarcode) => {
  const directBarcode =
    cleanUpper(part?.barcode) === cleanBarcode;

  const scanBarcode = safeJsonArray(part?.scans).some(
    (s) => cleanUpper(s?.barcode) === cleanBarcode
  );

  const reworkBarcode = safeJsonArray(part?.reworks).some(
    (r) => cleanUpper(r?.barcode) === cleanBarcode
  );

  return directBarcode || scanBarcode || reworkBarcode;
};

const normalizeExistingScans = (part) => {
  const scans = safeJsonArray(part?.scans);

  if (scans.length > 0) {
    return scans;
  }

  if (part?.barcode) {
    return [
      {
        barcode: part.barcode,
        result: part.result || "OK",
        reason: part.reason || null,
        type: "FIRST_SCAN",
        timestamp: part.timestamp || new Date().toISOString(),
      },
    ];
  }

  return [];
};

const checkBarcodeUsedOnOtherVin = async (barcode, vinNo) => {
  const result = await db.query(
    `
    SELECT
      ps.scan_id,
      COALESCE(ps.vin_no, ps.payload->>'vin') AS used_on_vin,
      ps.route_step_id,
      ps.barcode_value,
      ps.created_at
    FROM public.t_part_scan ps
    WHERE
    (
      UPPER(TRIM(COALESCE(ps.barcode_value, ''))) = $1

      OR EXISTS (
        SELECT 1
        FROM jsonb_array_elements(
          COALESCE(ps.payload->'parts', '[]'::jsonb)
        ) AS part_item
        WHERE
          UPPER(TRIM(COALESCE(part_item->>'barcode', ''))) = $1

          OR EXISTS (
            SELECT 1
            FROM jsonb_array_elements(
              COALESCE(part_item->'scans', '[]'::jsonb)
            ) AS scan_item
            WHERE UPPER(TRIM(COALESCE(scan_item->>'barcode', ''))) = $1
          )

          OR EXISTS (
            SELECT 1
            FROM jsonb_array_elements(
              COALESCE(part_item->'reworks', '[]'::jsonb)
            ) AS rework_item
            WHERE UPPER(TRIM(COALESCE(rework_item->>'barcode', ''))) = $1
          )
      )

      OR EXISTS (
        SELECT 1
        FROM jsonb_array_elements(
          COALESCE(ps.payload->'rework_attempts', '[]'::jsonb)
        ) AS rework_attempt
        WHERE UPPER(TRIM(COALESCE(rework_attempt->>'barcode', ''))) = $1
      )
    )
    AND COALESCE(ps.vin_no, ps.payload->>'vin') <> $2
    LIMIT 1
    `,
    [barcode, vinNo]
  );

  return result.rows[0] || null;
};




// controller with rework + Old modules 
exports.createPartScan = async (req, res) => {
  try {
    const {
  event_ts,
  unit_id,
  route_step_id,
  part_id,
  barcode_value,
  result,
  reason,
  vin_no,
  line_status,
  shift_no,
  payload,
  is_rework,
  rework_type,
} = req.body;

    const isFinalSummaryPayload =
      payload &&
      typeof payload === "object" &&
      Array.isArray(payload.parts);

    if (!unit_id || !route_step_id || !barcode_value || !result || !vin_no) {
      return res.status(400).json({
        success: false,
        message:
          "unit_id, route_step_id, barcode_value, result, vin_no are required",
      });
    }

    if (!isFinalSummaryPayload && !part_id) {
      return res.status(400).json({
        success: false,
        message: "part_id is required for individual part scan",
      });
    }

    const cleanVin = String(vin_no).trim();
    const cleanBarcode = String(barcode_value).trim();
    const cleanBarcodeUpper = cleanUpper(cleanBarcode);

    const cleanLineStatus = String(line_status || "INTERLOCK")
  .trim()
  .toUpperCase();

const normalizedReworkType = String(rework_type || "")
  .trim()
  .toUpperCase();

const isExplicitRework =
  is_rework === true ||
  String(is_rework || "").trim().toLowerCase() === "true" ||
  normalizedReworkType === "REWORK" ||
  normalizedReworkType === "INLINE_REWORK";

let finalShiftNo = shift_no || null;

if (!finalShiftNo) {
  const shiftResult = await db.query(`
    SELECT shift_no
    FROM public.m_shift_master
    WHERE is_active = true
      AND (
        (
          shift_start_time <= shift_end_time
          AND CURRENT_TIME >= shift_start_time
          AND CURRENT_TIME <= shift_end_time
        )
        OR
        (
          shift_start_time > shift_end_time
          AND (
            CURRENT_TIME >= shift_start_time
            OR CURRENT_TIME <= shift_end_time
          )
        )
      )
    LIMIT 1;
  `);

  finalShiftNo = shiftResult.rows[0]?.shift_no || null;
}

    const [unitCheck, routeCheck] = await Promise.all([
      db.query(`SELECT 1 FROM public.t_unit WHERE unit_id = $1`, [unit_id]),
      db.query(
        `SELECT 1 FROM public.m_route_step WHERE route_step_id = $1`,
        [route_step_id]
      ),
    ]);

    if (!unitCheck.rows.length) {
      return res.status(400).json({
        success: false,
        message: "Invalid unit_id",
      });
    }

    if (!routeCheck.rows.length) {
  return res.status(400).json({
    success: false,
    message: "Invalid route_step_id",
  });
}

/* =====================================================
   NORMAL SCAN COMPLETION LOCK

   Once all parts are completed for a VIN/EIN and stage,
   normal scanning must not be allowed again.

   Browser refresh cannot bypass this validation because
   the completion status is checked from the database.

   Explicit inline rework is still allowed.
===================================================== */
if (!isFinalSummaryPayload && !isExplicitRework) {
  const completedResult = await db.query(
    `
    SELECT
      scan_id,
      vin_no,
      route_step_id,
      payload->>'completed_at' AS completed_at
    FROM public.t_part_scan
    WHERE vin_no = $1
      AND route_step_id = $2
      AND UPPER(
        TRIM(
          COALESCE(payload->>'result', '')
        )
      ) = 'PASS'
    LIMIT 1
    `,
    [cleanVin, route_step_id]
  );

  if (completedResult.rows.length > 0) {
    return res.status(409).json({
      success: false,
      code: "UNIT_STAGE_ALREADY_COMPLETED",
      already_scanned: true,
      message: "Already scanned for this engine/frame at this stage",
      vin_no: cleanVin,
      route_step_id,
      scan_id: completedResult.rows[0].scan_id,
      completed_at: completedResult.rows[0].completed_at,
    });
  }
}

let finalPayload;

    let dbPartId = part_id || null;
    let message = "Part scan saved";
    let statusCode = 201;
    let isRework = false;

    /* =====================================================
       CASE 1: FINAL SUMMARY PAYLOAD
    ===================================================== */
    if (isFinalSummaryPayload) {
  const nowIso = new Date().toISOString();

  const existingResult = await db.query(
    `
    SELECT *
    FROM public.t_part_scan
    WHERE vin_no = $1
      AND route_step_id = $2
    LIMIT 1
    `,
    [cleanVin, route_step_id]
  );

  const incomingParts = Array.isArray(payload.parts) ? payload.parts : [];

  // FIRST TIME SAVE
  if (existingResult.rows.length === 0) {
    const normalizedParts = incomingParts.map((part) => {
      const scans = Array.isArray(part.scans) ? part.scans : [];
      const firstBarcode = scans[0]?.barcode || null;
      const latestBarcode = scans[scans.length - 1]?.barcode || firstBarcode;

      return {
        ...part,
        original_barcode: part.original_barcode || firstBarcode,
        current_barcode: part.current_barcode || latestBarcode,
        is_reworked: false,
        rework_count: 0,
        scans: scans.map((scan) => ({
          ...scan,
          type: scan.type || "FIRST_SCAN",
          is_rework: false,
        })),
        reworks: [],
      };
    });

    finalPayload = {
      ...payload,
      vin: payload.vin || cleanVin,
      route_step_id: payload.route_step_id || route_step_id,
      result: payload.result || result,
      completed_at: payload.completed_at || nowIso,
      parts: normalizedParts,
      wrong_attempts: payload.wrong_attempts || [],
      rework_attempts: payload.rework_attempts || [],
    };

    message = "Final part scan summary saved";
    statusCode = 201;
  } else {
    // SECOND TIME SAME VIN/STAGE — MERGE OLD + NEW
    const existingRow = existingResult.rows[0];
    const oldPayload = existingRow.payload || {};
    const oldParts = Array.isArray(oldPayload.parts) ? oldPayload.parts : [];

    const updatedParts = [...oldParts];
    const reworkAttempts = Array.isArray(oldPayload.rework_attempts)
      ? [...oldPayload.rework_attempts]
      : [];

    let anyRework = false;

    for (const incomingPart of incomingParts) {
      const incomingScans = Array.isArray(incomingPart.scans)
        ? incomingPart.scans
        : [];

      if (incomingScans.length === 0) continue;

      const incomingLatestScan = incomingScans[incomingScans.length - 1];
      const incomingBarcode = String(incomingLatestScan?.barcode || "").trim();

      if (!incomingBarcode) continue;

      const incomingBarcodeUpper = incomingBarcode.toUpperCase();

      // IMPORTANT:
      // Frontend payload has part_no like L/R, not always part_id.
      const existingPartIndex = updatedParts.findIndex((oldPart) => {
        const samePartId =
          oldPart.part_id &&
          incomingPart.part_id &&
          String(oldPart.part_id) === String(incomingPart.part_id);

        const samePartNo =
          oldPart.part_no &&
          incomingPart.part_no &&
          String(oldPart.part_no).trim().toUpperCase() ===
            String(incomingPart.part_no).trim().toUpperCase();

        const samePartName =
          oldPart.part_name &&
          incomingPart.part_name &&
          String(oldPart.part_name).trim().toUpperCase() ===
            String(incomingPart.part_name).trim().toUpperCase();

        return samePartId || samePartNo || samePartName;
      });

      // New part not present in old payload
      if (existingPartIndex < 0) {
        updatedParts.push({
          ...incomingPart,
          original_barcode: incomingBarcode,
          current_barcode: incomingBarcode,
          is_reworked: false,
          rework_count: 0,
          scans: incomingScans.map((scan) => ({
            ...scan,
            type: scan.type || "FIRST_SCAN",
            is_rework: false,
          })),
          reworks: [],
        });

        continue;
      }

      const oldPart = updatedParts[existingPartIndex];
      const oldScans = Array.isArray(oldPart.scans) ? oldPart.scans : [];
      const oldReworks = Array.isArray(oldPart.reworks) ? oldPart.reworks : [];

      const barcodeAlreadyExistsInSamePart = oldScans.some(
        (scan) =>
          String(scan?.barcode || "").trim().toUpperCase() ===
          incomingBarcodeUpper
      );

      // Same barcode already exists; do not duplicate
      if (barcodeAlreadyExistsInSamePart) {
        continue;
      }

      // New barcode for same part = REWORK
      anyRework = true;

      const originalBarcode =
        oldPart.original_barcode ||
        oldPart.barcode ||
        oldScans[0]?.barcode ||
        null;

      const previousBarcode =
        oldPart.current_barcode ||
        oldScans[oldScans.length - 1]?.barcode ||
        oldPart.barcode ||
        null;

      const reworkScan = {
        ...incomingLatestScan,
        barcode: incomingBarcode,
        result: incomingLatestScan.result || "OK",
        type: "REWORK",
        is_rework: true,
        previous_barcode: previousBarcode,
        timestamp: incomingLatestScan.timestamp || nowIso,
      };

      updatedParts[existingPartIndex] = {
        ...oldPart,

        // old barcode safe
        barcode: oldPart.barcode || originalBarcode,
        original_barcode: originalBarcode,

        // latest barcode
        current_barcode: incomingBarcode,
        last_rework_barcode: incomingBarcode,

        result: incomingLatestScan.result || oldPart.result || "OK",
        reason: "REWORK",

        is_reworked: true,
        rework_count: oldReworks.length + 1,
        reworked_at: nowIso,

        scanned_qty: incomingPart.scanned_qty || oldPart.scanned_qty,
        required_qty: incomingPart.required_qty || oldPart.required_qty,

        // OLD + NEW both
        scans: [...oldScans, reworkScan],

        // only rework scans
        reworks: [...oldReworks, reworkScan],
      };

      reworkAttempts.push({
        part_id: incomingPart.part_id || oldPart.part_id || null,
        part_no: incomingPart.part_no || oldPart.part_no || null,
        part_name: incomingPart.part_name || oldPart.part_name || null,
        barcode: incomingBarcode,
        result: incomingLatestScan.result || "OK",
        reason: "REWORK",
        type: "REWORK",
        previous_barcode: previousBarcode,
        route_step_id,
        timestamp: nowIso,
      });
    }

    finalPayload = {
      ...oldPayload,
      vin: payload.vin || oldPayload.vin || cleanVin,
      route_step_id: payload.route_step_id || oldPayload.route_step_id || route_step_id,
      stage_no: payload.stage_no || oldPayload.stage_no,
      result: payload.result || oldPayload.result || result,
      completed_at: nowIso,

      is_reworked: anyRework || oldPayload.is_reworked || false,
      last_rework_at: anyRework ? nowIso : oldPayload.last_rework_at,

      parts: updatedParts,
      wrong_attempts: [
        ...(Array.isArray(oldPayload.wrong_attempts)
          ? oldPayload.wrong_attempts
          : []),
        ...(Array.isArray(payload.wrong_attempts)
          ? payload.wrong_attempts
          : []),
      ],
      rework_attempts: reworkAttempts,
    };

    message = anyRework
      ? "Final summary merged and rework barcode added"
      : "Final summary already exists, duplicate ignored";

    statusCode = 200;
    isRework = anyRework;
  }
} else {
      /* =====================================================
         CASE 2: INDIVIDUAL PART SCAN / REWORK SCAN
      ===================================================== */

      const partCheck = await db.query(
        `
        SELECT part_id, part_no, part_name
        FROM public.m_part
        WHERE part_id = $1
        `,
        [part_id]
      );

      if (!partCheck.rows.length) {
        return res.status(400).json({
          success: false,
          message: "Invalid part_id",
        });
      }

      const partInfo = partCheck.rows[0];

      const ruleResult = await db.query(
  `
  SELECT allow_duplicate
  FROM public.m_part_barcode_rule
  WHERE part_id = $1
    AND is_active = true
  LIMIT 1
  `,
  [part_id]
);

const allowDuplicate = ruleResult.rows[0]?.allow_duplicate === true;

      const existingResult = await db.query(
        `
        SELECT *
        FROM public.t_part_scan
        WHERE vin_no = $1
          AND route_step_id = $2
        LIMIT 1
        `,
        [cleanVin, route_step_id]
      );

      /*
        Important:
        Before saving this barcode, check whether it is already used
        on any OTHER engine/VIN.
      */
      if (!allowDuplicate) {
  const usedOnOtherVin = await checkBarcodeUsedOnOtherVin(
    cleanBarcodeUpper,
    cleanVin
  );

  if (usedOnOtherVin) {
    return res.status(409).json({
      success: false,
      duplicate: true,
      message: "This barcode is already used on another engine/VIN",
      used_on_vin: usedOnOtherVin.used_on_vin,
      scan_id: usedOnOtherVin.scan_id,
    });
  }
}

      const newScan = {
        barcode: cleanBarcode,
        result,
        reason: reason || null,
        type: "FIRST_SCAN",
        is_rework: false,
        timestamp: new Date().toISOString(),
      };

      const newPart = {
        part_id,
        part_no: partInfo.part_no || null,
        part_name: partInfo.part_name || null,
        barcode: cleanBarcode,
        result,
        reason: reason || null,
        timestamp: new Date().toISOString(),
        is_reworked: false,
        rework_count: 0,
        scans: [newScan],
        reworks: [],
      };

      /* ================= FIRST TIME ROW ================= */
      if (existingResult.rows.length === 0) {
        finalPayload = {
          vin: cleanVin,
          route_step_id,
          result,
          completed_at: new Date().toISOString(),
          parts: [newPart],
          wrong_attempts: [],
          rework_attempts: [],
        };

        message = "First part inserted for engine";
        statusCode = 201;
      } else {
        /* ================= EXISTING ROW FOUND ================= */

        const existingRow = existingResult.rows[0];
        const oldPayload = existingRow.payload || {};
        const oldParts = safeJsonArray(oldPayload.parts);

        /*
          Same barcode already exists in same engine/VIN row.
          This is actual duplicate, so ignore.
        */
        const sameBarcodeExistsInSameVin = oldParts.some((p) =>
          barcodeExistsInPart(p, cleanBarcodeUpper)
        );

        if (sameBarcodeExistsInSameVin) {
          return res.status(200).json({
            success: true,
            message: "Duplicate barcode ignored for this engine/VIN",
            duplicate: true,
            is_rework: false,
            data: existingRow,
          });
        }

        /*
          Same part_id already exists.
          New barcode is not used anywhere else.
          So this is REWORK scan.
        */
        const existingPartIndex = oldParts.findIndex(
          (p) => p?.part_id && String(p.part_id) === String(part_id)
        );

        if (existingPartIndex >= 0) {
  isRework = true;

  const nowIso = new Date().toISOString();

  const oldPart = oldParts[existingPartIndex];

  const existingScans = normalizeExistingScans(oldPart);
  const existingReworks = safeJsonArray(oldPart.reworks);

  const originalBarcode =
    oldPart.original_barcode ||
    oldPart.barcode ||
    existingScans?.[0]?.barcode ||
    null;

  const reworkScan = {
    barcode: cleanBarcode,
    result,
    reason: reason || "REWORK",
    type: "REWORK",
    is_rework: true,
    previous_barcode: originalBarcode,
    timestamp: nowIso,
  };

  const updatedPart = {
    ...oldPart,

    // old barcode yaha preserve rahega
    barcode: originalBarcode,
    original_barcode: originalBarcode,

    // latest/new barcode yaha dikhega
    current_barcode: cleanBarcode,
    last_rework_barcode: cleanBarcode,

    result,
    reason: reason || "REWORK",

    is_reworked: true,
    rework_count: existingReworks.length + 1,
    reworked_at: nowIso,

    // yaha OLD + NEW dono barcode rahenge
    scans: [...existingScans, reworkScan],

    // yaha sirf rework entries rahengi
    reworks: [...existingReworks, reworkScan],
  };

  const updatedParts = [...oldParts];
  updatedParts[existingPartIndex] = updatedPart;

  const oldReworkAttempts = safeJsonArray(oldPayload.rework_attempts);

  finalPayload = {
    ...oldPayload,
    vin: cleanVin,
    route_step_id,
    result,
    completed_at: nowIso,

    is_reworked: true,
    last_rework_at: nowIso,

    parts: updatedParts,

    rework_attempts: [
      ...oldReworkAttempts,
      {
        part_id,
        part_no: partInfo.part_no || null,
        part_name: partInfo.part_name || null,
        barcode: cleanBarcode,
        result,
        reason: reason || "REWORK",
        route_step_id,
        timestamp: nowIso,
      },
    ],
  };

  message = "Rework part scan saved in existing engine/VIN row";
  statusCode = 200;
}

else {
  finalPayload = {
    ...oldPayload,
    vin: cleanVin,
    route_step_id,
    result,
    completed_at: new Date().toISOString(),
    parts: [...oldParts, newPart],
    rework_attempts: safeJsonArray(oldPayload.rework_attempts),
    wrong_attempts: safeJsonArray(oldPayload.wrong_attempts),
  };

  message = "New part appended to existing engine/VIN row";
  statusCode = 200;
}

      }
    }

    /* ================= UPSERT ================= */
    const resultDb = await db.query(
      `
      INSERT INTO public.t_part_scan
      (
        event_ts,
        unit_id,
        route_step_id,
        part_id,
        barcode_value,
        result,
        reason,
        vin_no,
        line_status,
        shift_no,
        payload
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      ON CONFLICT (vin_no, route_step_id)
DO UPDATE
SET
  event_ts = EXCLUDED.event_ts,
  unit_id = EXCLUDED.unit_id,
  part_id = EXCLUDED.part_id,
  barcode_value = EXCLUDED.barcode_value,
  result = EXCLUDED.result,
  reason = EXCLUDED.reason,
  line_status = EXCLUDED.line_status,
  shift_no = EXCLUDED.shift_no,
  payload = EXCLUDED.payload
RETURNING *;
      `,
      [
        event_ts || new Date(),
        unit_id,
        route_step_id,
        dbPartId,
        cleanBarcode,
        result,
        isRework ? reason || "REWORK" : reason || null,
        cleanVin,
        cleanLineStatus,
        finalShiftNo,
        finalPayload,
      ]
    );

    return res.status(statusCode).json({
      success: true,
      message,
      duplicate: false,
      is_rework: isRework,
      data: resultDb.rows[0],
    });
  } catch (error) {
    console.error("createPartScan error:", error);

    return res.status(500).json({
      success: false,
      message: "Error creating/updating part scan",
      error: error.message,
    });
  }
};


/* =====================================================
   UPDATE / APPEND PAYLOAD (REWORK SUPPORT)
===================================================== */
exports.appendPayloadAttempt = async (req, res) => {
  try {
    const { scan_id } = req.params;
    const { barcode, result, reason } = req.body;

    if (!barcode || !result) {
      return res.status(400).json({
        message: "barcode and result required",
      });
    }

    const newAttempt = {
      barcode,
      result,
      reason: reason || null,
      timestamp: new Date().toISOString(),
    };

    const resultDb = await db.query(
      `
      UPDATE public.t_part_scan
      SET payload = jsonb_set(
        COALESCE(payload, '{}'::jsonb),
        '{attempts}',
        COALESCE(payload->'attempts', '[]'::jsonb) || $1::jsonb
      )
      WHERE scan_id = $2
      RETURNING *
      `,
      [JSON.stringify([newAttempt]), scan_id]
    );

    if (!resultDb.rows.length) {
      return res.status(404).json({ message: "Scan not found" });
    }

    res.json(resultDb.rows[0]);
  } catch (error) {
    console.error("appendPayloadAttempt error:", error);
    res.status(500).json({ message: "Error updating payload" });
  }
};

/* =====================================================
   DELETE PART SCAN
===================================================== */
exports.deletePartScan = async (req, res) => {
  try {
    const { scan_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.t_part_scan
       WHERE scan_id = $1
       RETURNING scan_id`,
      [scan_id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Part scan not found" });
    }

    res.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("deletePartScan error:", error);
    res.status(500).json({ message: "Error deleting part scan" });
  }
};

exports.getPartScanWithJoins = async (req, res) => {
  try {
    const {
      vin_no,
      model_code,
      startDate,
      endDate,
      stage_id,
      stage_name,
      stage_no,
    } = req.query;

    let query = `
      SELECT
        ${baseSelectWithAlias},

        u.serial_no,

        m.model_code,
        m.model_name,

        rs.seq_no,
        rs.allow_bypass,

        s.stage_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,

        part.part_no,
        part.part_name,

        p.plant_name,
        l.line_name,

        op.operation_name

      FROM public.t_part_scan ps

      LEFT JOIN public.t_unit u
        ON ps.unit_id = u.unit_id

      LEFT JOIN public.m_model m
        ON u.model_id = m.model_id

      LEFT JOIN public.m_route_step rs
        ON ps.route_step_id = rs.route_step_id

      LEFT JOIN public.m_stage s
        ON rs.stage_id = s.stage_id

      LEFT JOIN public.m_line l
        ON s.line_id = l.line_id

      LEFT JOIN public.m_plant p
        ON l.plant_id = p.plant_id

      LEFT JOIN public.m_part part
        ON ps.part_id = part.part_id

      LEFT JOIN public.m_operation op
        ON rs.operation_id = op.operation_id

      WHERE 1=1
    `;

    const params = [];
    let i = 1;

    if (vin_no) {
      query += ` AND ps.vin_no ILIKE $${i++}`;
      params.push(`%${vin_no}%`);
    }

    if (model_code) {
      query += ` AND m.model_code = $${i++}`;
      params.push(model_code);
    }

    if (stage_id) {
      query += ` AND s.stage_id = $${i++}`;
      params.push(stage_id);
    }

    if (stage_name) {
      query += ` AND s.stage_name ILIKE $${i++}`;
      params.push(`%${stage_name}%`);
    }

    if (stage_no) {
      query += ` AND s.stage_no = $${i++}`;
      params.push(stage_no);
    }

    if (startDate && endDate) {
      query += ` AND ps.event_ts BETWEEN $${i} AND $${i + 1}`;
      params.push(startDate, endDate);
      i += 2;
    }

    query += ` ORDER BY ps.created_at DESC LIMIT 500`;

    const result = await db.query(query, params);

    res.json(result.rows);
  } catch (error) {
    console.error("getPartScanWithJoins error:", error);
    res.status(500).json({
      message: "Error fetching joined data",
      error: error.message,
    });
  }
};


/* =====================================================
   GET PART SCANS BY LINE — NOW PAGINATED
   lineType = engine / frame / line_code / line_id
   Query params: page (default 1), pageSize (default 50, max 500)
===================================================== */
exports.getPartScansByLine = async (req, res) => {
  try {
    const { lineType } = req.params;

  const {
  vin_no,
  model_code,
  startDate,
  endDate,
  stage_id,
  stage_name,
  stage_no,
  result,
  line_status,
  shift_no,
  barcode_value,
  page,
  pageSize,
  exportAll,
} = req.query;
    if (!lineType) {
      return res.status(400).json({
        success: false,
        message: "lineType is required. Use engine or frame.",
      });
    }

    const cleanLineType = String(lineType).trim().toLowerCase();

    const isExportAll =
  String(exportAll || "")
    .trim()
    .toLowerCase() === "true";

    // ---- Pagination params (validated / clamped) ----
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const pageSizeNum = Math.min(500, Math.max(1, parseInt(pageSize, 10) || 50));
    const offset = (pageNum - 1) * pageSizeNum;

    // ---- Shared FROM/JOIN body used by both COUNT and DATA queries ----
    const fromAndJoins = `
      FROM public.t_part_scan ps

      LEFT JOIN public.t_unit u
        ON ps.unit_id = u.unit_id

      LEFT JOIN public.m_model m
        ON u.model_id = m.model_id

      LEFT JOIN public.m_route_step rs
        ON ps.route_step_id = rs.route_step_id

      LEFT JOIN public.m_stage s
        ON rs.stage_id = s.stage_id

      LEFT JOIN public.m_line l
        ON l.line_id = COALESCE(s.line_id, u.line_id)

      LEFT JOIN public.m_plant p
        ON l.plant_id = p.plant_id

      LEFT JOIN public.m_part part
        ON ps.part_id = part.part_id

      LEFT JOIN public.m_operation op
        ON rs.operation_id = op.operation_id

      WHERE 1=1
    `;

    const params = [];
    let i = 1;
    let whereClause = "";

    /* ===============================
       LINE FILTER
       engine -> Engine line / 041
       frame  -> Frame/VIN line / 042
    ================================ */
    if (cleanLineType === "engine") {
      whereClause += `
        AND (
          l.line_name ILIKE $${i}
          OR l.line_code ILIKE $${i + 1}
        )
      `;
      params.push("%engine%", "%041%");
      i += 2;
    } else if (cleanLineType === "frame") {
      whereClause += `
        AND (
          l.line_name ILIKE $${i}
          OR l.line_name ILIKE $${i + 1}
          OR l.line_code ILIKE $${i + 2}
        )
      `;
      params.push("%frame%", "%vin%", "%042%");
      i += 3;
    } else {
      whereClause += `
        AND (
          CAST(l.line_id AS TEXT) = $${i}
          OR l.line_code ILIKE $${i + 1}
          OR l.line_name ILIKE $${i + 2}
        )
      `;
      params.push(cleanLineType, `%${cleanLineType}%`, `%${cleanLineType}%`);
      i += 3;
    }

    /* ===== ENGINE / VIN FILTER ===== */
    if (vin_no) {
      whereClause += ` AND ps.vin_no ILIKE $${i}`;
      params.push(`%${vin_no}%`);
      i++;
    }

    /* ===== BARCODE FILTER ===== */
    if (barcode_value) {
      whereClause += ` AND ps.barcode_value ILIKE $${i}`;
      params.push(`%${barcode_value}%`);
      i++;
    }

    /* ===== MODEL FILTER ===== */
    if (model_code) {
      whereClause += ` AND m.model_code = $${i}`;
      params.push(model_code);
      i++;
    }

    /* ===== STAGE FILTERS ===== */
    if (stage_id) {
      whereClause += ` AND s.stage_id = $${i}`;
      params.push(stage_id);
      i++;
    }

    if (stage_name) {
      whereClause += ` AND s.stage_name ILIKE $${i}`;
      params.push(`%${stage_name}%`);
      i++;
    }

    if (stage_no) {
      whereClause += ` AND s.stage_no = $${i}`;
      params.push(stage_no);
      i++;
    }

    /* ===== RESULT FILTER ===== */
    if (result) {
      whereClause += ` AND ps.result = $${i}`;
      params.push(String(result).trim().toUpperCase());
      i++;
    }

    /* ===== LINE STATUS FILTER ===== */
    if (line_status) {
      const cleanStatus = String(line_status).trim().toUpperCase();

      if (cleanStatus === "INTERLOCK" || cleanStatus === "INTERLOCKED") {
        whereClause += ` AND UPPER(COALESCE(ps.line_status, '')) IN ('INTERLOCK', 'INTERLOCKED')`;
      } else if (cleanStatus === "BYPASS" || cleanStatus === "BYPASSED") {
        whereClause += ` AND UPPER(COALESCE(ps.line_status, '')) IN ('BYPASS', 'BYPASSED')`;
      } else {
        whereClause += ` AND UPPER(COALESCE(ps.line_status, '')) = $${i}`;
        params.push(cleanStatus);
        i++;
      }
    }

    /* ===== SHIFT FILTER ===== */
    if (shift_no) {
      whereClause += ` AND ps.shift_no = $${i}`;
      params.push(shift_no);
      i++;
    }

    /* ===== DATE FILTER ===== */
    if (startDate && endDate) {
      whereClause += ` AND ps.event_ts BETWEEN $${i} AND $${i + 1}`;
      params.push(startDate, endDate);
      i += 2;
    }

    // ---- 1) COUNT query (same filters, no SELECT list / ORDER BY needed) ----
    const countQuery = `SELECT COUNT(*) AS total ${fromAndJoins} ${whereClause}`;
    const countResult = await db.query(countQuery, params);
    const totalCount = parseInt(countResult.rows[0].total, 10);

    // ---- 2) DATA query (full SELECT list + ORDER BY + LIMIT/OFFSET) ----
    let dataQuery = `
  SELECT
    ${baseSelectWithAlias},

    u.serial_no,

    m.model_code,
    m.model_name,

    rs.seq_no,
    rs.allow_bypass,

    s.stage_id,
    s.stage_no,
    s.stage_code,
    s.stage_name,
    s.stage_type,

    part.part_no,
    part.part_name,

    p.plant_name,

    l.line_id,
    l.line_code,
    l.line_name,

    op.operation_name

  ${fromAndJoins}
  ${whereClause}

  ORDER BY ps.created_at DESC
`;

let dataParams = [...params];

/* =========================================
   NORMAL TABLE -> PAGINATED
   EXPORT -> ALL MATCHING DATA
========================================= */

if (!isExportAll) {
  dataQuery += `
    LIMIT $${i}
    OFFSET $${i + 1}
  `;

  dataParams.push(
    pageSizeNum,
    offset
  );
}

const resultDb =
  await db.query(
    dataQuery,
    dataParams
  );

    return res.json({
  success: true,
  line: cleanLineType,
  data: resultDb.rows,

  pagination: isExportAll
    ? null
    : {
        page: pageNum,
        pageSize: pageSizeNum,
        totalCount,
        totalPages: Math.ceil(
          totalCount / pageSizeNum
        ),
      },

  totalCount,
});
  } catch (error) {
    console.error("getPartScansByLine error:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching line-wise part scan data",
      error: error.message,
    });
  }
};



  /* =====================================================
    CHECK DUPLICATE BARCODE (MODEL BASED)
  ===================================================== */
  exports.checkPartScanByModelAndBarcode = async (req, res) => {
    try {
      const { model_code, barcode_value } = req.query;

      if (!model_code || !barcode_value) {
        return res.status(400).json({
          message: "model_code and barcode_value required",
        });
      }

      const result = await db.query(
        `
        SELECT 1
        FROM public.t_part_scan ps
        JOIN public.t_unit u ON ps.unit_id = u.unit_id
        JOIN public.m_model m ON u.model_id = m.model_id
        WHERE m.model_code = $1
        AND ps.barcode_value = $2
        LIMIT 1
        `,
        [model_code, barcode_value]
      );

      res.json({ exists: result.rows.length > 0 });
    } catch (error) {
      console.error("duplicate check error:", error);
      res.status(500).json({ message: "Server error" });
    }
  };


  exports.checkDuplicateByVin = async (req, res) => {
    try {
      const { barcode_value, vin_no } = req.query;

      if (!barcode_value || !vin_no) {
        return res.status(400).json({
          message: "barcode_value and vin_no required",
        });
      }

      const cleanBarcode = String(barcode_value).trim().toUpperCase();
      const cleanVin = String(vin_no).trim();

      const result = await db.query(
        `
        SELECT 1
        FROM public.t_part_scan,
            jsonb_array_elements(
              COALESCE(payload->'parts', '[]'::jsonb)
            ) AS part
        WHERE vin_no = $1
        AND UPPER(part->>'barcode') = $2
        LIMIT 1
        `,
        [cleanVin, cleanBarcode]
      );

      return res.json({
        exists: result.rows.length > 0,
      });

    } catch (error) {
      console.error("checkDuplicateByVin error:", error);
      res.status(500).json({ message: "Server error" });
    }
  };

exports.checkBarcodeAlreadyUsed = async (req, res) => {
  try {
    const { barcode_value, vin_no } = req.query;

    if (!barcode_value) {
      return res.status(400).json({
        success: false,
        message: "barcode_value required",
      });
    }

    const cleanBarcode = String(barcode_value).trim().toUpperCase();
    const cleanVin = vin_no ? String(vin_no).trim() : null;

    const result = await db.query(
      `
      SELECT
        ps.scan_id,
        COALESCE(ps.vin_no, ps.payload->>'vin') AS used_on_vin,
        ps.created_at,
        ps.payload->>'stage_no' AS payload_stage_no,
        scan_item->>'barcode' AS matched_barcode
      FROM public.t_part_scan ps
      CROSS JOIN LATERAL jsonb_array_elements(
        COALESCE(ps.payload->'parts', '[]'::jsonb)
      ) AS part_item
      CROSS JOIN LATERAL jsonb_array_elements(
        COALESCE(part_item->'scans', '[]'::jsonb)
      ) AS scan_item
      WHERE UPPER(TRIM(scan_item->>'barcode')) = $1
      AND (
        $2::text IS NULL
        OR COALESCE(ps.vin_no, ps.payload->>'vin') <> $2
      )
      LIMIT 1
      `,
      [cleanBarcode, cleanVin]
    );

    if (result.rows.length > 0) {
      return res.json({
        success: true,
        exists: true,
        used_on_vin: result.rows[0].used_on_vin,
        scan_id: result.rows[0].scan_id,
        matched_barcode: result.rows[0].matched_barcode,
        stage_no: result.rows[0].payload_stage_no,
      });
    }

    return res.json({
      success: true,
      exists: false,
    });
  } catch (error) {
    console.error("checkBarcodeAlreadyUsed error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


exports.getEngineVinScansForPartReport = async (req, res) => {
  try {
    const { startDate, endDate, stage_name } = req.query;

    const params = [];
    let engineWhere = `WHERE 1=1`;
    let vinWhere = `WHERE 1=1`;
    let i = 1;

    /* ================= DATE FILTER ================= */

    if (startDate && endDate) {
      engineWhere += ` AND e.created_at BETWEEN $${i} AND $${i + 1}`;
      vinWhere += ` AND v.created_at BETWEEN $${i} AND $${i + 1}`;
      params.push(startDate, endDate);
      i += 2;
    }

    /* ================= STAGE FILTER ================= */

    if (stage_name) {
      engineWhere += ` AND s.stage_name ILIKE $${i}`;
      vinWhere += ` AND s.stage_name ILIKE $${i}`;
      params.push(`%${stage_name}%`);
      i++;
    }

    const query = `
      /* =====================================================
         ENGINE NUMBER SCANNING
         Stage ID: eee0589e-2844-4a9b-a20d-d1152a5e1e1f
      ===================================================== */

      SELECT
        e.eng_id::text AS scan_id,
        e.created_at AS event_ts,
        NULL::uuid AS unit_id,
        NULL::uuid AS route_step_id,
        NULL::uuid AS part_id,

        e.engine_no AS barcode_value,
        'OK' AS result,
        NULL::text AS reason,
        e.engine_no AS vin_no,
        'OK' AS line_status,

        sh.shift_no,
        sh.shift_name,

        jsonb_build_object(
          'vin', e.engine_no,
          'engine_no', e.engine_no,
          'sku', e.sku,
          'stage_no', s.stage_no,
          'stage_code', s.stage_code,
          'stage_name', s.stage_name,
          'plant_name', p.plant_name,
          'line_name', l.line_name,
          'shift_no', sh.shift_no,
          'shift_name', sh.shift_name,
          'result', 'OK',
          'completed_at', e.created_at,
          'parts', jsonb_build_array(
            jsonb_build_object(
              'part_no', 'ENGINE_NUMBER',
              'part_name', 'Engine Number Scanning',
              'required_qty', 1,
              'scanned_qty', 1,
              'scans', jsonb_build_array(
                jsonb_build_object(
                  'barcode', e.engine_no,
                  'result', 'OK',
                  'timestamp', e.created_at
                )
              )
            )
          )
        ) AS payload,

        e.created_at,

        NULL::text AS serial_no,

        e.sku AS model_code,
        e.sku AS model_name,

        s.stage_no AS seq_no,
        false AS allow_bypass,

        s.stage_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,

        'ENGINE_NUMBER' AS part_no,
        'Engine Number Scanning' AS part_name,

        p.plant_name,
        l.line_name,

        'ENGINE_SCAN' AS operation_name,

        e.engine_no AS engine_no,
        NULL::text AS vin_scan_no,
        e.sku AS sku

      FROM public.t_engine_scan e

      LEFT JOIN public.m_stage s
        ON s.stage_id = 'eee0589e-2844-4a9b-a20d-d1152a5e1e1f'::uuid

      LEFT JOIN public.m_line l
        ON s.line_id = l.line_id

      LEFT JOIN public.m_plant p
        ON l.plant_id = p.plant_id

      LEFT JOIN public.m_shift_master sh
        ON (
          (
            sh.shift_start_time <= sh.shift_end_time
            AND e.created_at::time >= sh.shift_start_time
            AND e.created_at::time <= sh.shift_end_time
          )
          OR
          (
            sh.shift_start_time > sh.shift_end_time
            AND (
              e.created_at::time >= sh.shift_start_time
              OR e.created_at::time <= sh.shift_end_time
            )
          )
        )

      ${engineWhere}


      UNION ALL


      /* =====================================================
         CHESIS / VIN SCANNING
         Stage ID: ababb156-2322-48c3-8ca9-03a50e7e7e7f
      ===================================================== */

      SELECT
        v.vin_id::text AS scan_id,
        v.created_at AS event_ts,
        NULL::uuid AS unit_id,
        NULL::uuid AS route_step_id,
        NULL::uuid AS part_id,

        v.vin_no AS barcode_value,
        'OK' AS result,
        NULL::text AS reason,
        v.vin_no AS vin_no,
        'OK' AS line_status,

        sh.shift_no,
        sh.shift_name,

        jsonb_build_object(
          'vin', v.vin_no,
          'vin_no', v.vin_no,
          'model_code', v.model_code,
          'stage_no', s.stage_no,
          'stage_code', s.stage_code,
          'stage_name', s.stage_name,
          'plant_name', p.plant_name,
          'line_name', l.line_name,
          'shift_no', sh.shift_no,
          'shift_name', sh.shift_name,
          'result', 'OK',
          'completed_at', v.created_at,
          'parts', jsonb_build_array(
            jsonb_build_object(
              'part_no', 'VIN_NUMBER',
              'part_name', 'Chesis / VIN Scanning',
              'required_qty', 1,
              'scanned_qty', 1,
              'scans', jsonb_build_array(
                jsonb_build_object(
                  'barcode', v.vin_no,
                  'result', 'OK',
                  'timestamp', v.created_at
                )
              )
            )
          )
        ) AS payload,

        v.created_at,

        NULL::text AS serial_no,

        v.model_code AS model_code,
        v.model_code AS model_name,

        s.stage_no AS seq_no,
        false AS allow_bypass,

        s.stage_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,

        'VIN_NUMBER' AS part_no,
        'Chesis / VIN Scanning' AS part_name,

        p.plant_name,
        l.line_name,

        'VIN_SCAN' AS operation_name,

        NULL::text AS engine_no,
        v.vin_no AS vin_scan_no,
        NULL::text AS sku

      FROM public.t_vin_scan v

      LEFT JOIN public.m_stage s
        ON s.stage_id = 'ababb156-2322-48c3-8ca9-03a50e7e7e7f'::uuid

      LEFT JOIN public.m_line l
        ON s.line_id = l.line_id

      LEFT JOIN public.m_plant p
        ON l.plant_id = p.plant_id

      LEFT JOIN public.m_shift_master sh
        ON (
          (
            sh.shift_start_time <= sh.shift_end_time
            AND v.created_at::time >= sh.shift_start_time
            AND v.created_at::time <= sh.shift_end_time
          )
          OR
          (
            sh.shift_start_time > sh.shift_end_time
            AND (
              v.created_at::time >= sh.shift_start_time
              OR v.created_at::time <= sh.shift_end_time
            )
          )
        )

      ${vinWhere}

      ORDER BY created_at DESC
      LIMIT 500;
    `;

    const result = await db.query(query, params);

    return res.json(result.rows);
  } catch (error) {
    console.error("getEngineVinScansForPartReport error:", error);
    return res.status(500).json({
      message: "Error fetching engine/vin scan data",
      error: error.message,
    });
  }
};


exports.getPartScanStagesByLine = async (req, res) => {
  try {
    const { lineType } = req.params;

    if (!lineType) {
      return res.status(400).json({
        success: false,
        message: "lineType is required",
      });
    }

    const cleanLineType = String(lineType).trim().toLowerCase();

    let query = `
      SELECT
        s.stage_id,
        s.stage_no,
        s.stage_code,
        s.stage_name,
        s.stage_type,
        l.line_id,
        l.line_code,
        l.line_name
      FROM public.m_stage s
      LEFT JOIN public.m_line l
        ON s.line_id = l.line_id
      WHERE 1=1
    `;

    const params = [];
    let i = 1;

    if (cleanLineType === "engine") {
      query += `
        AND (
          l.line_name ILIKE $${i}
          OR l.line_code ILIKE $${i + 1}
        )
      `;
      params.push("%engine%", "%041%");
      i += 2;
    } else if (cleanLineType === "frame") {
      query += `
        AND (
          l.line_name ILIKE $${i}
          OR l.line_name ILIKE $${i + 1}
          OR l.line_code ILIKE $${i + 2}
        )
      `;
      params.push("%frame%", "%vin%", "%042%");
      i += 3;
    } else {
      query += `
        AND (
          CAST(l.line_id AS TEXT) = $${i}
          OR l.line_code ILIKE $${i + 1}
          OR l.line_name ILIKE $${i + 2}
        )
      `;
      params.push(cleanLineType, `%${cleanLineType}%`, `%${cleanLineType}%`);
      i += 3;
    }

    // ✅ Do not return UNRESERVED stages
    query += `
      AND COALESCE(s.stage_name, '') NOT ILIKE '%unreserved%'
      AND COALESCE(s.stage_code, '') NOT ILIKE '%unreserved%'
      AND COALESCE(s.stage_type::text, '') NOT ILIKE '%unreserved%'
    `;

    query += `
      ORDER BY s.stage_no ASC, s.stage_name ASC
    `;

    const result = await db.query(query, params);

    return res.json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error("getPartScanStagesByLine error:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching part scan stages",
      error: error.message,
    });
  }
};

/* =====================================================
   CHECK WHETHER VIN/EIN IS ALREADY COMPLETED AT STAGE
===================================================== */
exports.checkPartScanCompletionStatus = async (req, res) => {
  try {
    const { vin_no, route_step_id } = req.query;

    if (!vin_no || !route_step_id) {
      return res.status(400).json({
        success: false,
        message: "vin_no and route_step_id are required",
      });
    }

    const cleanVin = String(vin_no).trim();

    const result = await db.query(
      `
      SELECT
        scan_id,
        vin_no,
        route_step_id,
        result,
        payload->>'result' AS final_result,
        payload->>'completed_at' AS completed_at
      FROM public.t_part_scan
      WHERE TRIM(vin_no) = $1
        AND route_step_id = $2
        AND UPPER(
          TRIM(
            COALESCE(payload->>'result', '')
          )
        ) = 'PASS'
      LIMIT 1
      `,
      [cleanVin, route_step_id],
    );

    if (result.rows.length > 0) {
      return res.status(200).json({
        success: true,
        completed: true,
        already_scanned: true,
        message: "Already scanned for this engine/frame at this stage",
        data: result.rows[0],
      });
    }

    return res.status(200).json({
      success: true,
      completed: false,
      already_scanned: false,
      message: "Scanning is allowed",
    });
  } catch (error) {
    console.error("checkPartScanCompletionStatus error:", error);

    return res.status(500).json({
      success: false,
      message: "Error checking part scan completion status",
      error: error.message,
    });
  }
};