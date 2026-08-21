// const express = require("express");
// const cors = require("cors");
// require("dotenv").config();
// const path = require("path");

// const attachUserFromToken = require("./middleware/attachUserFromToken");
// const auditContextMiddleware = require("./middleware/auditContextMiddleware");

// const plantRoutes = require("./routes/plantRoutes");
// const lineRoutes = require("./routes/lineRoutes");
// const stageRoutes = require("./routes/stageRoutes");
// const modelRoutes = require("./routes/modelRoutes");
// const operationRoutes = require("./routes/operationRoutes");
// const partRoutes = require("./routes/partRoutes");
// const partBarcodeRuleRoutes = require("./routes/partBarcodeRuleRoutes");
// const routeRoutes = require("./routes/routeRoutes");
// const routeStepRoutes = require("./routes/routeStepRoutes")
// const routePartRequirementRoutes = require("./routes/routePartRequirementRoutes")
// const toolRoutes = require("./routes/toolRoutes");
// const toolProgramRoutes = require("./routes/toolProgramRoutes");
// const recipeRoutes = require("./routes/recipeRoutes");
// const recipePartScanRoutes = require("./routes/recipePartScanRoutes");
// const recipeProcessRoutes = require("./routes/recipeProcessRoutes");
// const recipePokayokeRoutes = require("./routes/recipePokayokeRoutes");
// const plcTagRoutes = require("./routes/plcTagRoutes");
// const unitRoutes = require("./routes/unitRoutes");
// const stageEventRoutes = require("./routes/stageEventRoutes");
// const partScanRoutes = require("./routes/partScanRoutes");
// const processResultRoutes = require("./routes/processResultRoutes");
// const pokayokeResultRoutes = require("./routes/pokayokeResultRoutes");
// const productionReceiptRecipeRoutes = require("./routes/productionReceiptRecipeRoutes");
// const mqttSignalRoutes = require("./routes/mqttSignalRoutes");
// const shiftRoutes = require("./routes/shiftRoutes");
// const toolInterlockRoutes = require(
//   "./routes/toolInterlockRoutes"
// );
// const toolBypassReportRoutes = require(
//   "./routes/ToolBypassReportRoutes"
// );



// const app = express();



// app.use(cors());
// app.use(express.json());

// app.use(attachUserFromToken);
// app.use(auditContextMiddleware);


// // app.use("/uploads", express.static("uploads"));
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// app.use("/api/plants", plantRoutes);
// app.use("/api/lines", lineRoutes);
// app.use("/api/stages", stageRoutes);
// app.use("/api/models", modelRoutes);
// app.use("/api/operations", operationRoutes);
// app.use("/api/parts", partRoutes);
// app.use("/api/part-barcode-rules", partBarcodeRuleRoutes);
// app.use("/api/routes", routeRoutes);
// app.use("/api/route-steps", routeStepRoutes);
// app.use("/api/route-part-requirements", routePartRequirementRoutes);
// app.use("/api/tools", toolRoutes);
// app.use("/api/tool-programs", toolProgramRoutes);
// app.use("/api/recipes", recipeRoutes);
// app.use("/api/recipe-partscan", recipePartScanRoutes);
// app.use("/api/recipe-process", recipeProcessRoutes);
// app.use("/api/recipe-pokayoke", recipePokayokeRoutes);
// app.use("/api/plc-tags", plcTagRoutes);
// app.use("/api/units", unitRoutes);
// app.use("/api/stage-events", stageEventRoutes);
// app.use("/api/part-scan-results", partScanRoutes);
// app.use("/api/process-results", processResultRoutes);
// app.use("/api/pokayoke-results", pokayokeResultRoutes);
// app.use("/api/production-receipts", productionReceiptRecipeRoutes);

// app.use("/api/mqtt-signal", mqttSignalRoutes);

// // const startProductionRoutes = require("./routes/traceabilityRoutes");
// // app.use("/api/runtime", startProductionRoutes);

// const vinModelRoutes = require("./vinmodelsRoutes");
// app.use("/api/vin", vinModelRoutes);


