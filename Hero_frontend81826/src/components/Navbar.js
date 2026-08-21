
// // Code with updated navbar of the Sequence of master
// import React, { useEffect, useState } from "react";
// import {
//   FaBars,
//   FaChevronDown,
//   FaChevronRight,
//   FaTimes,
//   FaShieldAlt,
//   FaTachometerAlt,
//   FaIndustry,
//   FaTools,
//   FaClipboardList,
//   FaChartBar,
//   FaDatabase,
//   FaCog,
//   FaSignOutAlt,
//   FaFileAlt,
// } from "react-icons/fa";
// import { NavLink, useLocation, useNavigate } from "react-router-dom";
// import axios from "axios";
// import API_BASE_URL from "../config";
// import logo from "../Assets/hero-moto.png";

// const Navbar = ({ userRole: propUserRole }) => {
//   const [open, setOpen] = useState(false);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [expandedMenu, setExpandedMenu] = useState(null);

//   const [partScanStages, setPartScanStages] = useState([]);

//   const navigate = useNavigate();
//   const location = useLocation();

//   let user = {};
//   try {
//     user = JSON.parse(localStorage.getItem("user")) || {};
//   } catch {
//     user = {};
//   }

//   const username = user?.username || "User";
//   const userRole = String(propUserRole || user?.role || "").toLowerCase();
//   const firstLetter = username.charAt(0).toUpperCase();

//   const isSuperAdmin = userRole === "superadmin";
//   const isAdmin = userRole === "admin";
//   const isOperator = userRole === "operator";

//   const mastersItems = [
//     { to: "/plant-master", label: "Plant Master" },
//     { to: "/line-master", label: "Line Master" },
//     { to: "/stage-master", label: "Stage Master" },
//     { to: "/model-master", label: "Model Master" },
//     {
//       to: "/enginemodel-mapping",
//       label: "EIN Identifier Master",
//     },
//      { to: "/vin-model-master", label: "VIN Identifier Master" },
//     { to: "/process-master", label: "Operation Master" },
//     { to: "/route-master", label: "Route Master" },
//     { to: "/route-step-master", label: "Route Step Master" },
//     { to: "/part-master", label: "Part Master" },
//     { to: "/tool-master", label: "Tool Master" },
//     { to: "/tool-program-master", label: "Tool Program Master" },
//     // { to: "/enginemodel-mapping", label: "Engine Model Mapping" },
   
//     { to: "/barcode-rules-master", label: "Part Barcode Rule Master" },
//     { to: "/stage-part-requirement", label: "Stage Part Requirement Master" },
    
//     { to: "/unit-master", label: "Unit Master" },
//     { to: "/recipe-master", label: "Recipe Master" },
//     { to: "/recipe-process-master", label: "Recipe Process Master" },
//     { to: "/recipe-partscan-master", label: "Recipe Part Scan Master" },
//     { to: "/defect-master", label: "Defect Master" },
//     { to: "/stage-doc-master", label: "SOP Master" },
//     { to: "/shift-master", label: "Shift Master" },

   
//     { to: "/user-master", label: "User Master" },
    
    
//   ];

//   const configurationItems = [
//     { to: "/logical-name-master", label: "Logical Name Master" },
//     { to: "/mqtt-signal-master", label: "MQTT Signal Master" },
//     { to: "/plc-tag-master", label: "PLC Tag Master" },
//     { to: "/dataregisters", label: "Data Register Master"}
//   ];

//   const bypassItems = [
//     { to: "/bypass-all", label: "Stage Bypass" },
//     { to: "/engine-stage-bypass", label: "EIN/VIN Stage Bypass" },
//   ];

//   const subAssemblyItems = [
//     { to: "/stiffness-reports", label: "Stiffness Testing Reports" },
//     { to: "/fuelpump-reports", label: "Fuel Pump Reports" },
//     { to: "/hecu-benjobolt-reports", label: "Hecu Benjo Bolt Reports" },
//   ];

//   const engineLineReportItems = [
//     { to: "/engineline-process-reports", label: "Engine Process Reports" },
//     { to: "/engineline-partscan-reports", label: "Engine PartScan Reports" },
//   ];

//   const frameLineReportItems = [
//     { to: "/frameline-process-reports", label: "Frame Process Reports" },
//     { to: "/frameline-partscan-reports", label: "Frame PartScan Reports" },
//   ];

//   const otherReportItems = [
//   { to: "/enginewise-reports", label: "EIN/VIN Wise Reports" },
 
//   { to: "/sap-reports", label: "SAP Offline Reports" },
// ];

// const auditReportItems = [
//   { to: "/audit-trail", label: "Audit Trail Reports" },
//    { to: "/stage-bypass-report", label: "Stage Bypass Reports" },
// ];

//   const isPathActive = (path) => {
//     if (!path) return false;

//     if (path === "/") {
//       return location.pathname === "/";
//     }

//     return location.pathname === path || location.pathname.startsWith(`${path}/`);
//   };

//   const getActiveMenuKey = () => {
//   const path = location.pathname;

//   if (path === "/" || path === "/monitoring-dashboard") {
//     return "dashboard-menu";
//   }

//   if (path.startsWith("/part-scanning-monitoring")) {
//     return "part-scanning";
//   }

//   if (path.startsWith("/dctool-monitoring")) {
//     return "dctool";
//   }

//   if (path.startsWith("/leaktest-monitoring")) {
//     return "leaktest";
//   }

//   if (path.startsWith("/oil-filling")) {
//     return "oilfill";
//   }

//   if (mastersItems.some((item) => isPathActive(item.to))) {
//     return "masters";
//   }

//   if (configurationItems.some((item) => isPathActive(item.to))) {
//     return "configuration";
//   }

//   if (bypassItems.some((item) => isPathActive(item.to))) {
//     return "bypass";
//   }

//   if (subAssemblyItems.some((item) => isPathActive(item.to))) {
//     return "subassembly";
//   }

//   if (engineLineReportItems.some((item) => isPathActive(item.to))) {
//     return "engine-line-reports";
//   }

//   if (frameLineReportItems.some((item) => isPathActive(item.to))) {
//     return "frame-line-reports";
//   }

//   if (auditReportItems.some((item) => isPathActive(item.to))) {
//     return "audit-reports";
//   }

//   if (otherReportItems.some((item) => isPathActive(item.to))) {
//     return "other-reports";
//   }

//   return null;
// };

//   const handleLogout = () => {
//     localStorage.clear();
//     window.location.href = "/login";
//   };

//   useEffect(() => {
//     fetchStages();
//   }, []);

//   useEffect(() => {
//     if (isSidebarOpen) {
//       setExpandedMenu(getActiveMenuKey());
//     }
//   }, [isSidebarOpen, location.pathname]);

//   const fetchStages = async () => {
//     try {
//       const res = await axios.get(`${API_BASE_URL}/api/stages`);

//       const stages = Array.isArray(res.data)
//         ? res.data
//         : Array.isArray(res.data?.data)
//         ? res.data.data
//         : [];

//       const activeStages = stages.filter((stage) => stage.is_active === true);

//       const partScan = activeStages
//         .filter(
//           (stage) =>
//             String(stage.stage_type || "").trim().toUpperCase() === "PART_SCAN"
//         )
//         .sort((a, b) => Number(a.stage_no) - Number(b.stage_no));

//       setPartScanStages(partScan);
//     } catch (error) {
//       console.error("Error fetching stages:", error);
//       setPartScanStages([]);
//     }
//   };

//   const handleStageNavigate = (basePath, stageNo) => {
//     setIsSidebarOpen(false);
//     setExpandedMenu(null);
//     navigate(`${basePath}/${stageNo}`);
//   };

//   const handleNavigate = (path) => {
//     setIsSidebarOpen(false);
//     setExpandedMenu(null);
//     navigate(path);
//   };

//   const toggleMenu = (key) => {
//     setExpandedMenu((prev) => (prev === key ? null : key));
//   };

//   const mainMenuItems = [
//     ...(isSuperAdmin || isAdmin
//       ? [
//           {
//             label: "Dashboard",
//             type: "menu-dropdown",
//             key: "dashboard-menu",
//             icon: <FaTachometerAlt />,
//             children: [
//               { label: "Dashboard", to: "/" },
//               { label: "Monitoring Dashboard", to: "/monitoring-dashboard" },
//               { label: "Engine Health Status Screen", to: "/health-connection-engine"},
//               { label: "Frame Health Status Screen", to: "/health-connection-frame"}
//             ],
//           },
//         ]
//       : []),

//     ...(isSuperAdmin || isOperator
//       ? [
//           {
//             label: "Part Scanning",
//             type: "stage-dropdown",
//             key: "part-scanning",
//             basePath: "/part-scanning-monitoring",
//             icon: <FaClipboardList />,
//             children: partScanStages,
//           },
//         ]
//       : []),

//     ...(isOperator
//       ? [
//           {
//             to: "/HECU-scanning",
//             label: "HECU Scanning",
//             type: "normal",
//             icon: <FaTools />,
//           },
//         ]
//       : []),

//     ...(isOperator
//       ? [
//           {
//             to: "/harness-scanning",
//             label: "Harness Scanning",
//             type: "normal",
//             icon: <FaTools />,
//           },
//         ]
//       : []),

//       ...(isOperator
//       ? [
//           {
//             to: "/rework-screen",
//             label: "Rework Screen",
//             type: "normal",
//             icon: <FaTools />,
//           },
//         ]
//       : []),

//       ...(isOperator
//       ? [
//           {
//             to: "/sap-offline-engine",
//             label: "Engine SAP Screen",
//             type: "normal",
//             icon: <FaTools />,
//           },
//         ]
//       : []),
//   ];

//   const renderDropdownMenu = (item) => {
//     const isOpen = expandedMenu === item.key;
//     const isParentActive = getActiveMenuKey() === item.key;

//     return (
//       <div key={item.key} className="sidebar-menu-wrapper">
//         <button
//           className={`sidebar-menu-btn ${isOpen ? "menu-open" : ""} ${
//             isParentActive ? "parent-active" : ""
//           }`}
//           onClick={() => toggleMenu(item.key)}
//         >
//           <span className="sidebar-menu-left">
//             <span className="sidebar-icon">{item.icon}</span>
//             <span>{item.label}</span>
//           </span>

//           <span className="sidebar-arrow">
//             {isOpen ? <FaChevronDown /> : <FaChevronRight />}
//           </span>
//         </button>

//         {isOpen && (
//           <div className="sidebar-submenu">
//             {item.type === "stage-dropdown" ? (
//               item.children.length > 0 ? (
//                 item.children.map((stage) => {
//                   const stagePath = `${item.basePath}/${stage.stage_no}`;
//                   const isStageActive = isPathActive(stagePath);

//                   return (
//                     <button
//                       key={stage.stage_id || stage.stage_no}
//                       className={`sidebar-submenu-item ${
//                         isStageActive ? "submenu-active" : ""
//                       }`}
//                       onClick={() =>
//                         handleStageNavigate(item.basePath, stage.stage_no)
//                       }
//                     >
//                       <span className="submenu-dot" />
//                       <span>
//                         {stage.stage_name}{" "}
//                         <small className="stage-no">
//                           (Stage {stage.stage_no})
//                         </small>
//                       </span>
//                     </button>
//                   );
//                 })
//               ) : (
//                 <div className="submenu-empty">No stages found</div>
//               )
//             ) : (
//               item.children.map((child) => (
//                 <button
//                   key={child.to}
//                   className={`sidebar-submenu-item ${
//                     isPathActive(child.to) ? "submenu-active" : ""
//                   }`}
//                   onClick={() => handleNavigate(child.to)}
//                 >
//                   <span className="submenu-dot" />
//                   <span>{child.label}</span>
//                 </button>
//               ))
//             )}
//           </div>
//         )}
//       </div>
//     );
//   };

//   const renderGroupDropdown = ({ keyName, label, icon, items }) => {
//     const isOpen = expandedMenu === keyName;
//     const isParentActive = getActiveMenuKey() === keyName;

