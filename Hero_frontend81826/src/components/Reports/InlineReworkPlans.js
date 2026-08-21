
// import React, { useMemo, useState } from "react";
// import axios from "axios";
// import {
//   useMutation,
//   useQuery,
//   useQueryClient,
// } from "@tanstack/react-query";
// import {
//   Edit3,
//   Loader2,
//   RefreshCcw,
//   Save,
//   Search,
//   X,
// } from "lucide-react";
// import { toast } from "react-toastify";

// import API_BASE_URL from "../../config";

// /* =====================================================
//    API
// ===================================================== */

// const GET_INLINE_REWORK_PLANS_API =
//   `${API_BASE_URL}/api/rework/inline/plans`;

// const REWORK_ROUTE_STAGES_API =
//   `${API_BASE_URL}/api/rework/route-stages`;

// const UPDATE_INLINE_REWORK_API = (inlineReworkId) =>
//   `${API_BASE_URL}/api/rework/inline/${inlineReworkId}`;



// const GET_ENGINE_INDEX_API = (engineNo) =>
//   `${API_BASE_URL}/api/stage-engine-index/engine-no/${encodeURIComponent(
//     engineNo
//   )}`;


// const GET_VIN_INDEX_API =
//   `${API_BASE_URL}/api/stage-engine-index/stage-vin-index`;


// /* =====================================================
//    COLORS
// ===================================================== */

// const HERO_RED = "#dc3545";
// const HERO_DARK_RED = "#b02a37";
// const HERO_BLACK = "#111827";
// const HERO_GRAY = "#6b7280";
// const HERO_BORDER = "#dbe1e8";
// const HERO_LIGHT = "#f8fafc";


// /* =====================================================
//    HELPERS
// ===================================================== */

// const safeString = (value) =>
//   String(value ?? "").trim();


// const parsePayload = (payload) => {
//   if (!payload) {
//     return {};
//   }

//   if (typeof payload === "object") {
//     return payload;
//   }

//   try {
//     return JSON.parse(payload);
//   } catch {
//     return {};
//   }
// };


// const getSelectedStagesFromPlan = (plan) => {
//   const payload =
//     parsePayload(plan?.payload);

//   if (
//     Array.isArray(
//       payload?.selected_rework_stages
//     )
//   ) {
//     return payload.selected_rework_stages;
//   }

//   if (
//     Array.isArray(
//       payload?.stages
//     )
//   ) {
//     return payload.stages;
//   }

//   return [];
// };


// const getStatus = (plan) =>
//   safeString(
//     plan?.status || "PENDING"
//   ).toUpperCase();


// const formatDateTime = (value) => {
//   if (!value) {
//     return "-";
//   }

//   const date =
//     new Date(value);

//   if (
//     Number.isNaN(
//       date.getTime()
//     )
//   ) {
//     return "-";
//   }

//   return date.toLocaleString(
//     "en-IN",
//     {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//       second: "2-digit",
//       hour12: true,
//     }
//   );
// };


// /* =====================================================
//    STATUS BADGE
// ===================================================== */

// const StatusBadge = ({
//   status,
// }) => {

//   const value =
//     safeString(
//       status || "PENDING"
//     ).toUpperCase();


//   const styles = {

//     PENDING: {
//       background: "#fff3cd",
//       color: "#856404",
//     },

//     IN_PROGRESS: {
//       background: "#cff4fc",
//       color: "#055160",
//     },

//     COMPLETED: {
//       background: "#d1fae5",
//       color: "#065f46",
//     },

//     CANCELLED: {
//       background: "#fee2e2",
//       color: "#991b1b",
//     },

//   };


//   const finalStyle =
//     styles[value] ||
//     styles.PENDING;


//   return (
//     <span
//       style={{
//         ...finalStyle,

//         display:
//           "inline-block",

//         borderRadius:
//           "18px",

//         padding:
//           "6px 14px",

//         fontSize:
//           "12px",

//         fontWeight:
//           800,

//         whiteSpace:
//           "nowrap",
//       }}
//     >
//       {value}
//     </span>
//   );
// };


// /* =====================================================
//    MAIN COMPONENT
// ===================================================== */

// const InlineReworkPlans = () => {

//   const queryClient =
//     useQueryClient();


//   /* =====================================================
//      FILTER STATES
//   ===================================================== */

//   const [
//     searchText,
//     setSearchText,
//   ] = useState("");


//   const [
//     fromDate,
//     setFromDate,
//   ] = useState("");


//   const [
//     toDate,
//     setToDate,
//   ] = useState("");


//   /* =====================================================
//      EDIT STATES
//   ===================================================== */

//   const [
//     editingPlan,
//     setEditingPlan,
//   ] = useState(null);


//   const [
//     selectedStageIds,
//     setSelectedStageIds,
//   ] = useState([]);


//   const [
//     stageSearch,
//     setStageSearch,
//   ] = useState("");


//   /*
//    * Contains the route_step_id currently
//    * being checked against Engine/VIN index.
//    *
//    * null = no validation running.
//    */
//   const [
//     validatingStageId,
//     setValidatingStageId,
//   ] = useState(null);


//   /* =====================================================
//      GET ALL INLINE REWORK PLANS
//   ===================================================== */

//   const inlinePlansQuery =
//     useQuery({

//       queryKey: [
//         "inline-rework-plans",
//       ],

//       queryFn: async () => {

//         const response =
//           await axios.get(
//             GET_INLINE_REWORK_PLANS_API
//           );


//         return (
//           response.data?.data ||
//           response.data?.rows ||
//           []
//         );

//       },

//     });


//   /* =====================================================
//      GET ROUTE STAGES

//      This runs after Edit popup opens.

//      IMPORTANT:
//      This is only master/configuration data.
//      It is NOT Engine/VIN index validation.

//      We need this data because it gives us:
//        route_step_id
//        stage_id
//        stage_no
//        stage_code
//        seq_no
//   ===================================================== */

//   const routeStagesQuery =
//     useQuery({

//       queryKey: [
//         "inline-rework-edit-route-stages",

//         editingPlan?.line_id,

//         editingPlan?.model_id,
//       ],


//       enabled: Boolean(
//         editingPlan?.line_id &&
//         editingPlan?.model_id
//       ),


//       queryFn: async () => {

//         const response =
//           await axios.post(
//             REWORK_ROUTE_STAGES_API,
//             {
//               line_id:
//                 editingPlan.line_id,

//               model_id:
//                 editingPlan.model_id,
//             }
//           );


//         return (
//           response.data?.data ||
//           []
//         );

//       },

//     });


//   /* =====================================================
//      OPEN EDIT POPUP
//   ===================================================== */

//   const handleEdit = (
//     plan
//   ) => {

//     const currentStatus =
//       getStatus(plan);


//     /*
//      * Completed plan
//      * cannot be edited.
//      */

//     if (
//       currentStatus ===
//       "COMPLETED"
//     ) {

//       toast.warning(
//         "Completed MI Station Rework Plan cannot be edited."
//       );

//       return;
//     }


//     /*
//      * Load stages already present
//      * in the existing payload.
//      */

//     const existingStages =
//       getSelectedStagesFromPlan(
//         plan
//       );


//     const ids =
//       existingStages
//         .map(
//           (stage) =>
//             stage?.route_step_id
//         )
//         .filter(Boolean);


//     setEditingPlan(
//       plan
//     );


//     setSelectedStageIds(
//       ids
//     );


//     setStageSearch(
//       ""
//     );


//     setValidatingStageId(
//       null
//     );

//   };


//   /* =====================================================
//      CLOSE EDIT POPUP
//   ===================================================== */

//   const handleCloseEdit =
//     () => {

//       /*
//        * Do not close while:
//        *
//        * 1. Update is running
//        * 2. Index validation is running
//        */

//       if (
//         updatePlanMutation.isPending ||
//         validatingStageId
//       ) {
//         return;
//       }


//       setEditingPlan(
//         null
//       );


//       setSelectedStageIds(
//         []
//       );


//       setStageSearch(
//         ""
//       );


//       setValidatingStageId(
//         null
//       );

//     };


//   /* =====================================================
//      GET LIVE CURRENT POSITION

//      THIS IS WHERE ENGINE / FRAME API SELECTION HAPPENS.

//      Called ONLY when user tries to ADD a stage.
//   ===================================================== */

// //   const getCurrentLivePosition =
// //     async () => {

// //       if (!editingPlan) {

// //         throw new Error(
// //           "No MI Station Rework Plan is currently being edited."
// //         );

// //       }


// //       const identifier =
// //         safeString(
// //           editingPlan.identifier ||
// //           editingPlan.engine_no ||
// //           editingPlan.vin_no
// //         );


// //       const identifierType =
// //         safeString(
// //           editingPlan.identifier_type
// //         ).toUpperCase();


// //       const lineType =
// //         safeString(
// //           editingPlan.line_type
// //         ).toUpperCase();


// //       if (!identifier) {

// //         throw new Error(
// //           "Engine / Frame number is missing."
// //         );

// //       }


// //       /* =================================================
// //          ENGINE

// //          Engine plan:
// //          Use Engine Index API
// //       ================================================= */

// //       if (
// //         identifierType ===
// //           "ENGINE" ||
// //         lineType ===
// //           "ENGINE"
// //       ) {

// //         const response =
// //           await axios.get(
// //             GET_ENGINE_INDEX_API(
// //               identifier
// //             )
// //           );


// //         const rows =
// //           response.data?.data ||
// //           [];


// //         if (
// //           !rows.length
// //         ) {

// //           throw new Error(
// //             `Current stage could not be found for Engine ${identifier}.`
// //           );

// //         }


// //         /*
// //          * Engine API already returns:
// //          *
// //          * ORDER BY updated_at DESC
// //          *
// //          * But sorting again makes the
// //          * frontend safe even if backend
// //          * response ordering changes.
// //          */

// //         const latestEngineIndex =
// //           [...rows].sort(
// //             (a, b) =>

// //               new Date(
// //                 b.updated_at
// //               ).getTime() -

// //               new Date(
// //                 a.updated_at
// //               ).getTime()

// //           )[0];


// //         return {

// //           identifier_type:
// //             "ENGINE",

// //           identifier,

// //           index_record:
// //             latestEngineIndex,

// //         };

// //       }


// //       /* =================================================
// //          FRAME / VIN

// //          Frame plan:
// //          Use VIN Index API
// //       ================================================= */

// //       if (
// //         identifierType ===
// //           "VIN" ||

// //         identifierType ===
// //           "FRAME" ||

// //         lineType ===
// //           "FRAME"
// //       ) {

// //         const response =
// //           await axios.get(
// //             GET_VIN_INDEX_API
// //           );


// //         const rows =
// //           response.data?.data ||
// //           [];


// //         /*
// //          * stage-vin-index returns
// //          * latest VIN per stage.
// //          *
// //          * Find where this particular
// //          * VIN currently exists.
// //          */

// //         const matchingRows =
// //           rows
// //             .filter(
// //               (row) =>

// //                 safeString(
// //                   row.vin_no
// //                 ).toUpperCase() ===

// //                 identifier.toUpperCase()

// //             )
// //             .sort(
// //               (a, b) =>

// //                 new Date(
// //                   b.updated_at
// //                 ).getTime() -

// //                 new Date(
// //                   a.updated_at
// //                 ).getTime()

// //             );


// //         if (
// //           !matchingRows.length
// //         ) {

// //           throw new Error(
// //             `Current stage could not be found for Frame ${identifier}.`
// //           );

// //         }


// //         return {

// //           identifier_type:
// //             "VIN",

// //           identifier,

// //           index_record:
// //             matchingRows[0],

// //         };

// //       }


// //       throw new Error(
// //         "Unable to determine whether the selected record belongs to Engine or Frame."
// //       );

// //     };


// const getCurrentLivePosition =
//   async () => {

//     if (!editingPlan) {
//       throw new Error(
//         "No MI Station Rework Plan is currently being edited."
//       );
//     }

//     const identifier =
//       safeString(
//         editingPlan.identifier ||
//         editingPlan.engine_no ||
//         editingPlan.vin_no
//       );

//     const identifierType =
//       safeString(
//         editingPlan.identifier_type
//       ).toUpperCase();

//     const lineType =
//       safeString(
//         editingPlan.line_type
//       ).toUpperCase();


//     if (!identifier) {
//       throw new Error(
//         "Engine / Frame number is missing."
//       );
//     }


//     /* =================================================
//        ENGINE
//     ================================================= */

//     if (
//       identifierType === "ENGINE" ||
//       lineType === "ENGINE"
//     ) {

//       try {

//         const response =
//           await axios.get(
//             GET_ENGINE_INDEX_API(
//               identifier
//             )
//           );


//         const rows =
//           response.data?.data ||
//           [];


//         /*
//          * Engine not present in index.
//          *
//          * This is NOT an error.
//          *
//          * It simply means there is no
//          * passed-stage restriction yet.
//          */
//         if (!rows.length) {

