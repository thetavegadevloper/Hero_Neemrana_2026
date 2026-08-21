
// // const db = require("../db");
// const pool = require("../db");

// /* =========================================================
//    GET STIFFNESS TESTING REPORT WITH FILTERS — NOW PAGINATED
//    Filters:
//    - fromDate
//    - toDate
//    - barcode
//    - resultText OK/NOK
//    Pagination:
//    - page (default 1)
//    - pageSize (default 50, max 500)
// ========================================================= */
// exports.getStiffnessTestingReport = async (req, res) => {
//   try {
//     const { fromDate, toDate, barcode, resultText, page, pageSize } = req.query;

//     // ---- Pagination params (validated / clamped) ----
//     const pageNum = Math.max(1, parseInt(page, 10) || 1);
//     const pageSizeNum = Math.min(500, Math.max(1, parseInt(pageSize, 10) || 50));
//     const offset = (pageNum - 1) * pageSizeNum;

//     const fromTable = `FROM public.stiffness_testing_log WHERE 1 = 1`;

//     const values = [];
//     let index = 1;
//     let whereClause = "";

//     if (fromDate) {
//       whereClause += ` AND DATE(COALESCE(result_timestamp, created_at)) >= $${index}`;
//       values.push(fromDate);
//       index++;
//     }

//     if (toDate) {
//       whereClause += ` AND DATE(COALESCE(result_timestamp, created_at)) <= $${index}`;
//       values.push(toDate);
//       index++;
//     }

//     if (barcode) {
//       whereClause += ` AND barcode ILIKE $${index}`;
//       values.push(`%${barcode}%`);
//       index++;
//     }

//     if (resultText && resultText !== "ALL") {
//       whereClause += ` AND UPPER(result_text) = UPPER($${index})`;
//       values.push(resultText);
//       index++;
//     }

//     // ---- 1) COUNT query (same filters) ----
//     const countQuery = `SELECT COUNT(*) AS total ${fromTable} ${whereClause}`;
//     const countResult = await pool.query(countQuery, values);
//     const totalCount = parseInt(countResult.rows[0].total, 10);

//     // ---- 2) DATA query (SELECT list + ORDER BY + LIMIT/OFFSET) ----
//     const dataQuery = `
//       SELECT
//         id,
//         barcode,
//         station_no,
//         load1,
//         load2,
//         load3,
//         travel1,
//         travel2,
//         travel3,
//         result_value,
//         result_text,
//         result_timestamp,
//         created_at
//       ${fromTable}
//       ${whereClause}
//       ORDER BY COALESCE(result_timestamp, created_at) DESC
//       LIMIT $${index} OFFSET $${index + 1}
//     `;

//     const dataValues = [...values, pageSizeNum, offset];
//     const result = await pool.query(dataQuery, dataValues);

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
//     console.error("Error fetching stiffness testing report:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error fetching stiffness testing report",
//       error: error.message,
//     });
//   }
// };

// /* =========================================================
//    GET STIFFNESS TESTING RECORD BY ID
// ========================================================= */
// exports.getStiffnessTestingById = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const result = await pool.query(
//       `
//       SELECT
//         id,
//         barcode,
//         station_no,
//         load1,
//         load2,
//         load3,
//         travel1,
//         travel2,
//         travel3,
//         result_value,
//         result_text,
//         result_timestamp,
//         created_at
//       FROM public.stiffness_testing_log
//       WHERE id = $1
//       `,
//       [id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Stiffness testing record not found",
//       });
//     }

//     res.status(200).json({
//       success: true,
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Error fetching stiffness testing record:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error fetching stiffness testing record",
//       error: error.message,
//     });
//   }
// };

// /* =========================================================
//    CREATE STIFFNESS TESTING RECORD
//    Optional: useful if you want to save data from C# / API
// ========================================================= */
// exports.createStiffnessTestingLog = async (req, res) => {
//   try {
//     const {
//       barcode,
//       station_no,
//       load1,
//       load2,
//       load3,
//       travel1,
//       travel2,
//       travel3,
//       result_value,
//       result_text,
//       result_timestamp,
//     } = req.body;

//     if (station_no === undefined || station_no === null || station_no === "") {
//       return res.status(400).json({
//         success: false,
//         message: "station_no is required",
//       });
//     }

//     const result = await pool.query(
//       `
//       INSERT INTO public.stiffness_testing_log
//       (
//         barcode,
//         station_no,
//         load1,
//         load2,
//         load3,
//         travel1,
//         travel2,
//         travel3,
//         result_value,
//         result_text,
//         result_timestamp
//       )
//       VALUES
//       ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,COALESCE($11, NOW()))
//       RETURNING *
//       `,
//       [
//         barcode ?? null,
//         station_no,
//         load1 ?? null,
//         load2 ?? null,
//         load3 ?? null,
//         travel1 ?? null,
//         travel2 ?? null,
//         travel3 ?? null,
//         result_value ?? null,
//         result_text ?? null,
//         result_timestamp ?? null,
//       ]
//     );

