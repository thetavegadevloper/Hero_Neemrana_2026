// // controllers/pokayokeResultController.js
// const db = require("../db");

// /* ===============================
//    GET ALL POKAYOKE RESULTS
// ================================ */
// exports.getAllPokayokeResults = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT py_id, event_ts,
//              unit_id, route_step_id,
//              ok_tag_value, nok_tag_value,
//              result, raw_payload,
//              created_at
//       FROM public.t_pokayoke_result
//       ORDER BY created_at DESC
//     `);

//     res.json(result.rows);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching pokayoke results" });
//   }
// };


// /* ===============================
//    GET POKAYOKE RESULT BY ID
// ================================ */
// exports.getPokayokeResultById = async (req, res) => {
//   try {
//     const { py_id } = req.params;

//     const result = await db.query(
//       `SELECT py_id, event_ts,
//               unit_id, route_step_id,
//               ok_tag_value, nok_tag_value,
//               result, raw_payload,
//               created_at
//        FROM public.t_pokayoke_result
//        WHERE py_id = $1`,
//       [py_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Pokayoke result not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching pokayoke result" });
//   }
// };


// /* ===============================
//    CREATE POKAYOKE RESULT
//    FK CHECKS
// ================================ */
// exports.createPokayokeResult = async (req, res) => {
//   try {
//     const {
//       event_ts,
//       unit_id,
//       route_step_id,
//       ok_tag_value,
//       nok_tag_value,
//       result,
//       raw_payload
//     } = req.body;

//     // FK CHECK: unit_id
//     const unitCheck = await db.query(
//       `SELECT unit_id FROM public.t_unit WHERE unit_id = $1`,
//       [unit_id]
//     );
//     if (unitCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid unit_id" });
//     }

//     // FK CHECK: route_step_id
//     const routeStepCheck = await db.query(
//       `SELECT route_step_id FROM public.m_route_step WHERE route_step_id = $1`,
//       [route_step_id]
//     );
//     if (routeStepCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid route_step_id" });
//     }

//     const resultDb = await db.query(
//       `INSERT INTO public.t_pokayoke_result
//        (event_ts, unit_id, route_step_id,
//         ok_tag_value, nok_tag_value,
//         result, raw_payload)
//        VALUES ($1,$2,$3,$4,$5,$6,$7)
//        RETURNING *`,
//       [
//         event_ts,
//         unit_id,
//         route_step_id,
//         ok_tag_value,
//         nok_tag_value,
//         result,
//         raw_payload
//       ]
//     );

//     res.status(201).json(resultDb.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error creating pokayoke result" });
//   }
// };


// /* ===============================
//    DELETE POKAYOKE RESULT
// ================================ */
// exports.deletePokayokeResult = async (req, res) => {
//   try {
//     const { py_id } = req.params;

//     const result = await db.query(
//       `DELETE FROM public.t_pokayoke_result
//        WHERE py_id = $1
//        RETURNING *`,
//       [py_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Pokayoke result not found" });
//     }

//     res.json({ message: "Pokayoke result deleted successfully" });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error deleting pokayoke result" });
//   }
// };


// controllers/pokayokeResultController.js
// const db = require("../db");

// /* ===============================
//    GET ALL POKAYOKE RESULTS
// ================================ */
// exports.getAllPokayokeResults = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT py_id, event_ts,
//              unit_id, route_step_id,
//              ok_tag_value, nok_tag_value,
//              result, raw_payload,
//              vin_no,
//              created_at
//       FROM public.t_pokayoke_result
//       ORDER BY created_at DESC
//     `);

//     res.json(result.rows);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching pokayoke results" });
//   }
// };


// /* ===============================
//    GET POKAYOKE RESULT BY ID
// ================================ */
// exports.getPokayokeResultById = async (req, res) => {
//   try {
//     const { py_id } = req.params;

//     const result = await db.query(
//       `SELECT py_id, event_ts,
//               unit_id, route_step_id,
//               ok_tag_value, nok_tag_value,
//               result, raw_payload,
//               vin_no,
//               created_at
//        FROM public.t_pokayoke_result
//        WHERE py_id = $1`,
//       [py_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Pokayoke result not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching pokayoke result" });
//   }
// };


// /* ===============================
//    CREATE POKAYOKE RESULT
// ================================ */
// exports.createPokayokeResult = async (req, res) => {
//   try {
//     const {
//       event_ts,
//       unit_id,
//       route_step_id,
//       ok_tag_value,
//       nok_tag_value,
//       result,
//       raw_payload,
//       vin_no
//     } = req.body;