//           return {
//             found: false,
//             identifier_type:
//               "ENGINE",
//             identifier,
//             index_record: null,
//           };

//         }


//         const latestEngineIndex =
//           [...rows].sort(
//             (a, b) =>

//               new Date(
//                 b.updated_at
//               ).getTime() -

//               new Date(
//                 a.updated_at
//               ).getTime()
//           )[0];


//         return {
//           found: true,
//           identifier_type:
//             "ENGINE",
//           identifier,
//           index_record:
//             latestEngineIndex,
//         };

//       } catch (error) {

//         /*
//          * Your /engine-no/:engine_no
//          * API returns 404 when engine
//          * is not available.
//          *
//          * 404 here means:
//          * NOT IN INDEX
//          * so stage selection is allowed.
//          */

//         if (
//           error?.response?.status ===
//           404
//         ) {

//           return {
//             found: false,
//             identifier_type:
//               "ENGINE",
//             identifier,
//             index_record: null,
//           };

//         }


//         /*
//          * Actual server/network error.
//          */
//         throw error;

//       }

//     }


//     /* =================================================
//        FRAME / VIN
//     ================================================= */

//     if (
//       identifierType === "VIN" ||
//       identifierType === "FRAME" ||
//       lineType === "FRAME"
//     ) {

//       const response =
//         await axios.get(
//           GET_VIN_INDEX_API
//         );


//       const rows =
//         response.data?.data ||
//         [];


//       const matchingRows =
//         rows

//           .filter(
//             (row) =>

//               safeString(
//                 row.vin_no
//               ).toUpperCase() ===

//               identifier.toUpperCase()

//           )

//           .sort(
//             (a, b) =>

//               new Date(
//                 b.updated_at
//               ).getTime() -

//               new Date(
//                 a.updated_at
//               ).getTime()
//           );


//       /*
//        * VIN not currently available
//        * in any Frame index.
//        *
//        * This is allowed.
//        */

//       if (
//         !matchingRows.length
//       ) {

//         return {
//           found: false,
//           identifier_type:
//             "VIN",
//           identifier,
//           index_record: null,
//         };

//       }


//       return {
//         found: true,
//         identifier_type:
//           "VIN",
//         identifier,
//         index_record:
//           matchingRows[0],
//       };

//     }


//     throw new Error(
//       "Unable to determine whether this record belongs to Engine or Frame."
//     );

//   };


//   /* =====================================================
//      RESOLVE CURRENT INDEX STAGE TO MODEL ROUTE

//      Index table gives:
//        stage_id
//        stage_code

//      Route master gives:
//        stage_id
//        stage_code
//        seq_no

//      We need seq_no for correct sequence comparison.
//   ===================================================== */

//   const resolveCurrentRouteStage =
//     (
//       indexRecord
//     ) => {

//       const routeStages =
//         routeStagesQuery.data ||
//         [];


//       if (
//         !indexRecord ||
//         !routeStages.length
//       ) {

//         return null;

//       }


//       /*
//        * First preference:
//        * Match stage_id.
//        */

//       let matchedStage =
//         routeStages.find(
//           (stage) =>

//             safeString(
//               stage.stage_id
//             ) ===

//             safeString(
//               indexRecord.stage_id
//             )

//         );


//       /*
//        * Fallback:
//        * Match stage_code.
//        */

//       if (
//         !matchedStage
//       ) {

//         matchedStage =
//           routeStages.find(
//             (stage) =>

//               safeString(
//                 stage.stage_code
//               ).toUpperCase() ===

//               safeString(
//                 indexRecord.stage_code
//               ).toUpperCase()

//           );

//       }


//       return (
//         matchedStage ||
//         null
//       );

//     };


//   /* =====================================================
//      TOGGLE STAGE

//      REMOVE STAGE:
//        No Engine/VIN index API required.

//      ADD STAGE:
//        Engine/VIN current-position check required.

//      Example:

//      Route:
//        seq 1 = ST10
//        seq 2 = ST20
//        seq 3 = ST30
//        seq 4 = ST40
//        seq 5 = ST50

//      Engine currently at ST40 / seq 4.

//      Add ST10 -> BLOCK
//      Add ST20 -> BLOCK
//      Add ST30 -> BLOCK

//      Add ST40 -> ALLOW
//      Add ST50 -> ALLOW
//   ===================================================== */

//   const toggleStage =
//     async (
//       stage
//     ) => {

//       if (
//         !editingPlan
//       ) {
//         return;
//       }


//       if (
//         !stage?.route_step_id
//       ) {

//         toast.error(
//           "Selected stage route_step_id is missing."
//         );

//         return;
//       }


//       const routeStepId =
//         stage.route_step_id;


//       const currentlySelected =
//         selectedStageIds.includes(
//           routeStepId
//         );


//       /* =================================================
//          REMOVE SELECTED STAGE

//          No index API call.
//       ================================================= */

//       if (
//         currentlySelected
//       ) {

//         setSelectedStageIds(
//           (previous) =>

//             previous.filter(
//               (id) =>
//                 id !==
//                 routeStepId
//             )

//         );


//         return;
//       }


//       /* =================================================
//          ADD NEW STAGE

//          NOW hit Engine/VIN index API.
//       ================================================= */

//       if (
//         validatingStageId
//       ) {
//         return;
//       }


//       setValidatingStageId(
//         routeStepId
//       );


//       try {

//         /* ===============================================
//            STEP 1
//            Find current Engine / Frame position.
//         =============================================== */

//         const livePosition =
//           await getCurrentLivePosition();

//           /* =================================================
//    NOT PRESENT IN INDEX

//    No passed-stage restriction exists.
//    Therefore allow the selected stage.
// ================================================= */

// if (
//   livePosition.found === false
// ) {

//   setSelectedStageIds(
//     (previous) => {

//       if (
//         previous.includes(
//           routeStepId
//         )
//       ) {
//         return previous;
//       }

//       return [
//         ...previous,
//         routeStepId,
//       ];

//     }
//   );


//   return;
// }


//         /* ===============================================
//            STEP 2
//            Convert index stage to route stage.
//         =============================================== */

//         const currentRouteStage =
//           resolveCurrentRouteStage(
//             livePosition.index_record
//           );


//         if (
//           !currentRouteStage
//         ) {

//           toast.error(
//             "Current Engine / Frame stage could not be matched with the configured model route."
//           );

//           return;
//         }


//         /* ===============================================
//            STEP 3
//            Get sequence numbers.
//         =============================================== */

//         const currentSeqNo =
//           Number(
//             currentRouteStage.seq_no
//           );


//         const selectedSeqNo =
//           Number(
//             stage.seq_no
//           );


//         if (
//           !Number.isFinite(
//             currentSeqNo
//           ) ||

//           !Number.isFinite(
//             selectedSeqNo
//           )
//         ) {

//           toast.error(
//             "Stage sequence information is missing. Unable to validate the selected stage."
//           );

//           return;
//         }


//         /* ===============================================
//            STEP 4
//            Compare current position vs selected stage.
//         =============================================== */

//         if (
//           selectedSeqNo <
//           currentSeqNo
//         ) {

//           const unitLabel =

//             livePosition
//               .identifier_type ===
//             "ENGINE"

//               ? "Engine"

//               : "Frame";


//           toast.warning(
//             `ST ${stage.stage_no} - ${
//               stage.stage_name || ""
//             } cannot be added. ${unitLabel} ${
//               livePosition.identifier
//             } is currently at ST ${
//               currentRouteStage.stage_no
//             } - ${
//               currentRouteStage.stage_name ||
//               currentRouteStage.stage_code ||
//               ""
//             } and has already passed the selected stage.`
//           );


//           return;
//         }


//         /* ===============================================
//            STEP 5
//            Same stage or future stage.

//            Allow addition.
//         =============================================== */

//         setSelectedStageIds(
//           (previous) => {

//             /*
//              * Avoid duplicate stage addition
//              * if state changed while API call
//              * was in progress.
//              */

//             if (
//               previous.includes(
//                 routeStepId
//               )
//             ) {

//               return previous;

//             }


//             return [
//               ...previous,
//               routeStepId,
//             ];

//           }
//         );

//       } catch (
//         error
//       ) {

//         console.error(
//           "Current stage validation failed:",
//           error
//         );


//         toast.error(
//           error?.response?.data
//             ?.message ||

//           error?.response?.data
//             ?.error ||

//           error?.message ||

//           "Unable to check current Engine / Frame position."
//         );

//       } finally {

//         setValidatingStageId(
//           null
//         );

//       }

//     };


//   /* =====================================================
//      CURRENT SELECTED STAGES
//   ===================================================== */

//   const selectedStages =
//     useMemo(
//       () => {

//         const rows =
//           routeStagesQuery.data ||
//           [];


//         return rows

//           .filter(
//             (stage) =>

//               selectedStageIds.includes(
//                 stage.route_step_id
//               )

//           )

//           .map(
//             (stage) => ({

//               route_step_id:
//                 stage.route_step_id ||
//                 null,


//               route_id:
//                 stage.route_id ||
//                 null,


//               stage_id:
//                 stage.stage_id ||
//                 null,


//               operation_id:
//                 stage.operation_id ||
//                 null,


//               seq_no:
//                 stage.seq_no ||
//                 null,


//               stage_no:
//                 stage.stage_no ||
//                 null,


//               stage_code:
//                 stage.stage_code ||
//                 null,


//               stage_name:
//                 stage.stage_name ||
//                 null,


//               stage_type:
//                 stage.stage_type ||
//                 null,


//               mandatory:
//                 stage.mandatory ||
//                 false,


//               allow_bypass:
//                 stage.allow_bypass ||
//                 false,


//               allow_repeat:
//                 stage.allow_repeat ||
//                 false,


//               max_retries:
//                 stage.max_retries ||
//                 null,


//               rework_required:
//                 true,


//               bypass_on_main_line:
//                 false,

//             })
//           );

//       },
//       [
//         routeStagesQuery.data,
//         selectedStageIds,
//       ]
//     );


//   /* =====================================================
//      UPDATE SAME EXISTING ROW
//   ===================================================== */

//   const updatePlanMutation =
//     useMutation({

//       mutationFn:
//         async () => {


//           if (
//             !editingPlan
//               ?.inline_rework_id
//           ) {

//             throw new Error(
//               "Inline Rework ID is missing."
//             );

//           }


//           /*
//            * Extra frontend protection.
//            */

//           if (
//             getStatus(
//               editingPlan
//             ) ===
//             "COMPLETED"
//           ) {

//             throw new Error(
//               "Completed MI Station Rework Plan cannot be edited."
//             );

//           }


//           /*
//            * Don't save while live
//            * index validation is running.
//            */

//           if (
//             validatingStageId
//           ) {

//             throw new Error(
//               "Please wait for stage validation to complete."
//             );

//           }


//           if (
//             selectedStageIds
//               .length ===
//             0
//           ) {

//             throw new Error(
//               "Please select at least one stage."
//             );

//           }


//           const response =
//             await axios.put(

//               UPDATE_INLINE_REWORK_API(
//                 editingPlan
//                   .inline_rework_id
//               ),

//               {

//                 stages:
//                   selectedStages,


//                 updated_by:
//                   JSON.parse(
//                     localStorage.getItem(
//                       "user"
//                     ) ||
//                     "{}"
//                   )?.username ||
//                   null,

//               }

//             );


//           return (
//             response.data
//           );

//         },


//       onSuccess:
//         (data) => {

//           toast.success(
//             data?.message ||
//             "Inline Rework Plan updated successfully."
//           );


//           queryClient
//             .invalidateQueries({
//               queryKey: [
//                 "inline-rework-plans",
//               ],
//             });


//           setEditingPlan(
//             null
//           );


//           setSelectedStageIds(
//             []
//           );


//           setStageSearch(
//             ""
//           );


//           setValidatingStageId(
//             null
//           );

//         },


//       onError:
//         (error) => {

//           toast.error(
//             error?.response?.data
//               ?.message ||

//             error?.response?.data
//               ?.error ||

//             error?.message ||

//             "Failed to update Inline Rework Plan."
//           );

//         },

//     });


//   /* =====================================================
//      FILTER TABLE
//   ===================================================== */

//   const filteredPlans =
//     useMemo(
//       () => {

//         const rows =
//           inlinePlansQuery.data ||
//           [];


//         const keyword =
//           searchText
//             .trim()
//             .toLowerCase();


//         let from =
//           null;


//         let to =
//           null;


//         if (
//           fromDate
//         ) {

//           from =
//             new Date(
//               `${fromDate}T00:00:00`
//             );

//         }


//         if (
//           toDate
//         ) {

//           to =
//             new Date(
//               `${toDate}T23:59:59`
//             );

//         }


//         return rows.filter(
//           (row) => {


//             if (
//               from ||
//               to
//             ) {

//               const rowDate =
//                 new Date(
//                   row.created_at
//                 );


//               if (
//                 from &&
//                 rowDate <
//                   from
//               ) {

