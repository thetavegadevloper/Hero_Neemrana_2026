
// // Code with updated role wise 

// import "./App.css";
// import { Routes, Route, useLocation, Navigate } from "react-router-dom";
// import { useEffect, useState } from "react";
// import { ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import "./axiosAuth";

// import Navbar from "./components/Navbar";
// import Sidebar from "./components/Sidebar";
// import Footer from "./components/Footer";

// import PartMaster from "./components/Master/PartMaster";
// import StageMaster from "./components/Master/StageMaster";
// import ModelMaster from "./components/Master/ModelMaster";
// import DCTool from "./components/Master/DcToolMaster";
// import LeakTestMaster from "./components/Master/LeakTestMaster";
// import Sop from "./components/Master/sop";
// import PartScanningMonitoring from "./components/Admin/partscan2";
// import PlantMaster from "./components/Master/PlantMaster";
// import LineMaster from "./components/Master/LineMaster";
// import ProcessMaster from "./components/Master/ProcessMaster";
// import RouteStepMaster from "./components/Master/RouteStepMaster";
// import DCToolMonitoring from "./components/Admin/DCToolMonitoring";
// import Dashboard from "./components/Admin/Dashboard";
// import ToolMaster from "./components/Master/toolmaster";
// import SpindleMaster from "./components/Master/SpindleMaster";
// import ToolProgramMaster from "./components/Master/ToolProgramMaster";
// import LimitMaster from "./components/Master/LimitMaster";
// import RecipeMaster from "./components/Master/RecipeMaster";
// import BarcodeRuleMaster from "./components/Master/BarcodeRulesMaster";
// import DeviceMaster from "./components/Master/DeviceMaster";
// import StageDeviceMaster from "./components/Master/StageDeviceMaster";
// import MqttSignalMaster from "./components/Master/MQTTSignalMaster";
// import RouteStepRequirementMaster from "./components/Master/RouteStepRequirementMaster";
// import DeviceSignalMaster from "./components/Master/DeviceSignalMaster";
// import DocumentMaster from "./components/Master/DocumentMaster";
// import DocumentVersionMaster from "./components/Master/DocumentVersionMaster";
// import StageDocumentMapMaster from "./components/Master/StageDocumentMap";
// import LeakTest from "./components/Admin/LeakText";
// import StagePartRequirementMaster from "./components/Master/stage_part_requirement";
// import RecipeProcessMaster from "./components/Master/RecipeProcessMaster";
// import PLC_TagMaster from "./components/Master/PLC_TagMaster";
// import RecipePartScan from "./components/Master/RecipePartScan";
// import Login from "./components/Auth/Login";
// import RouteMaster from "./components/Master/RouteMaster";
// import LogicalNameMaster from "./components/Master/LogicalName";
// import MonitoringDashboard from "./components/Admin/MonitoringDashboard";
// import RegisterUser from "./components/Auth/RegisterUser";
// import StageGuard from "./components/StageGuard";
// import SOPViewer from "./components/Admin/SOPViewer";
// import ProcessReports from "./components/Reports/ProcessReports";
// import PartScanReports from "./components/Reports/PartScanReports";
// import UnitMaster from "./components/Master/UnitMaster";
// import EngineModelMappingMaster from "./components/Master/EngineModelMapping";
// import OilFilling from "./components/Admin/OilFill";
// import ModelWiseBypassMaster from "./components/Master/BypassStage";
// import UserMaster from "./components/Master/UserMaster";
//  import StiffnessReports from "./components/Reports/StiffnessTestingReport"
//  import EngineWiseReport from "./components/Reports/EnginewiseReport"
//  import FuelPumpSubassemblyReport from "./components/Reports/FuelPumpSubassemblyReport";
//  import HecuBenjoBoltReport from "./components/Reports/HecuBenjoBoltReport";
//  import HECUSCANScreen from "./components/Admin/HECUScanning";
//  import StageBypassReport from "./components/Reports/StageBypassReport"
//  import EngineStageBypassPage from "./components/Admin/EngineStageBypassPage";
//  import VinIdentifierMaster from "./components/Master/VinIdentifierMaster"
//  import HarnessScanScreen from "./components/Admin/HarnessScreen";
//  import StageDashboard from "./components/Admin/StageDashboard";
//  import FrameLineProcessReport from "./components/Reports/FrameLineProcessReport";
//  import FrameLinePartScanReport from "./components/Reports/FrameLinePartScanReport"
//  import DataRegisterMaster from "./components/Master/DataRegister";
//  import HealthStatusTopologyPage from "./components/Admin/HealthConnection";
//  import ReworkScreen from "./components/Admin/ReworkScreen";
//  import HealthStatusTopologyPage_Frame from "./components/Admin/HealthConnection_Frame";
//  import SapOfflineEngineStatus from "./components/SAP/SapOfflineEngineStatus"
//  import SapStageStatusScreen from "./components/Admin/SAPScreen_Engine";
//  import ShiftMaster from "./components/Master/ShiftMaster";
//  import DefectMaster from "./components/Master/DefectMaster"
//  import PartScanStageDashboard from "./components/Admin/PartStageDashboard";
//    import ProductionDashboard from "./components/Admin/ProductionDashboard";
//   import QualityDashboard from "./components/Admin/QualityDashboard";
//   import AuditTrail from "./components/Admin/AuditTrail";