//     return (
//       <div className="sidebar-menu-wrapper" key={keyName}>
//         <button
//           className={`sidebar-menu-btn ${isOpen ? "menu-open" : ""} ${
//             isParentActive ? "parent-active" : ""
//           }`}
//           onClick={() => toggleMenu(keyName)}
//         >
//           <span className="sidebar-menu-left">
//             <span className="sidebar-icon">{icon}</span>
//             <span>{label}</span>
//           </span>

//           <span className="sidebar-arrow">
//             {isOpen ? <FaChevronDown /> : <FaChevronRight />}
//           </span>
//         </button>

//         {isOpen && (
//           <div className="sidebar-submenu">
//             {items.map((child) => (
//               <button
//                 key={child.to}
//                 className={`sidebar-submenu-item ${
//                   isPathActive(child.to) ? "submenu-active" : ""
//                 }`}
//                 onClick={() => handleNavigate(child.to)}
//               >
//                 <span className="submenu-dot" />
//                 <span>{child.label}</span>
//               </button>
//             ))}
//           </div>
//         )}
//       </div>
//     );
//   };

//   return (
//     <>
//       <style>
//         {`
//           body {
//             font-family: 'Montserrat', 'Inter', sans-serif;
//             background: #f6f8fb;
//           }

//           .app-navbar {
//             height: 58px;
//             background: #ffffff;
//             border-bottom: 1px solid #e6ebf1;
//             position: sticky;
//             top: 0;
//             z-index: 1050;
//             box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
//           }

//           .hamburger-btn {
//             width: 38px;
//             height: 38px;
//             border: 1px solid #e6ebf1;
//             border-radius: 10px;
//             background: #ffffff;
//             color: #132a4f;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             cursor: pointer;
//             margin-right: 14px;
//             transition: all 0.2s ease;
//           }

//           .hamburger-btn:hover {
//             background: #f4f7fb;
//             color: #e53935;
//             transform: translateY(-1px);
//           }

//           .navbar-logo {
//             height: 36px;
//             width: auto;
//             object-fit: contain;
//           }

//           .brand-title {
//             color: #17233d;
//             font-weight: 800;
//             letter-spacing: 0.4px;
//           }

//           .brand-title .brand-red {
//             color: #e53935;
//             font-size: 1.9rem;
//             line-height: 1;
//           }

//           .brand-title .brand-text {
//             font-size: 1.48rem;
//           }

//           .user-btn {
//             background: #ffffff;
//             border: 1px solid #edf0f5;
//             border-radius: 999px;
//             padding: 5px 12px 5px 5px;
//             font-weight: 700;
//             color: #1f2937;
//             display: flex;
//             align-items: center;
//             gap: 8px;
//             cursor: pointer;
//             box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
//             transition: all 0.2s ease;
//           }

//           .user-btn:hover {
//             border-color: #e53935;
//             box-shadow: 0 8px 18px rgba(229, 57, 53, 0.12);
//           }

//           .user-circle {
//             background: linear-gradient(135deg, #e53935, #c92335);
//             color: #fff;
//             width: 32px;
//             height: 32px;
//             border-radius: 50%;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             font-weight: 800;
//             font-size: 14px;
//           }

//           .dropdown-menu-custom {
//             position: absolute;
//             right: 0;
//             top: 48px;
//             background: #fff;
//             border: 1px solid #e5e7eb;
//             border-radius: 12px;
//             min-width: 180px;
//             box-shadow: 0 18px 35px rgba(15, 23, 42, 0.14);
//             overflow: hidden;
//             z-index: 3000;
//           }

//           .dropdown-menu-custom button {
//             width: 100%;
//             padding: 11px 14px;
//             border: none;
//             background: transparent;
//             text-align: left;
//             cursor: pointer;
//             font-size: 14px;
//             color: #1f2937;
//             transition: all 0.2s ease;
//           }

//           .dropdown-menu-custom button:hover:not(:disabled) {
//             background: #fff4f4;
//             color: #e53935;
//           }

//           .dropdown-menu-custom button:disabled {
//             color: #6b7280;
//             cursor: default;
//             background: #f9fafb;
//           }

//           .sidebar-overlay {
//             position: fixed;
//             top: 58px;
//             left: 0;
//             width: 100%;
//             height: calc(100vh - 58px);
//             background: rgba(15, 23, 42, 0.35);
//             backdrop-filter: blur(2px);
//             z-index: 1998;
//           }

//           .sidebar {
//             position: fixed;
//             top: 58px;
//             left: 0;
//             width: 290px;
//             max-width: 90%;
//             height: calc(100vh - 58px - 32px);
//             background: linear-gradient(180deg, #fbfdfd 0%, #eef6f6 100%);
//             color: #153451;
//             z-index: 1999;
//             box-shadow: 12px 0 28px rgba(15, 23, 42, 0.16);
//             transform: translateX(-105%);
//             transition: transform 0.32s ease;
//             border-right: 1px solid #dfe8e8;
//             display: flex;
//             flex-direction: column;
//             overflow: hidden;
//           }

//           .sidebar.open {
//             transform: translateX(0);
//           }

//           .sidebar-header {
//             flex: 0 0 auto;
//             background: rgba(255, 255, 255, 0.96);
//             backdrop-filter: blur(10px);
//             padding: 15px 12px 13px;
//             border-bottom: 1px solid #e6eeee;
//           }

//           .sidebar-brand-row {
//             display: flex;
//             align-items: center;
//             justify-content: space-between;
//             gap: 10px;
//           }

//           .sidebar-brand-left {
//             display: flex;
//             align-items: center;
//             gap: 10px;
//             min-width: 0;
//           }

//           .sidebar-mini-logo {
//             width: 36px;
//             height: 36px;
//             border-radius: 10px;
//             background: #ffffff;
//             border: 1px solid #e5ecec;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             overflow: hidden;
//             box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
//           }

//           .sidebar-mini-logo img {
//             width: 30px;
//             height: 30px;
//             object-fit: contain;
//           }

//           .sidebar-brand-name {
//             font-size: 17px;
//             font-weight: 800;
//             color: #12284a;
//             line-height: 1.1;
//             white-space: nowrap;
//           }

//           .sidebar-close {
//             width: 34px;
//             height: 34px;
//             border-radius: 9px;
//             border: 1px solid #e5ecec;
//             background: #ffffff;
//             color: #12284a;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             cursor: pointer;
//             transition: all 0.2s ease;
//             font-size: 16px;
//           }

//           .sidebar-close:hover {
//             background: #fff1f1;
//             color: #e53935;
//             border-color: #ffd0d0;
//           }

//           .sidebar-body {
//             flex: 1 1 auto;
//             overflow-y: auto;
//             padding: 14px 8px 12px;
//           }

//           .sidebar-body::-webkit-scrollbar {
//             width: 6px;
//           }

//           .sidebar-body::-webkit-scrollbar-track {
//             background: transparent;
//           }

//           .sidebar-body::-webkit-scrollbar-thumb {
//             background: #b9c5c5;
//             border-radius: 999px;
//           }

//           .sidebar-menu-wrapper {
//             margin-bottom: 6px;
//           }

//           .sidebar-link,
//           .sidebar-menu-btn {
//             width: 100%;
//             border: none;
//             outline: none;
//             text-decoration: none;
//             background: #edf3f3;
//             color: #153451;
//             min-height: 46px;
//             padding: 12px 13px;
//             border-radius: 8px;
//             margin-bottom: 6px;
//             font-size: 18px;
//             font-weight: 800;
//             display: flex;
//             align-items: center;
//             justify-content: space-between;
//             cursor: pointer;
//             transition: all 0.22s ease;
//           }

//           .sidebar-link {
//             justify-content: flex-start;
//             gap: 12px;
//           }

//           .sidebar-link:hover,
//           .sidebar-menu-btn:hover {
//             background: #e7eeee;
//             color: #09265a;
//             transform: translateX(2px);
//           }

//           .sidebar-link.active {
//             background: #082a7a;
//             color: #ffffff;
//             box-shadow: 0 8px 18px rgba(8, 42, 122, 0.22);
//           }

//           .sidebar-menu-btn.menu-open {
//             background: #edf3f3;
//             color: #09265a;
//           }

//           .sidebar-menu-btn.parent-active {
//             background: #fff4f4;
//             color: #e53935;
//             border: 1px solid rgba(229, 57, 53, 0.18);
//           }

//           .sidebar-menu-btn.parent-active.menu-open {
//             background: #fff4f4;
//             color: #e53935;
//           }

//           .sidebar-menu-left {
//             display: flex;
//             align-items: center;
//             gap: 12px;
//             min-width: 0;
//           }

//           .sidebar-icon {
//             width: 20px;
//             min-width: 20px;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             color: inherit;
//             font-size: 15px;
//           }

//           .sidebar-arrow {
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             font-size: 13px;
//             color: inherit;
//             opacity: 0.85;
//           }

//           .sidebar-submenu {
//             margin: 0 0 9px 0;
//             padding: 3px 0 3px 34px;
//             animation: submenuFade 0.18s ease;
//           }

//           @keyframes submenuFade {
//             from {
//               opacity: 0;
//               transform: translateY(-4px);
//             }
//             to {
//               opacity: 1;
//               transform: translateY(0);
//             }
//           }

//           .sidebar-submenu-item {
//             width: 100%;
//             border: none;
//             background: transparent;
//             color: #314257;
//             text-align: left;
//             padding: 9px 10px;
//             border-radius: 7px;
//             cursor: pointer;
//             font-size: 16px;
//             font-weight: 700;
//             margin-bottom: 3px;
//             display: flex;
//             align-items: flex-start;
//             gap: 8px;
//             line-height: 1.4;
//             transition: all 0.2s ease;
//           }

//           .sidebar-submenu-item:hover {
//             background: #ffffff;
//             color: #e53935;
//             box-shadow: 0 4px 10px rgba(15, 23, 42, 0.05);
//           }

//           .sidebar-submenu-item.submenu-active {
//             background: #ffffff;
//             color: #e53935;
//             font-weight: 900;
//             box-shadow: 0 5px 12px rgba(229, 57, 53, 0.12);
//           }

//           .sidebar-submenu-item.submenu-active .submenu-dot {
//             background: #e53935;
//             box-shadow: 0 0 0 4px rgba(229, 57, 53, 0.12);
//           }

//           .submenu-dot {
//             width: 6px;
//             height: 6px;
//             min-width: 6px;
//             border-radius: 50%;
//             background: #d63a46;
//             margin-top: 8px;
//           }

//           .stage-no {
//             color: #7b8794;
//             font-weight: 700;
//             font-size: 12px;
//           }

//           .sidebar-submenu-item.submenu-active .stage-no {
//             color: #e53935;
//           }

//           .submenu-empty {
//             color: #7c8794;
//             font-size: 14px;
//             font-weight: 700;
//             padding: 9px 10px;
//             background: #ffffff;
//             border-radius: 8px;
//             border: 1px dashed #d7e0e0;
//           }

//           .sidebar-footer {
//             flex: 0 0 auto;
//             padding: 12px 8px 14px;
//             background: #eef6f6;
//             border-top: 1px solid #dfe8e8;
//             box-shadow: 0 -8px 18px rgba(15, 23, 42, 0.05);
//           }

//           .sidebar-logout-btn {
//             width: 100%;
//             min-height: 46px;
//             border: none;
//             border-radius: 12px;
//             background: #df3345;
//             color: #ffffff;
//             font-size: 18px;
//             font-weight: 700;
//             display: flex;
//             align-items: center;
//             justify-content: flex-start;
//             gap: 11px;
//             padding: 15px 14px;
//             cursor: pointer;
//             transition: all 0.2s ease;
//             box-shadow: 0 9px 20px rgba(223, 51, 69, 0.2);
//           }

//           .sidebar-logout-btn:hover {
//             background: #c92537;
//             transform: translateY(-1px);
//           }

//           @media (max-width: 576px) {
//             .brand-title .brand-text {
//               font-size: 1.18rem;
//             }

//             .brand-title .brand-red {
//               font-size: 1.55rem;
//             }

//             .navbar-logo {
//               height: 30px;
//             }