// const mqttRoutes = require("./routes/mqttRoutes");
// app.use("/api/mqtt", mqttRoutes);

// const userRoutes = require("./routes/userRoutes");
// app.use("/api/usersmaster", userRoutes);

// const masterplcTagRoutes = require("./routes/masterplcTagRoutes");
// app.use("/api/masterplc-tags", masterplcTagRoutes);

// const stageDocumentRoutes = require("./routes/stageDocumentRoutes");
// app.use("/api/stage-documents",stageDocumentRoutes);


// const logicalNameRoutes = require("./routes/logicalNameRoutes");
// app.use("/api/logical-names", logicalNameRoutes);

// const { startStageBypassMqttService } = require("./StageBypass");
// startStageBypassMqttService();

// const engineModelMappingRoutes = require("./routes/engineModelMappingRoutes");
// app.use("/api/engine-model-mapping", engineModelMappingRoutes);

// const vinIdentifierMasterRoutes = require("./routes/vinIdentifierMasterRoutes");
// app.use("/api/vin-identifiers", vinIdentifierMasterRoutes);


// const stageEngineIndexRoutes = require("./routes/stageEngineIndexRoutes");
// app.use("/api/stage-engine-index", stageEngineIndexRoutes);


// app.use("/api/shifts", shiftRoutes);

// const cpCpkRoutes = require("./routes/cpcpkroutes");
// app.use("/api/cp-cpk", cpCpkRoutes);
// app.use("/api/stage-flow", require("./routes/stageFullFlowRoutes"));

// const stiffnessTestingRoutes = require("./routes/stiffnessTestingRoutes");
// app.use("/api/stiffness-testing", stiffnessTestingRoutes);

// const engineReportRoutes = require("./routes/engineReportRoutes");
// app.use("/api/engine-report", engineReportRoutes);

// // const controller = require("./routes/fuelPumpSubassemblyRoutes");
// app.use(
//   "/api/fuel-pump-subassembly",
//   require("./routes/fuelPumpSubassemblyRoutes")
// );

// app.use(
//   "/api/tool-interlocks",
//   toolInterlockRoutes
// );


// app.use(
//   "/api/tool-bypass-report",
//   toolBypassReportRoutes
// );



// const hecuBenjoBoltReportRoutes = require("./routes/hecuBenjoBoltReportRoutes");
// app.use("/api/hecu-benjo-bolt", hecuBenjoBoltReportRoutes);

// const HecuScanningController = require("./controllers/HecuScanningController");
// app.use("/api/st2011-hecu", HecuScanningController);

// const engineStageBypassRoutes = require("./routes/engineStageBypassRoutes");
// app.use("/api/engine-stage-bypass", engineStageBypassRoutes);

// const harnessScanRoutes = require("./routes/harnessScanRoutes");
// app.use("/api/harness-scan", harnessScanRoutes);

// const DataRegisterRoutes = require("./routes/dataRegistersRoutes");
// app.use("/api/dataregisters-tags", DataRegisterRoutes);

// const reworkRoutes = require("./routes/reworkRoutes");
// app.use("/api/rework", reworkRoutes);

// const sapOfflineEngineStatusRoutes = require("./routes/sapOfflineEngineStatusRoutes");
// app.use("/api/sap-offline-engines", sapOfflineEngineStatusRoutes);

// const sapOfflineFrameStatusRoutes = require("./routes/sapOfflineFrameStatusRoutes");
// app.use("/api/sap-offline-vins", sapOfflineFrameStatusRoutes);


// const defectRoutes = require("./routes/defectRoutes");
// app.use("/api/defects", defectRoutes);

// const androidreworkRoutes = require("./routes/androidreworkroutes");
// app.use("/api/android-reworks", androidreworkRoutes);

// const engineScanRoutes = require("./routes/enginescanroutes");
// app.use("/api/engine-scans", engineScanRoutes);

// const auditLogRoutes = require("./routes/auditLogRoutes");
// app.use("/api/audit-logs", auditLogRoutes);

// const PORT = 5003;

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });





const express = require("express");
const cors = require("cors");
require("dotenv").config();
const path = require("path");