// function getUserRole() {
//   try {
//     const user = JSON.parse(localStorage.getItem("user")) || {};
//     return String(user?.role || "").toLowerCase();
//   } catch {
//     return "";
//   }
// }

// function ProtectedByRole({ allowedRoles, children }) {
//   const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
//   const role = getUserRole();

//   if (!isAuthenticated) {
//     return <Navigate to="/login" replace />;
//   }

//   if (!allowedRoles.map((r) => r.toLowerCase()).includes(role)) {
//     return <Navigate to="/" replace />;
//   }

//   return children;
// }

// function PublicOnlyRoute({ children }) {
//   const isAuthenticated =
//     localStorage.getItem("isAuthenticated") === "true";

//   if (isAuthenticated) {
//     return <Navigate to="/" replace />;
//   }

//   return children;
// }

// function App() {
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const location = useLocation();

//   const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
//   const role = getUserRole();

//   useEffect(() => {
//   const handlePageShow = (event) => {
//     const authenticated =
//       localStorage.getItem("isAuthenticated") === "true";

//     const isPublicPage =
//       window.location.pathname === "/login" ||
//       window.location.pathname === "/signup";

//     /*
//      * Chrome may restore an old page using the Back/Forward cache.
//      * After logout, force protected pages back to login.
//      */
//     if (!authenticated && !isPublicPage) {
//       window.location.replace("/login");
//       return;
//     }

//     /*
//      * When already logged in, do not allow browser Back
//      * to reopen the login or signup page.
//      */
//     if (authenticated && isPublicPage) {
//       window.location.replace("/");
//     }
//   };

//   window.addEventListener("pageshow", handlePageShow);

//   return () => {
//     window.removeEventListener("pageshow", handlePageShow);
//   };
// }, []);

//   const hideLayout =
//     location.pathname.startsWith("/dctool-monitoring/") ||
//     location.pathname.startsWith("/part-scanning-monitoring/") ||
//     location.pathname.startsWith("/leaktest-monitoring/") ||
//     location.pathname.startsWith("/oil-filling/") ||
//     location.pathname.startsWith("/sop/") ||
//     location.pathname === "/monitoring-dashboard" ||
//     location.pathname === "/login" ||
//     location.pathname === "/signup" ||
//     location.pathname === "/HECU-scanning" ||
//     location.pathname === "/harness-scanning" ||
//     location.pathname === "/health-connection-engine" ||
//     location.pathname === "/health-connection-frame" ||
//     location.pathname === "/production-dashboard" ||
//     location.pathname === "/quality-dashboard" ||
//     location.pathname.startsWith("/stage-dashboard/") ||
//     location.pathname.startsWith("/part-scan-stage/") ;

//   return (
//     <>
//       <ToastContainer
//         position="top-right"
//         autoClose={2500}
//         hideProgressBar={false}
//         newestOnTop
//         closeOnClick
//         pauseOnHover
//         theme="colored"
//       />

//       {!hideLayout && (
//         <Navbar
//           isSidebarOpen={isSidebarOpen}
//           setIsSidebarOpen={setIsSidebarOpen}
//           userRole={role}
//         />
//       )}

//       <div className="d-flex" style={{ minHeight: "calc(100vh - 56px)" }}>
//         {!hideLayout && (
//           <Sidebar
//             isOpen={isSidebarOpen}
//             onClose={() => setIsSidebarOpen(false)}
//             userRole={role}
//           />
//         )}

//         <main className="flex-fill" style={{ background: "#F5F7FA" }}>
//           <Routes>
//             <Route
//   path="/login"
//   element={
//     <PublicOnlyRoute>
//       <Login />
//     </PublicOnlyRoute>
//   }
// />

// <Route
//   path="/signup"
//   element={
//     <PublicOnlyRoute>
//       <RegisterUser />
//     </PublicOnlyRoute>
//   }
// />