//             .user-btn {
//               padding-right: 8px;
//               font-size: 13px;
//             }

//             .sidebar {
//               width: 285px;
//               height: calc(100vh - 58px - 28px);
//             }

//             .sidebar-link,
//             .sidebar-menu-btn {
//               font-size: 15px;
//             }
//           }
//         `}
//       </style>

//       <nav className="navbar app-navbar">
//         <div className="container-fluid position-relative d-flex align-items-center">
//           <div className="d-flex align-items-center">
//             <button
//               className="hamburger-btn"
//               onClick={() => setIsSidebarOpen(true)}
//               aria-label="Open sidebar"
//             >
//               <FaBars />
//             </button>

//             <img src={logo} alt="Hero Logo" className="navbar-logo" />
//           </div>

//           <div className="position-absolute start-50 translate-middle-x brand-title d-flex align-items-center">
//             <span className="brand-red">O</span>
//             <span className="brand-text">perate</span>
//             <span className="brand-red">X</span>
//           </div>

//           <div className="ms-auto position-relative">
//             <button className="user-btn" onClick={() => setOpen(!open)}>
//               <span className="user-circle">{firstLetter}</span>
//               <span>{username}</span>
//             </button>

//             {open && (
//               <div className="dropdown-menu-custom">
//                 <button disabled>Role: {user?.role || userRole || "N/A"}</button>
//                 <button onClick={handleLogout}>Logout</button>
//               </div>
//             )}
//           </div>
//         </div>
//       </nav>

//       {isSidebarOpen && (
//         <div
//           className="sidebar-overlay"
//           onClick={() => setIsSidebarOpen(false)}
//         />
//       )}

//       <aside className={`sidebar ${isSidebarOpen ? "open" : ""}`}>
//         <div className="sidebar-header">
//           <div className="sidebar-brand-row">
//             <div className="sidebar-brand-left">
//               <div className="sidebar-mini-logo">
//                 <img src={logo} alt="Logo" />
//               </div>

//               <div>
//                 <div className="sidebar-brand-name">OperateX</div>
//               </div>
//             </div>

//             <button
//               className="sidebar-close"
//               onClick={() => setIsSidebarOpen(false)}
//               aria-label="Close sidebar"
//             >
//               <FaTimes />
//             </button>
//           </div>
//         </div>

//         <div className="sidebar-body">
//           {mainMenuItems.map((item) => {
//             if (
//               item.type === "stage-dropdown" ||
//               item.type === "menu-dropdown"
//             ) {
//               return renderDropdownMenu(item);
//             }

//             return (
//               <NavLink
//                 key={item.to}
//                 to={item.to}
//                 className="sidebar-link"
//                 onClick={() => {
//                   setIsSidebarOpen(false);
//                   setExpandedMenu(null);
//                 }}
//               >
//                 <span className="sidebar-icon">{item.icon}</span>
//                 <span>{item.label}</span>
//               </NavLink>
//             );
//           })}

//           {isSuperAdmin &&
//             renderGroupDropdown({
//               keyName: "masters",
//               label: "Masters",
//               icon: <FaDatabase />,
//               items: mastersItems,
//             })}

//           {isSuperAdmin &&
//             renderGroupDropdown({
//               keyName: "configuration",
//               label: "Configuration",
//               icon: <FaCog />,
//               items: configurationItems,
//             })}

//           {(isSuperAdmin || isAdmin) &&
//             renderGroupDropdown({
//               keyName: "bypass",
//               label: "Bypass",
//               icon: <FaCog />,
//               items: bypassItems,
//             })}

//           {(isSuperAdmin || isAdmin) &&
//             renderGroupDropdown({
//               keyName: "subassembly",
//               label: "SubAssembly",
//               icon: <FaIndustry />,
//               items: subAssemblyItems,
//             })}

//           {(isSuperAdmin || isAdmin) &&
//             renderGroupDropdown({
//               keyName: "engine-line-reports",
//               label: "Engine Line Reports",
//               icon: <FaChartBar />,
//               items: engineLineReportItems,
//             })}

//           {(isSuperAdmin || isAdmin) &&
//             renderGroupDropdown({
//               keyName: "frame-line-reports",
//               label: "Frame Line Reports",
//               icon: <FaFileAlt />,
//               items: frameLineReportItems,
//             })}

//           {(isSuperAdmin || isAdmin) &&
//             renderGroupDropdown({
//               keyName: "other-reports",
//               label: "Other Reports",
//               icon: <FaClipboardList />,
//               items: otherReportItems,
//             })}

//             {isSuperAdmin &&
//   renderGroupDropdown({
//     keyName: "audit-reports",
//     label: "Audit Reports",
//     icon: <FaShieldAlt  />,
//     items: auditReportItems,
//   })}
//         </div>

//         <div className="sidebar-footer">
//           <button className="sidebar-logout-btn" onClick={handleLogout}>
//             <FaSignOutAlt />
//             <span>Logout</span>
//           </button>
//         </div>
//       </aside>
//     </>
//   );
// };

// export default Navbar;




// // Code with updated navbar of the Sequence of master
// import React, { useEffect, useState } from "react";
// import {
//   FaBars,
//   FaChevronDown,
//   FaChevronRight,
//   FaTimes,
//   FaTachometerAlt,
//   FaIndustry,
//   FaShieldAlt,
//   FaClipboardList,
//   FaChartBar,
//   FaDatabase,
//   FaCog,
//   FaSignOutAlt,
//   FaFileAlt,
//   FaMicrochip,
//   FaProjectDiagram,
//   FaRedoAlt,
//   FaCloudUploadAlt,
//   FaCarSide,
// } from "react-icons/fa";
// import { NavLink, useLocation, useNavigate } from "react-router-dom";
// import axios from "axios";
// import API_BASE_URL from "../config";
// import logo from "../Assets/hero-moto.png";

// const Navbar = ({ userRole: propUserRole }) => {
//   const [open, setOpen] = useState(false);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [expandedMenu, setExpandedMenu] = useState(null);

//   const [partScanStages, setPartScanStages] = useState([]);

//   const navigate = useNavigate();
//   const location = useLocation();

//   let user = {};
//   try {
//     user = JSON.parse(localStorage.getItem("user")) || {};
//   } catch {
//     user = {};
//   }

//   const displayName =
//     user?.full_name ||
//     user?.fullName ||
//     user?.username ||
//     "User";

//   const userRole = String(propUserRole || user?.role || "").toLowerCase();

//   const formattedRole = userRole
//     ? userRole.charAt(0).toUpperCase() + userRole.slice(1)
//     : "User";

//   const firstLetter = displayName.charAt(0).toUpperCase();

//   const isSuperAdmin = userRole === "superadmin";
//   const isAdmin = userRole === "admin";
//   const isOperator = userRole === "operator";

//   const mastersItems = [
//     { to: "/plant-master", label: "Plant Master" },
//     { to: "/line-master", label: "Line Master" },
//     { to: "/stage-master", label: "Stage Master" },
//     { to: "/model-master", label: "Model Master" },
//     {
//       to: "/enginemodel-mapping",
//       label: "EIN Identifier Master",
//     },
//      { to: "/vin-model-master", label: "VIN Identifier Master" },
//     { to: "/process-master", label: "Operation Master" },
//     { to: "/route-master", label: "Route Master" },
//     { to: "/route-step-master", label: "Route Step Master" },
//     { to: "/part-master", label: "Part Master" },
//     { to: "/tool-master", label: "Tool Master" },
//     { to: "/tool-program-master", label: "Tool Program Master" },
//     // { to: "/enginemodel-mapping", label: "Engine Model Mapping" },
   
//     { to: "/barcode-rules-master", label: "Part Barcode Rule Master" },
//     { to: "/stage-part-requirement", label: "Stage Part Requirement Master" },
    
//     { to: "/unit-master", label: "Unit Master" },
//     { to: "/recipe-master", label: "Recipe Master" },
//     { to: "/recipe-process-master", label: "Recipe Process Master" },
//     { to: "/recipe-partscan-master", label: "Recipe Part Scan Master" },
//     { to: "/defect-master", label: "Defect Master" },
//     { to: "/stage-doc-master", label: "SOP Master" },
//     { to: "/shift-master", label: "Shift Master" },

   
//     { to: "/user-master", label: "User Master" },
    
    
//   ];

//   const configurationItems = [
//     { to: "/logical-name-master", label: "Logical Name Master" },
//     { to: "/mqtt-signal-master", label: "MQTT Signal Master" },
//     { to: "/plc-tag-master", label: "PLC Tag Master" },
//     { to: "/dataregisters", label: "Data Register Master"}
//   ];

//   const bypassItems = [
//     { to: "/bypass-all", label: "Stage Bypass" },
//     { to: "/engine-stage-bypass", label: "EIN/VIN Stage Bypass" },
//   ];

//   const subAssemblyItems = [
//     { to: "/stiffness-reports", label: "Stiffness Testing Reports" },
//     { to: "/fuelpump-reports", label: "Fuel Pump Reports" },
//     { to: "/hecu-benjobolt-reports", label: "Hecu Benjo Bolt Reports" },
//   ];

//   const engineLineReportItems = [
//     { to: "/engineline-process-reports", label: "Engine Process Reports" },
//     { to: "/engineline-partscan-reports", label: "Engine Part Scan Reports" },
//   ];

//   const frameLineReportItems = [
//     { to: "/frameline-process-reports", label: "Frame Process Reports" },
//     { to: "/frameline-partscan-reports", label: "Frame Part Scan Reports" },
//   ];

//   const otherReportItems = [
//     { to: "/enginewise-reports", label: "EIN/VIN-wise Reports" },
//     { to: "/sap-reports", label: "SAP Offline Reports" },
//   ];

//   const auditReportItems = [
//     { to: "/audit-trail", label: "Audit Trail" },
//     { to: "/stage-bypass-report", label: "Stage Bypass Reports" },
//   ];

//   const isPathActive = (path) => {
//     if (!path) return false;

//     if (path === "/") {
//       return location.pathname === "/";
//     }

//     return location.pathname === path || location.pathname.startsWith(`${path}/`);
//   };

//   const getActiveMenuKey = () => {
//   const path = location.pathname;

//   if (path === "/" || path === "/monitoring-dashboard") {
//     return "dashboard-menu";
//   }

//   if (path.startsWith("/part-scanning-monitoring")) {
//     return "part-scanning";
//   }

//   if (path.startsWith("/dctool-monitoring")) {
//     return "dctool";
//   }

//   if (path.startsWith("/leaktest-monitoring")) {
//     return "leaktest";
//   }

//   if (path.startsWith("/oil-filling")) {
//     return "oilfill";
//   }

//   if (mastersItems.some((item) => isPathActive(item.to))) {
//     return "masters";
//   }

//   if (configurationItems.some((item) => isPathActive(item.to))) {
//     return "configuration";
//   }

//   if (bypassItems.some((item) => isPathActive(item.to))) {
//     return "bypass";
//   }

//   if (subAssemblyItems.some((item) => isPathActive(item.to))) {
//     return "subassembly";
//   }

//   if (engineLineReportItems.some((item) => isPathActive(item.to))) {
//     return "engine-line-reports";
//   }

//   if (frameLineReportItems.some((item) => isPathActive(item.to))) {
//     return "frame-line-reports";
//   }

//   if (auditReportItems.some((item) => isPathActive(item.to))) {
//     return "audit-reports";
//   }

//   if (otherReportItems.some((item) => isPathActive(item.to))) {
//     return "other-reports";
//   }

//   return null;
// };

//   const handleLogout = () => {
//     localStorage.clear();
//     window.location.href = "/login";
//   };

//   useEffect(() => {
//     fetchStages();
//   }, []);

//   useEffect(() => {
//     if (isSidebarOpen) {
//       setExpandedMenu(getActiveMenuKey());
//     }
//   }, [isSidebarOpen, location.pathname]);

//   const fetchStages = async () => {
//     try {
//       const res = await axios.get(`${API_BASE_URL}/api/stages`);

