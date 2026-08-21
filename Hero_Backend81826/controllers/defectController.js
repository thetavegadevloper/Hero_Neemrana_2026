// const db = require('../db')

// /* =========================================
//    CREATE DEFECT
// ========================================= */
// exports.createDefect = async (req, res) => {
//   try {
//     const { defect_code, description, category } = req.body

//     if (!defect_code || !description || !category) {
//       return res.status(400).json({
//         success: false,
//         message: 'defect_code, description, and category are required',
//       })
//     }

//     const existing = await db.query(
//       `SELECT defect_id FROM public.defect_master WHERE defect_code = $1`,
//       [defect_code]
//     )

//     if (existing.rows.length > 0) {
//       return res.status(409).json({
//         success: false,
//         message: 'Defect code already exists',
//       })
//     }

//     const result = await db.query(
//       `
//       INSERT INTO public.defect_master (defect_code, description, category)
//       VALUES ($1, $2, $3)
//       RETURNING *
//       `,
//       [defect_code, description, category]
//     )

//     return res.status(201).json({
//       success: true,
//       message: 'Defect created successfully',
//       data: result.rows[0],
//     })
//   } catch (error) {
//     console.error('Error creating defect:', error)
//     return res.status(500).json({
//       success: false,
//       message: 'Error creating defect',
//       error: error.message,
//     })
//   }
// }

// /* =========================================
//    GET ALL DEFECTS
// ========================================= */
// exports.getAllDefects = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT defect_id, defect_code, description, category, created_at
//       FROM public.defect_master
//       ORDER BY defect_id DESC
//     `)

//     return res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     })
//   } catch (error) {
//     console.error('Error fetching defects:', error)
//     return res.status(500).json({
//       success: false,
//       message: 'Error fetching defects',
//       error: error.message,
//     })
//   }
// }

// /* =========================================
//    GET DEFECT BY ID
// ========================================= */
// exports.getDefectById = async (req, res) => {
//   try {
//     const { id } = req.params

//     const result = await db.query(
//       `
//       SELECT defect_id, defect_code, description, category, created_at
//       FROM public.defect_master
//       WHERE defect_id = $1
//       `,
//       [id]
//     )

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: 'Defect not found',
//       })
//     }

//     return res.status(200).json({
//       success: true,
//       data: result.rows[0],
//     })
//   } catch (error) {
//     console.error('Error fetching defect by ID:', error)
//     return res.status(500).json({
//       success: false,
//       message: 'Error fetching defect',
//       error: error.message,
//     })
//   }
// }

// /* =========================================
//    GET DEFECT BY CODE
// ========================================= */
// exports.getDefectByCode = async (req, res) => {
//   try {
//     const { code } = req.params

//     const result = await db.query(
//       `
//       SELECT defect_id, defect_code, description, category, created_at
//       FROM public.defect_master
//       WHERE defect_code = $1
//       `,
//       [code]
//     )

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: 'Defect not found',
//       })
//     }

//     return res.status(200).json({
//       success: true,
//       data: result.rows[0],
//     })
//   } catch (error) {
//     console.error('Error fetching defect by code:', error)
//     return res.status(500).json({
//       success: false,
//       message: 'Error fetching defect by code',
//       error: error.message,
//     })
//   }
// }

// /* =========================================
//    UPDATE DEFECT
// ========================================= */
// exports.updateDefect = async (req, res) => {
//   try {
//     const { id } = req.params
//     const { defect_code, description, category } = req.body

//     const checkResult = await db.query(
//       `SELECT * FROM public.defect_master WHERE defect_id = $1`,
//       [id]
//     )

//     if (checkResult.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: 'Defect not found',
//       })
//     }

//     if (defect_code) {
//       const duplicateCheck = await db.query(
//         `
//         SELECT defect_id
//         FROM public.defect_master
//         WHERE defect_code = $1 AND defect_id <> $2
//         `,
//         [defect_code, id]
//       )

//       if (duplicateCheck.rows.length > 0) {
//         return res.status(409).json({
//           success: false,
//           message: 'Defect code already exists',
//         })
//       }
//     }