//             <Route
//   path="/"
//   element={
//     <ProtectedByRole
//       allowedRoles={[
//         "superadmin",
//         "admin",
//         "operator",
//       ]}
//     >
//       <Dashboard />
//     </ProtectedByRole>
//   }
// />

//             <Route
//               path="/dctool-monitoring/:stageNo"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                   <StageGuard allowedTypes={["TIGHTENING"]}>
//                     <DCToolMonitoring />
//                   </StageGuard>
//                 </ProtectedByRole>
//               }
//             />

//             <Route
//               path="/part-scanning-monitoring/:stageNo"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "operator"]}>
//                   <StageGuard allowedTypes={["PART_SCAN"]}>
//                     <PartScanningMonitoring />
//                   </StageGuard>
//                 </ProtectedByRole>
//               }
//             />

//             <Route
//               path="/leaktest-monitoring/:stageNo"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                   <StageGuard allowedTypes={["TESTING"]}>
//                     <LeakTest />
//                   </StageGuard>
//                 </ProtectedByRole>
//               }
//             />

//             <Route
//               path="/oil-filling/:stageNo"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                   <StageGuard allowedTypes={["TESTING"]}>
//                     <OilFilling />
//                   </StageGuard>
//                 </ProtectedByRole>
//               }
//             />

//             <Route
//               path="/sop"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                   <Sop />
//                 </ProtectedByRole>
//               }
//             />

//             <Route
//               path="/sop/:stageNo"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                   <SOPViewer />
//                 </ProtectedByRole>
//               }
//             />

//             <Route
//               path="/monitoring-dashboard"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                   <MonitoringDashboard />
//                 </ProtectedByRole>
//               }
//             />

//             <Route
//               path="/engineline-process-reports"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <ProcessReports />
//                 </ProtectedByRole>
//               }
//             />

//             <Route
//               path="/engineline-partscan-reports"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <PartScanReports />
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/stiffness-reports"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <StiffnessReports />
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/enginewise-reports"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <EngineWiseReport />
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/fuelpump-reports"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <FuelPumpSubassemblyReport />
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/hecu-benjobolt-reports"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <HecuBenjoBoltReport />
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/stage-bypass-report"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <StageBypassReport />
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/HECU-scanning"
//               element={
//                 <ProtectedByRole allowedRoles={["operator", "superadmin"]}>
//                   <HECUSCANScreen />
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/engine-stage-bypass"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <EngineStageBypassPage />
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/harness-scanning"
//               element={
//                 <ProtectedByRole allowedRoles={["operator", "superadmin"]}>
//                   <HarnessScanScreen />
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/stage-dashboard/:stageId"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                   <StageDashboard/>
//                 </ProtectedByRole>
//               }
//             />
//             <Route path="/part-scan-stage/:stageId" 
//              element={
//              <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//             <PartScanStageDashboard />    
//             </ProtectedByRole>
//              }
//              />
//               <Route
//                           path="/production-dashboard"
//                           element={
//                             <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                               <ProductionDashboard />
//                             </ProtectedByRole>
//                           }
//                         />
//                         <Route
//                           path="/quality-dashboard"
//                           element={
//                             <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                               <QualityDashboard />
//                             </ProtectedByRole>
//                           }
//                         />
//             <Route
//               path="/frameline-process-reports"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <FrameLineProcessReport/>
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/frameline-partscan-reports"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <FrameLinePartScanReport/>
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/health-connection-engine"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                   <HealthStatusTopologyPage/>
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/rework-screen"
//               element={
//                 <ProtectedByRole allowedRoles={["operator"]}>
//                   <ReworkScreen/>
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/health-connection-frame"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
//                   <HealthStatusTopologyPage_Frame/>
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/sap-reports"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
//                   <SapOfflineEngineStatus/>
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/sap-offline-engine"
//               element={
//                 <ProtectedByRole allowedRoles={["operator"]}>
//                   <SapStageStatusScreen/>
//                 </ProtectedByRole>
//               }
//             />
//             <Route
//               path="/audit-trail"
//               element={
//                 <ProtectedByRole allowedRoles={["superadmin"]}>
//                   <AuditTrail/>
//                 </ProtectedByRole>
//               }
//             />



