// const db = require("../db");

// const booleanFields = [
//   "scan_status",
//   "gun_interlock_bypass",
//   "maintenance_bypass",
//   "cycle_complete",
//   "pass_result",
//   "fail_result",
//   "final_cycle_complete",
// ];

// const numberFields = [
//   "gun_no",
//   "count_value",
//   "program_no",
//   "result_value",
//   "torque1",
//   "torque2",
//   "torque3",
//   "torque4",
//   "angle1",
//   "angle2",
//   "angle3",
//   "angle4",
// ];

// function parseBoolean(value) {
//   if (value === undefined || value === null || value === "") return null;

//   const text = String(value).toLowerCase();

//   if (text === "true" || text === "1" || text === "yes") return true;
//   if (text === "false" || text === "0" || text === "no") return false;

//   return null;
// }

// function hasValue(value) {
//   return value !== undefined && value !== null && String(value).trim() !== "";
// }

// exports.getHecuBenjoBoltReport = async (req, res) => {
//   try {
//     const {
//       barcode,
//       station_name,
//       result_text,
//       overall_status,
//       startDate,
//       endDate,
//       page,
//       pageSize,
//     } = req.query;

//     // ---- Pagination params (validated / clamped) ----
//     const pageNum = Math.max(1, parseInt(page, 10) || 1);
//     const pageSizeNum = Math.min(500, Math.max(1, parseInt(pageSize, 10) || 50));
//     const offset = (pageNum - 1) * pageSizeNum;

//     const where = [];
//     const values = [];
//     let index = 1;

//     if (hasValue(barcode)) {
//       where.push(`barcode ILIKE $${index}`);
//       values.push(`%${barcode}%`);
//       index++;
//     }

//     if (hasValue(station_name)) {
//       where.push(`station_name ILIKE $${index}`);
//       values.push(`%${station_name}%`);
//       index++;
//     }

//     if (hasValue(result_text)) {
//       where.push(`result_text ILIKE $${index}`);
//       values.push(`%${result_text}%`);
//       index++;
//     }

//     if (hasValue(overall_status)) {
//       where.push(`overall_status ILIKE $${index}`);
//       values.push(`%${overall_status}%`);
//       index++;
//     }

//     numberFields.forEach((field) => {
//       if (hasValue(req.query[field])) {
//         where.push(`${field} = $${index}`);
//         values.push(Number(req.query[field]));
//         index++;
//       }
//     });

//     booleanFields.forEach((field) => {
//       const parsedValue = parseBoolean(req.query[field]);

//       if (parsedValue !== null) {
//         where.push(`${field} = $${index}`);
//         values.push(parsedValue);
//         index++;
//       }
//     });

//     if (hasValue(startDate)) {
//       where.push(`COALESCE(result_timestamp, created_at) >= $${index}`);
//       values.push(startDate);
//       index++;
//     }

//     if (hasValue(endDate)) {
//       where.push(`COALESCE(result_timestamp, created_at) <= $${index}`);
//       values.push(endDate);
//       index++;
//     }

//     const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";

//     // ---- 1) COUNT query (same filters) ----
//     const countQuery = `
//       SELECT COUNT(*) AS total
//       FROM hecu_benjo_bolt_log
//       ${whereClause}
//     `;

//     const countResult = await db.query(countQuery, values);
//     const totalCount = parseInt(countResult.rows[0].total, 10);

//     // ---- 2) DATA query (SELECT list + ORDER BY + LIMIT/OFFSET) ----
//     const dataQuery = `
//       SELECT
//         id,
//         barcode,
//         station_name,
//         gun_no,
//         count_value,
//         program_no,
//         scan_status,
//         gun_interlock_bypass,
//         maintenance_bypass,
//         cycle_complete,
//         pass_result,
//         fail_result,
//         final_cycle_complete,
//         result_value,
//         result_text,
//         overall_status,
//         torque1,
//         torque2,
//         torque3,
//         torque4,
//         angle1,
//         angle2,
//         angle3,
//         angle4,
//         result_timestamp,
//         created_at
//       FROM hecu_benjo_bolt_log
//       ${whereClause}
//       ORDER BY COALESCE(result_timestamp, created_at) DESC, id DESC
//       LIMIT $${index} OFFSET $${index + 1}
//     `;

//     const dataValues = [...values, pageSizeNum, offset];
//     const result = await db.query(dataQuery, dataValues);

//     res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//       pagination: {
//         page: pageNum,
//         pageSize: pageSizeNum,
//         totalCount,
//         totalPages: Math.ceil(totalCount / pageSizeNum),
//       },
//     });
//   } catch (error) {
  