const attachUserFromToken = require("./middleware/attachUserFromToken");
const auditContextMiddleware = require("./middleware/auditContextMiddleware");

const plantRoutes = require("./routes/plantRoutes");
const lineRoutes = require("./routes/lineRoutes");
const stageRoutes = require("./routes/stageRoutes");
const modelRoutes = require("./routes/modelRoutes");
const operationRoutes = require("./routes/operationRoutes");
const partRoutes = require("./routes/partRoutes");
const partBarcodeRuleRoutes = require("./routes/partBarcodeRuleRoutes");
const routeRoutes = require("./routes/routeRoutes");
const routeStepRoutes = require("./routes/routeStepRoutes")
const routePartRequirementRoutes = require("./routes/routePartRequirementRoutes")
const toolRoutes = require("./routes/toolRoutes");
const toolProgramRoutes = require("./routes/toolProgramRoutes");
const recipeRoutes = require("./routes/recipeRoutes");
const recipePartScanRoutes = require("./routes/recipePartScanRoutes");
const recipeProcessRoutes = require("./routes/recipeProcessRoutes");
const recipePokayokeRoutes = require("./routes/recipePokayokeRoutes");
const plcTagRoutes = require("./routes/plcTagRoutes");
const unitRoutes = require("./routes/unitRoutes");
const stageEventRoutes = require("./routes/stageEventRoutes");
const partScanRoutes = require("./routes/partScanRoutes");
const processResultRoutes = require("./routes/processResultRoutes");
const pokayokeResultRoutes = require("./routes/pokayokeResultRoutes");
const productionReceiptRecipeRoutes = require("./routes/productionReceiptRecipeRoutes");
const mqttSignalRoutes = require("./routes/mqttSignalRoutes");
const shiftRoutes = require("./routes/shiftRoutes");
const toolInterlockRoutes = require(
  "./routes/toolInterlockRoutes"
);
const toolBypassReportRoutes = require(
  "./routes/ToolBypassReportRoutes"
);



const app = express();



app.use(cors());
app.use(express.json());

app.use(attachUserFromToken);
app.use(auditContextMiddleware);