//       const stages = Array.isArray(res.data)
//         ? res.data
//         : Array.isArray(res.data?.data)
//         ? res.data.data
//         : [];

//       const activeStages = stages.filter((stage) => stage.is_active === true);

//       const partScan = activeStages
//         .filter(
//           (stage) =>
//             String(stage.stage_type || "").trim().toUpperCase() === "PART_SCAN"
//         )
//         .sort((a, b) => Number(a.stage_no) - Number(b.stage_no));

//       setPartScanStages(partScan);
//     } catch (error) {
//       console.error("Error fetching stages:", error);
//       setPartScanStages([]);
//     }
//   };

//   const handleStageNavigate = (basePath, stageNo) => {
//     setIsSidebarOpen(false);
//     setExpandedMenu(null);
//     navigate(`${basePath}/${stageNo}`);
//   };

//   const handleNavigate = (path) => {
//     setIsSidebarOpen(false);
//     setExpandedMenu(null);
//     navigate(path);
//   };

//   const toggleMenu = (key) => {
//     setExpandedMenu((prev) => (prev === key ? null : key));
//   };

//   const mainMenuItems = [
//     ...(isSuperAdmin || isAdmin
//       ? [
//           {
//             label: "Dashboard",
//             type: "menu-dropdown",
//             key: "dashboard-menu",
//             icon: <FaTachometerAlt />,
//             children: [
//               { label: "Dashboard", to: "/" },
//               { label: "Monitoring Dashboard", to: "/monitoring-dashboard" },
//               { label: "Engine Health Status Screen", to: "/health-connection-engine"},
//               { label: "Frame Health Status Screen", to: "/health-connection-frame"}
//             ],
//           },
//         ]
//       : []),

//     ...(isSuperAdmin || isOperator
//       ? [
//           {
//             label: "Part Scanning",
//             type: "stage-dropdown",
//             key: "part-scanning",
//             basePath: "/part-scanning-monitoring",
//             icon: <FaClipboardList />,
//             children: partScanStages,
//           },
//         ]
//       : []),

//     ...(isOperator
//       ? [
//           {
//             to: "/HECU-scanning",
//             label: "HECU Scanning",
//             type: "normal",
//             icon: <FaMicrochip />,
//           },
//         ]
//       : []),

//     ...(isOperator
//       ? [
//           {
//             to: "/harness-scanning",
//             label: "Harness Scanning",
//             type: "normal",
//             icon: <FaProjectDiagram />,
//           },
//         ]
//       : []),

//       ...(isOperator
//       ? [
//           {
//             to: "/rework-screen",
//             label: "Rework Screen",
//             type: "normal",
//             icon: <FaRedoAlt />,
//           },
//         ]
//       : []),

//       ...(isOperator
//       ? [
//           {
//             to: "/sap-offline-engine",
//             label: "Engine SAP Screen",
//             type: "normal",
//             icon: <FaCloudUploadAlt />,
//           },
//         ]
//       : []),
//   ];

//   const renderDropdownMenu = (item) => {
//     const isOpen = expandedMenu === item.key;
//     const isParentActive = getActiveMenuKey() === item.key;

//     return (
//       <div key={item.key} className="sidebar-menu-wrapper">
//         <button
//           className={`sidebar-menu-btn ${isOpen ? "menu-open" : ""} ${
//             isParentActive ? "parent-active" : ""
//           }`}
//           onClick={() => toggleMenu(item.key)}
//         >
//           <span className="sidebar-menu-left">
//             <span className="sidebar-icon">{item.icon}</span>
//             <span>{item.label}</span>
//           </span>

//           <span className="sidebar-arrow">
//             {isOpen ? <FaChevronDown /> : <FaChevronRight />}
//           </span>
//         </button>

//         {isOpen && (
//           <div className="sidebar-submenu">
//             {item.type === "stage-dropdown" ? (
//               item.children.length > 0 ? (
//                 item.children.map((stage) => {
//                   const stagePath = `${item.basePath}/${stage.stage_no}`;
//                   const isStageActive = isPathActive(stagePath);

//                   return (
//                     <button
//                       key={stage.stage_id || stage.stage_no}
//                       className={`sidebar-submenu-item ${
//                         isStageActive ? "submenu-active" : ""
//                       }`}
//                       onClick={() =>
//                         handleStageNavigate(item.basePath, stage.stage_no)
//                       }
//                     >
//                       <span className="submenu-dot" />
//                       <span>
//                         {stage.stage_name}{" "}
//                         <small className="stage-no">
//                           (Stage {stage.stage_no})
//                         </small>
//                       </span>
//                     </button>
//                   );
//                 })
//               ) : (
//                 <div className="submenu-empty">No stages found</div>
//               )
//             ) : (
//               item.children.map((child) => (
//                 <button
//                   key={child.to}
//                   className={`sidebar-submenu-item ${
//                     isPathActive(child.to) ? "submenu-active" : ""
//                   }`}
//                   onClick={() => handleNavigate(child.to)}
//                 >
//                   <span className="submenu-dot" />
//                   <span>{child.label}</span>
//                 </button>
//               ))
//             )}
//           </div>
//         )}
//       </div>
//     );
//   };

//   const renderSectionTitle = (title) => (
//     <div className="sidebar-section-title">{title}</div>
//   );

//   const renderGroupDropdown = ({
//     keyName,
//     label,
//     icon,
//     items,
//     restricted = false,
//   }) => {
//     const isOpen = expandedMenu === keyName;
//     const isParentActive = getActiveMenuKey() === keyName;

//     return (
//       <div className="sidebar-menu-wrapper" key={keyName}>
//         <button
//           className={`sidebar-menu-btn ${isOpen ? "menu-open" : ""} ${
//             isParentActive ? "parent-active" : ""
//           }`}
//           onClick={() => toggleMenu(keyName)}
//         >
//           <span className="sidebar-menu-left">
//             <span className="sidebar-icon">{icon}</span>

//             <span className="menu-label-wrapper">
//               <span>{label}</span>

              
//             </span>
//           </span>

//           <span className="sidebar-arrow">
//             {isOpen ? <FaChevronDown /> : <FaChevronRight />}
//           </span>
//         </button>

//         {isOpen && (
//           <div className="sidebar-submenu">
//             {items.map((child) => (
//               <button
//                 key={child.to}
//                 className={`sidebar-submenu-item ${
//                   isPathActive(child.to) ? "submenu-active" : ""
//                 }`}
//                 onClick={() => handleNavigate(child.to)}
//               >
//                 <span className="submenu-dot" />
//                 <span>{child.label}</span>
//               </button>
//             ))}
//           </div>
//         )}
//       </div>
//     );
//   };

//   return (
//     <>
//       <style>
//         {`
//           body {
//             font-family: 'Montserrat', 'Inter', sans-serif;
//             background: #f6f8fb;
//           }

//           .app-navbar {
//             height: 58px;
//             background: #ffffff;
//             border-bottom: 1px solid #e6ebf1;
//             position: sticky;
//             top: 0;
//             z-index: 1050;
//             box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
//           }

//           .hamburger-btn {
//             width: 38px;
//             height: 38px;
//             border: 1px solid #e6ebf1;
//             border-radius: 10px;
//             background: #ffffff;
//             color: #132a4f;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             cursor: pointer;
//             margin-right: 14px;
//             transition: all 0.2s ease;
//           }

//           .hamburger-btn:hover {
//             background: #f4f7fb;
//             color: #e53935;
//             transform: translateY(-1px);
//           }

//           .navbar-logo {
//             height: 36px;
//             width: auto;
//             object-fit: contain;
//           }

//           .brand-title {
//             color: #17233d;
//             font-weight: 800;
//             letter-spacing: 0.4px;
//           }

//           .brand-title .brand-red {
//             color: #e53935;
//             font-size: 1.9rem;
//             line-height: 1;
//           }

//           .brand-title .brand-text {
//             font-size: 1.48rem;
//           }

//           .user-btn {
//             background: #ffffff;
//             border: 1px solid #edf0f5;
//             border-radius: 999px;
//             padding: 5px 12px 5px 5px;
//             font-weight: 700;
//             color: #1f2937;
//             display: flex;
//             align-items: center;
//             gap: 8px;
//             cursor: pointer;
//             box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
//             transition: all 0.2s ease;
//           }

//           .user-btn:hover {
//             border-color: #e53935;
//             box-shadow: 0 8px 18px rgba(229, 57, 53, 0.12);
//           }

//           .user-circle {
//             background: linear-gradient(135deg, #e53935, #c92335);
//             color: #fff;
//             width: 32px;
//             height: 32px;
//             border-radius: 50%;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             font-weight: 800;
//             font-size: 14px;
//           }

//           .dropdown-menu-custom {
//             position: absolute;
//             right: 0;
//             top: 48px;
//             background: #fff;
//             border: 1px solid #e5e7eb;
//             border-radius: 12px;
//             min-width: 180px;
//             box-shadow: 0 18px 35px rgba(15, 23, 42, 0.14);
//             overflow: hidden;
//             z-index: 3000;
//           }

//           .dropdown-menu-custom button {
//             width: 100%;
//             padding: 11px 14px;
//             border: none;
//             background: transparent;
//             text-align: left;
//             cursor: pointer;
//             font-size: 14px;
//             color: #1f2937;
//             transition: all 0.2s ease;
//           }

//           .dropdown-menu-custom button:hover:not(:disabled) {
//             background: #fff4f4;
//             color: #e53935;
//           }

//           .dropdown-menu-custom button:disabled {
//             color: #6b7280;
//             cursor: default;
//             background: #f9fafb;
//           }

//           .sidebar-overlay {
//             position: fixed;
//             top: 58px;
//             left: 0;
//             width: 100%;
//             height: calc(100vh - 58px);
//             background: rgba(15, 23, 42, 0.35);
//             backdrop-filter: blur(2px);
//             z-index: 1998;
//           }

//           .sidebar {
//             position: fixed;
//             top: 58px;
//             left: 0;
//             width: 290px;
//             max-width: 90%;
//             height: calc(100vh - 58px - 32px);
//             background: linear-gradient(180deg, #ffffff 0%, #f7f9fc 100%);
//             color: #153451;
//             z-index: 1999;
//             box-shadow: 12px 0 28px rgba(15, 23, 42, 0.16);
//             transform: translateX(-105%);
//             transition: transform 0.32s ease;
//             border-right: 1px solid #dfe8e8;
//             display: flex;
//             flex-direction: column;
//             overflow: hidden;
//           }

//           .sidebar.open {
//             transform: translateX(0);
//           }

//           .sidebar-header {
//             flex: 0 0 auto;
//             background: rgba(255, 255, 255, 0.96);
//             backdrop-filter: blur(10px);
//             padding: 15px 12px 13px;
//             border-bottom: 1px solid #e6eeee;
//           }

//           .sidebar-brand-row {
//             display: flex;
//             align-items: center;
//             justify-content: space-between;
//             gap: 10px;
//           }

//           .sidebar-brand-left {
//             display: flex;
//             align-items: center;
//             gap: 10px;
//             min-width: 0;
//           }

//           .sidebar-mini-logo {
//             width: 36px;
//             height: 36px;
//             border-radius: 10px;
//             background: #ffffff;
//             border: 1px solid #e5ecec;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             overflow: hidden;
//             box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
//           }

//           .sidebar-mini-logo img {
//             width: 30px;
//             height: 30px;
//             object-fit: contain;
//           }

//           .sidebar-brand-name {
//             font-size: 17px;
//             font-weight: 800;
//             color: #12284a;
//             line-height: 1.1;
//             white-space: nowrap;
//           }

//           .sidebar-close {
//             width: 34px;
//             height: 34px;
//             border-radius: 9px;
//             border: 1px solid #e5ecec;
//             background: #ffffff;
//             color: #12284a;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             cursor: pointer;
//             transition: all 0.2s ease;
//             font-size: 16px;
//           }

//           .sidebar-close:hover {
//             background: #fff1f1;
//             color: #e53935;
//             border-color: #ffd0d0;
//           }

//           .sidebar-body {
//             flex: 1 1 auto;
//             overflow-y: auto;
//             padding: 14px 8px 12px;
//           }