//                 return false;

//               }


//               if (
//                 to &&
//                 rowDate >
//                   to
//               ) {

//                 return false;

//               }

//             }


//             if (
//               !keyword
//             ) {

//               return true;

//             }


//             const stages =
//               getSelectedStagesFromPlan(
//                 row
//               );


//             const stageText =
//               stages

//                 .map(
//                   (stage) =>
//                     `${stage.stage_no || ""} ${stage.stage_name || ""}`
//                 )

//                 .join(
//                   " "
//                 );


//             return [

//               row.identifier,

//               row.engine_no,

//               row.vin_no,

//               row.model_name,

//               row.model_code,

//               row.line_type,

//               row.status,

//               row.created_by,

//               stageText,

//             ].some(
//               (value) =>

//                 safeString(
//                   value
//                 )

//                   .toLowerCase()

//                   .includes(
//                     keyword
//                   )

//             );

//           }
//         );

//       },
//       [
//         inlinePlansQuery.data,
//         searchText,
//         fromDate,
//         toDate,
//       ]
//     );


//   /* =====================================================
//      FILTER STAGES INSIDE POPUP
//   ===================================================== */

//   const filteredRouteStages =
//     useMemo(
//       () => {

//         const rows =
//           routeStagesQuery.data ||
//           [];


//         const keyword =
//           stageSearch
//             .trim()
//             .toLowerCase();


//         if (
//           !keyword
//         ) {

//           return rows;

//         }


//         return rows.filter(
//           (stage) =>

//             [

//               stage.stage_no,

//               stage.stage_code,

//               stage.stage_name,

//               stage.stage_type,

//             ].some(
//               (value) =>

//                 safeString(
//                   value
//                 )

//                   .toLowerCase()

//                   .includes(
//                     keyword
//                   )

//             )

//         );

//       },
//       [
//         routeStagesQuery.data,
//         stageSearch,
//       ]
//     );


//   /* =====================================================
//      RESET FILTER
//   ===================================================== */

//   const handleResetFilter =
//     () => {

//       setSearchText(
//         ""
//       );


//       setFromDate(
//         ""
//       );


//       setToDate(
//         ""
//       );


//       inlinePlansQuery
//         .refetch();

//     };


//   /* =====================================================
//      UI
//   ===================================================== */

//   return (

//     <div className="container-fluid py-3">


//       <style>{`

//         .inline-rework-page {
//           color: ${HERO_BLACK};
//         }


//         .inline-page-header {

//           min-height: 68px;

//           background: #ffffff;

//           border-radius: 14px;

//           border-left:
//             5px solid
//             ${HERO_RED};

//           box-shadow:
//             0 2px 7px
//             rgba(
//               15,
//               23,
//               42,
//               0.08
//             );

//           padding:
//             14px 16px;

//           display: flex;

//           align-items:
//             center;

//           justify-content:
//             space-between;

//           gap: 15px;

//           margin-bottom:
//             20px;

//         }


//         .inline-page-title {

//           font-size:
//             26px;

//           font-weight:
//             800;

//           margin:
//             0;

//           white-space:
//             nowrap;

//         }


//         .inline-filter-area {

//           display:
//             flex;

//           align-items:
//             center;

//           justify-content:
//             flex-end;

//           gap:
//             8px;

//           flex-wrap:
//             wrap;

//         }


//         .inline-date-input {

//           width:
//             155px;

//           min-height:
//             38px;

//           border:
//             1px solid
//             ${HERO_BORDER};

//           border-radius:
//             7px;

//           padding:
//             6px 10px;

//           background:
//             #ffffff;

//         }


//         .inline-search-box {

//           width:
//             300px;

//           min-height:
//             38px;

//           border:
//             1px solid
//             ${HERO_BORDER};

//           border-radius:
//             7px;

//           padding:
//             6px 11px;

//           outline:
//             none;

//         }


//         .inline-search-box:focus,
//         .inline-date-input:focus {

//           border-color:
//             ${HERO_RED};

//           box-shadow:
//             0 0 0 2px
//             rgba(
//               220,
//               53,
//               69,
//               0.08
//             );

//         }


//         .inline-reset-btn {

//           width:
//             40px;

//           height:
//             38px;

//           border:
//             1px solid
//             #bfd0dc;

//           border-radius:
//             7px;

//           background:
//             #e8f2f7;

//           display:
//             inline-flex;

//           justify-content:
//             center;

//           align-items:
//             center;

//           color:
//             #38566b;

//         }


//         .inline-table-wrapper {

//           width:
//             100%;

//           background:
//             #ffffff;

//           border:
//             1px solid
//             ${HERO_BORDER};

//           overflow-x:
//             auto;

//         }


//         .inline-table {

//           width:
//             100%;

//           margin-bottom:
//             0;

//           border-collapse:
//             collapse;

//         }


//         .inline-table th {

//           background:
//             #ffffff;

//           color:
//             #101010;

//           font-size:
//             15px;

//           font-weight:
//             800;

//           white-space:
//             nowrap;

//           padding:
//             13px 11px;

//           border-right:
//             1px solid
//             ${HERO_BORDER};

//           border-bottom:
//             1px solid
//             ${HERO_BORDER};

//         }


//         .inline-table td {

//           font-size:
//             14px;

//           color:
//             #111111;

//           padding:
//             12px 11px;

//           vertical-align:
//             middle;

//           border-right:
//             1px solid
//             ${HERO_BORDER};

//           border-bottom:
//             1px solid
//             ${HERO_BORDER};

//         }


//         .inline-table
//         tbody
//         tr:hover {

//           background:
//             #fafcff;

//         }


//         .inline-identifier {

//           color:
//             #0066ff;

//           font-weight:
//             600;

//         }


//         .inline-stage-count {

//           background:
//             #eef2f6;

//           color:
//             #344054;

//           border-radius:
//             16px;

//           padding:
//             5px 11px;

//           font-size:
//             12px;

//           font-weight:
//             800;

//         }


//         .inline-edit-btn {

//           border:
//             1px solid
//             ${HERO_RED};

//           color:
//             ${HERO_RED};

//           background:
//             #ffffff;

//           border-radius:
//             6px;

//           padding:
//             6px 12px;

//           font-size:
//             13px;

//           font-weight:
//             700;

//           display:
//             inline-flex;

//           align-items:
//             center;

//           gap:
//             5px;

//           transition:
//             all
//             0.2s ease;

//         }


//         .inline-edit-btn:hover:not(:disabled) {

//           background:
//             ${HERO_RED};

//           color:
//             #ffffff;

//         }


//         /* ==============================================
//            EDIT POPUP
//         ============================================== */


//         .inline-modal-overlay {

//           position:
//             fixed;

//           inset:
//             0;

//           background:
//             rgba(
//               15,
//               23,
//               42,
//               0.55
//             );

//           z-index:
//             9998;

//           display:
//             flex;

//           align-items:
//             center;

//           justify-content:
//             center;

//           padding:
//             20px;

//           backdrop-filter:
//             blur(
//               2px
//             );

//         }


//         .inline-edit-modal {

//           width:
//             920px;

//           max-width:
//             96vw;

//           max-height:
//             88vh;

//           background:
//             #ffffff;

//           border-radius:
//             14px;

//           overflow:
//             hidden;

//           box-shadow:
//             0 25px 60px
//             rgba(
//               0,
//               0,
//               0,
//               0.25
//             );

//           display:
//             flex;

//           flex-direction:
//             column;

//           animation:
//             inlineModalOpen
//             0.2s
//             ease-out;

//         }


//         @keyframes inlineModalOpen {

//           from {

//             opacity:
//               0;

//             transform:
//               translateY(
//                 -15px
//               )
//               scale(
//                 0.98
//               );

//           }


//           to {

//             opacity:
//               1;

//             transform:
//               translateY(
//                 0
//               )
//               scale(
//                 1
//               );

//           }

//         }


//         .inline-modal-header {

//           padding:
//             16px 20px;

//           border-bottom:
//             1px solid
//             ${HERO_BORDER};

//           border-left:
//             5px solid
//             ${HERO_RED};

//           display:
//             flex;

//           align-items:
//             center;

//           justify-content:
//             space-between;

//           background:
//             #ffffff;

//         }


//         .inline-modal-title {

//           font-size:
//             20px;

//           font-weight:
//             800;

//           margin:
//             0;

//         }


//         .inline-modal-close {

//           border:
//             none;

//           background:
//             #f3f4f6;

//           color:
//             #344054;

//           border-radius:
//             8px;

//           width:
//             36px;

//           height:
//             36px;

//           display:
//             flex;

//           align-items:
//             center;

//           justify-content:
//             center;

//         }


//         .inline-modal-body {

//           overflow-y:
//             auto;

//           padding:
//             20px;

//         }


//         .inline-plan-info {

//           display:
//             grid;

//           grid-template-columns:
//             repeat(
//               5,
//               1fr
//             );

//           border:
//             1px solid
//             ${HERO_BORDER};

//           border-radius:
//             10px;

//           margin-bottom:
//             18px;

//           overflow:
//             hidden;

//         }


//         .inline-info-box {

//           padding:
//             12px 15px;

//           border-right:
//             1px solid
//             ${HERO_BORDER};

//         }


//         .inline-info-box:last-child {

//           border-right:
//             none;

//         }


//         .inline-info-label {

//           font-size:
//             11px;

//           font-weight:
//             700;

//           color:
//             ${HERO_GRAY};

//           text-transform:
//             uppercase;

//           margin-bottom:
//             4px;

//         }


//         .inline-info-value {

//           font-size:
//             14px;

//           font-weight:
//             700;

//           color:
//             ${HERO_BLACK};

//         }


//         .inline-stage-toolbar {

//           display:
//             flex;

//           align-items:
//             end;

//           justify-content:
//             space-between;

//           gap:
//             10px;

//           margin-bottom:
//             14px;

//         }


//         .inline-stage-search-area {

//           width:
//             380px;

//           max-width:
//             100%;

//         }


//         .inline-stage-list {

//           border:
//             1px solid
//             ${HERO_BORDER};

//           border-radius:
//             8px;

//           overflow:
//             hidden;

//         }


//         .inline-stage-header-row,
//         .inline-stage-item {

//           display:
//             grid;

//           grid-template-columns:
//             70px
//             95px
//             1fr
//             150px;

//           align-items:
//             center;

//         }


//         .inline-stage-header-row {

//           background:
//             ${HERO_LIGHT};

//           font-size:
//             13px;

//           font-weight:
//             800;

//           border-bottom:
//             1px solid
//             ${HERO_BORDER};

//         }


//         .inline-stage-header-row > div,
//         .inline-stage-item > div {

//           padding:
//             10px;

//         }


//         .inline-stage-item {

//           font-size:
//             13px;

//           border-bottom:
//             1px solid
//             ${HERO_BORDER};

//           cursor:
//             pointer;

//           transition:
//             background
//             0.15s ease;

//         }


//         .inline-stage-item:last-child {

//           border-bottom:
//             none;

//         }


//         .inline-stage-item:hover {

//           background:
//             #fffafa;

//         }


//         .inline-stage-item.selected {

//           background:
//             #fff4f4;

//         }


//         .inline-stage-item.validating {

//           opacity:
//             0.65;

//           cursor:
//             wait;

//         }


//         .inline-stage-checkbox {

//           width:
//             17px;

//           height:
//             17px;

//           accent-color:
//             ${HERO_RED};

//         }


//         .inline-stage-validation-note {

//           margin-bottom:
//             12px;

//           padding:
//             10px 12px;

//           border:
//             1px solid
//             #dbeafe;

//           border-radius:
//             8px;

//           background:
//             #eff6ff;

//           color:
//             #1e3a8a;

//           font-size:
//             12px;

//         }


//         .inline-modal-footer {

//           padding:
//             14px 20px;

//           border-top:
//             1px solid
//             ${HERO_BORDER};

//           background:
//             #ffffff;

//           display:
//             flex;

//           justify-content:
//             space-between;

//           align-items:
//             center;

//           gap:
//             12px;

//         }


//         .inline-selected-text {

//           font-size:
//             13px;

//           color:
//             ${HERO_GRAY};

//         }


//         .btn-save-inline {

//           background:
//             ${HERO_RED};

//           color:
//             #ffffff;

//           border:
//             none;

//           border-radius:
//             7px;

//           padding:
//             8px 18px;

//           font-weight:
//             700;

//         }


//         .btn-save-inline:hover:not(:disabled) {

//           background:
//             ${HERO_DARK_RED};

//         }


//         .btn-save-inline:disabled {

//           opacity:
//             0.65;

//           cursor:
//             not-allowed;

//         }


//         @media (
//           max-width:
//           900px
//         ) {

//           .inline-page-header {

//             align-items:
//               flex-start;

//             flex-direction:
//               column;

//           }


//           .inline-filter-area {

//             width:
//               100%;

//             justify-content:
//               flex-start;

//           }


//           .inline-search-box {