//     const updatedDefectCode = defect_code ?? checkResult.rows[0].defect_code
//     const updatedDescription = description ?? checkResult.rows[0].description
//     const updatedCategory = category ?? checkResult.rows[0].category

//     const result = await db.query(
//       `
//       UPDATE public.defect_master
//       SET defect_code = $1,
//           description = $2,
//           category = $3
//       WHERE defect_id = $4
//       RETURNING *
//       `,
//       [updatedDefectCode, updatedDescription, updatedCategory, id]
//     )

//     return res.status(200).json({
//       success: true,
//       message: 'Defect updated successfully',
//       data: result.rows[0],
//     })
//   } catch (error) {
//     console.error('Error updating defect:', error)
//     return res.status(500).json({
//       success: false,
//       message: 'Error updating defect',
//       error: error.message,
//     })
//   }
// }

// /* =========================================
//    DELETE DEFECT
// ========================================= */
// exports.deleteDefect = async (req, res) => {
//   try {
//     const { id } = req.params

//     const checkResult = await db.query(
//       `SELECT * FROM public.defect_master WHERE defect_id = $1`,
//       [id]
//     )

//     if (checkResult.rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: 'Defect not found',
//       })
//     }

//     await db.query(`DELETE FROM public.defect_master WHERE defect_id = $1`, [id])

//     return res.status(200).json({
//       success: true,
//       message: 'Defect deleted successfully',
//     })
//   } catch (error) {
//     console.error('Error deleting defect:', error)
//     return res.status(500).json({
//       success: false,
//       message: 'Error deleting defect',
//       error: error.message,
//     })
//   }
// }

// /* =========================================
//    SEARCH / FILTER DEFECTS
// ========================================= */
// exports.searchDefects = async (req, res) => {
//   try {
//     const { defect_code, category, description } = req.query

//     const conditions = []
//     const values = []

//     if (defect_code) {
//       values.push(`%${defect_code}%`)
//       conditions.push(`defect_code ILIKE $${values.length}`)
//     }

//     if (category) {
//       values.push(`%${category}%`)
//       conditions.push(`category ILIKE $${values.length}`)
//     }

//     if (description) {
//       values.push(`%${description}%`)
//       conditions.push(`description ILIKE $${values.length}`)
//     }

//     let query = `
//       SELECT defect_id, defect_code, description, category, created_at
//       FROM public.defect_master
//     `

//     if (conditions.length > 0) {
//       query += ` WHERE ${conditions.join(' AND ')}`
//     }

//     query += ` ORDER BY defect_id DESC`

//     const result = await db.query(query, values)

//     return res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     })
//   } catch (error) {
//     console.error('Error searching defects:', error)
//     return res.status(500).json({
//       success: false,
//       message: 'Error searching defects',
//       error: error.message,
//     })
//   }
// }

// exports.getDefectsByCategory = async (req, res) => {
//   try {
//     const { category } = req.params

//     const result = await db.query(
//       `
//       SELECT defect_id, defect_code, description, category, created_at
//       FROM public.defect_master
//       WHERE LOWER(category) = LOWER($1)
//       ORDER BY defect_id DESC
//       `,
//       [category]
//     )

//     return res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     })
//   } catch (error) {
//     console.error('Error fetching defects by category:', error)
//     return res.status(500).json({
//       success: false,
//       message: 'Error fetching defects by category',
//       error: error.message,
//     })
//   }
// }






const db = require('../db')

/* =========================================
   COMMON SELECT WITH LINE NAME
========================================= */
const DEFECT_SELECT = `
  SELECT
    d.defect_id,
    d.line_id,
    l.line_name,
    d.defect_code,
    d.description,
    d.category,
    d.created_at
  FROM public.defect_master d
  LEFT JOIN public.m_line l
    ON l.line_id = d.line_id
`