//             <Route path="/stage-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><StageMaster /></ProtectedByRole>} />
//             <Route path="/model-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><ModelMaster /></ProtectedByRole>} />
//             <Route path="/recipe-partscan-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><RecipePartScan /></ProtectedByRole>} />
//             <Route path="/dc-tool" element={<ProtectedByRole allowedRoles={["superadmin"]}><DCTool /></ProtectedByRole>} />
//             <Route path="/leak-test-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><LeakTestMaster /></ProtectedByRole>} />
//             <Route path="/line-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><LineMaster /></ProtectedByRole>} />
//             <Route path="/plant-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><PlantMaster /></ProtectedByRole>} />
//             <Route path="/process-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><ProcessMaster /></ProtectedByRole>} />
//             <Route path="/route-step-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><RouteStepMaster /></ProtectedByRole>} />
//             <Route path="/part-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><PartMaster /></ProtectedByRole>} />
//             <Route path="/tool-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><ToolMaster /></ProtectedByRole>} />
//             <Route path="/spindle-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><SpindleMaster /></ProtectedByRole>} />
//             <Route path="/tool-program-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><ToolProgramMaster /></ProtectedByRole>} />
//             <Route path="/limit-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><LimitMaster /></ProtectedByRole>} />
//             <Route path="/recipe-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><RecipeMaster /></ProtectedByRole>} />
//             <Route path="/barcode-rules-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><BarcodeRuleMaster /></ProtectedByRole>} />
//             <Route path="/device-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><DeviceMaster /></ProtectedByRole>} />
//             <Route path="/stage-device-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><StageDeviceMaster /></ProtectedByRole>} />
//             <Route path="/mqtt-signal-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><MqttSignalMaster /></ProtectedByRole>} />
//             <Route path="/device-signal-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><DeviceSignalMaster /></ProtectedByRole>} />
//             <Route path="/route-step-requirement" element={<ProtectedByRole allowedRoles={["superadmin"]}><RouteStepRequirementMaster /></ProtectedByRole>} />
//             <Route path="/document-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><DocumentMaster /></ProtectedByRole>} />
//             <Route path="/document-version-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><DocumentVersionMaster /></ProtectedByRole>} />
//             <Route path="/stage-doc-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><StageDocumentMapMaster /></ProtectedByRole>} />
//             <Route path="/stage-part-requirement" element={<ProtectedByRole allowedRoles={["superadmin"]}><StagePartRequirementMaster /></ProtectedByRole>} />
//             <Route path="/recipe-process-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><RecipeProcessMaster /></ProtectedByRole>} />
//             <Route path="/plc-tag-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><PLC_TagMaster /></ProtectedByRole>} />
//             <Route path="/route-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><RouteMaster /></ProtectedByRole>} />
//             <Route path="/logical-name-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><LogicalNameMaster /></ProtectedByRole>} />
//             <Route path="/unit-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><UnitMaster /></ProtectedByRole>} />
//             <Route path="/enginemodel-mapping" element={<ProtectedByRole allowedRoles={["superadmin"]}><EngineModelMappingMaster /></ProtectedByRole>} />
//             <Route path="/bypass-all" element={<ProtectedByRole allowedRoles={["superadmin", "admin"]}><ModelWiseBypassMaster /></ProtectedByRole>} />
//             <Route path="/user-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><UserMaster /></ProtectedByRole>} />
//             <Route path="/vin-model-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><VinIdentifierMaster /></ProtectedByRole>} />
//             <Route path="/dataregisters" element={<ProtectedByRole allowedRoles={["superadmin"]}><DataRegisterMaster /></ProtectedByRole>} />
//             <Route path="/shift-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><ShiftMaster /></ProtectedByRole>} />
//             <Route path="/defect-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><DefectMaster /></ProtectedByRole>} />



//             <Route
//               path="*"
//               element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />}
//             />
//           </Routes>
//         </main>
//       </div>

//       {!hideLayout && <Footer />}
//     </>
//   );
// }

// export default App;






// Code with updated role wise 

import "./App.css";
import axios from "axios";
import API_BASE_URL from "./config";

import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./axiosAuth";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";