//     // FK CHECK: unit_id
//     const unitCheck = await db.query(
//       `SELECT unit_id FROM public.t_unit WHERE unit_id = $1`,
//       [unit_id]
//     );

//     if (unitCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid unit_id" });
//     }

//     // FK CHECK: route_step_id
//     const routeStepCheck = await db.query(
//       `SELECT route_step_id FROM public.m_route_step WHERE route_step_id = $1`,
//       [route_step_id]
//     );

//     if (routeStepCheck.rows.length === 0) {
//       return res.status(400).json({ message: "Invalid route_step_id" });
//     }

//     const resultDb = await db.query(
//       `INSERT INTO public.t_pokayoke_result
//        (
//          event_ts,
//          unit_id,
//          route_step_id,
//          ok_tag_value,
//          nok_tag_value,
//          result,
//          raw_payload,
//          vin_no
//        )
//        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
//        RETURNING *`,
//       [
//         event_ts,
//         unit_id,
//         route_step_id,
//         ok_tag_value,
//         nok_tag_value,
//         result,
//         raw_payload,
//         vin_no
//       ]
//     );

//     res.status(201).json(resultDb.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error creating pokayoke result" });
//   }
// };


// /* ===============================
//    DELETE POKAYOKE RESULT
// ================================ */
// exports.deletePokayokeResult = async (req, res) => {
//   try {
//     const { py_id } = req.params;

//     const result = await db.query(
//       `DELETE FROM public.t_pokayoke_result
//        WHERE py_id = $1
//        RETURNING *`,
//       [py_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Pokayoke result not found" });
//     }

//     res.json({ message: "Pokayoke result deleted successfully" });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error deleting pokayoke result" });
//   }
// };


const db = require("../db");

/* ===============================
   GET ALL POKAYOKE RESULTS
================================ */
exports.getAllPokayokeResults = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT py_id, event_ts,
             unit_id, route_step_id,
             ok_tag_value, nok_tag_value,
             result, raw_payload,
             vin_no,
             line_status,
             created_at
      FROM public.t_pokayoke_result
      ORDER BY created_at DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching pokayoke results" });
  }
};


/* ===============================
   GET POKAYOKE RESULT BY ID
================================ */
exports.getPokayokeResultById = async (req, res) => {
  try {
    const { py_id } = req.params;

    const result = await db.query(
      `SELECT py_id, event_ts,
              unit_id, route_step_id,
              ok_tag_value, nok_tag_value,
              result, raw_payload,
              vin_no,
              line_status,
              created_at
       FROM public.t_pokayoke_result
       WHERE py_id = $1`,
      [py_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Pokayoke result not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching pokayoke result" });
  }
};


/* ===============================
   CREATE POKAYOKE RESULT
================================ */
exports.createPokayokeResult = async (req, res) => {
  try {
    const {
      event_ts,
      unit_id,
      route_step_id,
      ok_tag_value,
      nok_tag_value,
      result,
      raw_payload,
      vin_no,
      line_status
    } = req.body;

    /* ===== FK CHECKS ===== */

    const [unitCheck, routeStepCheck] = await Promise.all([
      db.query(
        `SELECT unit_id FROM public.t_unit WHERE unit_id = $1`,
        [unit_id]
      ),
      db.query(
        `SELECT route_step_id FROM public.m_route_step WHERE route_step_id = $1`,
        [route_step_id]
      )
    ]);

    if (unitCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid unit_id" });
    }

    if (routeStepCheck.rows.length === 0) {
      return res.status(400).json({ message: "Invalid route_step_id" });
    }

    /* ===== INSERT ===== */

    const resultDb = await db.query(
      `INSERT INTO public.t_pokayoke_result
       (
         event_ts,
         unit_id,
         route_step_id,
         ok_tag_value,
         nok_tag_value,
         result,
         raw_payload,
         vin_no,
         line_status
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9)
       RETURNING *`,
      [
        event_ts,
        unit_id,
        route_step_id,
        ok_tag_value,
        nok_tag_value,
        result,
        JSON.stringify(raw_payload || {}),
        vin_no,
        line_status || "INTERLOCK"
      ]
    );

    res.status(201).json(resultDb.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating pokayoke result" });
  }
};


/* ===============================
   DELETE POKAYOKE RESULT
================================ */
exports.deletePokayokeResult = async (req, res) => {
  try {
    const { py_id } = req.params;

    const result = await db.query(
      `DELETE FROM public.t_pokayoke_result
       WHERE py_id = $1
       RETURNING *`,
      [py_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Pokayoke result not found" });
    }

    res.json({ message: "Pokayoke result deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting pokayoke result" });
  }
};