/* =========================================
   CREATE DEFECT
========================================= */
exports.createDefect = async (req, res) => {
  try {
    const { line_id, defect_code, description, category } = req.body

    if (!line_id || !defect_code || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'line_id, defect_code, description, and category are required',
      })
    }

    const lineCheck = await db.query(
      `SELECT line_id FROM public.m_line WHERE line_id = $1`,
      [line_id]
    )

    if (lineCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Selected line not found',
      })
    }

    const existing = await db.query(
      `
      SELECT defect_id
      FROM public.defect_master
      WHERE line_id = $1
        AND LOWER(defect_code) = LOWER($2)
      `,
      [line_id, defect_code]
    )

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Defect code already exists for this line',
      })
    }

    const result = await db.query(
      `
      INSERT INTO public.defect_master
      (
        line_id,
        defect_code,
        description,
        category
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [
        line_id,
        defect_code,
        description,
        category,
      ]
    )

    const savedId = result.rows[0].defect_id

    const finalResult = await db.query(
      `
      ${DEFECT_SELECT}
      WHERE d.defect_id = $1
      `,
      [savedId]
    )

    return res.status(201).json({
      success: true,
      message: 'Defect created successfully',
      data: finalResult.rows[0],
    })
  } catch (error) {
   
    return res.status(500).json({
      success: false,
      message: 'Error creating defect',
      error: error.message,
    })
  }
}

/* =========================================
   GET ALL DEFECTS
========================================= */
exports.getAllDefects = async (req, res) => {
  try {
    const result = await db.query(`
      ${DEFECT_SELECT}
      ORDER BY d.defect_id DESC
    `)

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    })
  } catch (error) {
   
    return res.status(500).json({
      success: false,
      message: 'Error fetching defects',
      error: error.message,
    })
  }
}

/* =========================================
   GET DEFECT BY ID
========================================= */
exports.getDefectById = async (req, res) => {
  try {
    const { id } = req.params

    const result = await db.query(
      `
      ${DEFECT_SELECT}
      WHERE d.defect_id = $1
      `,
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Defect not found',
      })
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    })
  } catch (error) {
   
    return res.status(500).json({
      success: false,
      message: 'Error fetching defect',
      error: error.message,
    })
  }
}

/* =========================================
   GET DEFECT BY CODE
   Optional query:
   /api/defects/code/D001?line_id=<line_id>
========================================= */
exports.getDefectByCode = async (req, res) => {
  try {
    const { code } = req.params
    const { line_id } = req.query

    const values = [code]

    let query = `
      ${DEFECT_SELECT}
      WHERE LOWER(d.defect_code) = LOWER($1)
    `

    if (line_id) {
      values.push(line_id)
      query += ` AND d.line_id = $${values.length}`
    }

    query += ` ORDER BY d.defect_id DESC`

    const result = await db.query(query, values)

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Defect not found',
      })
    }

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: line_id ? result.rows[0] : result.rows,
    })
  } catch (error) {
   
    return res.status(500).json({
      success: false,
      message: 'Error fetching defect by code',
      error: error.message,
    })
  }
}

/* =========================================
   UPDATE DEFECT
========================================= */
exports.updateDefect = async (req, res) => {
  try {
    const { id } = req.params
    const { line_id, defect_code, description, category } = req.body

    const checkResult = await db.query(
      `SELECT * FROM public.defect_master WHERE defect_id = $1`,
      [id]
    )

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Defect not found',
      })
    }

    const existingDefect = checkResult.rows[0]

    const updatedLineId = line_id ?? existingDefect.line_id
    const updatedDefectCode = defect_code ?? existingDefect.defect_code
    const updatedDescription = description ?? existingDefect.description
    const updatedCategory = category ?? existingDefect.category

    if (!updatedLineId || !updatedDefectCode || !updatedDescription || !updatedCategory) {
      return res.status(400).json({
        success: false,
        message: 'line_id, defect_code, description, and category are required',
      })
    }

    const lineCheck = await db.query(
      `SELECT line_id FROM public.m_line WHERE line_id = $1`,
      [updatedLineId]
    )

    if (lineCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Selected line not found',
      })
    }

    const duplicateCheck = await db.query(
      `
      SELECT defect_id
      FROM public.defect_master
      WHERE line_id = $1
        AND LOWER(defect_code) = LOWER($2)
        AND defect_id <> $3
      `,
      [updatedLineId, updatedDefectCode, id]
    )

    if (duplicateCheck.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Defect code already exists for this line',
      })
    }

    const result = await db.query(
      `
      UPDATE public.defect_master
      SET line_id = $1,
          defect_code = $2,
          description = $3,
          category = $4
      WHERE defect_id = $5
      RETURNING *
      `,
      [
        updatedLineId,
        updatedDefectCode,
        updatedDescription,
        updatedCategory,
        id,
      ]
    )

    const finalResult = await db.query(
      `
      ${DEFECT_SELECT}
      WHERE d.defect_id = $1
      `,
      [result.rows[0].defect_id]
    )

    return res.status(200).json({
      success: true,
      message: 'Defect updated successfully',
      data: finalResult.rows[0],
    })
  } catch (error) {
  
    return res.status(500).json({
      success: false,
      message: 'Error updating defect',
      error: error.message,
    })
  }
}

/* =========================================
   DELETE DEFECT
========================================= */
exports.deleteDefect = async (req, res) => {
  try {
    const { id } = req.params

    const checkResult = await db.query(
      `SELECT * FROM public.defect_master WHERE defect_id = $1`,
      [id]
    )

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Defect not found',
      })
    }

    await db.query(`DELETE FROM public.defect_master WHERE defect_id = $1`, [id])

    return res.status(200).json({
      success: true,
      message: 'Defect deleted successfully',
    })
  } catch (error) {
    
    return res.status(500).json({
      success: false,
      message: 'Error deleting defect',
      error: error.message,
    })
  }
}

/* =========================================
   SEARCH / FILTER DEFECTS
   Query params:
   line_id, defect_code, category, description
========================================= */
exports.searchDefects = async (req, res) => {
  try {
    const { line_id, defect_code, category, description } = req.query

    const conditions = []
    const values = []

    if (line_id) {
      values.push(line_id)
      conditions.push(`d.line_id = $${values.length}`)
    }

    if (defect_code) {
      values.push(`%${defect_code}%`)
      conditions.push(`d.defect_code ILIKE $${values.length}`)
    }

    if (category) {
      values.push(`%${category}%`)
      conditions.push(`d.category ILIKE $${values.length}`)
    }

    if (description) {
      values.push(`%${description}%`)
      conditions.push(`d.description ILIKE $${values.length}`)
    }

    let query = `
      ${DEFECT_SELECT}
    `

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`
    }

    query += ` ORDER BY d.defect_id DESC`

    const result = await db.query(query, values)

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    })
  } catch (error) {
  
    return res.status(500).json({
      success: false,
      message: 'Error searching defects',
      error: error.message,
    })
  }
}