//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch HECU Benjo Bolt report",
//       error: error.message,
//     });
//   }
// };



// code with pagiantion and export all functionality
const db = require("../db");

const booleanFields = [
  "scan_status",
  "gun_interlock_bypass",
  "maintenance_bypass",
  "cycle_complete",
  "pass_result",
  "fail_result",
  "final_cycle_complete",
];

const numberFields = [
  "gun_no",
  "count_value",
  "program_no",
  "result_value",
  "torque1",
  "torque2",
  "torque3",
  "torque4",
  "angle1",
  "angle2",
  "angle3",
  "angle4",
];

function parseBoolean(value) {
  if (value === undefined || value === null || value === "") return null;

  const text = String(value).toLowerCase();

  if (text === "true" || text === "1" || text === "yes") return true;
  if (text === "false" || text === "0" || text === "no") return false;

  return null;
}

function hasValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

exports.getHecuBenjoBoltReport = async (req, res) => {
  try {
    const {
  barcode,
  station_name,
  result_text,
  overall_status,
  startDate,
  endDate,
  page,
  pageSize,
  exportAll,
} = req.query;

const isExportAll =
  String(exportAll || "")
    .trim()
    .toLowerCase() === "true";

    // ---- Pagination params (validated / clamped) ----
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const pageSizeNum = Math.min(500, Math.max(1, parseInt(pageSize, 10) || 50));
    const offset = (pageNum - 1) * pageSizeNum;

    const where = [];
    const values = [];
    let index = 1;

    if (hasValue(barcode)) {
      where.push(`barcode ILIKE $${index}`);
      values.push(`%${barcode}%`);
      index++;
    }

    if (hasValue(station_name)) {
      where.push(`station_name ILIKE $${index}`);
      values.push(`%${station_name}%`);
      index++;
    }

    if (hasValue(result_text)) {
      where.push(`result_text ILIKE $${index}`);
      values.push(`%${result_text}%`);
      index++;
    }

    if (hasValue(overall_status)) {
      where.push(`overall_status ILIKE $${index}`);
      values.push(`%${overall_status}%`);
      index++;
    }

    numberFields.forEach((field) => {
      if (hasValue(req.query[field])) {
        where.push(`${field} = $${index}`);
        values.push(Number(req.query[field]));
        index++;
      }
    });

    booleanFields.forEach((field) => {
      const parsedValue = parseBoolean(req.query[field]);

      if (parsedValue !== null) {
        where.push(`${field} = $${index}`);
        values.push(parsedValue);
        index++;
      }
    });

    if (hasValue(startDate)) {
      where.push(`COALESCE(result_timestamp, created_at) >= $${index}`);
      values.push(startDate);
      index++;
    }

    if (hasValue(endDate)) {
      where.push(`COALESCE(result_timestamp, created_at) <= $${index}`);
      values.push(endDate);
      index++;
    }

    const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";

    // ---- 1) COUNT query (same filters) ----
    const countQuery = `
      SELECT COUNT(*) AS total
      FROM hecu_benjo_bolt_log
      ${whereClause}
    `;

    const countResult = await db.query(countQuery, values);
    const totalCount = parseInt(countResult.rows[0].total, 10);

    // ---- 2) DATA query (SELECT list + ORDER BY + LIMIT/OFFSET) ----
    let dataQuery = `
  SELECT
    id,
    barcode,
    station_name,
    gun_no,
    count_value,
    program_no,
    scan_status,
    gun_interlock_bypass,
    maintenance_bypass,
    cycle_complete,
    pass_result,
    fail_result,
    final_cycle_complete,
    result_value,
    result_text,
    overall_status,
    torque1,
    torque2,
    torque3,
    torque4,
    angle1,
    angle2,
    angle3,
    angle4,
    result_timestamp,
    created_at
  FROM hecu_benjo_bolt_log
  ${whereClause}

  ORDER BY
    COALESCE(
      result_timestamp,
      created_at
    ) DESC,
    id DESC
`;

let dataValues = [...values];

/* ==========================================
   NORMAL TABLE -> PAGINATED
   EXPORT -> ALL MATCHING RECORDS
========================================== */

if (!isExportAll) {
  dataQuery += `
    LIMIT $${index}
    OFFSET $${index + 1}
  `;

  dataValues.push(
    pageSizeNum,
    offset
  );
}

const result = await db.query(
  dataQuery,
  dataValues
);

    res.status(200).json({
  success: true,
  count: result.rows.length,
  data: result.rows,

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
  

    res.status(500).json({
      success: false,
      message: "Failed to fetch HECU Benjo Bolt report",
      error: error.message,
    });
  }
};