//             width:
//               100%;

//           }


//           .inline-plan-info {

//             grid-template-columns:
//               repeat(
//                 2,
//                 1fr
//               );

//           }

//         }


//         @media (
//           max-width:
//           576px
//         ) {

//           .inline-plan-info {

//             grid-template-columns:
//               1fr;

//           }


//           .inline-info-box {

//             border-right:
//               none;

//             border-bottom:
//               1px solid
//               ${HERO_BORDER};

//           }


//           .inline-stage-header-row,
//           .inline-stage-item {

//             grid-template-columns:
//               55px
//               70px
//               1fr;

//           }


//           .inline-stage-type-column {

//             display:
//               none;

//           }


//           .inline-modal-overlay {

//             padding:
//               8px;

//           }

//         }

//       `}</style>


//       <div className="inline-rework-page">


//         {/* =================================================
//             HEADER
//         ================================================= */}


//         <div className="inline-page-header">


//           <h4 className="inline-page-title">

//             MI Station Rework Plans

//           </h4>


//           <div className="inline-filter-area">


//             <input

//               type="date"

//               className="inline-date-input"

//               value={
//                 fromDate
//               }

//               onChange={
//                 (e) =>
//                   setFromDate(
//                     e.target.value
//                   )
//               }

//             />


//             <input

//               type="date"

//               className="inline-date-input"

//               value={
//                 toDate
//               }

//               onChange={
//                 (e) =>
//                   setToDate(
//                     e.target.value
//                   )
//               }

//             />


//             <div
//               style={{
//                 position:
//                   "relative",
//               }}
//             >


//               <Search

//                 size={
//                   16
//                 }

//                 style={{

//                   position:
//                     "absolute",

//                   left:
//                     10,

//                   top:
//                     "50%",

//                   transform:
//                     "translateY(-50%)",

//                   color:
//                     "#98a2b3",

//                 }}

//               />


//               <input

//                 type="text"

//                 className="inline-search-box"

//                 style={{
//                   paddingLeft:
//                     33,
//                 }}

//                 placeholder="Search engine / frame / model / stage / user"

//                 value={
//                   searchText
//                 }

//                 onChange={
//                   (e) =>
//                     setSearchText(
//                       e.target.value
//                     )
//                 }

//               />


//             </div>


//             <button

//               type="button"

//               className="inline-reset-btn"

//               onClick={
//                 handleResetFilter
//               }

//               title="Reset"

//             >

//               <RefreshCcw
//                 size={
//                   16
//                 }
//               />

//             </button>


//           </div>


//         </div>


//         {/* =================================================
//             TABLE
//         ================================================= */}


//         <div className="inline-table-wrapper">


//           <table className="inline-table">


//             <thead>


//               <tr>


//                 <th
//                   style={{
//                     width:
//                       60,
//                   }}
//                 >
//                   Sr
//                 </th>


//                 <th>
//                   Engine / Frame No
//                 </th>


//                 <th>
//                   Line
//                 </th>




//                 <th>
//                   Model
//                 </th>




//                 <th>
//                   Selected Stages
//                 </th>


//                 <th>
//                   Status
//                 </th>


//                 <th>
//                   Created At
//                 </th>


//                 <th>
//                   Completed At
//                 </th>


//                 <th
//                   style={{
//                     textAlign:
//                       "center",
//                   }}
//                 >
//                   Action
//                 </th>


//               </tr>


//             </thead>


//             <tbody>


//               {inlinePlansQuery
//                 .isLoading ? (


//                 <tr>


//                   <td

//                     colSpan={
//                       10
//                     }

//                     style={{

//                       textAlign:
//                         "center",

//                       padding:
//                         40,

//                     }}

//                   >


//                     <Loader2

//                       size={
//                         28
//                       }

//                       className="spin"

//                     />


//                     <div
//                       style={{
//                         marginTop:
//                           8,
//                       }}
//                     >

//                       Loading records...

//                     </div>


//                   </td>


//                 </tr>


//               ) : filteredPlans
//                 .length === 0 ? (


//                 <tr>


//                   <td

//                     colSpan={
//                       10
//                     }

//                     style={{

//                       textAlign:
//                         "center",

//                       padding:
//                         40,

//                       color:
//                         HERO_GRAY,

//                     }}

//                   >

//                     No MI Station Rework records found.

//                   </td>


//                 </tr>


//               ) : (


//                 filteredPlans.map(
//                   (
//                     row,
//                     index
//                   ) => {


//                     const stages =
//                       getSelectedStagesFromPlan(
//                         row
//                       );


//                     const isCompleted =
//                       getStatus(
//                         row
//                       ) ===
//                       "COMPLETED";


//                     return (


//                       <tr
//                         key={
//                           row.inline_rework_id
//                         }
//                       >


//                         <td>
//                           {index + 1}
//                         </td>


//                         <td>


//                           <span className="inline-identifier">

//                             {row.identifier ||
//                               row.engine_no ||
//                               row.vin_no ||
//                               "-"}

//                           </span>


//                         </td>

//                          <td>

//                           {row.line_type ||
//                             "-"}

//                         </td>





//                         <td>


//                           <div
//                             style={{
//                               fontWeight:
//                                 700,
//                             }}
//                           >

//                             {row.model_name ||
//                               "-"}

//                           </div>


//                           {row.model_code && (


//                             <div
//                               style={{
//                                 fontSize:
//                                   12,

//                                 color:
//                                   HERO_GRAY,
//                               }}
//                             >

//                               {row.model_code}

//                             </div>


//                           )}


//                         </td>





//                         <td>


//                           <span className="inline-stage-count">

//                             {stages.length} Stage

//                             {stages.length === 1
//                               ? ""
//                               : "s"}

//                           </span>


//                         </td>


//                         <td>


//                           <StatusBadge
//                             status={
//                               row.status
//                             }
//                           />


//                         </td>


//                         <td>

//                           {formatDateTime(
//                             row.created_at
//                           )}

//                         </td>


//                         <td>

//                           {formatDateTime(
//                             row.completed_at
//                           )}

//                         </td>


//                         <td
//                           style={{
//                             textAlign:
//                               "center",
//                           }}
//                         >


//                           <button

//                             type="button"

//                             className="inline-edit-btn"

//                             disabled={
//                               isCompleted
//                             }

//                             style={
//                               isCompleted

//                                 ? {

//                                     opacity:
//                                       0.5,

//                                     cursor:
//                                       "not-allowed",

//                                     borderColor:
//                                       "#cbd5e1",

//                                     color:
//                                       "#94a3b8",

//                                     background:
//                                       "#f8fafc",

//                                   }

//                                 : undefined
//                             }

//                             onClick={
//                               () =>
//                                 handleEdit(
//                                   row
//                                 )
//                             }

//                           >


//                             <Edit3
//                               size={
//                                 14
//                               }
//                             />


//                             Edit


//                           </button>


//                         </td>


//                       </tr>


//                     );

//                   }
//                 )


//               )}


//             </tbody>


//           </table>


//         </div>


//       </div>


//       {/* =====================================================
//           EDIT STAGES POPUP
//       ===================================================== */}


//       {editingPlan && (


//         <div

//           className="inline-modal-overlay"

//           onMouseDown={
//             (e) => {


//               if (
//                 e.target ===
//                 e.currentTarget
//               ) {

//                 handleCloseEdit();

//               }


//             }
//           }

//         >


//           <div className="inline-edit-modal">


//             {/* HEADER */}


//             <div className="inline-modal-header">


//               <div>


//                 <h5 className="inline-modal-title">

//                   Edit MI Station Rework Stages

//                 </h5>


//                 <div
//                   style={{

//                     fontSize:
//                       13,

//                     color:
//                       HERO_GRAY,

//                     marginTop:
//                       3,

//                   }}
//                 >

//                   Add or remove stages for the existing Engine / Frame plan.

//                 </div>


//               </div>


//               <button

//                 type="button"

//                 className="inline-modal-close"

//                 onClick={
//                   handleCloseEdit
//                 }

//                 disabled={
//                   updatePlanMutation
//                     .isPending ||

//                   Boolean(
//                     validatingStageId
//                   )
//                 }

//               >


//                 <X
//                   size={
//                     19
//                   }
//                 />


//               </button>


//             </div>


//             {/* BODY */}


//             <div className="inline-modal-body">


//               {/* PLAN INFORMATION */}


//               <div className="inline-plan-info">


//                 <div className="inline-info-box">


//                   <div className="inline-info-label">

//                     Engine / Frame

//                   </div>


//                   <div

//                     className="inline-info-value"

//                     style={{
//                       color:
//                         "#0066ff",
//                     }}

//                   >

//                     {editingPlan.identifier ||
//                       editingPlan.engine_no ||
//                       editingPlan.vin_no ||
//                       "-"}

//                   </div>


//                 </div>


//                 <div className="inline-info-box">


//                   <div className="inline-info-label">

//                     Model

//                   </div>


//                   <div className="inline-info-value">

//                     {editingPlan.model_name ||
//                       editingPlan.model_code ||
//                       "-"}

//                   </div>


//                 </div>


//                 <div className="inline-info-box">


//                   <div className="inline-info-label">

//                     Line

//                   </div>


//                   <div className="inline-info-value">

//                     {editingPlan.line_type ||
//                       "-"}

//                   </div>


//                 </div>


//                 <div className="inline-info-box">


//                   <div className="inline-info-label">

//                     Status

//                   </div>


//                   <div>


//                     <StatusBadge
//                       status={
//                         editingPlan.status
//                       }
//                     />


//                   </div>


//                 </div>


//                 <div className="inline-info-box">


//                   <div className="inline-info-label">

//                     Completed At

//                   </div>


//                   <div className="inline-info-value">

//                     {formatDateTime(
//                       editingPlan.completed_at
//                     )}

//                   </div>


//                 </div>


//               </div>


//               {/* INDEX VALIDATION INFORMATION */}




//               {/* STAGE SEARCH */}


//               <div className="inline-stage-toolbar">





//               </div>


//               {/* STAGE LIST */}


//               {routeStagesQuery
//                 .isLoading ? (


//                 <div
//                   style={{

//                     padding:
//                       40,

//                     textAlign:
//                       "center",

//                   }}
//                 >


//                   <Loader2

//                     size={
//                       26
//                     }

//                     className="spin"

//                   />


//                   <div
//                     style={{
//                       marginTop:
//                         8,
//                     }}
//                   >

//                     Loading stages...

//                   </div>


//                 </div>


//               ) : routeStagesQuery
//                 .isError ? (


//                 <div
//                   style={{

//                     padding:
//                       30,

//                     textAlign:
//                       "center",

//                     color:
//                       HERO_RED,

//                   }}
//                 >

//                   {routeStagesQuery.error
//                     ?.response
//                     ?.data
//                     ?.message ||

//                     routeStagesQuery.error
//                       ?.message ||

//                     "Failed to load model route stages."}

//                 </div>


//               ) : (


//                 <div className="inline-stage-list">


//                   <div className="inline-stage-header-row">


//                     <div>
//                       Select
//                     </div>


//                     <div>
//                       Stage No
//                     </div>


//                     <div>
//                       Stage Name
//                     </div>


//                     <div className="inline-stage-type-column">

//                       Stage Type

//                     </div>


//                   </div>


//                   {filteredRouteStages.map(
//                     (stage) => {


//                       const selected =
//                         selectedStageIds.includes(
//                           stage.route_step_id
//                         );


//                       const isValidating =

//                         validatingStageId ===
//                         stage.route_step_id;


//                       const validationInProgress =

//                         Boolean(
//                           validatingStageId
//                         );


//                       return (


//                         <div

//                           key={
//                             stage.route_step_id
//                           }

//                           className={
//                             `inline-stage-item ${
//                               selected
//                                 ? "selected"
//                                 : ""
//                             } ${
//                               isValidating
//                                 ? "validating"
//                                 : ""
//                             }`
//                           }

//                           style={{
//                             cursor:
//                               validationInProgress

//                                 ? "wait"

//                                 : "pointer",
//                           }}

//                           onClick={
//                             () => {


//                               if (
//                                 validationInProgress
//                               ) {
//                                 return;
//                               }


//                               toggleStage(
//                                 stage
//                               );


//                             }
//                           }

//                         >


//                           <div
//                             style={{

//                               display:
//                                 "flex",

//                               alignItems:
//                                 "center",

//                               gap:
//                                 7,

//                             }}
//                           >


//                             {isValidating ? (


//                               <Loader2

//                                 size={
//                                   17
//                                 }

//                                 className="spin"

//                               />


//                             ) : (


//                               <input

//                                 type="checkbox"

//                                 className="inline-stage-checkbox"

//                                 checked={
//                                   selected
//                                 }

//                                 disabled={
//                                   validationInProgress
//                                 }

//                                 onChange={
//                                   () =>
//                                     toggleStage(
//                                       stage
//                                     )
//                                 }

//                                 onClick={
//                                   (e) =>
//                                     e.stopPropagation()
//                                 }

