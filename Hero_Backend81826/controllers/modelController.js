// // controllers/modelController.js
// const db = require("../db");

// /* ===============================
//    GET ALL MODELS
// ================================ */
// exports.getAllModels = async (req, res) => {
//   try {
//     const result = await db.query(`
//       SELECT model_id, model_code, model_name, family,
//              is_active, created_at
//       FROM public.m_model
//       ORDER BY created_at DESC
//     `);

//     res.json(result.rows);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching models" });
//   }
// };


// /* ===============================
//    GET MODEL BY ID
// ================================ */
// exports.getModelById = async (req, res) => {
//   try {
//     const { model_id } = req.params;

//     const result = await db.query(
//       `SELECT model_id, model_code, model_name, family,
//               is_active, created_at
//        FROM public.m_model
//        WHERE model_id = $1`,
//       [model_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Model not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error fetching model" });
//   }
// };


// /* ===============================
//    CREATE MODEL
// ================================ */
// exports.createModel = async (req, res) => {
//   try {
//     const { model_code, model_name, family } = req.body;

//     const result = await db.query(
//       `INSERT INTO public.m_model
//        (model_code, model_name, family)
//        VALUES ($1, $2, $3)
//        RETURNING *`,
//       [model_code, model_name, family]
//     );

//     res.status(201).json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error creating model" });
//   }
// };


// /* ===============================
//    UPDATE MODEL
// ================================ */
// exports.updateModel = async (req, res) => {
//   try {
//     const { model_id } = req.params;
//     const { model_code, model_name, family, is_active } = req.body;

//     const result = await db.query(
//       `UPDATE public.m_model
//        SET model_code = $1,
//            model_name = $2,
//            family = $3,
//            is_active = $4
//        WHERE model_id = $5
//        RETURNING *`,
//       [model_code, model_name, family, is_active, model_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Model not found" });
//     }

//     res.json(result.rows[0]);

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error updating model" });
//   }
// };


// /* ===============================
//    DELETE MODEL
// ================================ */
// exports.deleteModel = async (req, res) => {
//   try {
//     const { model_id } = req.params;

//     const result = await db.query(
//       `DELETE FROM public.m_model
//        WHERE model_id = $1
//        RETURNING *`,
//       [model_id]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: "Model not found" });
//     }

//     res.json({ message: "Model deleted successfully" });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Error deleting model" });
//   }
// };







// controllers/modelController.js
const pool = require("../db");

/* ===============================
   GET ALL MODELS
================================ */
exports.getAllModels = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT model_id, model_code, model_name, family,
             is_active, created_at
      FROM public.m_model
      ORDER BY created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {

    res.status(500).json({ message: "Error fetching models" });
  }
};