import PartMaster from "./components/Master/PartMaster";
import StageMaster from "./components/Master/StageMaster";
import ModelMaster from "./components/Master/ModelMaster";
import DCTool from "./components/Master/DcToolMaster";
import LeakTestMaster from "./components/Master/LeakTestMaster";
import Sop from "./components/Master/sop";
import PartScanningMonitoring from "./components/Admin/partscan2";
import PlantMaster from "./components/Master/PlantMaster";
import LineMaster from "./components/Master/LineMaster";
import ProcessMaster from "./components/Master/ProcessMaster";
import RouteStepMaster from "./components/Master/RouteStepMaster";
import DCToolMonitoring from "./components/Admin/DCToolMonitoring";
import Dashboard from "./components/Admin/Dashboard";
import ToolMaster from "./components/Master/toolmaster";
import SpindleMaster from "./components/Master/SpindleMaster";
import ToolProgramMaster from "./components/Master/ToolProgramMaster";
import LimitMaster from "./components/Master/LimitMaster";
import RecipeMaster from "./components/Master/RecipeMaster";
import BarcodeRuleMaster from "./components/Master/BarcodeRulesMaster";
import DeviceMaster from "./components/Master/DeviceMaster";
import StageDeviceMaster from "./components/Master/StageDeviceMaster";
import MqttSignalMaster from "./components/Master/MQTTSignalMaster";
import RouteStepRequirementMaster from "./components/Master/RouteStepRequirementMaster";
import DeviceSignalMaster from "./components/Master/DeviceSignalMaster";
import DocumentMaster from "./components/Master/DocumentMaster";
import DocumentVersionMaster from "./components/Master/DocumentVersionMaster";
import StageDocumentMapMaster from "./components/Master/StageDocumentMap";
import LeakTest from "./components/Admin/LeakText";
import StagePartRequirementMaster from "./components/Master/stage_part_requirement";
import RecipeProcessMaster from "./components/Master/RecipeProcessMaster";
import PLC_TagMaster from "./components/Master/PLC_TagMaster";
import RecipePartScan from "./components/Master/RecipePartScan";
import Login from "./components/Auth/Login";
import RouteMaster from "./components/Master/RouteMaster";
import LogicalNameMaster from "./components/Master/LogicalName";
import MonitoringDashboard from "./components/Admin/MonitoringDashboard";
import RegisterUser from "./components/Auth/RegisterUser";
import StageGuard from "./components/StageGuard";
import SOPViewer from "./components/Admin/SOPViewer";
import ProcessReports from "./components/Reports/ProcessReports";
import PartScanReports from "./components/Reports/PartScanReports";
import UnitMaster from "./components/Master/UnitMaster";
import EngineModelMappingMaster from "./components/Master/EngineModelMapping";
import OilFilling from "./components/Admin/OilFill";
import ModelWiseBypassMaster from "./components/Master/BypassStage";
import UserMaster from "./components/Master/UserMaster";
import StiffnessReports from "./components/Reports/StiffnessTestingReport"
import EngineWiseReport from "./components/Reports/EnginewiseReport"
import FuelPumpSubassemblyReport from "./components/Reports/FuelPumpSubassemblyReport";
import HecuBenjoBoltReport from "./components/Reports/HecuBenjoBoltReport";
import HECUSCANScreen from "./components/Admin/HECUScanning";
import StageBypassReport from "./components/Reports/StageBypassReport"
import EngineStageBypassPage from "./components/Admin/EngineStageBypassPage";
import VinIdentifierMaster from "./components/Master/VinIdentifierMaster"
import HarnessScanScreen from "./components/Admin/HarnessScreen";
import StageDashboard from "./components/Admin/StageDashboard";
import FrameLineProcessReport from "./components/Reports/FrameLineProcessReport";
import FrameLinePartScanReport from "./components/Reports/FrameLinePartScanReport"
import DataRegisterMaster from "./components/Master/DataRegister";
import HealthStatusTopologyPage from "./components/Admin/HealthConnection";
import ReworkScreen from "./components/Admin/ReworkScreen";
import HealthStatusTopologyPage_Frame from "./components/Admin/HealthConnection_Frame";
import SapOfflineEngineStatus from "./components/SAP/SapOfflineEngineStatus"
import SapStageStatusScreen from "./components/Admin/SAPScreen_Engine";
import ShiftMaster from "./components/Master/ShiftMaster";
import DefectMaster from "./components/Master/DefectMaster"
import PartScanStageDashboard from "./components/Admin/PartStageDashboard";
import ProductionDashboard from "./components/Admin/ProductionDashboard";
import QualityDashboard from "./components/Admin/QualityDashboard";
import AuditTrail from "./components/Admin/AuditTrail";
import ToolInterlockPage from "./components/Admin/ToolInterlockPage";
import FrameSapStageStatusScreen from "./components/SAP/SapOfflineFrameStatus";
import ToolBypassReport from "./components/Admin/ToolBypassReport";
import FirstStageScanDashboard from "./components/Admin/FirstStageScanDashboard";
import InlineReworkPlans from "./components/Reports/InlineReworkPlans";


function getUserRole() {
  try {
    const user = JSON.parse(localStorage.getItem("user")) || {};
    return String(user?.role || "").toLowerCase();
  } catch {
    return "";
  }
}

function getStoredToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

function hasStoredAuthentication() {
  const isAuthenticated =
    localStorage.getItem("isAuthenticated") === "true";

  const token = getStoredToken();

  return isAuthenticated && Boolean(token);
}