//     res.status(201).json({
//       success: true,
//       message: "Stiffness testing log created successfully",
//       data: result.rows[0],
//     });
//   } catch (error) {
//     console.error("Error creating stiffness testing log:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error creating stiffness testing log",
//       error: error.message,
//     });
//   }
// };

// /* =========================================================
//    DELETE RECORD
// ========================================================= */
// exports.deleteStiffnessTestingLog = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const result = await pool.query(
//       `
//       DELETE FROM public.stiffness_testing_log
//       WHERE id = $1
//       RETURNING *
//       `,
//       [id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Stiffness testing record not found",
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: "Stiffness testing record deleted successfully",
//     });
//   } catch (error) {
//     console.error("Error deleting stiffness testing record:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error deleting stiffness testing record",
//       error: error.message,
//     });
//   }
// };




// code with pagination + export all functionality 



// const db = require("../db");
const pool = require("../db");

/* =========================================================
   GET STIFFNESS TESTING REPORT WITH FILTERS — NOW PAGINATED
   Filters:
   - fromDate
   - toDate
   - barcode
   - resultText OK/NOK
   Pagination:
   - page (default 1)
   - pageSize (default 50, max 500)
========================================================= */
exports.getStiffnessTestingReport = async (req, res) => {
  try {
    const {
  fromDate,
  toDate,
  barcode,
  resultText,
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

    const fromTable = `FROM public.stiffness_testing_log WHERE 1 = 1`;

    const values = [];
    let index = 1;
    let whereClause = "";

    if (fromDate) {
      whereClause += ` AND DATE(COALESCE(result_timestamp, created_at)) >= $${index}`;
      values.push(fromDate);
      index++;
    }

    if (toDate) {
      whereClause += ` AND DATE(COALESCE(result_timestamp, created_at)) <= $${index}`;
      values.push(toDate);
      index++;
    }

    if (barcode) {
      whereClause += ` AND barcode ILIKE $${index}`;
      values.push(`%${barcode}%`);
      index++;
    }

    if (resultText && resultText !== "ALL") {
      whereClause += ` AND UPPER(result_text) = UPPER($${index})`;
      values.push(resultText);
      index++;
    }

    // ---- 1) COUNT query (same filters) ----
    const countQuery = `SELECT COUNT(*) AS total ${fromTable} ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const totalCount = parseInt(countResult.rows[0].total, 10);

    // ---- 2) DATA query (SELECT list + ORDER BY + LIMIT/OFFSET) ----
    let dataQuery = `
  SELECT
    id,
    barcode,
    station_no,
    load1,
    load2,
    load3,
    travel1,
    travel2,
    travel3,
    result_value,
    result_text,
    result_timestamp,
    created_at
  ${fromTable}
  ${whereClause}

  ORDER BY
    COALESCE(
      result_timestamp,
      created_at
    ) DESC
`;

let dataValues = [...values];

/* ==========================================
   NORMAL TABLE -> PAGINATED
   EXPORT -> ALL MATCHING DATA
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
  await pool.query(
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
    console.error("Error fetching stiffness testing report:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching stiffness testing report",
      error: error.message,
    });
  }
};

/* =========================================================
   GET STIFFNESS TESTING RECORD BY ID
========================================================= */
exports.getStiffnessTestingById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      SELECT
        id,
        barcode,
        station_no,
        load1,
        load2,
        load3,
        travel1,
        travel2,
        travel3,
        result_value,
        result_text,
        result_timestamp,
        created_at
      FROM public.stiffness_testing_log
      WHERE id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Stiffness testing record not found",
      });
    }

    res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error fetching stiffness testing record:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching stiffness testing record",
      error: error.message,
    });
  }
};

/* =========================================================
   CREATE STIFFNESS TESTING RECORD
   Optional: useful if you want to save data from C# / API
========================================================= */
exports.createStiffnessTestingLog = async (req, res) => {
  try {
    const {
      barcode,
      station_no,
      load1,
      load2,
      load3,
      travel1,
      travel2,
      travel3,
      result_value,
      result_text,
      result_timestamp,
    } = req.body;

    if (station_no === undefined || station_no === null || station_no === "") {
      return res.status(400).json({
        success: false,
        message: "station_no is required",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO public.stiffness_testing_log
      (
        barcode,
        station_no,
        load1,
        load2,
        load3,
        travel1,
        travel2,
        travel3,
        result_value,
        result_text,
        result_timestamp
      )
      VALUES
      ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,COALESCE($11, NOW()))
      RETURNING *
      `,
      [
        barcode ?? null,
        station_no,
        load1 ?? null,
        load2 ?? null,
        load3 ?? null,
        travel1 ?? null,
        travel2 ?? null,
        travel3 ?? null,
        result_value ?? null,
        result_text ?? null,
        result_timestamp ?? null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Stiffness testing log created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error creating stiffness testing log:", error);
    res.status(500).json({
      success: false,
      message: "Error creating stiffness testing log",
      error: error.message,
    });
  }
};

/* =========================================================
   DELETE RECORD
========================================================= */
exports.deleteStiffnessTestingLog = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `
      DELETE FROM public.stiffness_testing_log
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Stiffness testing record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Stiffness testing record deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting stiffness testing record:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting stiffness testing record",
      error: error.message,
    });
  }
};