//           .sidebar-body::-webkit-scrollbar {
//             width: 6px;
//           }

//           .sidebar-body::-webkit-scrollbar-track {
//             background: transparent;
//           }

//           .sidebar-body::-webkit-scrollbar-thumb {
//             background: #b9c5c5;
//             border-radius: 999px;
//           }

//           .sidebar-menu-wrapper {
//             margin-bottom: 6px;
//           }

//           .sidebar-link,
//           .sidebar-menu-btn {
//             width: 100%;
//             border: none;
//             border-left: 4px solid transparent;
//             outline: none;
//             text-decoration: none;
//             background: transparent;
//             color: #153451;
//             min-height: 46px;
//             padding: 12px 13px;
//             border-radius: 8px;
//             margin-bottom: 6px;
//             font-size: 15px;
//             font-weight: 700;
//             display: flex;
//             align-items: center;
//             justify-content: space-between;
//             cursor: pointer;
//             transition: all 0.22s ease;
//           }

//           .sidebar-link {
//             justify-content: flex-start;
//             gap: 12px;
//           }

//           .sidebar-link:hover,
//           .sidebar-menu-btn:hover {
//             background: #f1f4f8;
//             color: #132a4f;
//             transform: none;
//           }

//           .sidebar-link.active {
//             background: #ffffff;
//             color: #d92f40;
//             border-left: 4px solid #d92f40;
//             box-shadow: 0 5px 14px rgba(15, 23, 42, 0.07);
//           }

//           .sidebar-menu-btn.menu-open {
//             background: #edf3f3;
//             color: #09265a;
//           }

//           .sidebar-menu-btn.parent-active {
//             background: #ffffff;
//             color: #d92f40;
//             border: 1px solid #f2d8db;
//             border-left: 4px solid #d92f40;
//             box-shadow: 0 5px 14px rgba(15, 23, 42, 0.06);
//           }

//           .sidebar-menu-btn.parent-active.menu-open {
//             background: #fff4f4;
//             color: #e53935;
//           }

//           .sidebar-menu-left {
//             display: flex;
//             align-items: center;
//             gap: 12px;
//             min-width: 0;
//           }

//           .sidebar-icon {
//             width: 20px;
//             min-width: 20px;
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             color: inherit;
//             font-size: 15px;
//           }

//           .sidebar-arrow {
//             display: inline-flex;
//             align-items: center;
//             justify-content: center;
//             font-size: 13px;
//             color: inherit;
//             opacity: 0.85;
//           }

//           .sidebar-submenu {
//             margin: 0 0 9px 19px;
//             padding: 4px 0 4px 20px;
//             border-left: 1px solid #dde3eb;
//             animation: submenuFade 0.18s ease;
//           }

//           @keyframes submenuFade {
//             from {
//               opacity: 0;
//               transform: translateY(-4px);
//             }
//             to {
//               opacity: 1;
//               transform: translateY(0);
//             }
//           }

//           .sidebar-submenu-item {
//             width: 100%;
//             border: none;
//             background: transparent;
//             color: #314257;
//             text-align: left;
//             padding: 9px 10px;
//             border-radius: 7px;
//             cursor: pointer;
//             font-size: 14px;
//             font-weight: 600;
//             margin-bottom: 3px;
//             display: flex;
//             align-items: flex-start;
//             gap: 8px;
//             line-height: 1.4;
//             transition: all 0.2s ease;
//           }

//           .sidebar-submenu-item:hover {
//             background: #ffffff;
//             color: #e53935;
//             box-shadow: 0 4px 10px rgba(15, 23, 42, 0.05);
//           }

//           .sidebar-submenu-item.submenu-active {
//             background: #fff3f4;
//             color: #d92f40;
//             font-weight: 800;
//             box-shadow: none;
//           }

//           .sidebar-submenu-item.submenu-active .submenu-dot {
//             background: #e53935;
//             box-shadow: 0 0 0 4px rgba(229, 57, 53, 0.12);
//           }

//           .submenu-dot {
//             width: 5px;
//             height: 5px;
//             min-width: 5px;
//             border-radius: 50%;
//             background: #a5afbc;
//             margin-top: 8px;
//           }

//           .stage-no {
//             color: #7b8794;
//             font-weight: 700;
//             font-size: 12px;
//           }

//           .sidebar-submenu-item.submenu-active .stage-no {
//             color: #e53935;
//           }

//           .submenu-empty {
//             color: #7c8794;
//             font-size: 14px;
//             font-weight: 700;
//             padding: 9px 10px;
//             background: #ffffff;
//             border-radius: 8px;
//             border: 1px dashed #d7e0e0;
//           }


//           .sidebar-section-title {
//             padding: 16px 14px 7px;
//             color: #8793a3;
//             font-size: 11px;
//             font-weight: 800;
//             letter-spacing: 1.1px;
//             text-transform: uppercase;
//           }

//           .menu-label-wrapper {
//             display: flex;
//             align-items: center;
//             gap: 8px;
//             min-width: 0;
//           }

//           .access-badge {
//             background: #fff1f1;
//             color: #d72f3f;
//             border: 1px solid #ffd1d5;
//             border-radius: 999px;
//             padding: 2px 6px;
//             font-size: 8px;
//             font-weight: 900;
//             letter-spacing: 0.4px;
//           }

//           .user-details {
//             display: flex;
//             flex-direction: column;
//             align-items: flex-start;
//             line-height: 1.15;
//           }

//           .user-name {
//             max-width: 150px;
//             overflow: hidden;
//             text-overflow: ellipsis;
//             white-space: nowrap;
//             font-size: 13px;
//             font-weight: 800;
//             color: #1f2937;
//           }

//           .user-role {
//             font-size: 10px;
//             font-weight: 700;
//             color: #7b8794;
//             text-transform: capitalize;
//           }

//           .user-chevron {
//             font-size: 10px;
//             color: #7b8794;
//             transition: transform 0.2s ease;
//           }

//           .user-chevron.open {
//             transform: rotate(180deg);
//           }

//           .sidebar-footer {
//             flex: 0 0 auto;
//             padding: 12px 8px 14px;
//             background: #f7f9fc;
//             border-top: 1px solid #e3e8ef;
//             box-shadow: 0 -8px 18px rgba(15, 23, 42, 0.05);
//           }

//           .sidebar-logout-btn {
//             width: 100%;
//             min-height: 46px;
//             border: none;
//             border-radius: 12px;
//             background: #df3345;
//             color: #ffffff;
//             font-size: 18px;
//             font-weight: 700;
//             display: flex;
//             align-items: center;
//             justify-content: flex-start;
//             gap: 11px;
//             padding: 15px 14px;
//             cursor: pointer;
//             transition: all 0.2s ease;
//             box-shadow: 0 9px 20px rgba(223, 51, 69, 0.2);
//           }

//           .sidebar-logout-btn:hover {
//             background: #c92537;
//             transform: translateY(-1px);
//           }

//           @media (max-width: 576px) {
//             .brand-title .brand-text {
//               font-size: 1.18rem;
//             }

//             .brand-title .brand-red {
//               font-size: 1.55rem;
//             }

//             .navbar-logo {
//               height: 30px;
//             }

//             .user-btn {
//               padding-right: 8px;
//               font-size: 13px;
//             }

//             .sidebar {
//               width: 285px;
//               height: calc(100vh - 58px - 28px);
//             }

//             .sidebar-link,
//             .sidebar-menu-btn {
//               font-size: 15px;
//             }
//           }
//         `}
//       </style>

//       <nav className="navbar app-navbar">
//         <div className="container-fluid position-relative d-flex align-items-center">
//           <div className="d-flex align-items-center">
//             <button
//               className="hamburger-btn"
//               onClick={() => setIsSidebarOpen(true)}
//               aria-label="Open sidebar"
//             >
//               <FaBars />
//             </button>

//             <img src={logo} alt="Hero Logo" className="navbar-logo" />
//           </div>

//           <div className="position-absolute start-50 translate-middle-x brand-title d-flex align-items-center">
//             <span className="brand-red">O</span>
//             <span className="brand-text">perate</span>
//             <span className="brand-red">X</span>
//           </div>

//           <div className="ms-auto position-relative">
//             <button
//               className="user-btn"
//               onClick={() => setOpen((previous) => !previous)}
//               aria-expanded={open}
//               aria-label="Open user menu"
//             >
//               <span className="user-circle">{firstLetter}</span>

//               <span className="user-details">
//                 <span className="user-name">{displayName}</span>
//                 <span className="user-role">{formattedRole}</span>
//               </span>

//               <FaChevronDown
//                 className={`user-chevron ${open ? "open" : ""}`}
//               />
//             </button>

//             {open && (
//               <div className="dropdown-menu-custom">
//                 <button disabled>Role: {user?.role || userRole || "N/A"}</button>
//                 <button onClick={handleLogout}>Logout</button>
//               </div>
//             )}
//           </div>
//         </div>
//       </nav>

//       {isSidebarOpen && (
//         <div
//           className="sidebar-overlay"
//           onClick={() => setIsSidebarOpen(false)}
//         />
//       )}

//       <aside className={`sidebar ${isSidebarOpen ? "open" : ""}`}>
//         <div className="sidebar-header">
//           <div className="sidebar-brand-row">
//             <div className="sidebar-brand-left">
//               <div className="sidebar-mini-logo">
//                 <img src={logo} alt="Logo" />
//               </div>

//               <div>
//                 <div className="sidebar-brand-name">OperateX</div>
//               </div>
//             </div>

//             <button
//               className="sidebar-close"
//               onClick={() => setIsSidebarOpen(false)}
//               aria-label="Close sidebar"
//             >
//               <FaTimes />
//             </button>
//           </div>
//         </div>

//         <div className="sidebar-body">
//           {renderSectionTitle("Operations")}

//           {mainMenuItems.map((item) => {
//             if (
//               item.type === "stage-dropdown" ||
//               item.type === "menu-dropdown"
//             ) {
//               return renderDropdownMenu(item);
//             }

//             return (
//               <NavLink
//                 key={item.to}
//                 to={item.to}
//                 className="sidebar-link"
//                 onClick={() => {
//                   setIsSidebarOpen(false);
//                   setExpandedMenu(null);
//                 }}
//               >
//                 <span className="sidebar-icon">{item.icon}</span>
//                 <span>{item.label}</span>
//               </NavLink>
//             );
//           })}

//           {isSuperAdmin && renderSectionTitle("Administration")}

//           {isSuperAdmin &&
//             renderGroupDropdown({
//               keyName: "masters",
//               label: "Masters",
//               icon: <FaDatabase />,
//               items: mastersItems,
//             })}

//           {isSuperAdmin &&
//             renderGroupDropdown({
//               keyName: "configuration",
//               label: "Configuration",
//               icon: <FaCog />,
//               items: configurationItems,
//             })}

//           {(isSuperAdmin || isAdmin) &&
//             renderGroupDropdown({
//               keyName: "bypass",
//               label: "Bypass",
//               icon: <FaCog />,
//               items: bypassItems,
//             })}

//           {(isSuperAdmin || isAdmin) && renderSectionTitle("Reports")}

//           {(isSuperAdmin || isAdmin) &&
//             renderGroupDropdown({
//               keyName: "subassembly",
//               label: "Subassembly Reports",
//               icon: <FaIndustry />,
//               items: subAssemblyItems,
//             })}

//           {(isSuperAdmin || isAdmin) &&
//             renderGroupDropdown({
//               keyName: "engine-line-reports",
//               label: "Engine Line Reports",
//               icon: <FaChartBar />,
//               items: engineLineReportItems,
//             })}

//           {(isSuperAdmin || isAdmin) &&
//             renderGroupDropdown({
//               keyName: "frame-line-reports",
//               label: "Frame Line Reports",
//               icon: <FaFileAlt />,
//               items: frameLineReportItems,
//             })}

//           {(isSuperAdmin || isAdmin) &&
//             renderGroupDropdown({
//               keyName: "other-reports",
//               label: "Other Reports",
//               icon: <FaClipboardList />,
//               items: otherReportItems,
//             })}

