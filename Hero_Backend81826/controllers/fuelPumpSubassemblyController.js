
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

// function parseBoolean(value) {
//   if (value === undefined || value === null || value === "") return null;

//   const text = String(value).toLowerCase();

//   if (text === "true" || text === "1" || text === "yes") return true;
//   if (text === "false" || text === "0" || text === "no") return false;

//   return null;
// }

// exports.getFuelPumpSubassemblyReport = async (req, res) => {
//   try {
//     const {
//       barcode,
//       station_name,
//       program_no,
//       count_value,
//       result_value,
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

//     if (barcode) {
//       where.push(`barcode ILIKE $${index}`);
//       values.push(`%${barcode}%`);
//       index++;
//     }

//     if (station_name) {
//       where.push(`station_name ILIKE $${index}`);
//       values.push(`%${station_name}%`);
//       index++;
//     }

//     if (program_no) {
//       where.push(`program_no = $${index}`);
//       values.push(Number(program_no));
//       index++;
//     }

//     if (count_value) {
//       where.push(`count_value = $${index}`);
//       values.push(Number(count_value));
//       index++;
//     }

//     if (result_value) {
//       where.push(`result_value = $${index}`);
//       values.push(Number(result_value));
//       index++;
//     }

//     if (result_text) {
//       where.push(`result_text ILIKE $${index}`);
//       values.push(`%${result_text}%`);
//       index++;
//     }

//     if (overall_status) {
//       where.push(`overall_status ILIKE $${index}`);
//       values.push(`%${overall_status}%`);
//       index++;
//     }

//     booleanFields.forEach((field) => {
//       const parsedValue = parseBoolean(req.query[field]);

//       if (parsedValue !== null) {
//         where.push(`${field} = $${index}`);
//         values.push(parsedValue);
//         index++;
//       }
//     });

//     if (startDate) {
//       where.push(`COALESCE(result_timestamp, created_at) >= $${index}`);
//       values.push(startDate);
//       index++;
//     }

//     if (endDate) {
//       where.push(`COALESCE(result_timestamp, created_at) <= $${index}`);
//       values.push(endDate);
//       index++;
//     }

//     const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";

//     // ---- 1) COUNT query (same filters) ----
//     const countQuery = `
//       SELECT COUNT(*) AS total
//       FROM fuel_pump_subassembly_log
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
//         torque5,
//         torque6,
//         angle1,
//         angle2,
//         angle3,
//         angle4,
//         angle5,
//         angle6,
//         result_timestamp,
//         created_at
//       FROM fuel_pump_subassembly_log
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
//       message: "Failed to fetch fuel pump subassembly report",
//       error: error.message,
//     });
//   }
// };



// /*===============================================
//    CHECK FUEL PUMP TORQUEING STATUS BY BARCODE
//    Used in Part Scan Screen - Stage 2231
//    (Single-record lookup — not paginated)
// ===================================================== */
// exports.checkFuelPumpStatusByBarcode = async (req, res) => {
//   try {
//     const { barcode } = req.query;

//     if (!barcode || !String(barcode).trim()) {
//       return res.status(400).json({
//         success: false,
//         found: false,
//         result: "PENDING",
//         overall_status: "PENDING",
//         message: "Barcode is required",
//         data: null,
//       });
//     }

//     const scannedBarcode = String(barcode).trim();

//     const query = `
//       SELECT 
//         id,
//         barcode,
//         station_name,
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
//         torque5,
//         torque6,
//         angle1,
//         angle2,
//         angle3,
//         angle4,
//         angle5,
//         angle6,
//         result_timestamp,
//         created_at
//       FROM public.fuel_pump_subassembly_log
//       WHERE UPPER(TRIM(barcode)) = UPPER(TRIM($1))
//       ORDER BY
//         CASE
//           WHEN UPPER(TRIM(COALESCE(overall_status, result_text, ''))) IN ('OK', 'PASS') THEN 1
//           WHEN pass_result = true THEN 1
//           ELSE 0
//         END DESC,
//         COALESCE(result_timestamp, created_at) DESC,
//         id DESC
//       LIMIT 1
//     `;

//     // FIXED HERE: use db.query, not pool.query
//     const { rows } = await db.query(query, [scannedBarcode]);

//     if (rows.length === 0) {
//       return res.status(200).json({
//         success: true,
//         found: false,
//         result: "PENDING",
//         overall_status: "PENDING",
//         message: "FUEL PUMP TORQUEING DATA NOT FOUND",
//         data: null,
//       });
//     }

//     const data = rows[0];

//     const finalStatus = String(
//       data.overall_status ||
//         data.result_text ||
//         (data.pass_result === true ? "OK" : "") ||
//         (data.fail_result === true ? "NOK" : "") ||
//         ""
//     )
//       .trim()
//       .toUpperCase();

//     if (finalStatus === "OK" || finalStatus === "PASS") {
//       return res.status(200).json({
//         success: true,
//         found: true,
//         result: "OK",
//         overall_status: "OK",
//         message: "Fuel Pump Torqueing is OK",
//         data: {
//           ...data,
//           overall_status: "OK",
//         },
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       found: true,
//       result: "NOK",
//       overall_status: "NOK",
//       message: "Fuel Pump Torqueing is NOK",
//       data: {
//         ...data,
//         overall_status: finalStatus || "NOK",
//       },
//     });
//   } catch (err) {
  

//     return res.status(500).json({
//       success: false,
//       found: false,
//       result: "PENDING",
//       overall_status: "PENDING",
//       message: "Server error while checking Fuel Pump Torqueing status",
//       error: err.message,
//       data: null,
//     });
//   }
// };