//                               />


//                             )}


//                           </div>


//                           <div
//                             style={{
//                               fontWeight:
//                                 700,
//                             }}
//                           >

//                             {stage.stage_no}

//                           </div>


//                           <div
//                             style={{
//                               fontWeight:
//                                 600,
//                             }}
//                           >

//                             {stage.stage_name ||
//                               "-"}

//                           </div>


//                           <div className="inline-stage-type-column">

//                             {stage.stage_type ||
//                               "-"}

//                           </div>


//                         </div>


//                       );

//                     }
//                   )}


//                   {!filteredRouteStages.length &&
//                     !routeStagesQuery.isLoading && (


//                       <div
//                         style={{

//                           padding:
//                             30,

//                           textAlign:
//                             "center",

//                           color:
//                             HERO_GRAY,

//                         }}
//                       >

//                         No stages found.

//                       </div>


//                     )}


//                 </div>


//               )}


//             </div>


//             {/* FOOTER */}


//             <div className="inline-modal-footer">


//               <div className="inline-selected-text">


//                 Selected Stages:{" "}


//                 <strong
//                   style={{
//                     color:
//                       HERO_BLACK,
//                   }}
//                 >

//                   {
//                     selectedStageIds.length
//                   }

//                 </strong>


//               </div>


//               <div
//                 style={{

//                   display:
//                     "flex",

//                   gap:
//                     8,

//                 }}
//               >


//                 <button

//                   type="button"

//                   className="btn btn-outline-secondary"

//                   onClick={
//                     handleCloseEdit
//                   }

//                   disabled={
//                     updatePlanMutation
//                       .isPending ||

//                     Boolean(
//                       validatingStageId
//                     )
//                   }

//                 >

//                   Cancel

//                 </button>


//                 <button

//                   type="button"

//                   className="btn-save-inline"

//                   onClick={
//                     () =>
//                       updatePlanMutation
//                         .mutate()
//                   }

//                   disabled={
//                     selectedStageIds
//                       .length ===
//                       0 ||

//                     updatePlanMutation
//                       .isPending ||

//                     Boolean(
//                       validatingStageId
//                     )
//                   }

//                 >


//                   {updatePlanMutation
//                     .isPending ? (


//                     <>


//                       <Loader2

//                         size={
//                           15
//                         }

//                         className="spin me-2"

//                       />


//                       Updating...


//                     </>


//                   ) : validatingStageId ? (


//                     <>


//                       <Loader2

//                         size={
//                           15
//                         }

//                         className="spin me-2"

//                       />


//                       Validating...


//                     </>


//                   ) : (


//                     <>


//                       <Save

//                         size={
//                           15
//                         }

//                         className="me-2"

//                       />


//                       Update Stages


//                     </>


//                   )}


//                 </button>


//               </div>


//             </div>


//           </div>


//         </div>


//       )}


//     </div>

//   );

// };


// export default InlineReworkPlans;






import React, { useMemo, useState } from "react";
import axios from "axios";
import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import {
    Edit3,
    Loader2,
    RefreshCcw,
    Save,
    Search,
    X,
} from "lucide-react";
import { toast } from "react-toastify";

import API_BASE_URL from "../../config";

/* =====================================================
   API
===================================================== */

const GET_INLINE_REWORK_PLANS_API =
    `${API_BASE_URL}/api/rework/inline/plans`;

const REWORK_ROUTE_STAGES_API =
    `${API_BASE_URL}/api/rework/route-stages`;

const UPDATE_INLINE_REWORK_API = (inlineReworkId) =>
    `${API_BASE_URL}/api/rework/inline/${inlineReworkId}`;



const GET_ENGINE_INDEX_API = (engineNo) =>
    `${API_BASE_URL}/api/stage-engine-index/engine-no/${encodeURIComponent(
        engineNo
    )}`;


const GET_VIN_INDEX_API =
    `${API_BASE_URL}/api/stage-engine-index/stage-vin-index`;


/* =====================================================
   COLORS
===================================================== */

const HERO_RED = "#dc3545";
const HERO_DARK_RED = "#b02a37";
const HERO_BLACK = "#111827";
const HERO_GRAY = "#6b7280";
const HERO_BORDER = "#dbe1e8";
const HERO_LIGHT = "#f8fafc";


/* =====================================================
   HELPERS
===================================================== */

const safeString = (value) =>
    String(value ?? "").trim();


const parsePayload = (payload) => {
    if (!payload) {
        return {};
    }

    if (typeof payload === "object") {
        return payload;
    }

    try {
        return JSON.parse(payload);
    } catch {
        return {};
    }
};


const getSelectedStagesFromPlan = (plan) => {
    const payload =
        parsePayload(plan?.payload);

    if (
        Array.isArray(
            payload?.selected_rework_stages
        )
    ) {
        return payload.selected_rework_stages;
    }

    if (
        Array.isArray(
            payload?.stages
        )
    ) {
        return payload.stages;
    }

    return [];
};


const getStatus = (plan) =>
    safeString(
        plan?.status || "PENDING"
    ).toUpperCase();


const formatDateTime = (value) => {
    if (!value) {
        return "-";
    }

    const date =
        new Date(value);

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return "-";
    }

    return date.toLocaleString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
        }
    );
};


/* =====================================================
   STATUS BADGE
===================================================== */

const StatusBadge = ({
    status,
}) => {

    const value =
        safeString(
            status || "PENDING"
        ).toUpperCase();


    const styles = {

        PENDING: {
            background: "#fff3cd",
            color: "#856404",
        },

        IN_PROGRESS: {
            background: "#cff4fc",
            color: "#055160",
        },

        COMPLETED: {
            background: "#d1fae5",
            color: "#065f46",
        },

        CANCELLED: {
            background: "#fee2e2",
            color: "#991b1b",
        },

    };


    const finalStyle =
        styles[value] ||
        styles.PENDING;


    return (
        <span
            style={{
                ...finalStyle,

                display:
                    "inline-block",

                borderRadius:
                    "18px",

                padding:
                    "6px 14px",

                fontSize:
                    "12px",

                fontWeight:
                    800,

                whiteSpace:
                    "nowrap",
            }}
        >
            {value}
        </span>
    );
};


/* =====================================================
   MAIN COMPONENT
===================================================== */