/* =========================================
   GET DEFECTS BY CATEGORY
   Optional query:
   /api/defects/category/Visual?line_id=<line_id>
========================================= */
// exports.getDefectsByCategory = async (req, res) => {
//   try {
//     const { category } = req.params
//     const { line_id } = req.query

//     const values = [category]

//     let query = `
//       ${DEFECT_SELECT}
//       WHERE LOWER(d.category) = LOWER($1)
//     `

//     if (line_id) {
//       values.push(line_id)
//       query += ` AND d.line_id = $${values.length}`
//     }

//     query += ` ORDER BY d.defect_id DESC`

//     const result = await db.query(query, values)

//     return res.status(200).json({
//       success: true,
//       count: result.rows.length,
//       data: result.rows,
//     })
//   } catch (error) {
//     console.error('Error fetching defects by category:', error)
//     return res.status(500).json({
//       success: false,
//       message: 'Error fetching defects by category',
//       error: error.message,
//     })
//   }
// }

exports.getDefectsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { line_id } = req.query;

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "category is required",
      });
    }

    if (!line_id) {
      return res.status(400).json({
        success: false,
        message: "line_id is required",
      });
    }

    const query = `
      ${DEFECT_SELECT}
      WHERE LOWER(TRIM(d.category)) = LOWER(TRIM($1))
        AND d.line_id = $2
      ORDER BY d.defect_id DESC
    `;

    const values = [category, line_id];

    const result = await db.query(query, values);

    return res.status(200).json({
      success: true,
      category,
      line_id,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {


    return res.status(500).json({
      success: false,
      message: "Error fetching defects by category and line_id",
      error: error.message,
    });
  }
};