/* ===============================
   GET MODEL BY ID
================================ */
exports.getModelById = async (req, res) => {
  try {
    const { model_id } = req.params;

    const result = await pool.query(
      `SELECT model_id, model_code, model_name, family,
              is_active, created_at
       FROM public.m_model
       WHERE model_id = $1`,
      [model_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Model not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
   
    res.status(500).json({ message: "Error fetching model" });
  }
};

/* ===============================
   CLONE MODEL - MAIN FUNCTION FOR ADDING MODELS
================================ */
exports.createCloneModel = async (req, res) => {
  try {
    const { source_model_id, new_model_code, new_model_name, family, is_active } = req.body;

  

    // Validate input
    if (!new_model_code || !new_model_name) {
      return res.status(400).json({
        success: false,
        message: "new_model_code and new_model_name are required"
      });
    }

    // Check if source_model_id is provided
    const hasSource = source_model_id && source_model_id.trim() !== '';

    // 1. Check if new model code already exists
    const duplicateCheck = await pool.query(
      `SELECT model_id FROM public.m_model WHERE model_code = $1`,
      [new_model_code]
    );

    if (duplicateCheck.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Model code '${new_model_code}' already exists`
      });
    }

   

    // 2. Create new model with is_active
    const activeStatus = is_active !== undefined ? is_active : true;
    const newModelResult = await pool.query(
      `INSERT INTO public.m_model (model_code, model_name, family, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING model_id, model_code, model_name, family, is_active, created_at`,
      [new_model_code, new_model_name, family || null, activeStatus]
    );

    const newModel = newModelResult.rows[0];
    const newModelId = newModel.model_id;
    

    // If NO source model selected, just return the new model
    if (!hasSource) {
      
      return res.status(201).json({
        success: true,
        message: `Model '${new_model_name}' added successfully`,
        data: {
          model: newModel,
          summary: {
            routes_count: 0,
            route_steps_count: 0,
            recipes_count: 0,
            process_count: 0,
            partscan_count: 0,
            part_requirements_count: 0
          }
        }
      });
    }

    // 3. Check if source model exists
    const sourceModelCheck = await pool.query(
      `SELECT model_id, model_name, model_code FROM public.m_model WHERE model_id = $1`,
      [source_model_id]
    );

    if (sourceModelCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Source model not found"
      });
    }

  

    // 4. Get source routes
    const sourceRoutes = await pool.query(
      `SELECT route_id, route_version, is_active 
       FROM public.m_route 
       WHERE model_id = $1`,
      [source_model_id]
    );

  

    // 5. Clone ROUTES
    const routeMapping = {};
    for (const route of sourceRoutes.rows) {
      const newRouteResult = await pool.query(
        `INSERT INTO public.m_route (model_id, route_version, is_active)
         VALUES ($1, $2, $3)
         RETURNING route_id`,
        [newModelId, route.route_version, route.is_active]
      );
      routeMapping[route.route_id] = newRouteResult.rows[0].route_id;
    
    }

    // 6. Clone ROUTE STEPS
    let stepsCloned = 0;
    for (const [sourceRouteId, newRouteId] of Object.entries(routeMapping)) {
      const sourceSteps = await pool.query(
        `SELECT stage_id, operation_id, seq_no, mandatory, allow_bypass, allow_repeat, max_retries
         FROM public.m_route_step
         WHERE route_id = $1
         ORDER BY seq_no`,
        [sourceRouteId]
      );


      for (const step of sourceSteps.rows) {
        await pool.query(
          `INSERT INTO public.m_route_step 
           (route_id, stage_id, operation_id, seq_no, mandatory, allow_bypass, allow_repeat, max_retries)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            newRouteId,
            step.stage_id,
            step.operation_id,
            step.seq_no,
            step.mandatory,
            step.allow_bypass,
            step.allow_repeat,
            step.max_retries
          ]
        );
        stepsCloned++;
      }
    }
  

    // 7. Get new route steps for mapping
    const newRouteSteps = await pool.query(
      `SELECT rs.route_step_id, rs.route_id, rs.seq_no, rs.stage_id, rs.operation_id
       FROM public.m_route_step rs
       JOIN public.m_route r ON rs.route_id = r.route_id
       WHERE r.model_id = $1`,
      [newModelId]
    );

    const sourceRouteSteps = await pool.query(
      `SELECT rs.route_step_id, rs.route_id, rs.seq_no, rs.stage_id, rs.operation_id
       FROM public.m_route_step rs
       JOIN public.m_route r ON rs.route_id = r.route_id
       WHERE r.model_id = $1`,
      [source_model_id]
    );

    // Create mapping for route steps
    const stepMapping = {};
    for (const newStep of newRouteSteps.rows) {
      let sourceRouteId = null;
      for (const [srcId, newId] of Object.entries(routeMapping)) {
        if (newId === newStep.route_id) {
          sourceRouteId = srcId;
          break;
        }
      }
      
      if (sourceRouteId) {
        const sourceStep = sourceRouteSteps.rows.find(
          s => s.route_id === sourceRouteId && 
               s.seq_no === newStep.seq_no &&
               s.stage_id === newStep.stage_id &&
               s.operation_id === newStep.operation_id
        );
        if (sourceStep) {
          stepMapping[sourceStep.route_step_id] = newStep.route_step_id;
        }
      }
    }
   

    // 8. Clone RECIPES
    const recipeMapping = {};
    let recipesCloned = 0;

    for (const [sourceStepId, newStepId] of Object.entries(stepMapping)) {
      const sourceRecipes = await pool.query(
        `SELECT recipe_name, is_active
         FROM public.m_recipe
         WHERE route_step_id = $1`,
        [sourceStepId]
      );

      for (const recipe of sourceRecipes.rows) {
        const newRecipeResult = await pool.query(
          `INSERT INTO public.m_recipe (route_step_id, recipe_name, is_active)
           VALUES ($1, $2, $3)
           RETURNING recipe_id`,
          [newStepId, recipe.recipe_name, recipe.is_active]
        );
        
        const newRecipeId = newRecipeResult.rows[0].recipe_id;
        
        const sourceRecipeIdResult = await pool.query(
          `SELECT recipe_id FROM public.m_recipe 
           WHERE route_step_id = $1 AND recipe_name = $2`,
          [sourceStepId, recipe.recipe_name]
        );
        
        if (sourceRecipeIdResult.rows.length > 0) {
          const sourceRecipeId = sourceRecipeIdResult.rows[0].recipe_id;
          recipeMapping[sourceRecipeId] = newRecipeId;
          recipesCloned++;
        
        }
      }
    }
  

    // 9. Clone RECIPE PROCESS
    let processCloned = 0;
    for (const [sourceRecipeId, newRecipeId] of Object.entries(recipeMapping)) {
      const sourceProcess = await pool.query(
        `SELECT tool_id, program_id, set_torque, set_angle, set_pressure, 
                set_leak_limit, lsl, usl, unit, tightening_cnt
         FROM public.m_recipe_process
         WHERE recipe_id = $1`,
        [sourceRecipeId]
      );

      for (const process of sourceProcess.rows) {
        await pool.query(
          `INSERT INTO public.m_recipe_process 
           (recipe_id, tool_id, program_id, set_torque, set_angle, set_pressure, 
            set_leak_limit, lsl, usl, unit, tightening_cnt)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            newRecipeId,
            process.tool_id,
            process.program_id,
            process.set_torque,
            process.set_angle,
            process.set_pressure,
            process.set_leak_limit,
            process.lsl,
            process.usl,
            process.unit,
            process.tightening_cnt
          ]
        );
        processCloned++;
      }
    }
   

    // 10. Clone RECIPE PARTSCAN
    let partscanCloned = 0;
    for (const [sourceRecipeId, newRecipeId] of Object.entries(recipeMapping)) {
      const sourcePartscan = await pool.query(
        `SELECT enforce_all_parts, allow_manual_entry, allow_supervisor_override
         FROM public.m_recipe_partscan
         WHERE recipe_id = $1`,
        [sourceRecipeId]
      );

      for (const partscan of sourcePartscan.rows) {
        await pool.query(
          `INSERT INTO public.m_recipe_partscan 
           (recipe_id, enforce_all_parts, allow_manual_entry, allow_supervisor_override)
           VALUES ($1, $2, $3, $4)`,
          [
            newRecipeId,
            partscan.enforce_all_parts,
            partscan.allow_manual_entry,
            partscan.allow_supervisor_override
          ]
        );
        partscanCloned++;
      }
    }
    

    // 11. Clone ROUTE PART REQUIREMENTS - FIXED
    let partRequirementsCloned = 0;
    for (const [sourceStepId, newStepId] of Object.entries(stepMapping)) {
      // Check if source has part requirements
      const sourcePartRequirements = await pool.query(
        `SELECT part_id, qty_required, scan_policy, mandatory
         FROM public.m_route_part_requirement
         WHERE route_step_id = $1`,
        [sourceStepId]
      );

 

      for (const req of sourcePartRequirements.rows) {
        try {
          await pool.query(
            `INSERT INTO public.m_route_part_requirement 
             (route_step_id, part_id, qty_required, scan_policy, mandatory)
             VALUES ($1, $2, $3, $4, $5)`,
            [
              newStepId,
              req.part_id,
              req.qty_required || 1,
              req.scan_policy || 'EACH_PART',
              req.mandatory !== undefined ? req.mandatory : true
            ]
          );
          partRequirementsCloned++;
        
        } catch (err) {
      
          // Continue with next requirement even if one fails
        }
      }
    }
   

    // 12. Get summary
    const summary = await pool.query(
      `SELECT 
        (SELECT COUNT(*) FROM public.m_route WHERE model_id = $1) as routes_count,
        (SELECT COUNT(*) FROM public.m_route_step rs 
         JOIN public.m_route r ON rs.route_id = r.route_id 
         WHERE r.model_id = $1) as route_steps_count,
        (SELECT COUNT(*) FROM public.m_recipe rcp 
         JOIN public.m_route_step rs ON rcp.route_step_id = rs.route_step_id
         JOIN public.m_route r ON rs.route_id = r.route_id 
         WHERE r.model_id = $1) as recipes_count,
        (SELECT COUNT(*) FROM public.m_recipe_process rp 
         JOIN public.m_recipe rcp ON rp.recipe_id = rcp.recipe_id
         JOIN public.m_route_step rs ON rcp.route_step_id = rs.route_step_id
         JOIN public.m_route r ON rs.route_id = r.route_id 
         WHERE r.model_id = $1) as process_count,
        (SELECT COUNT(*) FROM public.m_recipe_partscan rps 
         JOIN public.m_recipe rcp ON rps.recipe_id = rcp.recipe_id
         JOIN public.m_route_step rs ON rcp.route_step_id = rs.route_step_id
         JOIN public.m_route r ON rs.route_id = r.route_id 
         WHERE r.model_id = $1) as partscan_count,
        (SELECT COUNT(*) FROM public.m_route_part_requirement rpr 
         JOIN public.m_route_step rs ON rpr.route_step_id = rs.route_step_id
         JOIN public.m_route r ON rs.route_id = r.route_id 
         WHERE r.model_id = $1) as part_requirements_count
      `,
      [newModelId]
    );

  

    res.status(201).json({
      success: true,
      message: `Model '${new_model_name}' added successfully with data cloned from '${sourceModelCheck.rows[0].model_name}'`,
      data: {
        model: newModel,
        summary: summary.rows[0]
      }
    });

  } catch (error) {
   
    
    res.status(500).json({
      success: false,
      message: "Error adding model",
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

/* ===============================
   UPDATE MODEL
================================ */
exports.updateModel = async (req, res) => {
  try {
    const { model_id } = req.params;
    const { model_code, model_name, family, is_active } = req.body;

    const result = await pool.query(
      `UPDATE public.m_model
       SET model_code = $1,
           model_name = $2,
           family = $3,
           is_active = $4
       WHERE model_id = $5
       RETURNING *`,
      [model_code, model_name, family, is_active, model_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Model not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    
    res.status(500).json({ message: "Error updating model" });
  }
};

/* ===============================
   DELETE MODEL
================================ */
exports.deleteModel = async (req, res) => {
  try {
    const { model_id } = req.params;

    const result = await pool.query(
      `DELETE FROM public.m_model
       WHERE model_id = $1
       RETURNING *`,
      [model_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Model not found" });
    }

    res.json({ message: "Model deleted successfully" });

  } catch (error) {
  
    res.status(500).json({ message: "Error deleting model" });
  }
};

/* ===============================
   GET MODEL COMPLETE DATA
================================ */
exports.getModelCompleteData = async (req, res) => {
  try {
    const { model_id } = req.params;
    const { unit_limit = 50 } = req.query;

    // 1. Get MAIN MODEL information
    const modelQuery = `
      SELECT 
        model_id,
        model_code,
        model_name,
        family,
        is_active,
        created_at
      FROM public.m_model
      WHERE model_id = $1
    `;
    
    const modelResult = await pool.query(modelQuery, [model_id]);
    
    if (modelResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Model not found'
      });
    }

    // 2. Get ROUTES with STEPS, STAGES, OPERATIONS and PART REQUIREMENTS
    const routesQuery = `
      SELECT 
        r.route_id,
        r.route_version,
        r.is_active,
        r.created_at as route_created_at,
        COALESCE(
          json_agg(
            json_build_object(
              'route_step_id', rs.route_step_id,
              'seq_no', rs.seq_no,
              'mandatory', rs.mandatory,
              'allow_bypass', rs.allow_bypass,
              'allow_repeat', rs.allow_repeat,
              'max_retries', rs.max_retries,
              'stage', json_build_object(
                'stage_id', s.stage_id,
                'stage_code', s.stage_code,
                'stage_name', s.stage_name,
                'stage_type', s.stage_type,
                'stage_no', s.stage_no
              ),
              'operation', json_build_object(
                'operation_id', o.operation_id,
                'operation_code', o.operation_code,
                'operation_name', o.operation_name
              ),
              'part_requirements', COALESCE(
                (
                  SELECT json_agg(
                    json_build_object(
                      'req_id', rpr.req_id,
                      'part_id', rpr.part_id,
                      'qty_required', rpr.qty_required,
                      'scan_policy', rpr.scan_policy,
                      'mandatory', rpr.mandatory
                    )
                  )
                  FROM public.m_route_part_requirement rpr
                  WHERE rpr.route_step_id = rs.route_step_id
                ),
                '[]'
              )
            )
            ORDER BY rs.seq_no
          ) FILTER (WHERE rs.route_step_id IS NOT NULL),
          '[]'
        ) as steps
      FROM public.m_route r
      LEFT JOIN public.m_route_step rs ON rs.route_id = r.route_id
      LEFT JOIN public.m_stage s ON rs.stage_id = s.stage_id
      LEFT JOIN public.m_operation o ON rs.operation_id = o.operation_id
      WHERE r.model_id = $1
      GROUP BY r.route_id, r.route_version, r.is_active, r.created_at
      ORDER BY r.route_version DESC
    `;
    
    const routesResult = await pool.query(routesQuery, [model_id]);

    // 3. Get RECIPES with PROCESS and PARTSCAN configs
    const recipesQuery = `
      SELECT 
        rcp.recipe_id,
        rcp.recipe_name,
        rcp.is_active,
        rcp.created_at,
        rs.seq_no,
        s.stage_code,
        s.stage_name,
        o.operation_code,
        o.operation_name,
        json_build_object(
          'tool_id', rp.tool_id,
          'program_id', rp.program_id,
          'set_torque', rp.set_torque,
          'set_angle', rp.set_angle,
          'set_pressure', rp.set_pressure,
          'set_leak_limit', rp.set_leak_limit,
          'lsl', rp.lsl,
          'usl', rp.usl,
          'unit', rp.unit,
          'tightening_cnt', rp.tightening_cnt
        ) as process_config,
        json_build_object(
          'enforce_all_parts', rps.enforce_all_parts,
          'allow_manual_entry', rps.allow_manual_entry,
          'allow_supervisor_override', rps.allow_supervisor_override
        ) as partscan_config
      FROM public.m_recipe rcp
      JOIN public.m_route_step rs ON rcp.route_step_id = rs.route_step_id
      JOIN public.m_route r ON rs.route_id = r.route_id
      LEFT JOIN public.m_stage s ON rs.stage_id = s.stage_id
      LEFT JOIN public.m_operation o ON rs.operation_id = o.operation_id
      LEFT JOIN public.m_recipe_process rp ON rp.recipe_id = rcp.recipe_id
      LEFT JOIN public.m_recipe_partscan rps ON rps.recipe_id = rcp.recipe_id
      WHERE r.model_id = $1
      ORDER BY rs.seq_no
    `;
    
    const recipesResult = await pool.query(recipesQuery, [model_id]);

    // 4. Get STAGES used in this model
    const stagesQuery = `
      SELECT DISTINCT
        s.stage_id,
        s.stage_code,
        s.stage_name,
        s.stage_type,
        s.stage_no,
        s.is_active,
        COUNT(DISTINCT rs.route_step_id) as used_in_steps
      FROM public.m_stage s
      JOIN public.m_route_step rs ON rs.stage_id = s.stage_id
      JOIN public.m_route r ON rs.route_id = r.route_id
      WHERE r.model_id = $1
      GROUP BY s.stage_id, s.stage_code, s.stage_name, s.stage_type, s.stage_no, s.is_active
      ORDER BY s.stage_no
    `;
    
    const stagesResult = await pool.query(stagesQuery, [model_id]);

    // 5. Get UNITS produced
    const unitsQuery = `
      SELECT 
        u.unit_id,
        u.serial_no,
        u.created_at as production_date,
        json_build_object(
          'plant_id', p.plant_id,
          'plant_code', p.plant_code,
          'plant_name', p.plant_name
        ) as plant,
        json_build_object(
          'line_id', l.line_id,
          'line_code', l.line_code,
          'line_name', l.line_name
        ) as line,
        json_build_object(
          'route_id', r.route_id,
          'route_version', r.route_version
        ) as route
      FROM public.t_unit u
      LEFT JOIN public.m_plant p ON u.plant_id = p.plant_id
      LEFT JOIN public.m_line l ON u.line_id = l.line_id
      LEFT JOIN public.m_route r ON u.route_id = r.route_id
      WHERE u.model_id = $1
      ORDER BY u.created_at DESC
      LIMIT $2
    `;
    
    const unitsResult = await pool.query(unitsQuery, [model_id, unit_limit]);

    // 6. Get SUMMARY statistics
    const summaryQuery = `
      SELECT 
        COUNT(DISTINCT r.route_id) as total_routes,
        COUNT(DISTINCT rs.route_step_id) as total_route_steps,
        COUNT(DISTINCT rcp.recipe_id) as total_recipes,
        COUNT(DISTINCT s.stage_id) as total_stages,
        COUNT(DISTINCT o.operation_id) as total_operations,
        COUNT(DISTINCT u.unit_id) as total_units_produced,
        COUNT(DISTINCT rpr.req_id) as total_part_requirements,
        MIN(u.created_at) as first_production_date,
        MAX(u.created_at) as last_production_date
      FROM public.m_model m
      LEFT JOIN public.m_route r ON r.model_id = m.model_id AND r.is_active = true
      LEFT JOIN public.m_route_step rs ON rs.route_id = r.route_id
      LEFT JOIN public.m_recipe rcp ON rcp.route_step_id = rs.route_step_id AND rcp.is_active = true
      LEFT JOIN public.m_stage s ON rs.stage_id = s.stage_id
      LEFT JOIN public.m_operation o ON rs.operation_id = o.operation_id
      LEFT JOIN public.t_unit u ON u.model_id = m.model_id
      LEFT JOIN public.m_route_part_requirement rpr ON rpr.route_step_id = rs.route_step_id
      WHERE m.model_id = $1
      GROUP BY m.model_id
    `;
    
    const summaryResult = await pool.query(summaryQuery, [model_id]);

    const response = {
      model_info: modelResult.rows[0],
      summary: summaryResult.rows[0] || {
        total_routes: 0,
        total_route_steps: 0,
        total_recipes: 0,
        total_stages: 0,
        total_operations: 0,
        total_units_produced: 0,
        total_part_requirements: 0
      },
      routes: routesResult.rows,
      recipes: recipesResult.rows,
      stages: stagesResult.rows,
      recent_units: unitsResult.rows
    };

    return res.status(200).json({
      success: true,
      data: response
    });

  } catch (error) {
  
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};