// code with pagination and export all functionality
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

function parseBoolean(value) {
  if (value === undefined || value === null || value === "") return null;

  const text = String(value).toLowerCase();

  if (text === "true" || text === "1" || text === "yes") return true;
  if (text === "false" || text === "0" || text === "no") return false;

  return null;
}

exports.getFuelPumpSubassemblyReport = async (req, res) => {
  try {
    const {
  barcode,
  station_name,
  program_no,
  count_value,
  result_value,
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

    if (barcode) {
      where.push(`barcode ILIKE $${index}`);
      values.push(`%${barcode}%`);
      index++;
    }

    if (station_name) {
      where.push(`station_name ILIKE $${index}`);
      values.push(`%${station_name}%`);
      index++;
    }

    if (program_no) {
      where.push(`program_no = $${index}`);
      values.push(Number(program_no));
      index++;
    }

    if (count_value) {
      where.push(`count_value = $${index}`);
      values.push(Number(count_value));
      index++;
    }

    if (result_value) {
      where.push(`result_value = $${index}`);
      values.push(Number(result_value));
      index++;
    }

    if (result_text) {
      where.push(`result_text ILIKE $${index}`);
      values.push(`%${result_text}%`);
      index++;
    }

    if (overall_status) {
      where.push(`overall_status ILIKE $${index}`);
      values.push(`%${overall_status}%`);
      index++;
    }

    booleanFields.forEach((field) => {
      const parsedValue = parseBoolean(req.query[field]);

      if (parsedValue !== null) {
        where.push(`${field} = $${index}`);
        values.push(parsedValue);
        index++;
      }
    });

    if (startDate) {
      where.push(`COALESCE(result_timestamp, created_at) >= $${index}`);
      values.push(startDate);
      index++;
    }

    if (endDate) {
      where.push(`COALESCE(result_timestamp, created_at) <= $${index}`);
      values.push(endDate);
      index++;
    }

    const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";

    // ---- 1) COUNT query (same filters) ----
    const countQuery = `
      SELECT COUNT(*) AS total
      FROM fuel_pump_subassembly_log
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
    torque5, 
    torque6, 
    angle1, 
    angle2, 
    angle3, 
    angle4, 
    angle5, 
    angle6, 
    result_timestamp, 
    created_at 
  FROM fuel_pump_subassembly_log 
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

const result =
  await db.query(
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
        totalPages:
          Math.ceil(
            totalCount /
            pageSizeNum
          ),
      },

  totalCount,
});
  } catch (error) {
    

    res.status(500).json({
      success: false,
      message: "Failed to fetch fuel pump subassembly report",
      error: error.message,
    });
  }
};



/*===============================================
   CHECK FUEL PUMP TORQUEING STATUS BY BARCODE
   Used in Part Scan Screen - Stage 2231
   (Single-record lookup — not paginated)
===================================================== */
exports.checkFuelPumpStatusByBarcode = async (req, res) => {
  try {
    const { barcode } = req.query;

    if (!barcode || !String(barcode).trim()) {
      return res.status(400).json({
        success: false,
        found: false,
        result: "PENDING",
        overall_status: "PENDING",
        message: "Barcode is required",
        data: null,
      });
    }

    const scannedBarcode = String(barcode).trim();

    const query = `
      SELECT 
        id,
        barcode,
        station_name,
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
        torque5,
        torque6,
        angle1,
        angle2,
        angle3,
        angle4,
        angle5,
        angle6,
        result_timestamp,
        created_at
      FROM public.fuel_pump_subassembly_log
      WHERE UPPER(TRIM(barcode)) = UPPER(TRIM($1))
      ORDER BY
        CASE
          WHEN UPPER(TRIM(COALESCE(overall_status, result_text, ''))) IN ('OK', 'PASS') THEN 1
          WHEN pass_result = true THEN 1
          ELSE 0
        END DESC,
        COALESCE(result_timestamp, created_at) DESC,
        id DESC
      LIMIT 1
    `;

    // FIXED HERE: use db.query, not pool.query
    const { rows } = await db.query(query, [scannedBarcode]);

    if (rows.length === 0) {
      return res.status(200).json({
        success: true,
        found: false,
        result: "PENDING",
        overall_status: "PENDING",
        message: "FUEL PUMP TORQUEING DATA NOT FOUND",
        data: null,
      });
    }

    const data = rows[0];

    const finalStatus = String(
      data.overall_status ||
        data.result_text ||
        (data.pass_result === true ? "OK" : "") ||
        (data.fail_result === true ? "NOK" : "") ||
        ""
    )
      .trim()
      .toUpperCase();

    if (finalStatus === "OK" || finalStatus === "PASS") {
      return res.status(200).json({
        success: true,
        found: true,
        result: "OK",
        overall_status: "OK",
        message: "Fuel Pump Torqueing is OK",
        data: {
          ...data,
          overall_status: "OK",
        },
      });
    }

    return res.status(200).json({
      success: true,
      found: true,
      result: "NOK",
      overall_status: "NOK",
      message: "Fuel Pump Torqueing is NOK",
      data: {
        ...data,
        overall_status: finalStatus || "NOK",
      },
    });
  } catch (err) {
  

    return res.status(500).json({
      success: false,
      found: false,
      result: "PENDING",
      overall_status: "PENDING",
      message: "Server error while checking Fuel Pump Torqueing status",
      error: err.message,
      data: null,
    });
  }
};
