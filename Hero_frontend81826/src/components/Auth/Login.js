
// import { useEffect, useState } from "react";
// import { Eye, EyeOff, User, Lock, AlertCircle } from "lucide-react";
// import "bootstrap/dist/css/bootstrap.min.css";
// import Bike from "../../Assets/x440-right-side-view-16.avif";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import API_BASE_URL from "../../config";

// export default function HeroLoginPage() {
//   const [showPassword, setShowPassword] = useState(false);

//   const [formData, setFormData] = useState({
//     username: "",
//     password: "",
//   });

//   const [loading, setLoading] = useState(false);
//   const [errorMsg, setErrorMsg] = useState("");
//   const [shake, setShake] = useState(false);

//   const [introDone, setIntroDone] = useState(false);

//   const navigate = useNavigate();

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setIntroDone(true);
//     }, 2300);

//     return () => clearTimeout(timer);
//   }, []);

//   const triggerError = (message) => {
//     setErrorMsg(message);
//     setShake(true);

//     setTimeout(() => {
//       setShake(false);
//     }, 500);
//   };

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const handleLogin = async (e) => {
//     e.preventDefault();

//     if (!formData.username.trim() || !formData.password.trim()) {
//       triggerError("Please enter username and password.");
//       return;
//     }

//     try {
//       setLoading(true);

//       const res = await axios.post(`${API_BASE_URL}/api/usersmaster/login`, {
//         username: formData.username.trim(),
//         password: formData.password.trim(),
//       });

//       localStorage.setItem("token", res.data.token);
//       localStorage.setItem("user", JSON.stringify(res.data.user));
//       localStorage.setItem("isAuthenticated", "true");

//       setErrorMsg("");
//       navigate("/", { replace: true });
//     } catch (error) {
//       console.error("Login failed:", error);

//       const message =
//         error?.response?.data?.message ||
//         error?.response?.data?.error ||
//         "Wrong username or password.";

//       triggerError(message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="hero-login-page">
//       {/* ================= BACKGROUND ================= */}
//       <div className="login-bg-left">
//         <div className="industrial-grid" />
//         <div className="diagonal-lines" />
//         <div className="red-glow-one" />
//         <div className="red-glow-two" />
//         <div className="road-layer" />
//       </div>

//       <div className="login-bg-right">
//         <div className="red-panel-shine" />
//         <div className="vertical-brand-text">HERO</div>
//       </div>

//       {/* ================= TOP LOGO ================= */}
//       <img src="/Artboard 2.png" alt="Thetavega" className="top-logo" />

//       {/* ================= TOP STATUS CHIP ================= */}
     

//       {/* ================= LEFT BRAND TEXT ================= */}
//       <div className={`brand-copy ${introDone ? "brand-active" : ""}`}>
      
       
     
        
//       </div>

//       {/* ================= MOVING BIKE INTRO ================= */}
//       <div className={`bike-stage ${introDone ? "intro-complete" : ""}`}>
        
//         <div className="bike-shadow" />
//         <img src={Bike} alt="Harley Davidson X440" className="bike-img" />

//         <div className="speed-line line-one" />
//         <div className="speed-line line-two" />
//         <div className="speed-line line-three" />
//         <div className="speed-line line-four" />

//         <div className="dust dust-one" />
//         <div className="dust dust-two" />
//         <div className="dust dust-three" />
//       </div>

//       {/* ================= LOGIN CARD ================= */}
//       <div
//         className={`login-card-wrapper ${introDone ? "show-login" : ""} ${
//           shake ? "shake-card" : ""
//         }`}
//       >
//         <div className="login-card-border">
//           <form onSubmit={handleLogin} className="login-card">
          

//             <div className="text-center mb-4 login-head">
//               <img src="/hero-logo.png" alt="Hero" className="hero-logo" />

//               <div className="login-title">Welcome Back</div>
//               <div className="login-subtitle">Login to continue</div>
//             </div>

//             {/* Username */}
//             <div className="floating-group">
//               <input
//                 type="text"
//                 name="username"
//                 className={`floating-input ${errorMsg ? "input-error" : ""}`}
//                 placeholder="Username"
//                 value={formData.username}
//                 onChange={handleChange}
//                 autoComplete="username"
//               />

//               <label className="floating-label">
//                 <User size={15} style={{ marginRight: "7px" }} />
//                 Username
//               </label>
//             </div>

//             {/* Password */}
//             <div className="floating-group position-relative">
//               <input
//                 type={showPassword ? "text" : "password"}
//                 name="password"
//                 className={`floating-input ${errorMsg ? "input-error" : ""}`}
//                 placeholder="Password"
//                 value={formData.password}
//                 onChange={handleChange}
//                 autoComplete="current-password"
//               />

//               <label className="floating-label">
//                 <Lock size={15} style={{ marginRight: "7px" }} />
//                 Password
//               </label>

//               <button
//                 type="button"
//                 onClick={() => setShowPassword((prev) => !prev)}
//                 className="password-eye-btn"
//                 aria-label={showPassword ? "Hide password" : "Show password"}
//               >
//                 {showPassword ? <EyeOff size={21} /> : <Eye size={21} />}
//               </button>
//             </div>

//             {/* Error Message */}
//             {errorMsg && (
//               <div className="login-error-message">
//                 <AlertCircle size={18} />
//                 <span>{errorMsg}</span>
//               </div>
//             )}

//             {/* Login Button */}
//             <button type="submit" disabled={loading} className="login-btn">
//               <span className="btn-shine" />

//               {loading ? (
//                 <span className="d-flex justify-content-center align-items-center gap-2 position-relative">
//                   <span
//                     className="spinner-border spinner-border-sm"
//                     role="status"
//                     aria-hidden="true"
//                   />
//                   Logging in...
//                 </span>
//               ) : (
//                 <span className="position-relative">Login</span>
//               )}
//             </button>

//             <div className="login-footer-note">
//               Authorized access only
//             </div>
//           </form>
//         </div>
//       </div>

//       {/* ================= BOTTOM ROAD STRIP ================= */}
//       <div className="bottom-strip">
//         <div className="moving-road" />
//       </div>

//       <style>
//         {`
//           .hero-login-page {
//             height: 100vh;
//             width: 100%;
//             position: relative;
//             overflow: hidden;
//             background: #070707;
//             font-family: Inter, Poppins, Arial, sans-serif;
//           }

//           .login-bg-left {
//             position: absolute;
//             inset: 0 auto 0 0;
//             width: 70%;
//             background:
//               radial-gradient(circle at 34% 48%, rgba(220,0,0,0.28), transparent 34%),
//               radial-gradient(circle at 8% 88%, rgba(255,106,0,0.16), transparent 28%),
//               linear-gradient(135deg, #646363 0%, #3b3a3a 42%, #151515 100%);
//             overflow: hidden;
//           }

//           .login-bg-right {
//             position: absolute;
//             inset: 0 0 0 auto;
//             width: 34%;
//             background:
//               linear-gradient(135deg, #5d0202 0%, #970505 42%, #dc2626 100%);
//             overflow: hidden;
//           }

//           .login-bg-right::after {
//             content: "";
//             position: absolute;
//             left: -100px;
//             top: -10%;
//             width: 170px;
//             height: 120%;
//             background: rgba(0,0,0,0.24);
//             transform: skewX(-12deg);
//           }

//           .login-bg-right::before {
//             content: "";
//             position: absolute;
//             inset: 0;
//             background:
//               linear-gradient(120deg, transparent 0%, rgba(255,255,255,0.18) 42%, transparent 58%);
//             transform: translateX(-120%);
//             animation: redPanelSweep 4.8s ease-in-out infinite;
//           }

//           .red-panel-shine {
//             position: absolute;
//             inset: 0;
//             background:
//               radial-gradient(circle at 50% 35%, rgba(255,255,255,0.16), transparent 30%),
//               linear-gradient(to bottom, rgba(255,255,255,0.07), transparent 55%);
//             opacity: 0.75;
//           }

//           .vertical-brand-text {
//             position: absolute;
//             right: -28px;
//             top: 48%;
//             transform: translateY(-50%) rotate(90deg);
//             font-size: 118px;
//             line-height: 1;
//             letter-spacing: 16px;
//             font-weight: 950;
//             color: rgba(255,255,255,0.08);
//             z-index: 1;
//             user-select: none;
//           }

//           .industrial-grid {
//             position: absolute;
//             inset: 0;
//             background-image:
//               linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px),
//               linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px);
//             background-size: 42px 42px;
//             mask-image: linear-gradient(to right, rgba(0,0,0,0.95), transparent);
//             opacity: 0.36;
//             animation: gridMove 16s linear infinite;
//           }

//           .diagonal-lines {
//             position: absolute;
//             inset: 0;
//             background:
//               repeating-linear-gradient(
//                 115deg,
//                 transparent 0px,
//                 transparent 42px,
//                 rgba(255,255,255,0.035) 44px,
//                 transparent 46px
//               );
//             opacity: 0.52;
//           }

//           .red-glow-one {
//             position: absolute;
//             width: 720px;
//             height: 720px;
//             left: 11%;
//             top: 14%;
//             border-radius: 50%;
//             background: radial-gradient(circle, rgba(220,0,0,0.38), rgba(220,0,0,0.12) 45%, transparent 70%);
//             filter: blur(65px);
//             animation: glowPulse 4s ease-in-out infinite;
//           }

//           .red-glow-two {
//             position: absolute;
//             width: 400px;
//             height: 400px;
//             right: 4%;
//             bottom: 6%;
//             border-radius: 50%;
//             background: radial-gradient(circle, rgba(255,90,0,0.24), transparent 68%);
//             filter: blur(50px);
//             animation: glowPulseSmall 5s ease-in-out infinite;
//           }

//           .road-layer {
//             position: absolute;
//             left: 0;
//             right: -80px;
//             bottom: 64px;
//             height: 115px;
//             background:
//               linear-gradient(to bottom, transparent, rgba(0,0,0,0.28)),
//               repeating-linear-gradient(
//                 90deg,
//                 rgba(255,255,255,0.16) 0px,
//                 rgba(255,255,255,0.16) 72px,
//                 transparent 72px,
//                 transparent 150px
//               );
//             opacity: 0.12;
//             transform: perspective(400px) rotateX(62deg);
//             transform-origin: bottom;
//             animation: roadMove 1.1s linear infinite;
//           }

//           .top-logo {
//             position: absolute;
//             top: 20px;
//             left: 40px;
//             height: 82px;
//             z-index: 45;
//             opacity: 0;
//             animation: logoFadeDown 0.85s ease 0.2s forwards;
//             filter: drop-shadow(0 12px 20px rgba(0,0,0,0.28));
//           }

//           .system-chip {
//             position: absolute;
//             top: 28px;
//             right: 42px;
//             z-index: 46;
//             display: flex;
//             align-items: center;
//             gap: 8px;
//             padding: 9px 14px;
//             border-radius: 999px;
//             border: 1px solid rgba(255,255,255,0.16);
//             background: rgba(10,10,10,0.28);
//             backdrop-filter: blur(14px);
//             color: rgba(255,255,255,0.84);
//             font-size: 11px;
//             letter-spacing: 1.3px;
//             font-weight: 850;
//             opacity: 0;
//             transform: translateY(-12px);
//           }

//           .system-chip.show-chip {
//             animation: chipReveal 0.7s ease forwards;
//           }

//           .chip-dot {
//             width: 8px;
//             height: 8px;
//             border-radius: 50%;
//             background: #22c55e;
//             box-shadow: 0 0 12px rgba(34,197,94,0.85);
//             animation: chipPulse 1.4s ease-in-out infinite;
//           }

//           .brand-copy {
//             position: absolute;
//             left: 54px;
//             bottom: 74px;
//             z-index: 18;
//             color: white;
//             opacity: 0;
//             transform: translateY(18px);
//           }

//           .brand-copy.brand-active {
//             animation: brandReveal 0.9s ease forwards;
//           }

//           .brand-mini {
//             color: #ff3b3b;
//             font-size: 13px;
//             letter-spacing: 3px;
//             font-weight: 900;
//             margin-bottom: 9px;
//           }

//           .brand-title {
//             font-size: 45px;
//             line-height: 0.98;
//             font-weight: 950;
//             letter-spacing: -1.7px;
//           }

//           .brand-title-outline {
//             font-size: 50px;
//             line-height: 0.98;
//             font-weight: 950;
//             letter-spacing: -1.7px;
//             color: transparent;
//             -webkit-text-stroke: 1.2px rgba(255,255,255,0.72);
//           }

//           .brand-line {
//             margin-top: 12px;
//             color: rgba(255,255,255,0.7);
//             font-size: 14px;
//             font-weight: 650;
//           }

//           .bike-stage {
//             position: absolute;
//             left: 0;
//             top: 50%;
//             width: 800px;
//             height: 370px;
//             z-index: 32;
//             transform: translate(-116%, -50%);
//             animation: bikeRideAcross 2.28s cubic-bezier(0.16, 0.94, 0.2, 1) forwards;
//           }

//           .bike-stage.intro-complete {
//             animation: bikeSettle 0.75s ease forwards, bikeFloat 4.2s ease-in-out 0.75s infinite;
//           }

//           .bike-img {
//             position: absolute;
//             width: 800px;
//             left: 0;
//             top: 40px;
//             z-index: 5;
//             filter:
//               drop-shadow(0 32px 34px rgba(0,0,0,0.48))
//               drop-shadow(0 0 14px rgba(220,0,0,0.16));
//           }

          

          

//           .bike-shadow {
//             position: absolute;
//             left: 90px;
//             bottom: 42px;
//             width: 570px;
//             height: 34px;
//             border-radius: 50%;
//             background: rgba(0,0,0,0.44);
//             filter: blur(15px);
//             z-index: 1;
//             animation: shadowPulse 0.85s ease-in-out infinite;
//           }

//           .speed-line {
//             position: absolute;
//             left: -190px;
//             height: 3px;
//             border-radius: 999px;
//             background: linear-gradient(to right, transparent, rgba(255,255,255,0.9), rgba(220,0,0,0.74), transparent);
//             z-index: 2;
//             opacity: 0;
//             animation: speedLine 0.52s ease-in-out infinite;
//           }

//           .line-one {
//             top: 105px;
//             width: 260px;
//             animation-delay: 0s;
//           }

//           .line-two {
//             top: 170px;
//             width: 190px;
//             animation-delay: 0.12s;
//           }

//           .line-three {
//             top: 235px;
//             width: 290px;
//             animation-delay: 0.24s;
//           }

//           .line-four {
//             top: 284px;
//             width: 210px;
//             animation-delay: 0.34s;
//           }

//           .intro-complete .speed-line {
//             display: none;
//           }

//           .dust {
//             position: absolute;
//             bottom: 58px;
//             left: 70px;
//             width: 11px;
//             height: 11px;
//             border-radius: 50%;
//             background: rgba(255,255,255,0.35);
//             filter: blur(4px);
//             animation: dustFly 0.9s ease-in-out infinite;
//             z-index: 2;
//           }

//           .dust-two {
//             left: 120px;
//             animation-delay: 0.18s;
//             width: 8px;
//             height: 8px;
//           }

//           .dust-three {
//             left: 180px;
//             animation-delay: 0.34s;
//             width: 14px;
//             height: 14px;
//           }

//           .intro-complete .dust {
//             opacity: 0.18;
//           }

//           .login-card-wrapper {
//             position: absolute;
//             left: 70%;
//             top: 50%;
//             width: 560px;
//             padding: 12px;
//             border-radius: 26px;
//             z-index: 24;
//             opacity: 0;
//             pointer-events: none;
//             transform: translate(-34%, -50%) scale(0.93);
//             filter: blur(12px);
//           }

//           .login-card-wrapper.show-login {
//             pointer-events: auto;
//             animation: loginRevealBehindBike 0.95s cubic-bezier(0.16, 0.94, 0.2, 1) forwards;
//           }

//           .login-card-border {
//             position: relative;
//             padding: 12px;
//             border-radius: 26px;
//             background:
//               linear-gradient(90deg, #b30000 0%, #b30000 49.8%, #262626 50%, #1d1d1d 100%);
//             box-shadow:
//               0 38px 80px rgba(0,0,0,0.42),
//               0 0 0 1px rgba(255,255,255,0.15),
//               0 0 42px rgba(220,0,0,0.18);
//           }

//           .login-card-border::before {
//             content: "";
//             position: absolute;
//             inset: -1px;
//             border-radius: 27px;
//             background:
//               linear-gradient(130deg, rgba(255,255,255,0.44), transparent 26%, transparent 70%, rgba(255,70,70,0.32));
//             opacity: 0.55;
//             z-index: -1;
//           }

//           .login-card {
//             position: relative;
//             overflow: hidden;
//             background:
//               radial-gradient(circle at 50% 0%, rgba(220,0,0,0.055), transparent 32%),
//               linear-gradient(180deg, #ffffff 0%, #f7f7f7 100%);
//             border-radius: 21px;
//             padding: 34px 55px 28px;
//             box-shadow: inset 0 1px 0 rgba(255,255,255,0.9);
//           }

          

//           .login-head {
//             position: relative;
//             z-index: 2;
//           }

//           .hero-logo {
//             height: 108px;
//             object-fit: contain;
//             filter: drop-shadow(0 8px 14px rgba(0,0,0,0.12));
//             animation: logoMicroFloat 4s ease-in-out infinite;
//           }

//           .login-title {
//             font-size: 24px;
//             font-weight: 950;
//             color: #1e1e1e;
//             margin-top: 4px;
//             letter-spacing: -0.4px;
//           }

//           .login-subtitle {
//             font-size: 13px;
//             color: #777;
//             font-weight: 750;
//           }

//           .shake-card {
//             animation: shake 0.45s ease !important;
//             opacity: 1 !important;
//             pointer-events: auto !important;
//             filter: blur(0) !important;
//             transform: translate(-50%, -50%) scale(1) !important;
//           }

//           .floating-group {
//             position: relative;
//             margin-bottom: 34px;
//             z-index: 2;
//           }

//           .floating-input {
//             width: 100%;
//             border: none;
//             border-bottom: 2px solid #cfcfcf;
//             outline: none;
//             padding: 12px 42px 12px 0;
//             font-size: 18px;
//             background: transparent;
//             transition: all 0.3s ease;
//             color: #333;
//             font-weight: 650;
//           }

//           .floating-input:focus {
//             border-bottom: 2px solid #dc0000;
//             transform: translateY(-1px);
//           }

//           .floating-input.input-error {
//             border-bottom: 2px solid #dc3545;
//           }

//           .floating-label {
//             position: absolute;
//             left: 0;
//             top: 12px;
//             color: #888;
//             font-size: 18px;
//             pointer-events: none;
//             transition: 0.28s ease all;
//             display: flex;
//             align-items: center;
//             font-weight: 650;
//           }

//           .floating-input:focus + .floating-label,
//           .floating-input:not(:placeholder-shown) + .floating-label {
//             top: -15px;
//             font-size: 14px;
//             color: #dc0000;
//           }

//           .floating-input::placeholder {
//             color: transparent;
//           }

//           .password-eye-btn {
//             position: absolute;
//             right: 0px;
//             top: 12px;
//             background: transparent;
//             border: none;
//             color: #777;
//             z-index: 10;
//             padding: 0;
//             width: 32px;
//             height: 32px;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//             cursor: pointer;
//             transition: 0.25s ease;
//           }

//           .password-eye-btn:hover {
//             color: #dc0000;
//             transform: scale(1.08);
//           }

//           .login-error-message {
//             position: relative;
//             z-index: 2;
//             display: flex;
//             align-items: center;
//             gap: 8px;
//             background: #fff1f1;
//             color: #b30000;
//             border: 1px solid #ffb8b8;
//             border-radius: 11px;
//             padding: 11px 13px;
//             font-size: 14px;
//             font-weight: 750;
//             margin-bottom: 20px;
//             animation: errorFade 0.3s ease forwards;
//           }

//           .login-btn {
//             position: relative;
//             z-index: 2;
//             overflow: hidden;
//             width: 100%;
//             background:
//               linear-gradient(135deg, #dc0000 0%, #b80000 100%);
//             font-size: 21px;
//             color: white;
//             border-radius: 13px;
//             padding: 15px;
//             font-weight: 900;
//             transition: all 0.25s ease;
//             border: none;
//             box-shadow:
//               0 13px 26px rgba(220,0,0,0.28),
//               inset 0 1px 0 rgba(255,255,255,0.22);
//           }

//           .btn-shine {
//             position: absolute;
//             top: 0;
//             left: -90%;
//             width: 60%;
//             height: 100%;
//             background: linear-gradient(110deg, transparent, rgba(255,255,255,0.45), transparent);
//             transform: skewX(-20deg);
//             transition: 0.45s ease;
//           }

//           .login-btn:hover:not(:disabled) .btn-shine {
//             left: 120%;
//           }

//           .login-btn:hover:not(:disabled) {
//             background:
//               linear-gradient(135deg, #f00000 0%, #a80000 100%);
//             color: white;
//             transform: translateY(-2px);
//             box-shadow:
//               0 16px 30px rgba(220,0,0,0.4),
//               inset 0 1px 0 rgba(255,255,255,0.25);
//           }

//           .login-btn:active:not(:disabled) {
//             transform: translateY(0);
//             box-shadow: 0 8px 16px rgba(220,0,0,0.25);
//           }

//           .login-btn:disabled {
//             opacity: 0.78;
//             cursor: not-allowed;
//           }

//           .login-footer-note {
//             position: relative;
//             z-index: 2;
//             text-align: center;
//             margin-top: 16px;
//             font-size: 11px;
//             font-weight: 800;
//             letter-spacing: 1.4px;
//             color: #999;
//             text-transform: uppercase;
//           }

//           .bottom-strip {
//             position: absolute;
//             left: 0;
//             bottom: 0;
//             height: 38px;
//             width: 100%;
//             background: #0d0d0d;
//             border-top: 1px solid rgba(255,255,255,0.08);
//             overflow: hidden;
//             z-index: 50;
//           }

//           .moving-road {
//             position: absolute;
//             inset: 0;
//             background:
//               repeating-linear-gradient(
//                 90deg,
//                 transparent 0px,
//                 transparent 28px,
//                 rgba(255,255,255,0.12) 28px,
//                 rgba(255,255,255,0.12) 74px,
//                 transparent 74px,
//                 transparent 115px
//               );
//             opacity: 0.72;
//             animation: roadStripMove 0.8s linear infinite;
//           }

//           @keyframes bikeRideAcross {
//             0% {
//               transform: translate(-116%, -50%) scale(0.97);
//               opacity: 0;
//             }
//             10% {
//               opacity: 1;
//             }
//             62% {
//               transform: translate(18.5vw, -50%) scale(1.025);
//               opacity: 1;
//             }
//             100% {
//               transform: translate(6vw, -50%) scale(1);
//               opacity: 1;
//             }
//           }

//           @keyframes bikeSettle {
//             from {
//               transform: translate(6vw, -50%) scale(1);
//             }
//             to {
//               transform: translate(5.35vw, -50%) scale(1);
//             }
//           }

//           @keyframes bikeFloat {
//             0% {
//               transform: translate(5.35vw, -50%) scale(1);
//             }
//             50% {
//               transform: translate(5.35vw, calc(-50% - 8px)) scale(1);
//             }
//             100% {
//               transform: translate(5.35vw, -50%) scale(1);
//             }
//           }

//           @keyframes loginRevealBehindBike {
//             0% {
//               opacity: 0;
//               filter: blur(12px);
//               transform: translate(-30%, -50%) scale(0.93);
//             }
//             55% {
//               opacity: 0.7;
//               filter: blur(4px);
//             }
//             100% {
//               opacity: 1;
//               filter: blur(0);
//               transform: translate(-50%, -50%) scale(1);
//             }
//           }

//           @keyframes speedLine {
//             0% {
//               opacity: 0;
//               transform: translateX(0);
//             }
//             25% {
//               opacity: 0.85;
//             }
//             100% {
//               opacity: 0;
//               transform: translateX(-230px);
//             }
//           }

//           @keyframes dustFly {
//             0% {
//               opacity: 0;
//               transform: translate(0, 0) scale(0.6);
//             }
//             25% {
//               opacity: 0.45;
//             }
//             100% {
//               opacity: 0;
//               transform: translate(-130px, -24px) scale(1.8);
//             }
//           }

//           @keyframes headlightPulse {
//             0%, 100% {
//               opacity: 0.46;
//               transform: scaleX(1);
//             }
//             50% {
//               opacity: 0.78;
//               transform: scaleX(1.08);
//             }
//           }

//           @keyframes shadowPulse {
//             0%, 100% {
//               transform: scaleX(1);
//               opacity: 0.44;
//             }
//             50% {
//               transform: scaleX(0.92);
//               opacity: 0.31;
//             }
//           }

//           @keyframes glowPulse {
//             0%, 100% {
//               transform: scale(1);
//               opacity: 0.55;
//             }
//             50% {
//               transform: scale(1.08);
//               opacity: 0.82;
//             }
//           }

//           @keyframes glowPulseSmall {
//             0%, 100% {
//               transform: scale(1);
//               opacity: 0.35;
//             }
//             50% {
//               transform: scale(1.12);
//               opacity: 0.58;
//             }
//           }

//           @keyframes redPanelSweep {
//             0% {
//               transform: translateX(-130%);
//             }
//             45% {
//               transform: translateX(130%);
//             }
//             100% {
//               transform: translateX(130%);
//             }
//           }

//           @keyframes cardSweep {
//             0% {
//               transform: translateX(-125%);
//             }
//             42% {
//               transform: translateX(130%);
//             }
//             100% {
//               transform: translateX(130%);
//             }
//           }

//           @keyframes gridMove {
//             from {
//               background-position: 0 0;
//             }
//             to {
//               background-position: 42px 42px;
//             }
//           }

//           @keyframes roadMove {
//             from {
//               background-position: 0 0;
//             }
//             to {
//               background-position: -150px 0;
//             }
//           }

//           @keyframes roadStripMove {
//             from {
//               background-position: 0 0;
//             }
//             to {
//               background-position: -115px 0;
//             }
//           }

//           @keyframes logoFadeDown {
//             from {
//               opacity: 0;
//               transform: translateY(-15px);
//             }
//             to {
//               opacity: 1;
//               transform: translateY(0);
//             }
//           }

//           @keyframes chipReveal {
//             from {
//               opacity: 0;
//               transform: translateY(-12px);
//             }
//             to {
//               opacity: 1;
//               transform: translateY(0);
//             }
//           }

//           @keyframes chipPulse {
//             0%, 100% {
//               opacity: 1;
//               transform: scale(1);
//             }
//             50% {
//               opacity: 0.55;
//               transform: scale(0.72);
//             }
//           }

//           @keyframes brandReveal {
//             from {
//               opacity: 0;
//               transform: translateY(18px);
//             }
//             to {
//               opacity: 1;
//               transform: translateY(0);
//             }
//           }

//           @keyframes logoMicroFloat {
//             0%, 100% {
//               transform: translateY(0);
//             }
//             50% {
//               transform: translateY(-4px);
//             }
//           }

//           @keyframes errorFade {
//             from {
//               opacity: 0;
//               transform: translateY(-6px);
//             }
//             to {
//               opacity: 1;
//               transform: translateY(0);
//             }
//           }

//           @keyframes shake {
//             0% {
//               margin-left: 0;
//             }
//             20% {
//               margin-left: -8px;
//             }
//             40% {
//               margin-left: 8px;
//             }
//             60% {
//               margin-left: -6px;
//             }
//             80% {
//               margin-left: 6px;
//             }
//             100% {
//               margin-left: 0;
//             }
//           }

//           @media (max-width: 1200px) {
//             .bike-stage {
//               width: 660px;
//               height: 320px;
//             }

//             .bike-img {
//               width: 660px;
//             }

//             .login-card-wrapper {
//               width: 520px;
//             }

//             .brand-title {
//               font-size: 36px;
//             }

//             .brand-title-outline {
//               font-size: 42px;
//             }
//           }

//           @media (max-width: 992px) {
//             .login-bg-left {
//               width: 100%;
//             }

//             .login-bg-right {
//               width: 100%;
//               opacity: 0.62;
//             }

//             .bike-stage {
//   position: absolute;
//   left: 0;
//   top: 50%;
//   width: 800px;
//   height: 370px;
//   z-index: 32;

//   /* Bike starts fully outside left screen */
//   transform: translate3d(-125vw, -50%, 0) scale(0.96);
//   opacity: 0;

//   animation: bikeComeFromLeft 2.35s cubic-bezier(0.16, 0.94, 0.2, 1) forwards;
//   will-change: transform, opacity;
// }

// .bike-stage.intro-complete {
//   animation: bikeSettleLeft 0.75s ease forwards, bikeFloatLeft 4.2s ease-in-out 0.75s infinite;
// }

//             .bike-img {
//               width: 640px;
//             }

//             .headlight-beam {
//               opacity: 0.18;
//             }

//             .login-card-wrapper {
//               left: 50%;
//               width: 92%;
//               max-width: 560px;
//               z-index: 42;
//             }

//             .brand-copy {
//               display: none;
//             }

//             .vertical-brand-text {
//               display: none;
//             }

//             .system-chip {
//               right: 18px;
//               top: 24px;
//             }

//             @keyframes loginRevealBehindBike {
//               0% {
//                 opacity: 0;
//                 filter: blur(10px);
//                 transform: translate(-50%, -42%) scale(0.94);
//               }
//               100% {
//                 opacity: 1;
//                 filter: blur(0);
//                 transform: translate(-50%, -50%) scale(1);
//               }
//             }
//           }

//           @media (max-width: 576px) {
//             .top-logo {
//               left: 18px;
//               height: 58px;
//             }

//             .system-chip {
//               display: none;
//             }

//             .login-card-wrapper {
//               width: 94%;
//               padding: 8px;
//             }

//             .login-card-border {
//               padding: 8px;
//             }

//             .login-card {
//               padding: 28px 26px 24px;
//             }

//             .hero-logo {
//               height: 88px;
//             }

//             .floating-input {
//               font-size: 16px;
//             }

//             .floating-label {
//               font-size: 16px;
//             }

//             .login-btn {
//               font-size: 18px;
//             }
//           }
//         `}
//       </style>
//     </div>
//   );
// }






import { useEffect, useState } from "react";
import { Eye, EyeOff, User, Lock, AlertCircle } from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";
import Bike from "../../Assets/x440-right-side-view-16.avif";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../../config";

export default function HeroLoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [shake, setShake] = useState(false);

  const [introDone, setIntroDone] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIntroDone(true);
    }, 2300);

    return () => clearTimeout(timer);
  }, []);

  const triggerError = (message) => {
    setErrorMsg(message);
    setShake(true);

    setTimeout(() => {
      setShake(false);
    }, 500);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.username.trim() || !formData.password.trim()) {
      triggerError("Please enter username and password.");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post(`${API_BASE_URL}/api/usersmaster/login`, {
        username: formData.username.trim(),
        password: formData.password.trim(),
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      localStorage.setItem("isAuthenticated", "true");

      setErrorMsg("");
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Login failed:", error);

      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Wrong username or password.";

      triggerError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-login-page">
      {/* ================= CINEMATIC OPENING ================= */}
      <div className={`cinematic-curtain ${introDone ? "curtain-open" : ""}`}>
        <div className="curtain-noise" />
        <div className="curtain-red-beam" />

        <div className="cinematic-wordmark">
          <div className="cinematic-kicker">THETAVEGA</div>

<div className="cinematic-title">
  <span className="operate-red">O</span>
  perate
  <span className="operate-red">X</span>
</div>

          <div className="cinematic-subtitle">
            SMART MANUFACTURING · CONNECTED SHOPFLOOR
          </div>
        </div>
      </div>

      <div
        className={`scene-vignette ${introDone ? "scene-ready" : ""}`}
      />

      <div className="film-grain" />

      <div className={`cinema-bars ${introDone ? "bars-open" : ""}`}>
        <span className="cinema-bar top" />
        <span className="cinema-bar bottom" />
      </div>

      {/* ================= BACKGROUND ================= */}
      <div className="login-bg-left">
        <div className="industrial-grid" />
        <div className="diagonal-lines" />
        <div className="red-glow-one" />
        <div className="red-glow-two" />
        <div className="road-layer" />
      </div>

      <div className="login-bg-right">
        <div className="red-panel-shine" />

        <div className="vertical-brand-text">
          HERO
        </div>
      </div>

      {/* ================= TOP LOGO ================= */}
      <img
        src="/Artboard 2.png"
        alt="Thetavega"
        className="top-logo"
      />

      {/* ================= TOP STATUS CHIP ================= */}
      <div
        className={`system-chip ${
          introDone ? "show-chip" : ""
        }`}
      >
        <span className="chip-dot" />
        SYSTEM READY
      </div>

      {/* ================= LEFT BRAND TEXT ================= */}
      <div
        className={`brand-copy ${
          introDone ? "brand-active" : ""
        }`}
      >
        <div className="brand-mini">
          SMART SHOPFLOOR EXPERIENCE
        </div>

        <div className="brand-title">
          MOVE FAST.
        </div>

        <div className="brand-title-outline">
          BUILD SMART.
        </div>

        <div className="brand-line">
          OperateX · Production Intelligence Platform
        </div>
      </div>

      {/* ================= MOVING BIKE INTRO ================= */}
      <div
        className={`bike-stage ${
          introDone ? "intro-complete" : ""
        }`}
      >
        <div className="bike-shadow" />

        <img
          src={Bike}
          alt="Harley Davidson X440"
          className="bike-img"
        />

        <div className="speed-line line-one" />
        <div className="speed-line line-two" />
        <div className="speed-line line-three" />
        <div className="speed-line line-four" />

        <div className="dust dust-one" />
        <div className="dust dust-two" />
        <div className="dust dust-three" />
      </div>

      {/* ================= LOGIN CARD ================= */}
      <div
        className={`login-card-wrapper ${
          introDone ? "show-login" : ""
        } ${shake ? "shake-card" : ""}`}
      >
        <div className="login-card-border">
          <form
            onSubmit={handleLogin}
            className="login-card"
          >
            <div className="card-light-sweep" />

            <div className="card-corner corner-one" />
            <div className="card-corner corner-two" />

            <div className="text-center mb-4 login-head">
              <img
                src="/hero-logo.png"
                alt="Hero"
                className="hero-logo"
              />

              <div className="login-title">
                Welcome to OperateX
              </div>

              <div className="login-subtitle">
                Sign in to your smart manufacturing workspace
              </div>
            </div>

            {/* Username */}
            <div className="floating-group">
              <input
                type="text"
                name="username"
                className={`floating-input ${
                  errorMsg ? "input-error" : ""
                }`}
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
              />

              <label className="floating-label">
                <User
                  size={15}
                  style={{ marginRight: "7px" }}
                />
                Username
              </label>
            </div>

            {/* Password */}
            <div className="floating-group position-relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                className={`floating-input ${
                  errorMsg ? "input-error" : ""
                }`}
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
              />

              <label className="floating-label">
                <Lock
                  size={15}
                  style={{ marginRight: "7px" }}
                />
                Password
              </label>

              <button
                type="button"
                onClick={() =>
                  setShowPassword((prev) => !prev)
                }
                className="password-eye-btn"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={21} />
                ) : (
                  <Eye size={21} />
                )}
              </button>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="login-error-message">
                <AlertCircle size={18} />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="login-btn"
            >
              <span className="btn-shine" />

              {loading ? (
                <span className="d-flex justify-content-center align-items-center gap-2 position-relative">
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                    aria-hidden="true"
                  />

                  Logging in...
                </span>
              ) : (
                <span className="position-relative">
                  Enter OperateX
                </span>
              )}
            </button>

            <div className="login-footer-note">
              SECURE · CONNECTED · REAL-TIME
            </div>
          </form>
        </div>
      </div>

      {/* ================= BOTTOM ROAD STRIP ================= */}
      <div className="bottom-strip">
        <div className="moving-road" />
      </div>

      <style>
        {`
          .hero-login-page {
            height: 100vh;
            width: 100%;
            position: relative;
            overflow: hidden;
            background: #070707;
            font-family: Inter, Poppins, Arial, sans-serif;
            isolation: isolate;
          }

          /* ================= CINEMATIC INTRO ================= */

          .cinematic-curtain {
            position: absolute;
            inset: 0;
            z-index: 120;

            background:
              radial-gradient(
                circle at 50% 48%,
                rgba(160, 0, 0, 0.20),
                transparent 28%
              ),
              linear-gradient(
                180deg,
                #030303 0%,
                #080808 48%,
                #020202 100%
              );

            display: flex;
            align-items: center;
            justify-content: center;

            overflow: hidden;
            pointer-events: none;

            animation:
              curtainEntry 0.55s ease both;
          }

          .cinematic-curtain.curtain-open {
            animation:
              curtainExit 0.88s
              cubic-bezier(0.76, 0, 0.24, 1)
              forwards;
          }

          .curtain-noise,
          .film-grain {
            position: absolute;
            inset: -40%;

            opacity: 0.07;

            pointer-events: none;

            background-image:
              radial-gradient(
                circle at 20% 20%,
                #fff 0 0.7px,
                transparent 0.8px
              ),
              radial-gradient(
                circle at 70% 60%,
                #fff 0 0.6px,
                transparent 0.7px
              ),
              radial-gradient(
                circle at 40% 80%,
                #fff 0 0.5px,
                transparent 0.7px
              );

            background-size:
              9px 9px,
              13px 13px,
              17px 17px;

            animation:
              grainShift 0.28s steps(2) infinite;
          }

          .film-grain {
            z-index: 95;
            opacity: 0.026;
            mix-blend-mode: screen;
          }

          .curtain-red-beam {
            position: absolute;

            width: 58vw;
            height: 140vh;

            left: -65vw;
            top: -20vh;

            transform: rotate(16deg);

            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(229, 0, 0, 0.44),
                rgba(255,255,255,0.18),
                transparent
              );

            filter: blur(24px);

            animation:
              curtainBeam 1.8s
              cubic-bezier(0.2, 0.75, 0.2, 1)
              0.28s forwards;
          }

          .cinematic-wordmark {
            position: relative;
            z-index: 4;

            text-align: center;
            color: #fff;

            opacity: 0;

            transform:
              scale(0.965)
              translateY(8px);

            animation:
              wordmarkReveal 0.9s
              cubic-bezier(0.16, 1, 0.3, 1)
              0.26s forwards;
          }

          .cinematic-kicker {
  font-size: 24px;
  letter-spacing: 9px;
  font-weight: 850;

  color: #ff7a00;

  margin-bottom: 8px;

  text-shadow:
    0 0 16px rgba(255, 122, 0, 0.35);
}

.operate-red {
  color: #e30613;

  text-shadow:
    0 0 14px rgba(227, 6, 19, 0.35),
    0 0 30px rgba(227, 6, 19, 0.16);
}

          .cinematic-title {
            font-size:
              clamp(54px, 7vw, 108px);

            line-height: 0.92;

            letter-spacing: -4px;

            font-weight: 950;

            text-shadow:
              0 18px 50px rgba(0,0,0,0.65),
              0 0 30px rgba(220,0,0,0.16);
          }

          .cinematic-subtitle {
            margin-top: 16px;

            font-size: 11px;

            font-weight: 700;

            letter-spacing: 3px;

            color:
              rgba(255,255,255,0.56);
          }

          .cinema-bars {
            position: absolute;
            inset: 0;

            z-index: 110;

            pointer-events: none;
          }

          .cinema-bar {
            position: absolute;

            left: 0;

            width: 100%;

            height: 7.5vh;

            background: #000;

            transition:
              transform 1.05s
              cubic-bezier(0.16, 1, 0.3, 1);
          }

          .cinema-bar.top {
            top: 0;
          }

          .cinema-bar.bottom {
            bottom: 0;
          }

          .cinema-bars.bars-open .cinema-bar.top {
            transform:
              translateY(-105%);
          }

          .cinema-bars.bars-open .cinema-bar.bottom {
            transform:
              translateY(105%);
          }

          .scene-vignette {
            position: absolute;
            inset: 0;

            z-index: 90;

            pointer-events: none;

            background:
              radial-gradient(
                circle at 48% 49%,
                transparent 46%,
                rgba(0,0,0,0.28) 77%,
                rgba(0,0,0,0.72) 120%
              );

            opacity: 0.95;

            transition:
              opacity 1.2s ease;
          }

          .scene-vignette.scene-ready {
            opacity: 0.64;
          }

          /* ================= BACKGROUND ================= */

          .login-bg-left {
            position: absolute;

            inset:
              0 auto 0 0;

            width: 70%;

            background:
              radial-gradient(
                circle at 34% 48%,
                rgba(220,0,0,0.28),
                transparent 34%
              ),
              radial-gradient(
                circle at 8% 88%,
                rgba(255,106,0,0.16),
                transparent 28%
              ),
              linear-gradient(
                135deg,
                #535252 0%,
                #2c2b2b 43%,
                #101010 100%
              );

            overflow: hidden;
          }

          .login-bg-left::before {
            content: "";

            position: absolute;

            left: 7%;
            top: -32%;

            width: 42%;
            height: 170%;

            transform:
              rotate(13deg);

            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(255,255,255,0.075),
                transparent
              );

            filter:
              blur(20px);

            animation:
              ambientLightDrift 8s
              ease-in-out infinite alternate;
          }

          .login-bg-left::after {
            content: "";

            position: absolute;

            left: 6%;
            right: 4%;
            bottom: 8%;

            height: 1px;

            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(255,255,255,0.32),
                rgba(220,0,0,0.55),
                transparent
              );

            box-shadow:
              0 0 18px
              rgba(220,0,0,0.24);

            opacity: 0.72;
          }

          .login-bg-right {
            position: absolute;

            inset:
              0 0 0 auto;

            width: 34%;

            background:
              linear-gradient(
                135deg,
                #5d0202 0%,
                #970505 42%,
                #dc2626 100%
              );

            overflow: hidden;
          }

          .login-bg-right::after {
            content: "";

            position: absolute;

            left: -100px;

            top: -10%;

            width: 170px;

            height: 120%;

            background:
              rgba(0,0,0,0.24);

            transform:
              skewX(-12deg);
          }

          .login-bg-right::before {
            content: "";

            position: absolute;

            inset: 0;

            background:
              linear-gradient(
                120deg,
                transparent 0%,
                rgba(255,255,255,0.18) 42%,
                transparent 58%
              );

            transform:
              translateX(-120%);

            animation:
              redPanelSweep 4.8s
              ease-in-out infinite;
          }

          .red-panel-shine {
            position: absolute;

            inset: 0;

            background:
              radial-gradient(
                circle at 50% 35%,
                rgba(255,255,255,0.16),
                transparent 30%
              ),
              linear-gradient(
                to bottom,
                rgba(255,255,255,0.07),
                transparent 55%
              );

            opacity: 0.75;
          }

          .vertical-brand-text {
            position: absolute;

            right: -28px;

            top: 48%;

            transform:
              translateY(-50%)
              rotate(90deg);

            font-size: 118px;

            line-height: 1;

            letter-spacing: 16px;

            font-weight: 950;

            color:
              rgba(255,255,255,0.08);

            z-index: 1;

            user-select: none;
          }

          .industrial-grid {
            position: absolute;

            inset: 0;

            background-image:
              linear-gradient(
                rgba(255,255,255,0.045)
                1px,
                transparent 1px
              ),
              linear-gradient(
                90deg,
                rgba(255,255,255,0.045)
                1px,
                transparent 1px
              );

            background-size:
              42px 42px;

            mask-image:
              linear-gradient(
                to right,
                rgba(0,0,0,0.95),
                transparent
              );

            opacity: 0.36;

            animation:
              gridMove 16s linear infinite;
          }

          .diagonal-lines {
            position: absolute;

            inset: 0;

            background:
              repeating-linear-gradient(
                115deg,
                transparent 0px,
                transparent 42px,
                rgba(255,255,255,0.035) 44px,
                transparent 46px
              );

            opacity: 0.52;
          }

          .red-glow-one {
            position: absolute;

            width: 720px;

            height: 720px;

            left: 11%;

            top: 14%;

            border-radius: 50%;

            background:
              radial-gradient(
                circle,
                rgba(220,0,0,0.38),
                rgba(220,0,0,0.12) 45%,
                transparent 70%
              );

            filter:
              blur(65px);

            animation:
              glowPulse 4s
              ease-in-out infinite;
          }

          .red-glow-two {
            position: absolute;

            width: 400px;

            height: 400px;

            right: 4%;

            bottom: 6%;

            border-radius: 50%;

            background:
              radial-gradient(
                circle,
                rgba(255,90,0,0.24),
                transparent 68%
              );

            filter:
              blur(50px);

            animation:
              glowPulseSmall 5s
              ease-in-out infinite;
          }

          .road-layer {
            position: absolute;

            left: 0;
            right: -80px;

            bottom: 64px;

            height: 115px;

            background:
              linear-gradient(
                to bottom,
                transparent,
                rgba(0,0,0,0.28)
              ),
              repeating-linear-gradient(
                90deg,
                rgba(255,255,255,0.16) 0px,
                rgba(255,255,255,0.16) 72px,
                transparent 72px,
                transparent 150px
              );

            opacity: 0.12;

            transform:
              perspective(400px)
              rotateX(62deg);

            transform-origin: bottom;

            animation:
              roadMove 1.1s linear infinite;
          }

          /* ================= TOP ================= */

          .top-logo {
            position: absolute;

            top: 20px;

            left: 40px;

            height: 82px;

            z-index: 45;

            opacity: 0;

            animation:
              logoFadeDown 0.85s
              ease 0.2s forwards;

            filter:
              drop-shadow(
                0 12px 20px
                rgba(0,0,0,0.28)
              );
          }

          .system-chip {
            position: absolute;

            top: 28px;

            right: 42px;

            z-index: 46;

            display: flex;

            align-items: center;

            gap: 8px;

            padding:
              9px 14px;

            border-radius:
              999px;

            border:
              1px solid
              rgba(255,255,255,0.16);

            background:
              rgba(10,10,10,0.28);

            backdrop-filter:
              blur(14px);

            color:
              rgba(255,255,255,0.84);

            font-size: 11px;

            letter-spacing:
              1.3px;

            font-weight: 850;

            opacity: 0;

            transform:
              translateY(-12px);
          }

          .system-chip.show-chip {
            animation:
              chipReveal 0.7s
              ease forwards;
          }

          .chip-dot {
            width: 8px;

            height: 8px;

            border-radius:
              50%;

            background:
              #22c55e;

            box-shadow:
              0 0 12px
              rgba(34,197,94,0.85);

            animation:
              chipPulse 1.4s
              ease-in-out infinite;
          }

          /* ================= LEFT BRAND ================= */

          .brand-copy {
            position: absolute;

            left: 54px;

            bottom: 74px;

            z-index: 18;

            color: white;

            opacity: 0;

            transform:
              translateY(18px);
          }

          .brand-copy.brand-active {
            animation:
              brandReveal 0.9s
              ease forwards;
          }

          .brand-mini {
            color: #ff3b3b;

            font-size: 13px;

            letter-spacing:
              3px;

            font-weight: 900;

            margin-bottom:
              9px;
          }

          .brand-title {
            font-size: 45px;

            line-height: 0.98;

            font-weight: 950;

            letter-spacing:
              -1.7px;
          }

          .brand-title-outline {
            font-size: 50px;

            line-height: 0.98;

            font-weight: 950;

            letter-spacing:
              -1.7px;

            color: transparent;

            -webkit-text-stroke:
              1.2px
              rgba(255,255,255,0.72);
          }

          .brand-line {
            margin-top:
              12px;

            color:
              rgba(255,255,255,0.7);

            font-size:
              14px;

            font-weight:
              650;
          }

          /* ================= BIKE ================= */

          .bike-stage {
            position: absolute;

            left: 0;

            /*
             * Bike moved upward to prevent
             * collision with MOVE FAST / BUILD SMART.
             */
            top: 43%;

            width: 840px;

            height: 390px;

            z-index: 32;

            transform:
              translate(-116%, -50%);

            animation:
              bikeRideAcross 2.28s
              cubic-bezier(
                0.16,
                0.94,
                0.2,
                1
              )
              forwards;
          }

          .bike-stage.intro-complete {
            animation:
              bikeSettle 0.75s ease forwards,
              bikeFloat 4.2s
              ease-in-out
              0.75s infinite;
          }

          .bike-img {
            position: absolute;

            width: 840px;

            left: 0;

            top: 34px;

            z-index: 5;

            filter:
              drop-shadow(
                0 32px 34px
                rgba(0,0,0,0.48)
              )
              drop-shadow(
                0 0 14px
                rgba(220,0,0,0.16)
              );
          }

          .bike-stage::after {
            content: "";

            position: absolute;

            left: 130px;

            bottom: 25px;

            width: 520px;

            height: 58px;

            border-radius: 50%;

            background:
              radial-gradient(
                ellipse,
                rgba(220,0,0,0.18),
                rgba(255,255,255,0.055) 38%,
                transparent 72%
              );

            filter:
              blur(18px);

            transform:
              scaleX(1.2);

            z-index: 0;
          }

          .bike-shadow {
            position: absolute;

            left: 90px;

            bottom: 42px;

            width: 570px;

            height: 34px;

            border-radius:
              50%;

            background:
              rgba(0,0,0,0.44);

            filter:
              blur(15px);

            z-index: 1;

            animation:
              shadowPulse 0.85s
              ease-in-out infinite;
          }

          .speed-line {
            position: absolute;

            left: -190px;

            height: 3px;

            border-radius:
              999px;

            background:
              linear-gradient(
                to right,
                transparent,
                rgba(255,255,255,0.9),
                rgba(220,0,0,0.74),
                transparent
              );

            z-index: 2;

            opacity: 0;

            animation:
              speedLine 0.52s
              ease-in-out infinite;
          }

          .line-one {
            top: 105px;
            width: 260px;
            animation-delay: 0s;
          }

          .line-two {
            top: 170px;
            width: 190px;
            animation-delay: 0.12s;
          }

          .line-three {
            top: 235px;
            width: 290px;
            animation-delay: 0.24s;
          }

          .line-four {
            top: 284px;
            width: 210px;
            animation-delay: 0.34s;
          }

          .intro-complete .speed-line {
            display: none;
          }

          .dust {
            position: absolute;

            bottom: 58px;

            left: 70px;

            width: 11px;

            height: 11px;

            border-radius: 50%;

            background:
              rgba(255,255,255,0.35);

            filter:
              blur(4px);

            animation:
              dustFly 0.9s
              ease-in-out infinite;

            z-index: 2;
          }

          .dust-two {
            left: 120px;

            animation-delay:
              0.18s;

            width: 8px;

            height: 8px;
          }

          .dust-three {
            left: 180px;

            animation-delay:
              0.34s;

            width: 14px;

            height: 14px;
          }

          .intro-complete .dust {
            opacity: 0.18;
          }

          /* ================= LOGIN CARD ================= */

          .login-card-wrapper {
            position: absolute;

            left: 71.5%;

            top: 50%;

            width: 535px;

            padding: 12px;

            border-radius:
              26px;

            z-index: 24;

            opacity: 0;

            pointer-events:
              none;

            transform:
              translate(
                -34%,
                -50%
              )
              scale(0.93);

            filter:
              blur(12px);
          }

          .login-card-wrapper.show-login {
            pointer-events:
              auto;

            animation:
              loginRevealBehindBike
              0.95s
              cubic-bezier(
                0.16,
                0.94,
                0.2,
                1
              )
              forwards;
          }

          .login-card-border {
            position: relative;

            padding: 12px;

            border-radius:
              26px;

            background:
              linear-gradient(
                135deg,
                rgba(255,255,255,0.5),
                rgba(255,255,255,0.05) 18%,
                transparent 36%
              ),
              linear-gradient(
                115deg,
                #b00000 0%,
                #e00000 24%,
                #2a2a2a 63%,
                #151515 100%
              );

            box-shadow:
              0 38px 80px
              rgba(0,0,0,0.42),
              0 0 0 1px
              rgba(255,255,255,0.15),
              0 0 42px
              rgba(220,0,0,0.18);
          }

          .login-card-border::before {
            content: "";

            position: absolute;

            inset: -1px;

            border-radius:
              27px;

            background:
              linear-gradient(
                130deg,
                rgba(255,255,255,0.44),
                transparent 26%,
                transparent 70%,
                rgba(255,70,70,0.32)
              );

            opacity: 0.55;

            z-index: -1;
          }

          .login-card {
            position: relative;

            overflow: hidden;

            background:
              radial-gradient(
                circle at 52% -10%,
                rgba(220,0,0,0.09),
                transparent 34%
              ),
              linear-gradient(
                180deg,
                rgba(255,255,255,0.985) 0%,
                rgba(246,246,246,0.985) 100%
              );

            backdrop-filter:
              blur(18px);

            border-radius:
              21px;

            padding:
              32px 50px 27px;

            box-shadow:
              inset 0 1px 0
              rgba(255,255,255,0.9);
          }

          .card-light-sweep {
            position: absolute;

            top: -30%;

            left: -65%;

            width: 54%;

            height: 165%;

            transform:
              rotate(18deg);

            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(255,255,255,0.46),
                transparent
              );

            filter:
              blur(10px);

            opacity: 0;

            animation:
              cardLightPass
              4.8s
              ease-in-out
              3.2s
              infinite;

            pointer-events: none;
          }

          .card-corner {
            position: absolute;

            width: 28px;

            height: 28px;

            opacity: 0.48;

            pointer-events: none;
          }

          .corner-one {
            top: 14px;

            left: 14px;

            border-top:
              2px solid
              rgba(220,0,0,0.58);

            border-left:
              2px solid
              rgba(220,0,0,0.58);
          }

          .corner-two {
            right: 14px;

            bottom: 14px;

            border-right:
              2px solid
              rgba(30,30,30,0.34);

            border-bottom:
              2px solid
              rgba(30,30,30,0.34);
          }

          .login-head {
            position: relative;
            z-index: 2;
          }

          .hero-logo {
            height: 96px;

            object-fit:
              contain;

            filter:
              drop-shadow(
                0 8px 14px
                rgba(0,0,0,0.12)
              );

            animation:
              logoMicroFloat
              4s ease-in-out infinite;
          }

          .login-title {
            font-size: 25px;

            font-weight: 950;

            color: #1e1e1e;

            margin-top: 4px;

            letter-spacing:
              -0.4px;
          }

          .login-subtitle {
            font-size:
              12.5px;

            color:
              #777;

            font-weight:
              720;

            margin-top:
              4px;
          }

          .shake-card {
            animation:
              shake 0.45s ease
              !important;

            opacity:
              1 !important;

            pointer-events:
              auto !important;

            filter:
              blur(0) !important;

            transform:
              translate(-50%, -50%)
              scale(1)
              !important;
          }

          .floating-group {
            position: relative;

            margin-bottom:
              34px;

            z-index: 2;
          }

          .floating-input {
            width: 100%;

            border:
              none;

            border-bottom:
              1.5px solid #c8c8c8;

            outline:
              none;

            padding:
              12px 42px 12px 0;

            font-size:
              17px;

            background:
              transparent;

            transition:
              all 0.3s ease;

            color:
              #333;

            font-weight:
              650;
          }

          .floating-input:focus {
            border-bottom:
              2px solid #dc0000;

            transform:
              translateY(-1px);
          }

          .floating-input.input-error {
            border-bottom:
              2px solid #dc3545;
          }

          .floating-label {
            position: absolute;

            left: 0;

            top: 12px;

            color:
              #888;

            font-size:
              18px;

            pointer-events:
              none;

            transition:
              0.28s ease all;

            display:
              flex;

            align-items:
              center;

            font-weight:
              650;
          }

          .floating-input:focus + .floating-label,
          .floating-input:not(:placeholder-shown) + .floating-label {
            top: -15px;

            font-size:
              14px;

            color:
              #dc0000;
          }

          .floating-input::placeholder {
            color:
              transparent;
          }

          .password-eye-btn {
            position: absolute;

            right: 0;

            top: 12px;

            background:
              transparent;

            border:
              none;

            color:
              #777;

            z-index: 10;

            padding:
              0;

            width:
              32px;

            height:
              32px;

            display:
              flex;

            align-items:
              center;

            justify-content:
              center;

            cursor:
              pointer;

            transition:
              0.25s ease;
          }

          .password-eye-btn:hover {
            color:
              #dc0000;

            transform:
              scale(1.08);
          }

          .login-error-message {
            position:
              relative;

            z-index:
              2;

            display:
              flex;

            align-items:
              center;

            gap:
              8px;

            background:
              #fff1f1;

            color:
              #b30000;

            border:
              1px solid #ffb8b8;

            border-radius:
              11px;

            padding:
              11px 13px;

            font-size:
              14px;

            font-weight:
              750;

            margin-bottom:
              20px;

            animation:
              errorFade
              0.3s ease forwards;
          }

          .login-btn {
            position:
              relative;

            z-index:
              2;

            overflow:
              hidden;

            width:
              100%;

            background:
              linear-gradient(
                135deg,
                #dc0000 0%,
                #b80000 100%
              );

            font-size:
              18px;

            color:
              white;

            border-radius:
              13px;

            padding:
              14px;

            font-weight:
              900;

            transition:
              all 0.25s ease;

            border:
              none;

            box-shadow:
              0 13px 26px
              rgba(220,0,0,0.28),
              inset 0 1px 0
              rgba(255,255,255,0.22);
          }

          .btn-shine {
            position:
              absolute;

            top:
              0;

            left:
              -90%;

            width:
              60%;

            height:
              100%;

            background:
              linear-gradient(
                110deg,
                transparent,
                rgba(255,255,255,0.45),
                transparent
              );

            transform:
              skewX(-20deg);

            transition:
              0.45s ease;
          }

          .login-btn:hover:not(:disabled) .btn-shine {
            left:
              120%;
          }

          .login-btn:hover:not(:disabled) {
            background:
              linear-gradient(
                135deg,
                #f00000 0%,
                #a80000 100%
              );

            color:
              white;

            transform:
              translateY(-2px);

            box-shadow:
              0 16px 30px
              rgba(220,0,0,0.4),
              inset 0 1px 0
              rgba(255,255,255,0.25);
          }

          .login-btn:active:not(:disabled) {
            transform:
              translateY(0);

            box-shadow:
              0 8px 16px
              rgba(220,0,0,0.25);
          }

          .login-btn:disabled {
            opacity:
              0.78;

            cursor:
              not-allowed;
          }

          .login-footer-note {
            position:
              relative;

            z-index:
              2;

            text-align:
              center;

            margin-top:
              16px;

            font-size:
              11px;

            font-weight:
              800;

            letter-spacing:
              1.4px;

            color:
              #999;

            text-transform:
              uppercase;
          }

          /* ================= BOTTOM STRIP ================= */

          .bottom-strip {
            position:
              absolute;

            left:
              0;

            bottom:
              0;

            height:
              28px;

            width:
              100%;

            background:
              #0d0d0d;

            border-top:
              1px solid
              rgba(255,255,255,0.08);

            overflow:
              hidden;

            z-index:
              50;
          }

          .moving-road {
            position:
              absolute;

            inset:
              0;

            background:
              repeating-linear-gradient(
                90deg,
                transparent 0px,
                transparent 28px,
                rgba(255,255,255,0.12) 28px,
                rgba(255,255,255,0.12) 74px,
                transparent 74px,
                transparent 115px
              );

            opacity:
              0.72;

            animation:
              roadStripMove
              0.8s linear infinite;
          }

          /* ================= BIKE ANIMATIONS ================= */

          @keyframes bikeRideAcross {
            0% {
              transform:
                translate(-116%, -50%)
                scale(0.97);

              opacity:
                0;
            }

            10% {
              opacity:
                1;
            }

            62% {
              transform:
                translate(18.5vw, -50%)
                scale(1.025);

              opacity:
                1;
            }

            100% {
              transform:
                translate(6vw, -50%)
                scale(1);

              opacity:
                1;
            }
          }

          @keyframes bikeSettle {
            from {
              transform:
                translate(6vw, -50%)
                scale(1);
            }

            to {
              transform:
                translate(5.35vw, -50%)
                scale(1);
            }
          }

          @keyframes bikeFloat {
            0% {
              transform:
                translate(5.35vw, -50%)
                scale(1);
            }

            50% {
              transform:
                translate(
                  5.35vw,
                  calc(-50% - 8px)
                )
                scale(1);
            }

            100% {
              transform:
                translate(5.35vw, -50%)
                scale(1);
            }
          }

          @keyframes loginRevealBehindBike {
            0% {
              opacity:
                0;

              filter:
                blur(12px);

              transform:
                translate(-30%, -50%)
                scale(0.93);
            }

            55% {
              opacity:
                0.7;

              filter:
                blur(4px);
            }

            100% {
              opacity:
                1;

              filter:
                blur(0);

              transform:
                translate(-50%, -50%)
                scale(1);
            }
          }

          @keyframes speedLine {
            0% {
              opacity:
                0;

              transform:
                translateX(0);
            }

            25% {
              opacity:
                0.85;
            }

            100% {
              opacity:
                0;

              transform:
                translateX(-230px);
            }
          }

          @keyframes dustFly {
            0% {
              opacity:
                0;

              transform:
                translate(0, 0)
                scale(0.6);
            }

            25% {
              opacity:
                0.45;
            }

            100% {
              opacity:
                0;

              transform:
                translate(-130px, -24px)
                scale(1.8);
            }
          }

          @keyframes shadowPulse {
            0%,
            100% {
              transform:
                scaleX(1);

              opacity:
                0.44;
            }

            50% {
              transform:
                scaleX(0.92);

              opacity:
                0.31;
            }
          }

          @keyframes glowPulse {
            0%,
            100% {
              transform:
                scale(1);

              opacity:
                0.55;
            }

            50% {
              transform:
                scale(1.08);

              opacity:
                0.82;
            }
          }

          @keyframes glowPulseSmall {
            0%,
            100% {
              transform:
                scale(1);

              opacity:
                0.35;
            }

            50% {
              transform:
                scale(1.12);

              opacity:
                0.58;
            }
          }

          @keyframes redPanelSweep {
            0% {
              transform:
                translateX(-130%);
            }

            45% {
              transform:
                translateX(130%);
            }

            100% {
              transform:
                translateX(130%);
            }
          }

          @keyframes gridMove {
            from {
              background-position:
                0 0;
            }

            to {
              background-position:
                42px 42px;
            }
          }

          @keyframes roadMove {
            from {
              background-position:
                0 0;
            }

            to {
              background-position:
                -150px 0;
            }
          }

          @keyframes roadStripMove {
            from {
              background-position:
                0 0;
            }

            to {
              background-position:
                -115px 0;
            }
          }

          @keyframes logoFadeDown {
            from {
              opacity:
                0;

              transform:
                translateY(-15px);
            }

            to {
              opacity:
                1;

              transform:
                translateY(0);
            }
          }

          @keyframes chipReveal {
            from {
              opacity:
                0;

              transform:
                translateY(-12px);
            }

            to {
              opacity:
                1;

              transform:
                translateY(0);
            }
          }

          @keyframes chipPulse {
            0%,
            100% {
              opacity:
                1;

              transform:
                scale(1);
            }

            50% {
              opacity:
                0.55;

              transform:
                scale(0.72);
            }
          }

          @keyframes brandReveal {
            from {
              opacity:
                0;

              transform:
                translateY(18px);
            }

            to {
              opacity:
                1;

              transform:
                translateY(0);
            }
          }

          @keyframes logoMicroFloat {
            0%,
            100% {
              transform:
                translateY(0);
            }

            50% {
              transform:
                translateY(-4px);
            }
          }

          @keyframes errorFade {
            from {
              opacity:
                0;

              transform:
                translateY(-6px);
            }

            to {
              opacity:
                1;

              transform:
                translateY(0);
            }
          }

          @keyframes shake {
            0% {
              margin-left:
                0;
            }

            20% {
              margin-left:
                -8px;
            }

            40% {
              margin-left:
                8px;
            }

            60% {
              margin-left:
                -6px;
            }

            80% {
              margin-left:
                6px;
            }

            100% {
              margin-left:
                0;
            }
          }

          /* ================= CINEMATIC ANIMATIONS ================= */

          @keyframes curtainEntry {
            from {
              opacity: 0;
            }

            to {
              opacity: 1;
            }
          }

          @keyframes curtainExit {
            0% {
              opacity: 1;

              clip-path:
                inset(0 0 0 0);
            }

            55% {
              opacity: 1;

              clip-path:
                inset(0 0 48% 0);
            }

            100% {
              opacity: 0;

              clip-path:
                inset(0 0 100% 0);

              visibility:
                hidden;
            }
          }

          @keyframes wordmarkReveal {
            0% {
              opacity:
                0;

              transform:
                scale(0.965)
                translateY(9px);

              filter:
                blur(8px);
            }

            100% {
              opacity:
                1;

              transform:
                scale(1)
                translateY(0);

              filter:
                blur(0);
            }
          }

          @keyframes curtainBeam {
            0% {
              transform:
                translateX(0)
                rotate(16deg);

              opacity:
                0;
            }

            15% {
              opacity:
                1;
            }

            100% {
              transform:
                translateX(190vw)
                rotate(16deg);

              opacity:
                0.1;
            }
          }

          @keyframes grainShift {
            0% {
              transform:
                translate3d(-1%, 1%, 0);
            }

            25% {
              transform:
                translate3d(1%, -1%, 0);
            }

            50% {
              transform:
                translate3d(0.5%, 1%, 0);
            }

            75% {
              transform:
                translate3d(-1%, -0.5%, 0);
            }

            100% {
              transform:
                translate3d(1%, 0.5%, 0);
            }
          }

          @keyframes ambientLightDrift {
            from {
              transform:
                translateX(-5%)
                rotate(13deg);

              opacity:
                0.35;
            }

            to {
              transform:
                translateX(14%)
                rotate(13deg);

              opacity:
                0.7;
            }
          }

          @keyframes cardLightPass {
            0%,
            70% {
              left:
                -65%;

              opacity:
                0;
            }

            76% {
              opacity:
                0.28;
            }

            91% {
              left:
                125%;

              opacity:
                0;
            }

            100% {
              left:
                125%;

              opacity:
                0;
            }
          }

          /* ================= ACCESSIBILITY ================= */

          @media (prefers-reduced-motion: reduce) {
            .hero-login-page *,
            .hero-login-page *::before,
            .hero-login-page *::after {
              animation-duration:
                0.001ms !important;

              animation-iteration-count:
                1 !important;

              transition-duration:
                0.001ms !important;
            }

            .cinematic-curtain {
              display:
                none;
            }

            .cinema-bar {
              display:
                none;
            }

            .login-card-wrapper {
              opacity:
                1;

              pointer-events:
                auto;

              filter:
                none;

              transform:
                translate(-50%, -50%)
                scale(1);
            }
          }

          /* ================= RESPONSIVE ================= */

          @media (max-width: 1200px) {
            .bike-stage {
              width:
                660px;

              height:
                320px;
            }

            .bike-img {
              width:
                660px;
            }

            .login-card-wrapper {
              width:
                520px;
            }

            .brand-title {
              font-size:
                36px;
            }

            .brand-title-outline {
              font-size:
                42px;
            }
          }

          @media (max-width: 992px) {
            .login-bg-left {
              width:
                100%;
            }

            .login-bg-right {
              width:
                100%;

              opacity:
                0.62;
            }

            .bike-stage {
              top:
                42%;

              width:
                640px;

              height:
                320px;
            }

            .bike-img {
              width:
                640px;
            }

            .login-card-wrapper {
              left:
                50%;

              width:
                92%;

              max-width:
                560px;

              z-index:
                42;
            }

            .cinematic-subtitle {
              padding:
                0 20px;

              line-height:
                1.6;
            }

            .brand-copy {
              display:
                none;
            }

            .vertical-brand-text {
              display:
                none;
            }

            .system-chip {
              right:
                18px;

              top:
                24px;
            }

            @keyframes loginRevealBehindBike {
              0% {
                opacity:
                  0;

                filter:
                  blur(10px);

                transform:
                  translate(-50%, -42%)
                  scale(0.94);
              }

              100% {
                opacity:
                  1;

                filter:
                  blur(0);

                transform:
                  translate(-50%, -50%)
                  scale(1);
              }
            }
          }

          @media (max-width: 576px) {
            .top-logo {
              left:
                18px;

              height:
                58px;
            }

            .system-chip {
              display:
                none;
            }

            .login-card-wrapper {
              width:
                94%;

              padding:
                8px;
            }

            .login-card-border {
              padding:
                8px;
            }

            .login-card {
              padding:
                28px 26px 24px;
            }

            .hero-logo {
              height:
                88px;
            }

            .floating-input {
              font-size:
                16px;
            }

            .floating-label {
              font-size:
                16px;
            }

            .login-btn {
              font-size:
                18px;
            }
          }
        `}
      </style>
    </div>
  );
}