function ProtectedByRole({
  allowedRoles,
  children,
}) {
  const isAuthenticated =
    hasStoredAuthentication();

  const role = getUserRole();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  const normalizedAllowedRoles =
    allowedRoles.map((allowedRole) =>
      String(allowedRole).toLowerCase()
    );

  if (
    !normalizedAllowedRoles.includes(role)
  ) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const isAuthenticated =
    hasStoredAuthentication();

  if (isAuthenticated) {
    return (
      <Navigate
        to="/"
        replace
      />
    );
  }

  return children;
}

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const isAuthenticated =
    hasStoredAuthentication();
  const role = getUserRole();

  useEffect(() => {
    const handlePageShow = () => {
      const authenticated =
        hasStoredAuthentication();

      const isPublicPage =
        window.location.pathname === "/login" ||
        window.location.pathname === "/signup";

      /*
       * After logout, do not allow the browser
       * back button to restore protected pages.
       */
      if (!authenticated && !isPublicPage) {
        window.location.replace("/login");
        return;
      }

      /*
       * When logged in, do not allow browser back
       * to reopen login or signup.
       */
      if (authenticated && isPublicPage) {
        window.location.replace("/");
      }
    };

    window.addEventListener(
      "pageshow",
      handlePageShow
    );

    return () => {
      window.removeEventListener(
        "pageshow",
        handlePageShow
      );
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }

    let requestInProgress = false;

    const validateCurrentSession = async () => {
      if (requestInProgress) {
        return;
      }

      requestInProgress = true;

      try {
        await axios.get(
          `${API_BASE_URL}/api/usersmaster/session-check`
        );
      } catch (error) {
        /*
         * Do not redirect here manually.
         *
         * Your axiosAuth.js response interceptor
         * will handle 401 responses by:
         *
         * 1. Removing the token
         * 2. Removing isAuthenticated
         * 3. Removing user
         * 4. Redirecting to /login
         */

        if (!error.response) {
          console.error(
            "Unable to validate user session:",
            error
          );
        }
      } finally {
        requestInProgress = false;
      }
    };

    /*
     * Check immediately after login/application load.
     */
    validateCurrentSession();

    /*
     * Check every 15 seconds while the application
     * remains open.
     */
    const sessionCheckInterval =
      window.setInterval(
        validateCurrentSession,
        15000
      );

    /*
     * Check immediately when the user returns
     * to the browser window.
     */
    const handleWindowFocus = () => {
      validateCurrentSession();
    };

    /*
     * Check when a hidden browser tab becomes visible.
     */
    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible"
      ) {
        validateCurrentSession();
      }
    };

    window.addEventListener(
      "focus",
      handleWindowFocus
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.clearInterval(
        sessionCheckInterval
      );

      window.removeEventListener(
        "focus",
        handleWindowFocus
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [isAuthenticated]);

  const hideLayout =
    location.pathname.startsWith("/dctool-monitoring/") ||
    location.pathname.startsWith("/part-scanning-monitoring/") ||
    location.pathname.startsWith("/leaktest-monitoring/") ||
    location.pathname.startsWith("/oil-filling/") ||
    location.pathname.startsWith("/sop/") ||
    location.pathname === "/monitoring-dashboard" ||
    location.pathname === "/login" ||
    location.pathname === "/signup" ||
    location.pathname === "/HECU-scanning" ||
    location.pathname === "/harness-scanning" ||
    location.pathname === "/health-connection-engine" ||
    location.pathname === "/health-connection-frame" ||
    location.pathname === "/production-dashboard" ||
    location.pathname === "/quality-dashboard" ||
    location.pathname.startsWith("/stage-dashboard/") ||
    location.pathname.startsWith("/part-scan-stage/");

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />

      {!hideLayout && (
        <Navbar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          userRole={role}
        />
      )}

      <div className="d-flex" style={{ minHeight: "calc(100vh - 56px)" }}>
        {!hideLayout && (
          <Sidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            userRole={role}
          />
        )}

        <main className="flex-fill" style={{ background: "#F5F7FA" }}>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <Login />
                </PublicOnlyRoute>
              }
            />

            <Route
              path="/signup"
              element={
                <PublicOnlyRoute>
                  <RegisterUser />
                </PublicOnlyRoute>
              }
            />

            <Route
              path="/"
              element={
                <ProtectedByRole
                  allowedRoles={[
                    "superadmin",
                    "admin",
                    "operator",
                  ]}
                >
                  <Dashboard />
                </ProtectedByRole>
              }
            />

            <Route
              path="/dctool-monitoring/:stageNo"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <StageGuard allowedTypes={["TIGHTENING"]}>
                    <DCToolMonitoring />
                  </StageGuard>
                </ProtectedByRole>
              }
            />

            <Route
              path="/part-scanning-monitoring/:stageNo"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "operator"]}>
                  <StageGuard allowedTypes={["PART_SCAN"]}>
                    <PartScanningMonitoring />
                  </StageGuard>
                </ProtectedByRole>
              }
            />

            <Route
              path="/leaktest-monitoring/:stageNo"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <StageGuard allowedTypes={["TESTING"]}>
                    <LeakTest />
                  </StageGuard>
                </ProtectedByRole>
              }
            />

            <Route
              path="/oil-filling/:stageNo"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <StageGuard allowedTypes={["TESTING"]}>
                    <OilFilling />
                  </StageGuard>
                </ProtectedByRole>
              }
            />

            <Route
              path="/sop"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <Sop />
                </ProtectedByRole>
              }
            />

            <Route
              path="/sop/:stageNo"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <SOPViewer />
                </ProtectedByRole>
              }
            />

            <Route
              path="/monitoring-dashboard"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <MonitoringDashboard />
                </ProtectedByRole>
              }
            />

            <Route
              path="/engineline-process-reports"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <ProcessReports />
                </ProtectedByRole>
              }
            />

            <Route
              path="/engineline-partscan-reports"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <PartScanReports />
                </ProtectedByRole>
              }
            />
            <Route
              path="/stiffness-reports"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <StiffnessReports />
                </ProtectedByRole>
              }
            />
            <Route
              path="/enginewise-reports"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <EngineWiseReport />
                </ProtectedByRole>
              }
            />
            <Route
              path="/fuelpump-reports"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <FuelPumpSubassemblyReport />
                </ProtectedByRole>
              }
            />
            <Route
              path="/hecu-benjobolt-reports"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <HecuBenjoBoltReport />
                </ProtectedByRole>
              }
            />
            <Route
              path="/stage-bypass-report"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <StageBypassReport />
                </ProtectedByRole>
              }
            />
            <Route
              path="/HECU-scanning"
              element={
                <ProtectedByRole allowedRoles={["operator", "superadmin"]}>
                  <HECUSCANScreen />
                </ProtectedByRole>
              }
            />
            <Route
              path="/engine-stage-bypass"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <EngineStageBypassPage />
                </ProtectedByRole>
              }
            />
            <Route
              path="/harness-scanning"
              element={
                <ProtectedByRole allowedRoles={["operator", "superadmin"]}>
                  <HarnessScanScreen />
                </ProtectedByRole>
              }
            />
            <Route
              path="/stage-dashboard/:stageId"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <StageDashboard />
                </ProtectedByRole>
              }
            />
            <Route path="/part-scan-stage/:stageId"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <PartScanStageDashboard />
                </ProtectedByRole>
              }
            />

            <Route path="/first-stage-scan/:stageId" element={
              <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                <FirstStageScanDashboard />
              </ProtectedByRole>
            } />
            <Route
              path="/production-dashboard"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <ProductionDashboard />
                </ProtectedByRole>
              }
            />
            <Route
              path="/quality-dashboard"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <QualityDashboard />
                </ProtectedByRole>
              }
            />
            <Route
              path="/frameline-process-reports"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <FrameLineProcessReport />
                </ProtectedByRole>
              }
            />
            <Route
              path="/frameline-partscan-reports"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <FrameLinePartScanReport />
                </ProtectedByRole>
              }
            />
            <Route
              path="/health-connection-engine"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <HealthStatusTopologyPage />
                </ProtectedByRole>
              }
            />
            <Route
              path="/rework-screen"
              element={
                <ProtectedByRole allowedRoles={["operator", "superadmin"]}>
                  <ReworkScreen />
                </ProtectedByRole>
              }
            />
            <Route
              path="/inline-rework-plans"
              element={
                <ProtectedByRole allowedRoles={["operator", "superadmin"]}>
                  <InlineReworkPlans />
                </ProtectedByRole>
              }
            />
            <Route
              path="/health-connection-frame"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin", "operator"]}>
                  <HealthStatusTopologyPage_Frame />
                </ProtectedByRole>
              }
            />
            <Route
              path="/sap-reports"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <SapOfflineEngineStatus />
                </ProtectedByRole>
              }
            />
            <Route
              path="/sap-offline-engine"
              element={
                <ProtectedByRole allowedRoles={["operator", "superadmin"]}>
                  <SapStageStatusScreen />
                </ProtectedByRole>
              }
            />
            <Route
              path="/audit-trail"
              element={
                <ProtectedByRole allowedRoles={["superadmin"]}>
                  <AuditTrail />
                </ProtectedByRole>
              }
            />
            <Route
              path="/tool-interlock"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <ToolInterlockPage />
                </ProtectedByRole>
              }
            />
            <Route
              path="/sap-offline-frame"
              element={
                <ProtectedByRole allowedRoles={["operator", "superadmin"]}>
                  <FrameSapStageStatusScreen />
                </ProtectedByRole>
              }
            />
            <Route
              path="/tool-bypass-report"
              element={
                <ProtectedByRole allowedRoles={["superadmin", "admin"]}>
                  <ToolBypassReport />
                </ProtectedByRole>
              }
            />



            <Route path="/stage-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><StageMaster /></ProtectedByRole>} />
            <Route path="/model-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><ModelMaster /></ProtectedByRole>} />
            <Route path="/recipe-partscan-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><RecipePartScan /></ProtectedByRole>} />
            <Route path="/dc-tool" element={<ProtectedByRole allowedRoles={["superadmin"]}><DCTool /></ProtectedByRole>} />
            <Route path="/leak-test-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><LeakTestMaster /></ProtectedByRole>} />
            <Route path="/line-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><LineMaster /></ProtectedByRole>} />
            <Route path="/plant-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><PlantMaster /></ProtectedByRole>} />
            <Route path="/process-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><ProcessMaster /></ProtectedByRole>} />
            <Route path="/route-step-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><RouteStepMaster /></ProtectedByRole>} />
            <Route path="/part-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><PartMaster /></ProtectedByRole>} />
            <Route path="/tool-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><ToolMaster /></ProtectedByRole>} />
            <Route path="/spindle-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><SpindleMaster /></ProtectedByRole>} />
            <Route path="/tool-program-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><ToolProgramMaster /></ProtectedByRole>} />
            <Route path="/limit-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><LimitMaster /></ProtectedByRole>} />
            <Route path="/recipe-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><RecipeMaster /></ProtectedByRole>} />
            <Route path="/barcode-rules-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><BarcodeRuleMaster /></ProtectedByRole>} />
            <Route path="/device-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><DeviceMaster /></ProtectedByRole>} />
            <Route path="/stage-device-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><StageDeviceMaster /></ProtectedByRole>} />
            <Route path="/mqtt-signal-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><MqttSignalMaster /></ProtectedByRole>} />
            <Route path="/device-signal-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><DeviceSignalMaster /></ProtectedByRole>} />
            <Route path="/route-step-requirement" element={<ProtectedByRole allowedRoles={["superadmin"]}><RouteStepRequirementMaster /></ProtectedByRole>} />
            <Route path="/document-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><DocumentMaster /></ProtectedByRole>} />
            <Route path="/document-version-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><DocumentVersionMaster /></ProtectedByRole>} />
            <Route path="/stage-doc-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><StageDocumentMapMaster /></ProtectedByRole>} />
            <Route path="/stage-part-requirement" element={<ProtectedByRole allowedRoles={["superadmin"]}><StagePartRequirementMaster /></ProtectedByRole>} />
            <Route path="/recipe-process-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><RecipeProcessMaster /></ProtectedByRole>} />
            <Route path="/plc-tag-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><PLC_TagMaster /></ProtectedByRole>} />
            <Route path="/route-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><RouteMaster /></ProtectedByRole>} />
            <Route path="/logical-name-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><LogicalNameMaster /></ProtectedByRole>} />
            <Route path="/unit-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><UnitMaster /></ProtectedByRole>} />
            <Route path="/enginemodel-mapping" element={<ProtectedByRole allowedRoles={["superadmin"]}><EngineModelMappingMaster /></ProtectedByRole>} />
            <Route path="/bypass-all" element={<ProtectedByRole allowedRoles={["superadmin", "admin"]}><ModelWiseBypassMaster /></ProtectedByRole>} />
            <Route path="/user-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><UserMaster /></ProtectedByRole>} />
            <Route path="/vin-model-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><VinIdentifierMaster /></ProtectedByRole>} />
            <Route path="/dataregisters" element={<ProtectedByRole allowedRoles={["superadmin"]}><DataRegisterMaster /></ProtectedByRole>} />
            <Route path="/shift-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><ShiftMaster /></ProtectedByRole>} />
            <Route path="/defect-master" element={<ProtectedByRole allowedRoles={["superadmin"]}><DefectMaster /></ProtectedByRole>} />



            <Route
              path="*"
              element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />}
            />
          </Routes>
        </main>
      </div>

      {!hideLayout && <Footer />}
    </>
  );
}

export default App;