const InlineReworkPlans = () => {

    const queryClient =
        useQueryClient();


    /* =====================================================
       FILTER STATES
    ===================================================== */

    const [
        searchText,
        setSearchText,
    ] = useState("");


    const [
        fromDate,
        setFromDate,
    ] = useState("");


    const [
        toDate,
        setToDate,
    ] = useState("");


    /* =====================================================
       EDIT STATES
    ===================================================== */

    const [
        editingPlan,
        setEditingPlan,
    ] = useState(null);


    const [
        selectedStageIds,
        setSelectedStageIds,
    ] = useState([]);

    const [
        originalSelectedStageIds,
        setOriginalSelectedStageIds,
    ] = useState([]);


    const [
        stageSearch,
        setStageSearch,
    ] = useState("");


    /*
     * Contains the route_step_id currently
     * being checked against Engine/VIN index.
     *
     * null = no validation running.
     */
    const [
        validatingStageId,
        setValidatingStageId,
    ] = useState(null);


    /* =====================================================
       GET ALL INLINE REWORK PLANS
    ===================================================== */

    const inlinePlansQuery =
        useQuery({

            queryKey: [
                "inline-rework-plans",
            ],

            queryFn: async () => {

                const response =
                    await axios.get(
                        GET_INLINE_REWORK_PLANS_API
                    );


                return (
                    response.data?.data ||
                    response.data?.rows ||
                    []
                );

            },

        });


    /* =====================================================
       GET ROUTE STAGES
  
       This runs after Edit popup opens.
  
       IMPORTANT:
       This is only master/configuration data.
       It is NOT Engine/VIN index validation.
  
       We need this data because it gives us:
         route_step_id
         stage_id
         stage_no
         stage_code
         seq_no
    ===================================================== */

    const routeStagesQuery =
        useQuery({

            queryKey: [
                "inline-rework-edit-route-stages",

                editingPlan?.line_id,

                editingPlan?.model_id,
            ],


            enabled: Boolean(
                editingPlan?.line_id &&
                editingPlan?.model_id
            ),


            queryFn: async () => {

                const response =
                    await axios.post(
                        REWORK_ROUTE_STAGES_API,
                        {
                            line_id:
                                editingPlan.line_id,

                            model_id:
                                editingPlan.model_id,
                        }
                    );


                return (
                    response.data?.data ||
                    []
                );

            },

        });


    /* =====================================================
       OPEN EDIT POPUP
    ===================================================== */

    const handleEdit = (
        plan
    ) => {

        const currentStatus =
            getStatus(plan);


        /*
         * Completed plan
         * cannot be edited.
         */

        if (
            currentStatus ===
            "COMPLETED"
        ) {

            toast.warning(
                "Completed MI Station Rework Plan cannot be edited."
            );

            return;
        }


        /*
         * Load stages already present
         * in the existing payload.
         */

        const existingStages =
            getSelectedStagesFromPlan(
                plan
            );


        const ids =
            existingStages
                .map(
                    (stage) =>
                        stage?.route_step_id
                )
                .filter(Boolean);


        setEditingPlan(
            plan
        );


        setSelectedStageIds(
            ids
        );

        setOriginalSelectedStageIds(
            ids
        );


        setStageSearch(
            ""
        );


        setValidatingStageId(
            null
        );

    };


    /* =====================================================
       CLOSE EDIT POPUP
    ===================================================== */

    const handleCloseEdit =
        () => {

            /*
             * Do not close while:
             *
             * 1. Update is running
             * 2. Index validation is running
             */

            if (
                updatePlanMutation.isPending ||
                validatingStageId
            ) {
                return;
            }


            setEditingPlan(
                null
            );


            setSelectedStageIds(
                []
            );

            setOriginalSelectedStageIds([]);


            setStageSearch(
                ""
            );


            setValidatingStageId(
                null
            );

        };




    const getCurrentLivePosition =
        async () => {

            if (!editingPlan) {
                throw new Error(
                    "No MI Station Rework Plan is currently being edited."
                );
            }

            const identifier =
                safeString(
                    editingPlan.identifier ||
                    editingPlan.engine_no ||
                    editingPlan.vin_no
                );

            const identifierType =
                safeString(
                    editingPlan.identifier_type
                ).toUpperCase();

            const lineType =
                safeString(
                    editingPlan.line_type
                ).toUpperCase();


            if (!identifier) {
                throw new Error(
                    "Engine / Frame number is missing."
                );
            }


            /* =================================================
               ENGINE
            ================================================= */

            if (
                identifierType === "ENGINE" ||
                lineType === "ENGINE"
            ) {

                try {

                    const response =
                        await axios.get(
                            GET_ENGINE_INDEX_API(
                                identifier
                            )
                        );


                    const rows =
                        response.data?.data ||
                        [];


                    /*
                     * Engine not present in index.
                     *
                     * This is NOT an error.
                     *
                     * It simply means there is no
                     * passed-stage restriction yet.
                     */
                    if (!rows.length) {

                        return {
                            found: false,
                            identifier_type:
                                "ENGINE",
                            identifier,
                            index_record: null,
                        };

                    }


                    const latestEngineIndex =
                        [...rows].sort(
                            (a, b) =>

                                new Date(
                                    b.updated_at
                                ).getTime() -

                                new Date(
                                    a.updated_at
                                ).getTime()
                        )[0];


                    return {
                        found: true,
                        identifier_type:
                            "ENGINE",
                        identifier,
                        index_record:
                            latestEngineIndex,
                    };

                } catch (error) {

                    /*
                     * Your /engine-no/:engine_no
                     * API returns 404 when engine
                     * is not available.
                     *
                     * 404 here means:
                     * NOT IN INDEX
                     * so stage selection is allowed.
                     */

                    if (
                        error?.response?.status ===
                        404
                    ) {

                        return {
                            found: false,
                            identifier_type:
                                "ENGINE",
                            identifier,
                            index_record: null,
                        };

                    }


                    /*
                     * Actual server/network error.
                     */
                    throw error;

                }

            }


            /* =================================================
               FRAME / VIN
            ================================================= */

            if (
                identifierType === "VIN" ||
                identifierType === "FRAME" ||
                lineType === "FRAME"
            ) {

                const response =
                    await axios.get(
                        GET_VIN_INDEX_API
                    );


                const rows =
                    response.data?.data ||
                    [];


                const matchingRows =
                    rows

                        .filter(
                            (row) =>

                                safeString(
                                    row.vin_no
                                ).toUpperCase() ===

                                identifier.toUpperCase()

                        )

                        .sort(
                            (a, b) =>

                                new Date(
                                    b.updated_at
                                ).getTime() -

                                new Date(
                                    a.updated_at
                                ).getTime()
                        );


                /*
                 * VIN not currently available
                 * in any Frame index.
                 *
                 * This is allowed.
                 */

                if (
                    !matchingRows.length
                ) {

                    return {
                        found: false,
                        identifier_type:
                            "VIN",
                        identifier,
                        index_record: null,
                    };

                }


                return {
                    found: true,
                    identifier_type:
                        "VIN",
                    identifier,
                    index_record:
                        matchingRows[0],
                };

            }


            throw new Error(
                "Unable to determine whether this record belongs to Engine or Frame."
            );

        };


    /* =====================================================
       RESOLVE CURRENT INDEX STAGE TO MODEL ROUTE
  
       Index table gives:
         stage_id
         stage_code
  
       Route master gives:
         stage_id
         stage_code
         seq_no
  
       We need seq_no for correct sequence comparison.
    ===================================================== */

    const resolveCurrentRouteStage =
        (
            indexRecord
        ) => {

            const routeStages =
                routeStagesQuery.data ||
                [];


            if (
                !indexRecord ||
                !routeStages.length
            ) {

                return null;

            }


            /*
             * First preference:
             * Match stage_id.
             */

            let matchedStage =
                routeStages.find(
                    (stage) =>

                        safeString(
                            stage.stage_id
                        ) ===

                        safeString(
                            indexRecord.stage_id
                        )

                );


            /*
             * Fallback:
             * Match stage_code.
             */

            if (
                !matchedStage
            ) {

                matchedStage =
                    routeStages.find(
                        (stage) =>

                            safeString(
                                stage.stage_code
                            ).toUpperCase() ===

                            safeString(
                                indexRecord.stage_code
                            ).toUpperCase()

                    );

            }


            return (
                matchedStage ||
                null
            );

        };

    const validateStageAgainstLivePosition =
        async (stage) => {

            const livePosition =
                await getCurrentLivePosition();


            /* ==========================================
               NOT IN INDEX
        
               No evidence stage has been passed.
               Allow.
            ========================================== */

            if (
                livePosition.found === false
            ) {
                return {
                    valid: true,
                    reason:
                        "NOT_IN_INDEX",
                };
            }


            /* ==========================================
               ENGINE / FRAME FOUND IN INDEX
            ========================================== */

            const currentRouteStage =
                resolveCurrentRouteStage(
                    livePosition.index_record
                );


            if (
                !currentRouteStage
            ) {
                return {
                    valid: false,

                    reason:
                        "CURRENT_STAGE_NOT_IN_ROUTE",

                    message:
                        "Current Engine / Frame stage was found in the index but could not be matched with the configured model route.",
                };
            }


            const currentSeqNo =
                Number(
                    currentRouteStage.seq_no
                );


            const selectedSeqNo =
                Number(
                    stage.seq_no
                );


            if (
                !Number.isFinite(
                    currentSeqNo
                ) ||
                !Number.isFinite(
                    selectedSeqNo
                )
            ) {
                return {
                    valid: false,

                    reason:
                        "INVALID_SEQUENCE",

                    message:
                        "Stage sequence information is missing.",
                };
            }


            /* ==========================================
               PASSED STAGE
            ========================================== */

            if (
                selectedSeqNo <
                currentSeqNo
            ) {
                const unitLabel =
                    livePosition
                        .identifier_type ===
                        "ENGINE"
                        ? "Engine"
                        : "Frame";


                return {
                    valid: false,

                    reason:
                        "STAGE_ALREADY_PASSED",

                    currentRouteStage,

                    message:
                        `ST ${stage.stage_no} - ${stage.stage_name || ""
                        } cannot be added. ${unitLabel} ${livePosition.identifier
                        } is currently at ST ${currentRouteStage.stage_no
                        } - ${currentRouteStage.stage_name ||
                        currentRouteStage.stage_code ||
                        ""
                        } and has already passed this stage.`,
                };
            }


            /* ==========================================
               CURRENT / FUTURE
            ========================================== */

            return {
                valid: true,

                reason:
                    "CURRENT_OR_FUTURE_STAGE",

                currentRouteStage,
            };
        };


    /* =====================================================
       TOGGLE STAGE
  
       REMOVE STAGE:
         No Engine/VIN index API required.
  
       ADD STAGE:
         Engine/VIN current-position check required.
  
       Example:
  
       Route:
         seq 1 = ST10
         seq 2 = ST20
         seq 3 = ST30
         seq 4 = ST40
         seq 5 = ST50
  
       Engine currently at ST40 / seq 4.
  
       Add ST10 -> BLOCK
       Add ST20 -> BLOCK
       Add ST30 -> BLOCK
  
       Add ST40 -> ALLOW
       Add ST50 -> ALLOW
    ===================================================== */

    const toggleStage =
        async (stage) => {

            if (!editingPlan) {
                return;
            }


            if (
                !stage?.route_step_id
            ) {
                toast.error(
                    "Selected stage route_step_id is missing."
                );

                return;
            }


            const routeStepId =
                stage.route_step_id;


            const currentlySelected =
                selectedStageIds.includes(
                    routeStepId
                );


            /* =========================================
               REMOVE EXISTING SELECTED STAGE
            ========================================= */

            if (
                currentlySelected
            ) {
                setSelectedStageIds(
                    (previous) =>
                        previous.filter(
                            (id) =>
                                id !== routeStepId
                        )
                );

                return;
            }


            /* =========================================
               ADD STAGE
        
               MUST CHECK LIVE INDEX.
            ========================================= */

            if (
                validatingStageId
            ) {
                return;
            }


            setValidatingStageId(
                routeStepId
            );


            try {
                console.log(
                    "[INLINE EDIT] Validating stage:",
                    {
                        identifier:
                            editingPlan.identifier,

                        type:
                            editingPlan.identifier_type,

                        stage_no:
                            stage.stage_no,

                        seq_no:
                            stage.seq_no,
                    }
                );


                const validation =
                    await validateStageAgainstLivePosition(
                        stage
                    );


                console.log(
                    "[INLINE EDIT] Validation result:",
                    validation
                );


                if (
                    !validation.valid
                ) {
                    toast.warning(
                        validation.message ||
                        "Selected stage cannot be added."
                    );

                    return;
                }


                setSelectedStageIds(
                    (previous) => {

                        if (
                            previous.includes(
                                routeStepId
                            )
                        ) {
                            return previous;
                        }


                        return [
                            ...previous,
                            routeStepId,
                        ];
                    }
                );

            } catch (error) {

                console.error(
                    "[INLINE EDIT] Index validation error:",
                    error
                );


                toast.error(
                    error?.response?.data
                        ?.message ||
                    error?.response?.data
                        ?.error ||
                    error?.message ||
                    "Unable to check current Engine / Frame position."
                );

            } finally {

                setValidatingStageId(
                    null
                );

            }
        };


    /* =====================================================
       CURRENT SELECTED STAGES
    ===================================================== */

    const selectedStages =
        useMemo(
            () => {

                const rows =
                    routeStagesQuery.data ||
                    [];


                return rows

                    .filter(
                        (stage) =>

                            selectedStageIds.includes(
                                stage.route_step_id
                            )

                    )

                    .map(
                        (stage) => ({

                            route_step_id:
                                stage.route_step_id ||
                                null,


                            route_id:
                                stage.route_id ||
                                null,


                            stage_id:
                                stage.stage_id ||
                                null,


                            operation_id:
                                stage.operation_id ||
                                null,


                            seq_no:
                                stage.seq_no ||
                                null,


                            stage_no:
                                stage.stage_no ||
                                null,


                            stage_code:
                                stage.stage_code ||
                                null,


                            stage_name:
                                stage.stage_name ||
                                null,


                            stage_type:
                                stage.stage_type ||
                                null,


                            mandatory:
                                stage.mandatory ||
                                false,


                            allow_bypass:
                                stage.allow_bypass ||
                                false,


                            allow_repeat:
                                stage.allow_repeat ||
                                false,


                            max_retries:
                                stage.max_retries ||
                                null,


                            rework_required:
                                true,


                            bypass_on_main_line:
                                false,

                        })
                    );

            },
            [
                routeStagesQuery.data,
                selectedStageIds,
            ]
        );


    /* =====================================================
       UPDATE SAME EXISTING ROW
    ===================================================== */

    const updatePlanMutation =
        useMutation({

            mutationFn:
                async () => {


                    if (
                        !editingPlan
                            ?.inline_rework_id
                    ) {

                        throw new Error(
                            "Inline Rework ID is missing."
                        );

                    }


                    /*
                     * Extra frontend protection.
                     */

                    if (
                        getStatus(
                            editingPlan
                        ) ===
                        "COMPLETED"
                    ) {

                        throw new Error(
                            "Completed MI Station Rework Plan cannot be edited."
                        );

                    }


                    /*
                     * Don't save while live
                     * index validation is running.
                     */

                    if (
                        validatingStageId
                    ) {

                        throw new Error(
                            "Please wait for stage validation to complete."
                        );

                    }


                    if (
                        selectedStageIds
                            .length ===
                        0
                    ) {

                        throw new Error(
                            "Please select at least one stage."
                        );

                    }

                    /* =====================================================
             FIND ONLY STAGES ADDED DURING THIS EDIT
          ===================================================== */

                    const newlyAddedStages =
                        selectedStages.filter(
                            (stage) =>
                                !originalSelectedStageIds.includes(
                                    stage.route_step_id
                                )
                        );


                    /* =====================================================
                       FINAL LIVE INDEX CHECK BEFORE SAVE
                    ===================================================== */

                    for (
                        const stage of
                        newlyAddedStages
                    ) {

                        const validation =
                            await validateStageAgainstLivePosition(
                                stage
                            );


                        if (
                            !validation.valid
                        ) {

                            const error =
                                new Error(
                                    validation.message ||
                                    `ST ${stage.stage_no} cannot be added.`
                                );


                            error.code =
                                validation.reason;


                            throw error;
                        }

                    }


                    const response =
                        await axios.put(

                            UPDATE_INLINE_REWORK_API(
                                editingPlan
                                    .inline_rework_id
                            ),

                            {

                                stages:
                                    selectedStages,


                                updated_by:
                                    JSON.parse(
                                        localStorage.getItem(
                                            "user"
                                        ) ||
                                        "{}"
                                    )?.username ||
                                    null,

                            }

                        );


                    return (
                        response.data
                    );

                },


            onSuccess:
                (data) => {

                    toast.success(
                        data?.message ||
                        "Inline Rework Plan updated successfully."
                    );


                    queryClient
                        .invalidateQueries({
                            queryKey: [
                                "inline-rework-plans",
                            ],
                        });


                    setEditingPlan(
                        null
                    );


                    setSelectedStageIds(
                        []
                    );

                    setOriginalSelectedStageIds([]);


                    setStageSearch(
                        ""
                    );


                    setValidatingStageId(
                        null
                    );

                },


            onError:
                (error) => {

                    toast.error(
                        error?.response?.data
                            ?.message ||

                        error?.response?.data
                            ?.error ||

                        error?.message ||

                        "Failed to update Inline Rework Plan."
                    );

                },

        });


    /* =====================================================
       FILTER TABLE
    ===================================================== */

    const filteredPlans =
        useMemo(
            () => {

                const rows =
                    inlinePlansQuery.data ||
                    [];


                const keyword =
                    searchText
                        .trim()
                        .toLowerCase();


                let from =
                    null;


                let to =
                    null;


                if (
                    fromDate
                ) {

                    from =
                        new Date(
                            `${fromDate}T00:00:00`
                        );

                }


                if (
                    toDate
                ) {

                    to =
                        new Date(
                            `${toDate}T23:59:59`
                        );

                }


                return rows.filter(
                    (row) => {


                        if (
                            from ||
                            to
                        ) {

                            const rowDate =
                                new Date(
                                    row.created_at
                                );


                            if (
                                from &&
                                rowDate <
                                from
                            ) {

                                return false;

                            }


                            if (
                                to &&
                                rowDate >
                                to
                            ) {

                                return false;

                            }

                        }


                        if (
                            !keyword
                        ) {

                            return true;

                        }


                        const stages =
                            getSelectedStagesFromPlan(
                                row
                            );


                        const stageText =
                            stages

                                .map(
                                    (stage) =>
                                        `${stage.stage_no || ""} ${stage.stage_name || ""}`
                                )

                                .join(
                                    " "
                                );


                        return [

                            row.identifier,

                            row.engine_no,

                            row.vin_no,

                            row.model_name,

                            row.model_code,

                            row.line_type,

                            row.status,

                            row.created_by,

                            stageText,

                        ].some(
                            (value) =>

                                safeString(
                                    value
                                )

                                    .toLowerCase()

                                    .includes(
                                        keyword
                                    )

                        );

                    }
                );

            },
            [
                inlinePlansQuery.data,
                searchText,
                fromDate,
                toDate,
            ]
        );


    /* =====================================================
       FILTER STAGES INSIDE POPUP
    ===================================================== */

    const filteredRouteStages =
        useMemo(
            () => {

                const rows =
                    routeStagesQuery.data ||
                    [];


                const keyword =
                    stageSearch
                        .trim()
                        .toLowerCase();


                if (
                    !keyword
                ) {

                    return rows;

                }


                return rows.filter(
                    (stage) =>

                        [

                            stage.stage_no,

                            stage.stage_code,

                            stage.stage_name,

                            stage.stage_type,

                        ].some(
                            (value) =>

                                safeString(
                                    value
                                )

                                    .toLowerCase()

                                    .includes(
                                        keyword
                                    )

                        )

                );

            },
            [
                routeStagesQuery.data,
                stageSearch,
            ]
        );


    /* =====================================================
       RESET FILTER
    ===================================================== */

    const handleResetFilter =
        () => {

            setSearchText(
                ""
            );


            setFromDate(
                ""
            );


            setToDate(
                ""
            );


            inlinePlansQuery
                .refetch();

        };


    /* =====================================================
       UI
    ===================================================== */

    return (

        <div className="container-fluid py-3">


            <style>{`

        .inline-rework-page {
          color: ${HERO_BLACK};
        }


        .inline-page-header {

          min-height: 68px;

          background: #ffffff;

          border-radius: 14px;

          border-left:
            5px solid
            ${HERO_RED};

          box-shadow:
            0 2px 7px
            rgba(
              15,
              23,
              42,
              0.08
            );

          padding:
            14px 16px;

          display: flex;

          align-items:
            center;

          justify-content:
            space-between;

          gap: 15px;

          margin-bottom:
            20px;

        }


        .inline-page-title {

          font-size:
            26px;

          font-weight:
            800;

          margin:
            0;

          white-space:
            nowrap;

        }


        .inline-filter-area {

          display:
            flex;

          align-items:
            center;

          justify-content:
            flex-end;

          gap:
            8px;

          flex-wrap:
            wrap;

        }


        .inline-date-input {

          width:
            155px;

          min-height:
            38px;

          border:
            1px solid
            ${HERO_BORDER};

          border-radius:
            7px;

          padding:
            6px 10px;

          background:
            #ffffff;

        }


        .inline-search-box {

          width:
            300px;

          min-height:
            38px;

          border:
            1px solid
            ${HERO_BORDER};

          border-radius:
            7px;

          padding:
            6px 11px;

          outline:
            none;

        }


        .inline-search-box:focus,
        .inline-date-input:focus {

          border-color:
            ${HERO_RED};

          box-shadow:
            0 0 0 2px
            rgba(
              220,
              53,
              69,
              0.08
            );

        }


        .inline-reset-btn {

          width:
            40px;

          height:
            38px;

          border:
            1px solid
            #bfd0dc;

          border-radius:
            7px;

          background:
            #e8f2f7;

          display:
            inline-flex;

          justify-content:
            center;

          align-items:
            center;

          color:
            #38566b;

        }


        .inline-table-wrapper {

          width:
            100%;

          background:
            #ffffff;

          border:
            1px solid
            ${HERO_BORDER};

          overflow-x:
            auto;

        }


        .inline-table {

          width:
            100%;

          margin-bottom:
            0;

          border-collapse:
            collapse;

        }


        .inline-table th {

          background:
            #ffffff;

          color:
            #101010;

          font-size:
            15px;

          font-weight:
            800;

          white-space:
            nowrap;

          padding:
            13px 11px;

          border-right:
            1px solid
            ${HERO_BORDER};

          border-bottom:
            1px solid
            ${HERO_BORDER};

        }


        .inline-table td {

          font-size:
            14px;

          color:
            #111111;

          padding:
            12px 11px;

          vertical-align:
            middle;

          border-right:
            1px solid
            ${HERO_BORDER};

          border-bottom:
            1px solid
            ${HERO_BORDER};

        }


        .inline-table
        tbody
        tr:hover {

          background:
            #fafcff;

        }


        .inline-identifier {

          color:
            #0066ff;

          font-weight:
            600;

        }


        .inline-stage-count {

          background:
            #eef2f6;

          color:
            #344054;

          border-radius:
            16px;

          padding:
            5px 11px;

          font-size:
            12px;

          font-weight:
            800;

        }


        .inline-edit-btn {

          border:
            1px solid
            ${HERO_RED};

          color:
            ${HERO_RED};

          background:
            #ffffff;

          border-radius:
            6px;

          padding:
            6px 12px;

          font-size:
            13px;

          font-weight:
            700;

          display:
            inline-flex;

          align-items:
            center;

          gap:
            5px;

          transition:
            all
            0.2s ease;

        }


        .inline-edit-btn:hover:not(:disabled) {

          background:
            ${HERO_RED};

          color:
            #ffffff;

        }


        /* ==============================================
           EDIT POPUP
        ============================================== */


        .inline-modal-overlay {

          position:
            fixed;

          inset:
            0;

          background:
            rgba(
              15,
              23,
              42,
              0.55
            );

          z-index:
            9998;

          display:
            flex;

          align-items:
            center;

          justify-content:
            center;

          padding:
            20px;

          backdrop-filter:
            blur(
              2px
            );

        }


        .inline-edit-modal {

          width:
            920px;

          max-width:
            96vw;

          max-height:
            88vh;

          background:
            #ffffff;

          border-radius:
            14px;

          overflow:
            hidden;

          box-shadow:
            0 25px 60px
            rgba(
              0,
              0,
              0,
              0.25
            );

          display:
            flex;

          flex-direction:
            column;

          animation:
            inlineModalOpen
            0.2s
            ease-out;

        }


        @keyframes inlineModalOpen {

          from {

            opacity:
              0;

            transform:
              translateY(
                -15px
              )
              scale(
                0.98
              );

          }


          to {

            opacity:
              1;

            transform:
              translateY(
                0
              )
              scale(
                1
              );

          }

        }


        .inline-modal-header {

          padding:
            16px 20px;

          border-bottom:
            1px solid
            ${HERO_BORDER};

          border-left:
            5px solid
            ${HERO_RED};

          display:
            flex;

          align-items:
            center;

          justify-content:
            space-between;

          background:
            #ffffff;

        }


        .inline-modal-title {

          font-size:
            20px;

          font-weight:
            800;

          margin:
            0;

        }


        .inline-modal-close {

          border:
            none;

          background:
            #f3f4f6;

          color:
            #344054;

          border-radius:
            8px;

          width:
            36px;

          height:
            36px;

          display:
            flex;

          align-items:
            center;

          justify-content:
            center;

        }


        .inline-modal-body {

          overflow-y:
            auto;

          padding:
            20px;

        }


        .inline-plan-info {

          display:
            grid;

          grid-template-columns:
            repeat(
              5,
              1fr
            );

          border:
            1px solid
            ${HERO_BORDER};

          border-radius:
            10px;

          margin-bottom:
            18px;

          overflow:
            hidden;

        }


        .inline-info-box {

          padding:
            12px 15px;

          border-right:
            1px solid
            ${HERO_BORDER};

        }


        .inline-info-box:last-child {

          border-right:
            none;

        }


        .inline-info-label {

          font-size:
            11px;

          font-weight:
            700;

          color:
            ${HERO_GRAY};

          text-transform:
            uppercase;

          margin-bottom:
            4px;

        }


        .inline-info-value {

          font-size:
            14px;

          font-weight:
            700;

          color:
            ${HERO_BLACK};

        }


        .inline-stage-toolbar {

          display:
            flex;

          align-items:
            end;

          justify-content:
            space-between;

          gap:
            10px;

          margin-bottom:
            14px;

        }


        .inline-stage-search-area {

          width:
            380px;

          max-width:
            100%;

        }


        .inline-stage-list {

          border:
            1px solid
            ${HERO_BORDER};

          border-radius:
            8px;

          overflow:
            hidden;

        }


        .inline-stage-header-row,
        .inline-stage-item {

          display:
            grid;

          grid-template-columns:
            70px
            95px
            1fr
            150px;

          align-items:
            center;

        }


        .inline-stage-header-row {

          background:
            ${HERO_LIGHT};

          font-size:
            13px;

          font-weight:
            800;

          border-bottom:
            1px solid
            ${HERO_BORDER};

        }


        .inline-stage-header-row > div,
        .inline-stage-item > div {

          padding:
            10px;

        }


        .inline-stage-item {

          font-size:
            13px;

          border-bottom:
            1px solid
            ${HERO_BORDER};

          cursor:
            pointer;

          transition:
            background
            0.15s ease;

        }


        .inline-stage-item:last-child {

          border-bottom:
            none;

        }


        .inline-stage-item:hover {

          background:
            #fffafa;

        }


        .inline-stage-item.selected {

          background:
            #fff4f4;

        }


        .inline-stage-item.validating {

          opacity:
            0.65;

          cursor:
            wait;

        }


        .inline-stage-checkbox {

          width:
            17px;

          height:
            17px;

          accent-color:
            ${HERO_RED};

        }


        .inline-stage-validation-note {

          margin-bottom:
            12px;

          padding:
            10px 12px;

          border:
            1px solid
            #dbeafe;

          border-radius:
            8px;

          background:
            #eff6ff;

          color:
            #1e3a8a;

          font-size:
            12px;

        }


        .inline-modal-footer {

          padding:
            14px 20px;

          border-top:
            1px solid
            ${HERO_BORDER};

          background:
            #ffffff;

          display:
            flex;

          justify-content:
            space-between;

          align-items:
            center;

          gap:
            12px;

        }


        .inline-selected-text {

          font-size:
            13px;

          color:
            ${HERO_GRAY};

        }


        .btn-save-inline {

          background:
            ${HERO_RED};

          color:
            #ffffff;

          border:
            none;

          border-radius:
            7px;

          padding:
            8px 18px;

          font-weight:
            700;

        }


        .btn-save-inline:hover:not(:disabled) {

          background:
            ${HERO_DARK_RED};

        }


        .btn-save-inline:disabled {

          opacity:
            0.65;

          cursor:
            not-allowed;

        }


        @media (
          max-width:
          900px
        ) {

          .inline-page-header {

            align-items:
              flex-start;

            flex-direction:
              column;

          }


          .inline-filter-area {

            width:
              100%;

            justify-content:
              flex-start;

          }


          .inline-search-box {

            width:
              100%;

          }


          .inline-plan-info {

            grid-template-columns:
              repeat(
                2,
                1fr
              );

          }

        }


        @media (
          max-width:
          576px
        ) {

          .inline-plan-info {

            grid-template-columns:
              1fr;

          }


          .inline-info-box {

            border-right:
              none;

            border-bottom:
              1px solid
              ${HERO_BORDER};

          }


          .inline-stage-header-row,
          .inline-stage-item {

            grid-template-columns:
              55px
              70px
              1fr;

          }


          .inline-stage-type-column {

            display:
              none;

          }


          .inline-modal-overlay {

            padding:
              8px;

          }

        }

      `}</style>


            <div className="inline-rework-page">


                {/* =================================================
            HEADER
        ================================================= */}


                <div className="inline-page-header">


                    <h4 className="inline-page-title">

                        MI Station Rework Plans

                    </h4>


                    <div className="inline-filter-area">


                        <input

                            type="date"

                            className="inline-date-input"

                            value={
                                fromDate
                            }

                            onChange={
                                (e) =>
                                    setFromDate(
                                        e.target.value
                                    )
                            }

                        />


                        <input

                            type="date"

                            className="inline-date-input"

                            value={
                                toDate
                            }

                            onChange={
                                (e) =>
                                    setToDate(
                                        e.target.value
                                    )
                            }

                        />


                        <div
                            style={{
                                position:
                                    "relative",
                            }}
                        >


                            <Search

                                size={
                                    16
                                }

                                style={{

                                    position:
                                        "absolute",

                                    left:
                                        10,

                                    top:
                                        "50%",

                                    transform:
                                        "translateY(-50%)",

                                    color:
                                        "#98a2b3",

                                }}

                            />


                            <input

                                type="text"

                                className="inline-search-box"

                                style={{
                                    paddingLeft:
                                        33,
                                }}

                                placeholder="Search engine / frame / model / stage / user"

                                value={
                                    searchText
                                }

                                onChange={
                                    (e) =>
                                        setSearchText(
                                            e.target.value
                                        )
                                }

                            />


                        </div>


                        <button

                            type="button"

                            className="inline-reset-btn"

                            onClick={
                                handleResetFilter
                            }

                            title="Reset"

                        >

                            <RefreshCcw
                                size={
                                    16
                                }
                            />

                        </button>


                    </div>


                </div>


                {/* =================================================
            TABLE
        ================================================= */}


                <div className="inline-table-wrapper">


                    <table className="inline-table">


                        <thead>


                            <tr>


                                <th
                                    style={{
                                        width:
                                            60,
                                    }}
                                >
                                    Sr
                                </th>


                                <th>
                                    Engine / Frame No
                                </th>


                                <th>
                                    Line
                                </th>




                                <th>
                                    Model
                                </th>




                                <th>
                                    Selected Stages
                                </th>


                                <th>
                                    Status
                                </th>


                                <th>
                                    Created At
                                </th>


                                <th>
                                    Completed At
                                </th>


                                <th
                                    style={{
                                        textAlign:
                                            "center",
                                    }}
                                >
                                    Action
                                </th>


                            </tr>


                        </thead>


                        <tbody>


                            {inlinePlansQuery
                                .isLoading ? (


                                <tr>


                                    <td

                                        colSpan={
                                            10
                                        }

                                        style={{

                                            textAlign:
                                                "center",

                                            padding:
                                                40,

                                        }}

                                    >


                                        <Loader2

                                            size={
                                                28
                                            }

                                            className="spin"

                                        />


                                        <div
                                            style={{
                                                marginTop:
                                                    8,
                                            }}
                                        >

                                            Loading records...

                                        </div>


                                    </td>


                                </tr>


                            ) : filteredPlans
                                .length === 0 ? (


                                <tr>


                                    <td

                                        colSpan={
                                            10
                                        }

                                        style={{

                                            textAlign:
                                                "center",

                                            padding:
                                                40,

                                            color:
                                                HERO_GRAY,

                                        }}

                                    >

                                        No MI Station Rework records found.

                                    </td>


                                </tr>


                            ) : (


                                filteredPlans.map(
                                    (
                                        row,
                                        index
                                    ) => {


                                        const stages =
                                            getSelectedStagesFromPlan(
                                                row
                                            );


                                        const isCompleted =
                                            getStatus(
                                                row
                                            ) ===
                                            "COMPLETED";


                                        return (


                                            <tr
                                                key={
                                                    row.inline_rework_id
                                                }
                                            >


                                                <td>
                                                    {index + 1}
                                                </td>


                                                <td>


                                                    <span className="inline-identifier">

                                                        {row.identifier ||
                                                            row.engine_no ||
                                                            row.vin_no ||
                                                            "-"}

                                                    </span>


                                                </td>

                                                <td>

                                                    {row.line_type ||
                                                        "-"}

                                                </td>





                                                <td>


                                                    <div
                                                        style={{
                                                            fontWeight:
                                                                700,
                                                        }}
                                                    >

                                                        {row.model_name ||
                                                            "-"}

                                                    </div>


                                                    {row.model_code && (


                                                        <div
                                                            style={{
                                                                fontSize:
                                                                    12,

                                                                color:
                                                                    HERO_GRAY,
                                                            }}
                                                        >

                                                            {row.model_code}

                                                        </div>


                                                    )}


                                                </td>





                                                <td>


                                                    <span className="inline-stage-count">

                                                        {stages.length} Stage

                                                        {stages.length === 1
                                                            ? ""
                                                            : "s"}

                                                    </span>


                                                </td>


                                                <td>


                                                    <StatusBadge
                                                        status={
                                                            row.status
                                                        }
                                                    />


                                                </td>


                                                <td>

                                                    {formatDateTime(
                                                        row.created_at
                                                    )}

                                                </td>


                                                <td>

                                                    {formatDateTime(
                                                        row.completed_at
                                                    )}

                                                </td>


                                                <td
                                                    style={{
                                                        textAlign:
                                                            "center",
                                                    }}
                                                >


                                                    <button

                                                        type="button"

                                                        className="inline-edit-btn"

                                                        disabled={
                                                            isCompleted
                                                        }

                                                        style={
                                                            isCompleted

                                                                ? {

                                                                    opacity:
                                                                        0.5,

                                                                    cursor:
                                                                        "not-allowed",

                                                                    borderColor:
                                                                        "#cbd5e1",

                                                                    color:
                                                                        "#94a3b8",

                                                                    background:
                                                                        "#f8fafc",

                                                                }

                                                                : undefined
                                                        }

                                                        onClick={
                                                            () =>
                                                                handleEdit(
                                                                    row
                                                                )
                                                        }

                                                    >


                                                        <Edit3
                                                            size={
                                                                14
                                                            }
                                                        />


                                                        Edit


                                                    </button>


                                                </td>


                                            </tr>


                                        );

                                    }
                                )


                            )}


                        </tbody>


                    </table>


                </div>


            </div>


            {/* =====================================================
          EDIT STAGES POPUP
      ===================================================== */}


            {editingPlan && (


                <div

                    className="inline-modal-overlay"

                    onMouseDown={
                        (e) => {


                            if (
                                e.target ===
                                e.currentTarget
                            ) {

                                handleCloseEdit();

                            }


                        }
                    }

                >


                    <div className="inline-edit-modal">


                        {/* HEADER */}


                        <div className="inline-modal-header">


                            <div>


                                <h5 className="inline-modal-title">

                                    Edit MI Station Rework Stages

                                </h5>


                                <div
                                    style={{

                                        fontSize:
                                            13,

                                        color:
                                            HERO_GRAY,

                                        marginTop:
                                            3,

                                    }}
                                >

                                    Add or remove stages for the existing Engine / Frame plan.

                                </div>


                            </div>


                            <button

                                type="button"

                                className="inline-modal-close"

                                onClick={
                                    handleCloseEdit
                                }

                                disabled={
                                    updatePlanMutation
                                        .isPending ||

                                    Boolean(
                                        validatingStageId
                                    )
                                }

                            >


                                <X
                                    size={
                                        19
                                    }
                                />


                            </button>


                        </div>


                        {/* BODY */}


                        <div className="inline-modal-body">


                            {/* PLAN INFORMATION */}


                            <div className="inline-plan-info">


                                <div className="inline-info-box">


                                    <div className="inline-info-label">

                                        Engine / Frame

                                    </div>


                                    <div

                                        className="inline-info-value"

                                        style={{
                                            color:
                                                "#0066ff",
                                        }}

                                    >

                                        {editingPlan.identifier ||
                                            editingPlan.engine_no ||
                                            editingPlan.vin_no ||
                                            "-"}

                                    </div>


                                </div>


                                <div className="inline-info-box">


                                    <div className="inline-info-label">

                                        Model

                                    </div>


                                    <div className="inline-info-value">

                                        {editingPlan.model_name ||
                                            editingPlan.model_code ||
                                            "-"}

                                    </div>


                                </div>


                                <div className="inline-info-box">


                                    <div className="inline-info-label">

                                        Line

                                    </div>


                                    <div className="inline-info-value">

                                        {editingPlan.line_type ||
                                            "-"}

                                    </div>


                                </div>


                                <div className="inline-info-box">


                                    <div className="inline-info-label">

                                        Status

                                    </div>


                                    <div>


                                        <StatusBadge
                                            status={
                                                editingPlan.status
                                            }
                                        />


                                    </div>


                                </div>


                                <div className="inline-info-box">


                                    <div className="inline-info-label">

                                        Completed At

                                    </div>


                                    <div className="inline-info-value">

                                        {formatDateTime(
                                            editingPlan.completed_at
                                        )}

                                    </div>


                                </div>


                            </div>


                            {/* INDEX VALIDATION INFORMATION */}




                            {/* STAGE SEARCH */}


                            <div className="inline-stage-toolbar">





                            </div>


                            {/* STAGE LIST */}


                            {routeStagesQuery
                                .isLoading ? (


                                <div
                                    style={{

                                        padding:
                                            40,

                                        textAlign:
                                            "center",

                                    }}
                                >


                                    <Loader2

                                        size={
                                            26
                                        }

                                        className="spin"

                                    />


                                    <div
                                        style={{
                                            marginTop:
                                                8,
                                        }}
                                    >

                                        Loading stages...

                                    </div>


                                </div>


                            ) : routeStagesQuery
                                .isError ? (


                                <div
                                    style={{

                                        padding:
                                            30,

                                        textAlign:
                                            "center",

                                        color:
                                            HERO_RED,

                                    }}
                                >

                                    {routeStagesQuery.error
                                        ?.response
                                        ?.data
                                        ?.message ||

                                        routeStagesQuery.error
                                            ?.message ||

                                        "Failed to load model route stages."}

                                </div>


                            ) : (


                                <div className="inline-stage-list">


                                    <div className="inline-stage-header-row">


                                        <div>
                                            Select
                                        </div>


                                        <div>
                                            Stage No
                                        </div>


                                        <div>
                                            Stage Name
                                        </div>


                                        <div className="inline-stage-type-column">

                                            Stage Type

                                        </div>


                                    </div>


                                    {filteredRouteStages.map(
                                        (stage) => {


                                            const selected =
                                                selectedStageIds.includes(
                                                    stage.route_step_id
                                                );


                                            const isValidating =

                                                validatingStageId ===
                                                stage.route_step_id;


                                            const validationInProgress =

                                                Boolean(
                                                    validatingStageId
                                                );


                                            return (


                                                <div

                                                    key={
                                                        stage.route_step_id
                                                    }

                                                    className={
                                                        `inline-stage-item ${selected
                                                            ? "selected"
                                                            : ""
                                                        } ${isValidating
                                                            ? "validating"
                                                            : ""
                                                        }`
                                                    }

                                                    style={{
                                                        cursor:
                                                            validationInProgress

                                                                ? "wait"

                                                                : "pointer",
                                                    }}

                                                    onClick={
                                                        () => {


                                                            if (
                                                                validationInProgress
                                                            ) {
                                                                return;
                                                            }


                                                            toggleStage(
                                                                stage
                                                            );


                                                        }
                                                    }

                                                >


                                                    <div
                                                        style={{

                                                            display:
                                                                "flex",

                                                            alignItems:
                                                                "center",

                                                            gap:
                                                                7,

                                                        }}
                                                    >


                                                        {isValidating ? (


                                                            <Loader2

                                                                size={
                                                                    17
                                                                }

                                                                className="spin"

                                                            />


                                                        ) : (


                                                            <input

                                                                type="checkbox"

                                                                className="inline-stage-checkbox"

                                                                checked={
                                                                    selected
                                                                }

                                                                disabled={
                                                                    validationInProgress
                                                                }

                                                                onChange={
                                                                    () =>
                                                                        toggleStage(
                                                                            stage
                                                                        )
                                                                }

                                                                onClick={
                                                                    (e) =>
                                                                        e.stopPropagation()
                                                                }

                                                            />


                                                        )}


                                                    </div>


                                                    <div
                                                        style={{
                                                            fontWeight:
                                                                700,
                                                        }}
                                                    >

                                                        {stage.stage_no}

                                                    </div>


                                                    <div
                                                        style={{
                                                            fontWeight:
                                                                600,
                                                        }}
                                                    >

                                                        {stage.stage_name ||
                                                            "-"}

                                                    </div>


                                                    <div className="inline-stage-type-column">

                                                        {stage.stage_type ||
                                                            "-"}

                                                    </div>


                                                </div>


                                            );

                                        }
                                    )}


                                    {!filteredRouteStages.length &&
                                        !routeStagesQuery.isLoading && (


                                            <div
                                                style={{

                                                    padding:
                                                        30,

                                                    textAlign:
                                                        "center",

                                                    color:
                                                        HERO_GRAY,

                                                }}
                                            >

                                                No stages found.

                                            </div>


                                        )}


                                </div>


                            )}


                        </div>


                        {/* FOOTER */}


                        <div className="inline-modal-footer">


                            <div className="inline-selected-text">


                                Selected Stages:{" "}


                                <strong
                                    style={{
                                        color:
                                            HERO_BLACK,
                                    }}
                                >

                                    {
                                        selectedStageIds.length
                                    }

                                </strong>


                            </div>


                            <div
                                style={{

                                    display:
                                        "flex",

                                    gap:
                                        8,

                                }}
                            >


                                <button

                                    type="button"

                                    className="btn btn-outline-secondary"

                                    onClick={
                                        handleCloseEdit
                                    }

                                    disabled={
                                        updatePlanMutation
                                            .isPending ||

                                        Boolean(
                                            validatingStageId
                                        )
                                    }

                                >

                                    Cancel

                                </button>


                                <button

                                    type="button"

                                    className="btn-save-inline"

                                    onClick={
                                        () =>
                                            updatePlanMutation
                                                .mutate()
                                    }

                                    disabled={
                                        selectedStageIds
                                            .length ===
                                        0 ||

                                        updatePlanMutation
                                            .isPending ||

                                        Boolean(
                                            validatingStageId
                                        )
                                    }

                                >


                                    {updatePlanMutation
                                        .isPending ? (


                                        <>


                                            <Loader2

                                                size={
                                                    15
                                                }

                                                className="spin me-2"

                                            />


                                            Updating...


                                        </>


                                    ) : validatingStageId ? (


                                        <>


                                            <Loader2

                                                size={
                                                    15
                                                }

                                                className="spin me-2"

                                            />


                                            Validating...


                                        </>


                                    ) : (


                                        <>


                                            <Save

                                                size={
                                                    15
                                                }

                                                className="me-2"

                                            />


                                            Update Stages


                                        </>


                                    )}


                                </button>


                            </div>


                        </div>


                    </div>


                </div>


            )}


        </div>

    );

};


export default InlineReworkPlans;