//           {isSuperAdmin && renderSectionTitle("System")}

//           {isSuperAdmin &&
//             renderGroupDropdown({
//               keyName: "audit-reports",
//               label: "Audit Reports",
//               icon: <FaShieldAlt />,
//               items: auditReportItems,
//               restricted: true,
//             })}
//         </div>

//         <div className="sidebar-footer">
//           <button className="sidebar-logout-btn" onClick={handleLogout}>
//             <FaSignOutAlt />
//             <span>Logout</span>
//           </button>
//         </div>
//       </aside>
//     </>
//   );
// };

// export default Navbar;





// Code with updated navbar of the Sequence of master + Updated users



// Code with updated navbar of the Sequence of master
import React, { useEffect, useState } from "react";
import {
  FaBars,
  FaChevronDown,
  FaChevronRight,
  FaTimes,
  FaTachometerAlt,
  FaIndustry,
  FaClipboardList,
  FaChartBar,
  FaDatabase,
  FaCog,
  FaSignOutAlt,
  FaFileAlt,
  FaMicrochip,
  FaProjectDiagram,
  FaRedoAlt,
  FaCloudUploadAlt,
  FaCarSide,
} from "react-icons/fa";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import API_BASE_URL from "../config";
import logo from "../Assets/hero-moto.png";