// app.use("/uploads", express.static("uploads"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/plants", plantRoutes);
app.use("/api/lines", lineRoutes);
app.use("/api/stages", stageRoutes);
app.use("/api/models", modelRoutes);
app.use("/api/operations", operationRoutes);
app.use("/api/parts", partRoutes);
app.use("/api/part-barcode-rules", partBarcodeRuleRoutes);
app.use("/api/routes", routeRoutes);
app.use("/api/route-steps", routeStepRoutes);
app.use("/api/route-part-requirements", routePartRequirementRoutes);
app.use("/api/tools", toolRoutes);
app.use("/api/tool-programs", toolProgramRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/recipe-partscan", recipePartScanRoutes);
app.use("/api/recipe-process", recipeProcessRoutes);
app.use("/api/recipe-pokayoke", recipePokayokeRoutes);
app.use("/api/plc-tags", plcTagRoutes);
app.use("/api/units", unitRoutes);
app.use("/api/stage-events", stageEventRoutes);
app.use("/api/part-scan-results", partScanRoutes);
app.use("/api/process-results", processResultRoutes);
app.use("/api/pokayoke-results", pokayokeResultRoutes);
app.use("/api/production-receipts", productionReceiptRecipeRoutes);

app.use("/api/mqtt-signal", mqttSignalRoutes);

// const startProductionRoutes = require("./routes/traceabilityRoutes");
// app.use("/api/runtime", startProductionRoutes);

const vinModelRoutes = require("./vinmodelsRoutes");
app.use("/api/vin", vinModelRoutes);


const mqttRoutes = require("./routes/mqttRoutes");
app.use("/api/mqtt", mqttRoutes);

const userRoutes = require("./routes/userRoutes");
app.use("/api/usersmaster", userRoutes);

const masterplcTagRoutes = require("./routes/masterplcTagRoutes");
app.use("/api/masterplc-tags", masterplcTagRoutes);

const stageDocumentRoutes = require("./routes/stageDocumentRoutes");
app.use("/api/stage-documents",stageDocumentRoutes);


const logicalNameRoutes = require("./routes/logicalNameRoutes");
app.use("/api/logical-names", logicalNameRoutes);

const {
  startStageBypassMqttService,
} = require("./StageBypass");

const {
  startStageIndexStatusMqtt,
} = require("./controllers/stageIndexStatusController");


// uncomment the above line for enabling the ping option
const {
    startNetworkHealthService,
} = require("./services/networkHealthService");

/* =====================================================
   START MQTT BACKGROUND SERVICES
===================================================== */

startStageBypassMqttService();

startStageIndexStatusMqtt().catch((error) => {

});

// uncomment the above line for enabling the ping option
startNetworkHealthService();

const engineModelMappingRoutes = require("./routes/engineModelMappingRoutes");
app.use("/api/engine-model-mapping", engineModelMappingRoutes);

const vinIdentifierMasterRoutes = require("./routes/vinIdentifierMasterRoutes");
app.use("/api/vin-identifiers", vinIdentifierMasterRoutes);


const stageEngineIndexRoutes = require("./routes/stageEngineIndexRoutes");
app.use("/api/stage-engine-index", stageEngineIndexRoutes);


app.use("/api/shifts", shiftRoutes);

const cpCpkRoutes = require("./routes/cpcpkroutes");
app.use("/api/cp-cpk", cpCpkRoutes);
app.use("/api/stage-flow", require("./routes/stageFullFlowRoutes"));

const stiffnessTestingRoutes = require("./routes/stiffnessTestingRoutes");
app.use("/api/stiffness-testing", stiffnessTestingRoutes);

const engineReportRoutes = require("./routes/engineReportRoutes");
app.use("/api/engine-report", engineReportRoutes);

// const controller = require("./routes/fuelPumpSubassemblyRoutes");
app.use(
  "/api/fuel-pump-subassembly",
  require("./routes/fuelPumpSubassemblyRoutes")
);

app.use(
  "/api/tool-interlocks",
  toolInterlockRoutes
);


app.use(
  "/api/tool-bypass-report",
  toolBypassReportRoutes
);



const hecuBenjoBoltReportRoutes = require("./routes/hecuBenjoBoltReportRoutes");
app.use("/api/hecu-benjo-bolt", hecuBenjoBoltReportRoutes);

const HecuScanningController = require("./controllers/HecuScanningController");
app.use("/api/st2011-hecu", HecuScanningController);

const engineStageBypassRoutes = require("./routes/engineStageBypassRoutes");
app.use("/api/engine-stage-bypass", engineStageBypassRoutes);

const harnessScanRoutes = require("./routes/harnessScanRoutes");
app.use("/api/harness-scan", harnessScanRoutes);

const DataRegisterRoutes = require("./routes/dataRegistersRoutes");
app.use("/api/dataregisters-tags", DataRegisterRoutes);

const reworkRoutes = require("./routes/reworkRoutes");
app.use("/api/rework", reworkRoutes);

const sapOfflineEngineStatusRoutes = require("./routes/sapOfflineEngineStatusRoutes");
app.use("/api/sap-offline-engines", sapOfflineEngineStatusRoutes);

const sapOfflineFrameStatusRoutes = require("./routes/sapOfflineFrameStatusRoutes");
app.use("/api/sap-offline-vins", sapOfflineFrameStatusRoutes);


const defectRoutes = require("./routes/defectRoutes");
app.use("/api/defects", defectRoutes);

const androidreworkRoutes = require("./routes/androidreworkroutes");
app.use("/api/android-reworks", androidreworkRoutes);

const engineScanRoutes = require("./routes/enginescanroutes");
app.use("/api/engine-scans", engineScanRoutes);

const auditLogRoutes = require("./routes/auditLogRoutes");
app.use("/api/audit-logs", auditLogRoutes);

const StageResultRoutes = require("./routes/stageResultRoutes");
app.use("/api/stage-results", StageResultRoutes);

// uncomment the above line for enabling the ping option
const networkHealthRoutes = require("./routes/networkHealthRoutes");
app.use("/api/network-health", networkHealthRoutes);


const PORT = 5003;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