const Navbar = ({ userRole: propUserRole }) => {
  const [open, setOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState(null);

  const [partScanStages, setPartScanStages] = useState([]);
  const [expandedPartScanLine, setExpandedPartScanLine] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    user = {};
  }

  const username = user?.username || "User";
  const userRole = String(propUserRole || user?.role || "").toLowerCase();
  const firstLetter = username.charAt(0).toUpperCase();

  const isSuperAdmin = userRole === "superadmin";
  const isAdmin = userRole === "admin";
  const isOperator = userRole === "operator";

  const mastersItems = [
    { to: "/plant-master", label: "Plant Master" },
    { to: "/line-master", label: "Line Master" },
    { to: "/stage-master", label: "Stage Master" },
    { to: "/model-master", label: "Model Master" },
    {
      to: "/enginemodel-mapping",
      label: "EIN Identifier Master",
    },
    {
      to: "/vin-model-master",
      label: "VIN Identifier Master",
    },
    {
      to: "/process-master",
      label: "Operation Master",
    },
    {
      to: "/route-master",
      label: "Route Master",
    },
    {
      to: "/route-step-master",
      label: "Route Step Master",
    },
    {
      to: "/part-master",
      label: "Part Master",
    },
    {
      to: "/tool-master",
      label: "Tool Master",
    },
    {
      to: "/tool-program-master",
      label: "Tool Program Master",
    },
    {
      to: "/barcode-rules-master",
      label: "Part Barcode Rule Master",
    },
    {
      to: "/stage-part-requirement",
      label: "Stage Part Requirement Master",
    },
    {
      to: "/unit-master",
      label: "Unit Master",
    },
    {
      to: "/recipe-master",
      label: "Recipe Master",
    },
    {
      to: "/recipe-process-master",
      label: "Recipe Process Master",
    },
    {
      to: "/recipe-partscan-master",
      label: "Recipe Part Scan Master",
    },
    {
      to: "/defect-master",
      label: "Defect Master",
    },
    {
      to: "/stage-doc-master",
      label: "SOP Master",
    },
    {
      to: "/shift-master",
      label: "Shift Master",
    },
    {
      to: "/user-master",
      label: "User Master",
    },
  ];

  const configurationItems = [
    {
      to: "/logical-name-master",
      label: "Logical Name Master",
    },
    {
      to: "/mqtt-signal-master",
      label: "MQTT Signal Master",
    },
    {
      to: "/plc-tag-master",
      label: "PLC Tag Master",
    },
    {
      to: "/dataregisters",
      label: "Data Register Master",
    },
  ];

  const bypassItems = [
    {
      to: "/bypass-all",
      label: "Stage Interlock Bypass",
    },
    {
      to: "/tool-interlock",
      label: "Tool Interlock Bypass",
    },
    {
      to: "/engine-stage-bypass",
      label: "EIN/VIN Stage Bypass",
    },

  ];

  const subAssemblyItems = [
    {
      to: "/stiffness-reports",
      label: "Stiffness Testing Reports",
    },
    {
      to: "/fuelpump-reports",
      label: "Fuel Pump Reports",
    },
    {
      to: "/hecu-benjobolt-reports",
      label: "Hecu Benjo Bolt Reports",
    },
  ];

  const engineLineReportItems = [
    {
      to: "/engineline-process-reports",
      label: "Engine Process Reports",
    },
    {
      to: "/engineline-partscan-reports",
      label: "Engine PartScan Reports",
    },
  ];

  const frameLineReportItems = [
    {
      to: "/frameline-process-reports",
      label: "Frame Process Reports",
    },
    {
      to: "/frameline-partscan-reports",
      label: "Frame PartScan Reports",
    },
  ];

  const auditReportItems = [
  {
    to: "/stage-bypass-report",
    label: "Stage Bypass Logs",
  },
  {
    to: "/tool-bypass-report",
    label: "Tool Bypass Logs",
  },
  {
    to: "/audit-trail",
    label: "Audit Trail",
  },
];

 const otherReportItems = [
  {
    to: "/enginewise-reports",
    label: "EIN/VIN Wise Reports",
  },
  {
    to: "/sap-reports",
    label: "SAP Offline Reports",
  },
];

  const isPathActive = (path) => {
    if (!path) {
      return false;
    }

    if (path === "/") {
      return location.pathname === "/";
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

 const getActiveMenuKey = () => {
  const path = location.pathname;

  if (
    path === "/" ||
    path === "/monitoring-dashboard" ||
    path === "/production-dashboard" ||
    path === "/quality-dashboard"
  ) {
    return "dashboard-menu";
  }

  if (
    path === "/health-connection-engine" ||
    path === "/health-connection-frame"
  ) {
    return "health-screen-menu";
  }

  if (
    path.startsWith("/part-scanning-monitoring") ||
    path === "/HECU-scanning" ||
    path === "/harness-scanning"
  ) {
    return "part-scanning";
  }

  if (path === "/rework-screen") {
    return "rework-menu";
  }

  if (
    path === "/sap-offline-engine" ||
    path === "/sap-offline-frame"
  ) {
    return "sap-screen-menu";
  }

  if (path.startsWith("/dctool-monitoring")) {
    return "dctool";
  }

  if (path.startsWith("/leaktest-monitoring")) {
    return "leaktest";
  }

  if (path.startsWith("/oil-filling")) {
    return "oilfill";
  }

  if (mastersItems.some((item) => isPathActive(item.to))) {
    return "masters";
  }

  if (configurationItems.some((item) => isPathActive(item.to))) {
    return "configuration";
  }

  if (bypassItems.some((item) => isPathActive(item.to))) {
    return "bypass";
  }

  if (subAssemblyItems.some((item) => isPathActive(item.to))) {
    return "subassembly";
  }

  if (engineLineReportItems.some((item) => isPathActive(item.to))) {
    return "engine-line-reports";
  }

  if (frameLineReportItems.some((item) => isPathActive(item.to))) {
    return "frame-line-reports";
  }

  if (auditReportItems.some((item) => isPathActive(item.to))) {
  return "audit-reports";
}

  if (otherReportItems.some((item) => isPathActive(item.to))) {
    return "other-reports";
  }

  return null;
};

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  useEffect(() => {
    fetchStages();
  }, []);

  useEffect(() => {
    if (isSidebarOpen) {
      setExpandedMenu(getActiveMenuKey());
    }
  }, [isSidebarOpen, location.pathname]);

  useEffect(() => {
  const currentPath = location.pathname;

  if (
    currentPath === "/HECU-scanning" ||
    currentPath === "/harness-scanning"
  ) {
    setExpandedPartScanLine("frame-subassembly");
    return;
  }

  if (!currentPath.startsWith("/part-scanning-monitoring/")) {
    return;
  }

  const pathParts = currentPath
    .split("/")
    .filter(Boolean);

  const stageNoFromPath = Number(
    pathParts[pathParts.length - 1]
  );

  const activeStage = partScanStages.find(
    (stage) =>
      Number(stage.stage_no) === stageNoFromPath
  );

  if (activeStage?.partScanLineKey) {
    setExpandedPartScanLine(
      activeStage.partScanLineKey
    );
  }
}, [location.pathname, partScanStages]);

  const getPartScanLineKey = (stage) => {
    const searchableLineText = [
      stage?.line_name,
      stage?.line_code,
      stage?.line_type,
      stage?.line_description,
      stage?.plant_line_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim()
      .toLowerCase();

    if (searchableLineText.includes("engine")) {
      return "engine";
    }

    if (
      searchableLineText.includes("frame") ||
      searchableLineText.includes("vehicle")
    ) {
      return "frame";
    }

    /*
      Fallback:
      Engine stages are generally in 1000 series.
      Frame stages are generally in 2000 series.
    */
    const stageNo = Number(stage?.stage_no);

    if (Number.isFinite(stageNo)) {
      return stageNo >= 2000 ? "frame" : "engine";
    }

    return "other";
  };

  const fetchStages = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/stages`);

      const stages = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
        ? res.data.data
        : [];

      const activeStages = stages.filter(
        (stage) =>
          stage.is_active === true ||
          String(stage.is_active).trim().toLowerCase() === "true" ||
          Number(stage.is_active) === 1
      );

      const hiddenPartScanStages = [10, 2010, 2011, 2012];

const partScan = activeStages
  .filter((stage) => {
    const stageType = String(stage.stage_type || "")
      .trim()
      .toUpperCase();

    const stageNo = Number(stage.stage_no);

    return (
      stageType === "PART_SCAN" &&
      !hiddenPartScanStages.includes(stageNo)
    );
  })
  .map((stage) => ({
    ...stage,
    partScanLineKey: getPartScanLineKey(stage),
  }))
  .sort(
    (a, b) =>
      Number(a.stage_no) - Number(b.stage_no)
  );

      setPartScanStages(partScan);
    } catch (error) {
      console.error("Error fetching stages:", error);
      setPartScanStages([]);
    }
  };

  const handleStageNavigate = (basePath, stageNo) => {
    setIsSidebarOpen(false);
    setExpandedMenu(null);
    navigate(`${basePath}/${stageNo}`);
  };

  const handleNavigate = (path) => {
    setIsSidebarOpen(false);
    setExpandedMenu(null);
    navigate(path);
  };

  const toggleMenu = (key) => {
    setExpandedMenu((previous) =>
      previous === key ? null : key
    );
  };

 const partScanLineGroups = [
  {
    key: "engine",
    label: "Engine Line 1",
    stages: partScanStages.filter(
      (stage) =>
        stage.partScanLineKey === "engine"
    ),
    staticItems: [],
  },
  {
    key: "frame",
    label: "Frame Line 1",
    stages: partScanStages.filter(
      (stage) =>
        stage.partScanLineKey === "frame"
    ),
    staticItems: [],
  },
  {
    key: "frame-subassembly",
    label: "Frame SubAssembly",
    stages: [],
    staticItems: [
      {
        to: "/HECU-scanning",
        label: "HECU Scanning",
        icon: <FaMicrochip />,
      },
      {
        to: "/harness-scanning",
        label: "Harness Scanning",
        icon: <FaProjectDiagram />,
      },
    ],
  },
];

const ungroupedPartScanStages =
  partScanStages.filter(
    (stage) =>
      stage.partScanLineKey === "other"
  );

 

  const mainMenuItems = [
  ...(isSuperAdmin || isAdmin || isOperator
    ? [
        {
          label: "Dashboard",
          type: "menu-dropdown",
          key: "dashboard-menu",
          icon: <FaTachometerAlt />,
          children: [
            {
              label: "Dashboard",
              to: "/",
            },
            {
              label: "Monitoring Dashboard",
              to: "/monitoring-dashboard",
            },
          ],
        },
      ]
    : []),

  ...(isSuperAdmin  || isOperator
    ? [
        {
          label: "Health Screens",
          type: "menu-dropdown",
          key: "health-screen-menu",
          icon: <FaMicrochip />,
          children: [
            {
              label: "Engine Health Status Screen",
              to: "/health-connection-engine",
            },
            {
              label: "Frame Health Status Screen",
              to: "/health-connection-frame",
            },
          ],
        },
      ]
    : []),

  ...(isSuperAdmin || isOperator
    ? [
        {
          label: "Part Scanning",
          type: "stage-dropdown",
          key: "part-scanning",
          basePath: "/part-scanning-monitoring",
          icon: <FaClipboardList />,
          children: partScanStages,
        },
      ]
    : []),

  ...(isOperator || isSuperAdmin
    ? [
        {
          label: "Rework",
          type: "menu-dropdown",
          key: "rework-menu",
          icon: <FaRedoAlt />,
          children: [
            {
              label: "Rework Screen",
              to: "/rework-screen",
            },
            {
              label: "Inline Rework Plan",
              to: "/inline-rework-plans"
            }
          ],
        },
      ]
    : []),

  ...(isOperator || isSuperAdmin
    ? [
        {
          label: "SAP Screen",
          type: "menu-dropdown",
          key: "sap-screen-menu",
          icon: <FaCloudUploadAlt />,
          children: [
            {
              label: "Engine SAP Screen",
              to: "/sap-offline-engine",
            },
            {
              label: "Frame SAP Screen",
              to: "/sap-offline-frame",
            },
          ],
        },
      ]
    : []),
];
  const renderPartScanStage = (
  item,
  stage,
  groupKey
) => {
  const stagePath =
    `${item.basePath}/${stage.stage_no}`;

  const isStageActive =
    isPathActive(stagePath);

  return (
    <button
      type="button"
      key={
        stage.stage_id ||
        `${groupKey}-${stage.stage_no}`
      }
      className={`sidebar-submenu-item part-scan-stage-item ${
        isStageActive
          ? "submenu-active"
          : ""
      }`}
      onClick={() =>
        handleStageNavigate(
          item.basePath,
          stage.stage_no
        )
      }
    >
      <span className="submenu-dot" />

      <span>
        {stage.stage_name}{" "}
        <small className="stage-no">
          (Stage {stage.stage_no})
        </small>
      </span>
    </button>
  );
};

  const renderPartScanLineGroup = (
  item,
  lineGroup
) => {
  const isLineOpen =
    expandedPartScanLine ===
    lineGroup.key;

  const staticItems =
    lineGroup.staticItems || [];

  const hasActiveDynamicStage =
    lineGroup.stages.some((stage) =>
      isPathActive(
        `${item.basePath}/${stage.stage_no}`
      )
    );

  const hasActiveStaticItem =
    staticItems.some((staticItem) =>
      isPathActive(staticItem.to)
    );

  const hasActiveStage =
    hasActiveDynamicStage ||
    hasActiveStaticItem;

  const hasItems =
    lineGroup.stages.length > 0 ||
    staticItems.length > 0;

  return (
    <div
      key={lineGroup.key}
      className="part-scan-line-group"
    >
      <button
        type="button"
        className={`part-scan-line-btn ${
          isLineOpen ? "line-open" : ""
        } ${
          hasActiveStage
            ? "line-active"
            : ""
        }`}
        onClick={() =>
          setExpandedPartScanLine(
            (previous) =>
              previous === lineGroup.key
                ? null
                : lineGroup.key
          )
        }
      >
        <span>{lineGroup.label}</span>

        <span className="part-scan-line-arrow">
          {isLineOpen ? (
            <FaChevronDown />
          ) : (
            <FaChevronRight />
          )}
        </span>
      </button>

      {isLineOpen && (
        <div className="part-scan-stage-list">
          {hasItems ? (
            <>
              {lineGroup.stages.map(
                (stage) =>
                  renderPartScanStage(
                    item,
                    stage,
                    lineGroup.key
                  )
              )}

              {staticItems.map((staticItem) => (
  <button
    type="button"
    key={staticItem.to}
    className={`sidebar-submenu-item part-scan-stage-item ${
      isPathActive(staticItem.to)
        ? "submenu-active"
        : ""
    }`}
    onClick={() =>
      handleNavigate(staticItem.to)
    }
  >
    <span className="submenu-dot" />

    <span>{staticItem.label}</span>
  </button>
))}
            </>
          ) : (
            <div className="submenu-empty line-empty">
              No stages found
            </div>
          )}
        </div>
      )}
    </div>
  );
};

  const renderDropdownMenu = (item) => {
  const isOpen =
    expandedMenu === item.key;

  const isParentActive =
    getActiveMenuKey() === item.key;

  return (
    <div
      key={item.key}
      className="sidebar-menu-wrapper"
    >
      <button
        type="button"
        className={`sidebar-menu-btn ${
          isOpen ? "menu-open" : ""
        } ${
          isParentActive
            ? "parent-active"
            : ""
        }`}
        onClick={() =>
          toggleMenu(item.key)
        }
      >
        <span className="sidebar-menu-left">
          <span className="sidebar-icon">
            {item.icon}
          </span>

          <span>{item.label}</span>
        </span>

        <span className="sidebar-arrow">
          {isOpen ? (
            <FaChevronDown />
          ) : (
            <FaChevronRight />
          )}
        </span>
      </button>

      {isOpen && (
        <div className="sidebar-submenu">
          {item.type ===
          "stage-dropdown" ? (
            item.children.length > 0 ? (
              <div className="part-scan-line-list">
                {partScanLineGroups.map(
                  (lineGroup) =>
                    renderPartScanLineGroup(
                      item,
                      lineGroup
                    )
                )}

                {ungroupedPartScanStages.length >
                  0 && (
                  <div className="part-scan-line-group">
                    <button
                      type="button"
                      className={`part-scan-line-btn ${
                        expandedPartScanLine ===
                        "other"
                          ? "line-open"
                          : ""
                      }`}
                      onClick={() =>
                        setExpandedPartScanLine(
                          (previous) =>
                            previous ===
                            "other"
                              ? null
                              : "other"
                        )
                      }
                    >
                      <span>
                        Other Line
                      </span>

                      <span className="part-scan-line-arrow">
                        {expandedPartScanLine ===
                        "other" ? (
                          <FaChevronDown />
                        ) : (
                          <FaChevronRight />
                        )}
                      </span>
                    </button>

                    {expandedPartScanLine ===
                      "other" && (
                      <div className="part-scan-stage-list">
                        {ungroupedPartScanStages.map(
                          (stage) =>
                            renderPartScanStage(
                              item,
                              stage,
                              "other"
                            )
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="submenu-empty">
                No stages found
              </div>
            )
          ) : (
            item.children.map(
              (child) => (
                <button
                  type="button"
                  key={child.to}
                  className={`sidebar-submenu-item ${
                    isPathActive(
                      child.to
                    )
                      ? "submenu-active"
                      : ""
                  }`}
                  onClick={() =>
                    handleNavigate(
                      child.to
                    )
                  }
                >
                  <span className="submenu-dot" />

                  <span>
                    {child.label}
                  </span>
                </button>
              )
            )
          )}
        </div>
      )}
    </div>
  );
};

  const renderGroupDropdown = ({
    keyName,
    label,
    icon,
    items,
  }) => {
    const isOpen = expandedMenu === keyName;
    const isParentActive =
      getActiveMenuKey() === keyName;

    return (
      <div
        className="sidebar-menu-wrapper"
        key={keyName}
      >
        <button
          type="button"
          className={`sidebar-menu-btn ${
            isOpen ? "menu-open" : ""
          } ${
            isParentActive ? "parent-active" : ""
          }`}
          onClick={() => toggleMenu(keyName)}
        >
          <span className="sidebar-menu-left">
            <span className="sidebar-icon">
              {icon}
            </span>

            <span>{label}</span>
          </span>

          <span className="sidebar-arrow">
            {isOpen ? (
              <FaChevronDown />
            ) : (
              <FaChevronRight />
            )}
          </span>
        </button>

        {isOpen && (
          <div className="sidebar-submenu">
            {items.map((child) => (
              <button
                type="button"
                key={child.to}
                className={`sidebar-submenu-item ${
                  isPathActive(child.to)
                    ? "submenu-active"
                    : ""
                }`}
                onClick={() =>
                  handleNavigate(child.to)
                }
              >
                <span className="submenu-dot" />
                <span>{child.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <style>
        {`
          body {
            font-family: 'Montserrat', 'Inter', sans-serif;
            background: #f6f8fb;
          }

          .app-navbar {
            height: 58px;
            background: #ffffff;
            border-bottom: 1px solid #e6ebf1;
            position: sticky;
            top: 0;
            z-index: 1050;
            box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
          }

          .hamburger-btn {
            width: 38px;
            height: 38px;
            border: 1px solid #e6ebf1;
            border-radius: 10px;
            background: #ffffff;
            color: #132a4f;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            margin-right: 14px;
            transition: all 0.2s ease;
          }

          .hamburger-btn:hover {
            background: #f4f7fb;
            color: #e53935;
            transform: translateY(-1px);
          }

          .navbar-logo {
            height: 36px;
            width: auto;
            object-fit: contain;
          }

          .brand-title {
            color: #17233d;
            font-weight: 800;
            letter-spacing: 0.4px;
          }

          .brand-title .brand-red {
            color: #e53935;
            font-size: 1.9rem;
            line-height: 1;
          }

          .brand-title .brand-text {
            font-size: 1.48rem;
          }

          .user-btn {
            background: #ffffff;
            border: 1px solid #edf0f5;
            border-radius: 999px;
            padding: 5px 12px 5px 5px;
            font-weight: 700;
            color: #1f2937;
            display: flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
            transition: all 0.2s ease;
          }

          .user-btn:hover {
            border-color: #e53935;
            box-shadow: 0 8px 18px rgba(229, 57, 53, 0.12);
          }

          .user-circle {
            background: linear-gradient(135deg, #e53935, #c92335);
            color: #ffffff;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            font-size: 14px;
          }

          .dropdown-menu-custom {
            position: absolute;
            right: 0;
            top: 48px;
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            min-width: 180px;
            box-shadow: 0 18px 35px rgba(15, 23, 42, 0.14);
            overflow: hidden;
            z-index: 3000;
          }

          .nested-menu-icon {
  width: 17px;
  min-width: 17px;
  margin-top: 3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #173655;
  font-size: 13px;
}

.sidebar-submenu-item:hover
  .nested-menu-icon,
.sidebar-submenu-item.submenu-active
  .nested-menu-icon {
  color: #e53935;
}

          .dropdown-menu-custom button {
            width: 100%;
            padding: 11px 14px;
            border: none;
            background: transparent;
            text-align: left;
            cursor: pointer;
            font-size: 14px;
            color: #1f2937;
            transition: all 0.2s ease;
          }

          .dropdown-menu-custom button:hover:not(:disabled) {
            background: #fff4f4;
            color: #e53935;
          }

          .dropdown-menu-custom button:disabled {
            color: #6b7280;
            cursor: default;
            background: #f9fafb;
          }

          .sidebar-overlay {
            position: fixed;
            top: 58px;
            left: 0;
            width: 100%;
            height: calc(100vh - 58px);
            background: rgba(15, 23, 42, 0.35);
            backdrop-filter: blur(2px);
            z-index: 1998;
          }

          .sidebar {
            position: fixed;
            top: 58px;
            left: 0;
            width: 290px;
            max-width: 90%;
            height: calc(100vh - 58px - 32px);
            background: linear-gradient(
              180deg,
              #fbfdfd 0%,
              #eef6f6 100%
            );
            color: #153451;
            z-index: 1999;
            box-shadow: 12px 0 28px rgba(15, 23, 42, 0.16);
            transform: translateX(-105%);
            transition: transform 0.32s ease;
            border-right: 1px solid #dfe8e8;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }

          .sidebar.open {
            transform: translateX(0);
          }

          .sidebar-header {
            flex: 0 0 auto;
            background: rgba(255, 255, 255, 0.96);
            backdrop-filter: blur(10px);
            padding: 15px 12px 13px;
            border-bottom: 1px solid #e6eeee;
          }

          .sidebar-brand-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
          }

          .sidebar-brand-left {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
          }

          .sidebar-mini-logo {
            width: 36px;
            height: 36px;
            border-radius: 10px;
            background: #ffffff;
            border: 1px solid #e5ecec;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
          }

          .sidebar-mini-logo img {
            width: 30px;
            height: 30px;
            object-fit: contain;
          }

          .sidebar-brand-name {
            font-size: 17px;
            font-weight: 800;
            color: #12284a;
            line-height: 1.1;
            white-space: nowrap;
          }

          .sidebar-close {
            width: 34px;
            height: 34px;
            border-radius: 9px;
            border: 1px solid #e5ecec;
            background: #ffffff;
            color: #12284a;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s ease;
            font-size: 16px;
          }

          .sidebar-close:hover {
            background: #fff1f1;
            color: #e53935;
            border-color: #ffd0d0;
          }

          .sidebar-body {
            flex: 1 1 auto;
            overflow-y: auto;
            padding: 14px 8px 12px;
          }

          .sidebar-body::-webkit-scrollbar {
            width: 6px;
          }

          .sidebar-body::-webkit-scrollbar-track {
            background: transparent;
          }

          .sidebar-body::-webkit-scrollbar-thumb {
            background: #b9c5c5;
            border-radius: 999px;
          }

          .sidebar-menu-wrapper {
            margin-bottom: 6px;
          }

          .sidebar-link,
          .sidebar-menu-btn {
            width: 100%;
            border: none;
            outline: none;
            text-decoration: none;
            background: #edf3f3;
            color: #153451;
            min-height: 46px;
            padding: 12px 13px;
            border-radius: 8px;
            margin-bottom: 6px;
            font-size: 18px;
            font-weight: 800;
            display: flex;
            align-items: center;
            justify-content: space-between;
            cursor: pointer;
            transition: all 0.22s ease;
          }

          .sidebar-link {
            justify-content: flex-start;
            gap: 12px;
          }

          .sidebar-link:hover,
          .sidebar-menu-btn:hover {
            background: #e7eeee;
            color: #09265a;
            transform: translateX(2px);
          }

          .sidebar-link.active {
            background: #082a7a;
            color: #ffffff;
            box-shadow: 0 8px 18px rgba(8, 42, 122, 0.22);
          }

          .sidebar-menu-btn.menu-open {
            background: #edf3f3;
            color: #09265a;
          }

          .sidebar-menu-btn.parent-active {
            background: #fff4f4;
            color: #e53935;
            border: 1px solid rgba(229, 57, 53, 0.18);
          }

          .sidebar-menu-btn.parent-active.menu-open {
            background: #fff4f4;
            color: #e53935;
          }

          .sidebar-menu-left {
            display: flex;
            align-items: center;
            gap: 12px;
            min-width: 0;
          }

          .sidebar-icon {
            width: 20px;
            min-width: 20px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: inherit;
            font-size: 15px;
          }

          .sidebar-arrow {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            color: inherit;
            opacity: 0.85;
          }

          .sidebar-submenu {
            margin: 0 0 9px 0;
            padding: 3px 0 3px 34px;
            animation: submenuFade 0.18s ease;
          }

          .part-scan-line-list {
            display: flex;
            flex-direction: column;
            gap: 6px;
          }

          .part-scan-line-group {
            width: 100%;
          }

          .part-scan-line-btn {
            width: 100%;
            min-height: 42px;
            border: 1px solid #dde7e7;
            border-radius: 8px;
            background: rgba(255, 255, 255, 0.72);
            color: #173655;
            padding: 10px 11px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            cursor: pointer;
            font-size: 15px;
            font-weight: 800;
            text-align: left;
            transition: all 0.2s ease;
          }

          .part-scan-line-btn:hover {
            background: #ffffff;
            border-color: #cbd9e2;
            color: #082a7a;
            transform: translateX(2px);
            box-shadow: 0 5px 12px rgba(15, 23, 42, 0.06);
          }

          .part-scan-line-btn.line-open {
            background: #ffffff;
            color: #082a7a;
            border-color: rgba(8, 42, 122, 0.22);
            box-shadow: 0 5px 12px rgba(8, 42, 122, 0.08);
          }

          .part-scan-line-btn.line-active {
            background: #fff4f4;
            color: #e53935;
            border-color: rgba(229, 57, 53, 0.18);
          }

          .part-scan-line-arrow {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex: 0 0 auto;
            font-size: 12px;
          }

          .part-scan-stage-list {
            margin-top: 4px;
            padding-left: 10px;
            animation: submenuFade 0.18s ease;
          }

          .part-scan-stage-item {
            font-size: 15px;
            padding-top: 8px;
            padding-bottom: 8px;
          }

          .line-empty {
            margin: 5px 0 3px;
            font-size: 13px;
          }

          @keyframes submenuFade {
            from {
              opacity: 0;
              transform: translateY(-4px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .sidebar-submenu-item {
            width: 100%;
            border: none;
            background: transparent;
            color: #314257;
            text-align: left;
            padding: 9px 10px;
            border-radius: 7px;
            cursor: pointer;
            font-size: 16px;
            font-weight: 700;
            margin-bottom: 3px;
            display: flex;
            align-items: flex-start;
            gap: 8px;
            line-height: 1.4;
            transition: all 0.2s ease;
          }

          .sidebar-submenu-item:hover {
            background: #ffffff;
            color: #e53935;
            box-shadow: 0 4px 10px rgba(15, 23, 42, 0.05);
          }

          .sidebar-submenu-item.submenu-active {
            background: #ffffff;
            color: #e53935;
            font-weight: 900;
            box-shadow: 0 5px 12px rgba(229, 57, 53, 0.12);
          }

          .sidebar-submenu-item.submenu-active .submenu-dot {
            background: #e53935;
            box-shadow: 0 0 0 4px rgba(229, 57, 53, 0.12);
          }

          .submenu-dot {
            width: 6px;
            height: 6px;
            min-width: 6px;
            border-radius: 50%;
            background: #d63a46;
            margin-top: 8px;
          }

          .stage-no {
            color: #7b8794;
            font-weight: 700;
            font-size: 12px;
          }

          .sidebar-submenu-item.submenu-active .stage-no {
            color: #e53935;
          }

          .submenu-empty {
            color: #7c8794;
            font-size: 14px;
            font-weight: 700;
            padding: 9px 10px;
            background: #ffffff;
            border-radius: 8px;
            border: 1px dashed #d7e0e0;
          }

          .sidebar-footer {
            flex: 0 0 auto;
            padding: 12px 8px 14px;
            background: #eef6f6;
            border-top: 1px solid #dfe8e8;
            box-shadow: 0 -8px 18px rgba(15, 23, 42, 0.05);
          }

          .sidebar-logout-btn {
            width: 100%;
            min-height: 46px;
            border: none;
            border-radius: 12px;
            background: #df3345;
            color: #ffffff;
            font-size: 18px;
            font-weight: 700;
            display: flex;
            align-items: center;
            justify-content: flex-start;
            gap: 11px;
            padding: 15px 14px;
            cursor: pointer;
            transition: all 0.2s ease;
            box-shadow: 0 9px 20px rgba(223, 51, 69, 0.2);
          }

          .sidebar-logout-btn:hover {
            background: #c92537;
            transform: translateY(-1px);
          }

          @media (max-width: 576px) {
            .brand-title .brand-text {
              font-size: 1.18rem;
            }

            .brand-title .brand-red {
              font-size: 1.55rem;
            }

            .navbar-logo {
              height: 30px;
            }

            .user-btn {
              padding-right: 8px;
              font-size: 13px;
            }

            .sidebar {
              width: 285px;
              height: calc(100vh - 58px - 28px);
            }

            .sidebar-link,
            .sidebar-menu-btn {
              font-size: 15px;
            }

            .sidebar-submenu {
              padding-left: 25px;
            }

            .part-scan-line-btn {
              font-size: 14px;
              padding: 9px 10px;
            }

            .part-scan-stage-item {
              font-size: 14px;
            }
          }
        `}
      </style>

      <nav className="navbar app-navbar">
        <div className="container-fluid position-relative d-flex align-items-center">
          <div className="d-flex align-items-center">
            <button
              type="button"
              className="hamburger-btn"
              onClick={() =>
                setIsSidebarOpen(true)
              }
              aria-label="Open sidebar"
            >
              <FaBars />
            </button>

            <img
              src={logo}
              alt="Hero Logo"
              className="navbar-logo"
            />
          </div>

          <div className="position-absolute start-50 translate-middle-x brand-title d-flex align-items-center">
            <span className="brand-red">O</span>
            <span className="brand-text">
              perate
            </span>
            <span className="brand-red">X</span>
          </div>

          <div className="ms-auto position-relative">
            <button
              type="button"
              className="user-btn"
              onClick={() =>
                setOpen((previous) => !previous)
              }
            >
              <span className="user-circle">
                {firstLetter}
              </span>

              <span>{username}</span>
            </button>

            {open && (
              <div className="dropdown-menu-custom">
                <button type="button" disabled>
                  Role:{" "}
                  {user?.role ||
                    userRole ||
                    "N/A"}
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {isSidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() =>
            setIsSidebarOpen(false)
          }
        />
      )}

      <aside
        className={`sidebar ${
          isSidebarOpen ? "open" : ""
        }`}
      >
        <div className="sidebar-header">
          <div className="sidebar-brand-row">
            <div className="sidebar-brand-left">
              <div className="sidebar-mini-logo">
                <img
                  src={logo}
                  alt="Logo"
                />
              </div>

              <div>
                <div className="sidebar-brand-name">
                  OperateX
                </div>
              </div>
            </div>

            <button
              type="button"
              className="sidebar-close"
              onClick={() =>
                setIsSidebarOpen(false)
              }
              aria-label="Close sidebar"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        <div className="sidebar-body">
          {mainMenuItems.map((item) => {
            if (
              item.type === "stage-dropdown" ||
              item.type === "menu-dropdown"
            ) {
              return renderDropdownMenu(item);
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className="sidebar-link"
                onClick={() => {
                  setIsSidebarOpen(false);
                  setExpandedMenu(null);
                }}
              >
                <span className="sidebar-icon">
                  {item.icon}
                </span>

                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {isSuperAdmin &&
            renderGroupDropdown({
              keyName: "masters",
              label: "Masters",
              icon: <FaDatabase />,
              items: mastersItems,
            })}

          {isSuperAdmin &&
            renderGroupDropdown({
              keyName: "configuration",
              label: "Configuration",
              icon: <FaCog />,
              items: configurationItems,
            })}

          {(isSuperAdmin || isAdmin) &&
            renderGroupDropdown({
              keyName: "bypass",
              label: "Bypass Control",
              icon: <FaCog />,
              items: bypassItems,
            })}

          {(isSuperAdmin || isAdmin) &&
            renderGroupDropdown({
              keyName: "subassembly",
              label: "SubAssembly",
              icon: <FaIndustry />,
              items: subAssemblyItems,
            })}

          {(isSuperAdmin || isAdmin) &&
            renderGroupDropdown({
              keyName: "engine-line-reports",
              label: "Engine Line Reports",
              icon: <FaChartBar />,
              items: engineLineReportItems,
            })}

          {(isSuperAdmin || isAdmin) &&
            renderGroupDropdown({
              keyName: "frame-line-reports",
              label: "Frame Line Reports",
              icon: <FaFileAlt />,
              items: frameLineReportItems,
            })}

            {(isSuperAdmin ) &&
  renderGroupDropdown({
    keyName: "audit-reports",
    label: "Audit Reports",
    icon: <FaFileAlt />,
    items: auditReportItems,
  })}

          {(isSuperAdmin || isAdmin) &&
            renderGroupDropdown({
              keyName: "other-reports",
              label: "Other Reports",
              icon: <FaClipboardList />,
              items: otherReportItems,
            })}
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogout}
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Navbar;