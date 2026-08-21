// import { useState, useMemo } from "react";
// import {
//   Pencil,
//   Trash2,
//   Plus,
//   RotateCcw,
//   Eye,
//   KeyRound,
// } from "lucide-react";
// import axios from "axios";
// import API_BASE_URL from "../../config";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { toast } from "react-toastify";

// const emptyForm = {
//   username: "",
//   password: "",
//   full_name: "",
//   email: "",
//   mobile_no: "",
//   role: "admin",
//   is_active: true,
// };

// const emptyPasswordForm = {
//   user_id: "",
//   password: "",
// };

// const UserMaster = () => {
//   const currentUser = JSON.parse(localStorage.getItem("user")) || {};
//   const token = localStorage.getItem("token");

//   const isSuperAdmin =
//     String(currentUser?.role || "").toLowerCase() === "superadmin";
//   const isAdmin = String(currentUser?.role || "").toLowerCase() === "admin";

//   const [filters, setFilters] = useState({
//     username: "",
//     full_name: "",
//     role: "",
//   });

//   const [formData, setFormData] = useState(emptyForm);
//   const [passwordData, setPasswordData] = useState(emptyPasswordForm);

//   const [isEditing, setIsEditing] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [showView, setShowView] = useState(false);
//   const [showPasswordModal, setShowPasswordModal] = useState(false);
//   const [viewData, setViewData] = useState(null);

//   const [errors, setErrors] = useState({});
//   const [passwordErrors, setPasswordErrors] = useState({});

//   const queryClient = useQueryClient();

//   const authHeaders = {
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   };

//   /* =====================================================
//      FETCH USERS
//   ===================================================== */
//   const {
//     data: allUsers = [],
//     isLoading: loading,
//   } = useQuery({
//     queryKey: ["users"],
//     queryFn: async () => {
//       const res = await axios.get(`${API_BASE_URL}/api/usersmaster`, authHeaders);
//       return Array.isArray(res.data) ? res.data : [];
//     },
//     enabled: !!token && (isSuperAdmin || isAdmin),
//   });

//   /* =====================================================
//      SAVE USER
//   ===================================================== */
//   const saveMutation = useMutation({
//     mutationFn: async (payload) => {
//       if (isEditing) {
//         return axios.put(
//           `${API_BASE_URL}/api/usersmaster/${formData.user_id}`,
//           payload,
//           authHeaders
//         );
//       }
//       return axios.post(`${API_BASE_URL}/api/usersmaster`, payload, authHeaders);
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["users"] });
//       toast.success(
//         isEditing ? "User updated successfully" : "User added successfully"
//       );
//       setShowModal(false);
//       setFormData(emptyForm);
//       setErrors({});
//     },
//     onError: (error) => {
//       console.error("Save user failed:", error?.response?.data || error);
//       toast.error(error?.response?.data?.message || "Failed to save user");
//     },
//   });

//   /* =====================================================
//      RESET PASSWORD
//   ===================================================== */
//   const resetPasswordMutation = useMutation({
//     mutationFn: async ({ user_id, password }) => {
//       return axios.put(
//         `${API_BASE_URL}/api/usersmaster/reset-password/${user_id}`,
//         { password },
//         authHeaders
//       );
//     },
//     onSuccess: () => {
//       toast.success("Password reset successful");
//       setShowPasswordModal(false);
//       setPasswordData(emptyPasswordForm);
//       setPasswordErrors({});
//     },
//     onError: (error) => {
//       console.error("Reset password failed:", error?.response?.data || error);
//       toast.error(error?.response?.data?.message || "Failed to reset password");
//     },
//   });

//   /* =====================================================
//      DELETE USER
//   ===================================================== */
//   const deleteMutation = useMutation({
//     mutationFn: async (id) =>
//       axios.delete(`${API_BASE_URL}/api/usersmaster/${id}`, authHeaders),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["users"] });
//       toast.success("User deactivated successfully");
//     },
//     onError: (error) => {
//       console.error("Delete user failed:", error?.response?.data || error);
//       toast.error(
//         error?.response?.data?.message || "Failed to deactivate user"
//       );
//     },
//   });

//   /* =====================================================
//      FILTER
//   ===================================================== */
//   const filteredUsers = useMemo(() => {
//     return allUsers
//       .filter((u) => ["admin", "operator", "superadmin"].includes(String(u.role || "").toLowerCase()))
//       .filter((u) => {
//         return (
//           String(u.username || "")
//             .toLowerCase()
//             .includes(filters.username.toLowerCase()) &&
//           String(u.full_name || "")
//             .toLowerCase()
//             .includes(filters.full_name.toLowerCase()) &&
//           (filters.role
//             ? String(u.role || "").toLowerCase() === filters.role.toLowerCase()
//             : true)
//         );
//       });
//   }, [allUsers, filters]);

//   /* =====================================================
//      VALIDATION
//   ===================================================== */
//   const validateForm = () => {
//     const newErrors = {};

//     const username = formData.username?.trim();
//     const password = formData.password?.trim();
//     const fullName = formData.full_name?.trim();
//     const email = formData.email?.trim();
//     const mobileNo = formData.mobile_no?.trim();
//     const role = formData.role?.trim().toLowerCase();

//     if (!username) newErrors.username = "Username is required";
//     else if (username.length < 3)
//       newErrors.username = "Username must be at least 3 characters";

//     if (!isEditing && !password) {
//       newErrors.password = "Password is required";
//     } else if (!isEditing && password.length < 6) {
//       newErrors.password = "Password must be at least 6 characters";
//     }

//     if (!fullName) newErrors.full_name = "Full Name is required";
//     else if (fullName.length < 3)
//       newErrors.full_name = "Full Name must be at least 3 characters";

//     if (email && !/^\S+@\S+\.\S+$/.test(email)) {
//       newErrors.email = "Enter a valid email";
//     }

//     if (mobileNo && !/^[0-9]{10}$/.test(mobileNo)) {
//       newErrors.mobile_no = "Mobile number must be 10 digits";
//     }

//     if (!role) {
//       newErrors.role = "Role is required";
//     } else if (!["admin", "operator", "superadmin"].includes(role)) {
//       newErrors.role = "Only admin or operator and superadmin can be added here";
//     }

//     const duplicateUsername = allUsers.find(
//       (u) =>
//         String(u.username || "").toLowerCase() === username?.toLowerCase() &&
//         (!isEditing || u.user_id !== formData.user_id)
//     );
//     if (duplicateUsername) {
//       newErrors.username = "Username already exists";
//     }

//     const duplicateEmail =
//       email &&
//       allUsers.find(
//         (u) =>
//           String(u.email || "").toLowerCase() === email?.toLowerCase() &&
//           (!isEditing || u.user_id !== formData.user_id)
//       );
//     if (duplicateEmail) {
//       newErrors.email = "Email already exists";
//     }

//     setErrors(newErrors);

//     if (Object.keys(newErrors).length > 0) {
//       toast.error(Object.values(newErrors)[0]);
//       return false;
//     }

//     return true;
//   };

//   const validatePasswordForm = () => {
//     const newErrors = {};

//     if (!passwordData.password?.trim()) {
//       newErrors.password = "Password is required";
//     } else if (passwordData.password.trim().length < 6) {
//       newErrors.password = "Password must be at least 6 characters";
//     }

//     setPasswordErrors(newErrors);

//     if (Object.keys(newErrors).length > 0) {
//       toast.error(Object.values(newErrors)[0]);
//       return false;
//     }

//     return true;
//   };

//   /* =====================================================
//      HANDLERS
//   ===================================================== */
//   const handleAdd = () => {
//     if (!isSuperAdmin) {
//       toast.error("Only superadmin can add users");
//       return;
//     }

//     setIsEditing(false);
//     setFormData(emptyForm);
//     setErrors({});
//     setShowModal(true);
//   };

//   const handleEdit = (row) => {
//     if (!isSuperAdmin) {
//       toast.error("Only superadmin can edit users");
//       return;
//     }

//     if (String(row.role || "").toLowerCase() === "superadmin") {
//       toast.error("Superadmin cannot be edited from this page");
//       return;
//     }

//     setIsEditing(true);
//     setFormData({
//       user_id: row.user_id,
//       username: row.username || "",
//       password: "",
//       full_name: row.full_name || "",
//       email: row.email || "",
//       mobile_no: row.mobile_no || "",
//       role: row.role || "admin",
//       is_active: typeof row.is_active === "boolean" ? row.is_active : true,
//     });
//     setErrors({});
//     setShowModal(true);
//   };

//   const handleView = (row) => {
//     setViewData(row);
//     setShowView(true);
//   };

//   const handleDelete = (user_id, role) => {
//     if (!isSuperAdmin) {
//       toast.error("Only superadmin can deactivate users");
//       return;
//     }

//     if (String(role || "").toLowerCase() === "superadmin") {
//       toast.error("Superadmin cannot be deactivated from this page");
//       return;
//     }

//     if (!window.confirm("Deactivate this user?")) return;
//     deleteMutation.mutate(user_id);
//   };

//   const handleOpenPasswordModal = (row) => {
//     if (!isSuperAdmin) {
//       toast.error("Only superadmin can reset password");
//       return;
//     }

//     if (String(row.role || "").toLowerCase() === "superadmin") {
//       toast.error("Superadmin password cannot be reset from this page");
//       return;
//     }

//     setPasswordData({
//       user_id: row.user_id,
//       password: "",
//     });
//     setPasswordErrors({});
//     setShowPasswordModal(true);
//   };

//   const handleSave = () => {
//     if (!isSuperAdmin) {
//       toast.error("Only superadmin can save users");
//       return;
//     }

//     const isValid = validateForm();
//     if (!isValid) return;

//     let payload = {};

//     if (isEditing) {
//       payload = {
//         full_name: formData.full_name.trim(),
//         email: formData.email.trim() || null,
//         mobile_no: formData.mobile_no.trim() || null,
//         role: formData.role.toLowerCase(),
//         is_active: formData.is_active,
//         updated_by: currentUser.username || null,
//       };
//     } else {
//       payload = {
//         username: formData.username.trim(),
//         password: formData.password.trim(),
//         full_name: formData.full_name.trim(),
//         email: formData.email.trim() || null,
//         mobile_no: formData.mobile_no.trim() || null,
//         role: formData.role.toLowerCase(),
//         is_active: formData.is_active,
//         created_by: currentUser.username || null,
//       };
//     }

//     saveMutation.mutate(payload);
//   };

//   const handleResetPassword = () => {
//     if (!isSuperAdmin) {
//       toast.error("Only superadmin can reset password");
//       return;
//     }

//     const isValid = validatePasswordForm();
//     if (!isValid) return;

//     resetPasswordMutation.mutate({
//       user_id: passwordData.user_id,
//       password: passwordData.password.trim(),
//     });
//   };

//   if (!isSuperAdmin && !isAdmin) {
//     return (
//       <div className="container-fluid py-3">
//         <div className="alert alert-danger mx-2">Access denied</div>
//       </div>
//     );
//   }

//   return (
//     <div className="container-fluid py-3">
//       <div
//         className="card shadow-sm rounded-4 mb-2 mx-2"
//         style={{
//           borderLeft: "5px solid #dc3545",
//           borderTop: 0,
//           borderRight: 0,
//           borderBottom: 0,
//         }}
//       >
//         <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
//           <div>
//             <h4 className="fw-bold mb-1">User Master</h4>
//           </div>

//           <div className="d-flex gap-2 flex-wrap align-items-center">
//             <input
//               className="form-control"
//               placeholder="Username"
//               style={{ width: 160 }}
//               value={filters.username}
//               onChange={(e) =>
//                 setFilters({ ...filters, username: e.target.value })
//               }
//             />

//             <input
//               className="form-control"
//               placeholder="Full Name"
//               style={{ width: 180 }}
//               value={filters.full_name}
//               onChange={(e) =>
//                 setFilters({ ...filters, full_name: e.target.value })
//               }
//             />

//             <select
//               className="form-control"
//               style={{ width: 160 }}
//               value={filters.role}
//               onChange={(e) =>
//                 setFilters({ ...filters, role: e.target.value })
//               }
//             >
//               <option value="">All Roles</option>
//               <option value="admin">Admin</option>
//               <option value="operator">Operator</option>
//               <option value="superadmin">SuperAdmin</option>
//             </select>

//             <button
//               className="btn btn-sm"
//               style={{ background: "#d3e7f3" }}
//               onClick={() =>
//                 setFilters({ username: "", full_name: "", role: "" })
//               }
//             >
//               <RotateCcw size={14} />
//             </button>

//             {isSuperAdmin && (
//               <button
//                 className="btn btn-danger btn-sm d-flex align-items-center gap-1"
//                 onClick={handleAdd}
//               >
//                 <Plus size={14} />
//                 Add User
//               </button>
//             )}
//           </div>
//         </div>
//       </div>

//       <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
//         <table className="table table-bordered align-middle mb-0">
//           <thead className="border-bottom">
//             <tr className="text-muted">
//               <th>Sr</th>
//               <th>Username</th>
//               <th>Full Name</th>
//               <th>Email</th>
//               <th>Mobile No</th>
//               <th>Role</th>
//               <th>Status</th>
//               <th>Created By</th>
// <th>Password</th>
// <th className="text-end">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {loading && (
//               <tr>
//                 <td colSpan="10" className="text-center py-4">
//                   Loading...
//                 </td>
//               </tr>
//             )}

//             {!loading &&
//               filteredUsers.map((row, i) => (
//                 <tr key={row.user_id}>
//                   <td>{i + 1}</td>
//                   <td>{row.username}</td>
//                   <td>{row.full_name}</td>
//                   <td>{row.email || "-"}</td>
//                   <td>{row.mobile_no || "-"}</td>
//                   <td>
//                     <span
//                       className={`badge ${
//                         row.role === "admin" ? "bg-primary" : "bg-secondary"
//                       }`}
//                     >
//                       {row.role}
//                     </span>
//                   </td>
//                   <td>
//                     <span
//                       className={`badge ${
//                         row.is_active ? "bg-success" : "bg-danger"
//                       }`}
//                     >
//                       {row.is_active ? "Active" : "Inactive"}
//                     </span>
//                   </td>
//                   <td>{row.created_by || "-"}</td>
//                   <td>
//                     {row.created_at
//                       ? new Date(row.created_at).toLocaleString()
//                       : "-"}
//                   </td>
//                   <td className="text-end">
//                     <button
//                       className="btn btn-outline-secondary btn-sm me-2"
//                       onClick={() => handleView(row)}
//                     >
//                       <Eye size={14} />
//                     </button>

//                     {isSuperAdmin && (
//                       <>
//                         <button
//                           className="btn btn-outline-primary btn-sm me-2"
//                           onClick={() => handleEdit(row)}
//                         >
//                           <Pencil size={14} />
//                         </button>

//                         <button
//                           className="btn btn-outline-warning btn-sm me-2"
//                           onClick={() => handleOpenPasswordModal(row)}
//                         >
//                           <KeyRound size={14} />
//                         </button>

//                         <button
//                           className="btn btn-outline-danger btn-sm"
//                           onClick={() => handleDelete(row.user_id, row.role)}
//                         >
//                           <Trash2 size={14} />
//                         </button>
//                       </>
//                     )}
//                   </td>
//                 </tr>
//               ))}

//             {!loading && filteredUsers.length === 0 && (
//               <tr>
//                 <td colSpan="10" className="text-center text-muted py-4">
//                   No records found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {showModal && (
//         <div
//           style={{
//             position: "fixed",
//             inset: 0,
//             background: "rgba(0,0,0,0.5)",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             zIndex: 1050,
//           }}
//         >
//           <div className="bg-white rounded-4 shadow p-3" style={{ width: 500 }}>
//             <h5 className="mb-3">{isEditing ? "Edit User" : "Add User"}</h5>

//             <div className="mb-3">
//               <label className="form-label">Username</label>
//               <input
//                 className={`form-control ${errors.username ? "is-invalid" : ""}`}
//                 value={formData.username}
//                 disabled={isEditing}
//                 onChange={(e) =>
//                   setFormData({ ...formData, username: e.target.value })
//                 }
//               />
//               {errors.username && (
//                 <div className="invalid-feedback">{errors.username}</div>
//               )}
//             </div>

//             {!isEditing && (
//               <div className="mb-3">
//                 <label className="form-label">Password</label>
//                 <input
//                   type="password"
//                   className={`form-control ${errors.password ? "is-invalid" : ""}`}
//                   value={formData.password}
//                   onChange={(e) =>
//                     setFormData({ ...formData, password: e.target.value })
//                   }
//                 />
//                 {errors.password && (
//                   <div className="invalid-feedback">{errors.password}</div>
//                 )}
//               </div>
//             )}

//             <div className="mb-3">
//               <label className="form-label">Full Name</label>
//               <input
//                 className={`form-control ${errors.full_name ? "is-invalid" : ""}`}
//                 value={formData.full_name}
//                 onChange={(e) =>
//                   setFormData({ ...formData, full_name: e.target.value })
//                 }
//               />
//               {errors.full_name && (
//                 <div className="invalid-feedback">{errors.full_name}</div>
//               )}
//             </div>

//             <div className="mb-3">
//               <label className="form-label">Email</label>
//               <input
//                 className={`form-control ${errors.email ? "is-invalid" : ""}`}
//                 value={formData.email}
//                 onChange={(e) =>
//                   setFormData({ ...formData, email: e.target.value })
//                 }
//               />
//               {errors.email && (
//                 <div className="invalid-feedback">{errors.email}</div>
//               )}
//             </div>

//             <div className="mb-3">
//               <label className="form-label">Mobile No</label>
//               <input
//                 className={`form-control ${errors.mobile_no ? "is-invalid" : ""}`}
//                 value={formData.mobile_no}
//                 onChange={(e) =>
//                   setFormData({ ...formData, mobile_no: e.target.value })
//                 }
//               />
//               {errors.mobile_no && (
//                 <div className="invalid-feedback">{errors.mobile_no}</div>
//               )}
//             </div>

//             <div className="mb-3">
//               <label className="form-label">Role</label>
//               <select
//                 className={`form-control ${errors.role ? "is-invalid" : ""}`}
//                 value={formData.role}
//                 onChange={(e) =>
//                   setFormData({ ...formData, role: e.target.value })
//                 }
//               >
//                 <option value="admin">Admin</option>
//                 <option value="operator">Operator</option>
//                 <option value="superadmin">SuperAdmin</option>
//               </select>
//               {errors.role && (
//                 <div className="invalid-feedback">{errors.role}</div>
//               )}
//             </div>

//             <div className="form-check mb-3">
//               <input
//                 className="form-check-input"
//                 type="checkbox"
//                 checked={formData.is_active}
//                 onChange={(e) =>
//                   setFormData({ ...formData, is_active: e.target.checked })
//                 }
//               />
//               <label className="form-check-label">Active</label>
//             </div>

//             <div className="d-flex justify-content-end gap-2">
//               <button
//                 className="btn btn-secondary"
//                 onClick={() => setShowModal(false)}
//               >
//                 Cancel
//               </button>
//               <button className="btn btn-danger" onClick={handleSave}>
//                 {isEditing ? "Update" : "Save"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {showPasswordModal && (
//         <div
//           style={{
//             position: "fixed",
//             inset: 0,
//             background: "rgba(0,0,0,0.5)",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             zIndex: 1050,
//           }}
//         >
//           <div className="bg-white rounded-4 shadow p-3" style={{ width: 420 }}>
//             <h5 className="mb-3">Reset Password</h5>

//             <div className="mb-3">
//               <label className="form-label">New Password</label>
//               <input
//                 type="password"
//                 className={`form-control ${
//                   passwordErrors.password ? "is-invalid" : ""
//                 }`}
//                 value={passwordData.password}
//                 onChange={(e) =>
//                   setPasswordData({ ...passwordData, password: e.target.value })
//                 }
//               />
//               {passwordErrors.password && (
//                 <div className="invalid-feedback">
//                   {passwordErrors.password}
//                 </div>
//               )}
//             </div>

//             <div className="d-flex justify-content-end gap-2">
//               <button
//                 className="btn btn-secondary"
//                 onClick={() => setShowPasswordModal(false)}
//               >
//                 Cancel
//               </button>
//               <button className="btn btn-danger" onClick={handleResetPassword}>
//                 Reset
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {showView && viewData && (
//         <div
//           style={{
//             position: "fixed",
//             inset: 0,
//             background: "rgba(15, 23, 42, 0.45)",
//             backdropFilter: "blur(4px)",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             zIndex: 1050,
//           }}
//         >
//           <div
//             style={{
//               width: 500,
//               borderRadius: 16,
//               background: "#ffffff",
//               boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
//               overflow: "hidden",
//               animation: "fadeInScale 0.2s ease-out",
//             }}
//           >
//             <div
//               style={{
//                 padding: "16px 20px",
//                 background: "#f8fafc",
//                 borderBottom: "3px solid #f32c1e",
//               }}
//             >
//               <h5
//                 style={{
//                   margin: 0,
//                   fontWeight: 600,
//                   color: "#1e293b",
//                   letterSpacing: "0.3px",
//                 }}
//               >
//                 User Details
//               </h5>
//             </div>

//             <div style={{ padding: "20px" }}>
//               <div className="d-flex flex-column gap-3">
//                 {Object.entries(viewData)
//                   .filter(([k]) => !["password_hash"].includes(k))
//                   .map(([k, v]) => (
//                     <div
//                       key={k}
//                       style={{
//                         display: "flex",
//                         justifyContent: "space-between",
//                         alignItems: "center",
//                         paddingBottom: "8px",
//                         borderBottom: "1px solid #f1f5f9",
//                       }}
//                     >
//                       <span
//                         style={{
//                           fontSize: "16px",
//                           color: "#64748b",
//                           fontWeight: 600,
//                           textTransform: "capitalize",
//                         }}
//                       >
//                         {k === "is_active" ? "Status" : k.replace(/_/g, " ")}
//                       </span>

//                       <span
//                         style={{
//                           fontSize: "18px",
//                           fontWeight: 500,
//                           color: "#0f172a",
//                         }}
//                       >
//                         {k === "is_active" ? (
//                           <span
//                             style={{
//                               padding: "4px 10px",
//                               borderRadius: "20px",
//                               fontSize: "14px",
//                               fontWeight: 600,
//                               backgroundColor: v ? "#dcfce7" : "#fee2e2",
//                               color: v ? "#166534" : "#991b1b",
//                             }}
//                           >
//                             {v ? "Active" : "Inactive"}
//                           </span>
//                         ) : k === "created_at" || k === "updated_at" ? (
//                           v ? new Date(v).toLocaleString() : "-"
//                         ) : (
//                           v ?? "-"
//                         )}
//                       </span>
//                     </div>
//                   ))}
//               </div>

//               <div className="text-end mt-4">
//                 <button
//                   className="btn btn-outline-secondary btn-sm px-4"
//                   onClick={() => setShowView(false)}
//                   style={{
//                     borderRadius: 8,
//                     fontWeight: 500,
//                   }}
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>

//           <style>
//             {`
//               @keyframes fadeInScale {
//                 from {
//                   opacity: 0;
//                   transform: scale(0.96);
//                 }
//                 to {
//                   opacity: 1;
//                   transform: scale(1);
//                 }
//               }
//             `}
//           </style>
//         </div>
//       )}
//     </div>
//   );
// };

// export default UserMaster;


import { useState, useMemo } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  RotateCcw,
  Eye,
  KeyRound,
} from "lucide-react";
import axios from "axios";
import API_BASE_URL from "../../config";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

const roleOptions = [
  { value: "superadmin", label: "Super Admin" },
  { value: "admin", label: "Admin" },
  { value: "operator", label: "Operator" },
];

const emptyForm = {
  username: "",
  password: "",
  full_name: "",
  email: "",
  mobile_no: "",
  role: "admin",
  is_active: true,
};

const emptyPasswordForm = {
  user_id: "",
  password: "",
};

const formatRole = (role) => {
  const found = roleOptions.find(
    (r) => r.value === String(role || "").toLowerCase()
  );

  return found?.label || role || "-";
};

const UserMaster = () => {
  const currentUser = JSON.parse(localStorage.getItem("user")) || {};
  const token = localStorage.getItem("token");

  const isSuperAdmin =
    String(currentUser?.role || "").toLowerCase() === "superadmin";
  const isAdmin = String(currentUser?.role || "").toLowerCase() === "admin";

  const [filters, setFilters] = useState({
    username: "",
    full_name: "",
    role: "",
  });

  const [formData, setFormData] = useState(emptyForm);
  const [passwordData, setPasswordData] = useState(emptyPasswordForm);

  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [viewData, setViewData] = useState(null);

  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});

  const queryClient = useQueryClient();

  const authHeaders = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  /* =====================================================
     FETCH USERS
  ===================================================== */
  const { data: allUsers = [], isLoading: loading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await axios.get(
        `${API_BASE_URL}/api/usersmaster`,
        authHeaders
      );
      return Array.isArray(res.data) ? res.data : [];
    },
    enabled: !!token && (isSuperAdmin || isAdmin),
  });

  /* =====================================================
     SAVE USER
  ===================================================== */
  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (isEditing) {
        return axios.put(
          `${API_BASE_URL}/api/usersmaster/${formData.user_id}`,
          payload,
          authHeaders
        );
      }

      return axios.post(`${API_BASE_URL}/api/usersmaster`, payload, authHeaders);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(
        isEditing ? "User updated successfully" : "User added successfully"
      );
      setShowModal(false);
      setFormData(emptyForm);
      setErrors({});
    },

    onError: (error) => {
      console.error("Save user failed:", error?.response?.data || error);
      toast.error(error?.response?.data?.message || "Failed to save user");
    },
  });

  /* =====================================================
     RESET PASSWORD
  ===================================================== */
  const resetPasswordMutation = useMutation({
    mutationFn: async ({ user_id, password }) => {
      return axios.put(
        `${API_BASE_URL}/api/usersmaster/reset-password/${user_id}`,
        { password },
        authHeaders
      );
    },

    onSuccess: () => {
      toast.success("Password reset successful");
      setShowPasswordModal(false);
      setPasswordData(emptyPasswordForm);
      setPasswordErrors({});
    },

    onError: (error) => {
      console.error("Reset password failed:", error?.response?.data || error);
      toast.error(error?.response?.data?.message || "Failed to reset password");
    },
  });

  /* =====================================================
     DELETE USER
  ===================================================== */
  const deleteMutation = useMutation({
    mutationFn: async (id) =>
      axios.delete(`${API_BASE_URL}/api/usersmaster/${id}`, authHeaders),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("User deactivated successfully");
    },

    onError: (error) => {
      console.error("Delete user failed:", error?.response?.data || error);
      toast.error(
        error?.response?.data?.message || "Failed to deactivate user"
      );
    },
  });

  /* =====================================================
     FILTER
  ===================================================== */
  const filteredUsers = useMemo(() => {
    return allUsers
      .filter((u) =>
        ["admin", "operator", "superadmin"].includes(
          String(u.role || "").toLowerCase()
        )
      )
      .filter((u) => {
        return (
          String(u.username || "")
            .toLowerCase()
            .includes(filters.username.toLowerCase()) &&
          String(u.full_name || "")
            .toLowerCase()
            .includes(filters.full_name.toLowerCase()) &&
          (filters.role
            ? String(u.role || "").toLowerCase() === filters.role.toLowerCase()
            : true)
        );
      });
  }, [allUsers, filters]);

  /* =====================================================
     VALIDATION
  ===================================================== */
  const validateForm = () => {
    const newErrors = {};

    const username = formData.username?.trim();
    const password = formData.password?.trim();
    const fullName = formData.full_name?.trim();
    const email = formData.email?.trim();
    const mobileNo = formData.mobile_no?.trim();
    const role = formData.role?.trim().toLowerCase();

    if (!username) newErrors.username = "Username is required";
    else if (username.length < 3)
      newErrors.username = "Username must be at least 3 characters";

    if (!isEditing && !password) {
      newErrors.password = "Password is required";
    } else if (!isEditing && password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!fullName) newErrors.full_name = "Full Name is required";
    else if (fullName.length < 3)
      newErrors.full_name = "Full Name must be at least 3 characters";

    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      newErrors.email = "Enter a valid email";
    }

    if (mobileNo && !/^[0-9]{10}$/.test(mobileNo)) {
      newErrors.mobile_no = "Mobile number must be 10 digits";
    }

    if (!role) {
      newErrors.role = "Role is required";
    } else if (!["admin", "operator", "superadmin"].includes(role)) {
      newErrors.role = "Only admin, operator and superadmin can be added here";
    }

    const duplicateUsername = allUsers.find(
      (u) =>
        String(u.username || "").toLowerCase() === username?.toLowerCase() &&
        (!isEditing || u.user_id !== formData.user_id)
    );

    if (duplicateUsername) {
      newErrors.username = "Username already exists";
    }

    const duplicateEmail =
      email &&
      allUsers.find(
        (u) =>
          String(u.email || "").toLowerCase() === email?.toLowerCase() &&
          (!isEditing || u.user_id !== formData.user_id)
      );

    if (duplicateEmail) {
      newErrors.email = "Email already exists";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error(Object.values(newErrors)[0]);
      return false;
    }

    return true;
  };

  const validatePasswordForm = () => {
    const newErrors = {};

    if (!passwordData.password?.trim()) {
      newErrors.password = "Password is required";
    } else if (passwordData.password.trim().length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setPasswordErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error(Object.values(newErrors)[0]);
      return false;
    }

    return true;
  };

  /* =====================================================
     HANDLERS
  ===================================================== */
  const handleAdd = () => {
    if (!isSuperAdmin) {
      toast.error("Only superadmin can add users");
      return;
    }

    setIsEditing(false);
    setFormData(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const handleEdit = (row) => {
    if (!isSuperAdmin) {
      toast.error("Only superadmin can edit users");
      return;
    }

    if (String(row.role || "").toLowerCase() === "superadmin") {
      toast.error("Superadmin cannot be edited from this page");
      return;
    }

    setIsEditing(true);
    setFormData({
      user_id: row.user_id,
      username: row.username || "",
      password: "",
      full_name: row.full_name || "",
      email: row.email || "",
      mobile_no: row.mobile_no || "",
      role: String(row.role || "admin").toLowerCase(),
      is_active: typeof row.is_active === "boolean" ? row.is_active : true,
    });

    setErrors({});
    setShowModal(true);
  };

  const handleView = (row) => {
    setViewData(row);
    setShowView(true);
  };

  const handleDelete = (user_id, role) => {
    if (!isSuperAdmin) {
      toast.error("Only superadmin can deactivate users");
      return;
    }

    if (String(role || "").toLowerCase() === "superadmin") {
      toast.error("Superadmin cannot be deactivated from this page");
      return;
    }

    if (!window.confirm("Deactivate this user?")) return;
    deleteMutation.mutate(user_id);
  };

  const handleOpenPasswordModal = (row) => {
    if (!isSuperAdmin) {
      toast.error("Only superadmin can reset password");
      return;
    }

    if (String(row.role || "").toLowerCase() === "superadmin") {
      toast.error("Superadmin password cannot be reset from this page");
      return;
    }

    setPasswordData({
      user_id: row.user_id,
      password: "",
    });

    setPasswordErrors({});
    setShowPasswordModal(true);
  };

  const handleSave = () => {
    if (!isSuperAdmin) {
      toast.error("Only superadmin can save users");
      return;
    }

    if (!validateForm()) return;

    let payload = {};

    if (isEditing) {
      payload = {
        full_name: formData.full_name.trim(),
        email: formData.email.trim() || null,
        mobile_no: formData.mobile_no.trim() || null,
        role: formData.role.toLowerCase(),
        is_active: formData.is_active,
        updated_by: currentUser.username || null,
      };
    } else {
      payload = {
        username: formData.username.trim(),
        password: formData.password.trim(),
        full_name: formData.full_name.trim(),
        email: formData.email.trim() || null,
        mobile_no: formData.mobile_no.trim() || null,
        role: formData.role.toLowerCase(),
        is_active: formData.is_active,
        created_by: currentUser.username || null,
      };
    }

    saveMutation.mutate(payload);
  };

  const handleResetPassword = () => {
    if (!isSuperAdmin) {
      toast.error("Only superadmin can reset password");
      return;
    }

    if (!validatePasswordForm()) return;

    resetPasswordMutation.mutate({
      user_id: passwordData.user_id,
      password: passwordData.password.trim(),
    });
  };

  if (!isSuperAdmin && !isAdmin) {
    return (
      <div className="container-fluid py-3">
        <div className="alert alert-danger mx-2">Access denied</div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-3">
      {/* HEADER */}
      <div
        className="card shadow-sm rounded-4 mb-2 mx-2"
        style={{
          borderLeft: "5px solid #dc3545",
          borderTop: 0,
          borderRight: 0,
          borderBottom: 0,
        }}
      >
        <div className="card-body d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <h4 className="fw-bold mb-1">User Master</h4>
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-center">
            <input
              className="form-control"
              placeholder="Username"
              style={{ width: 160 }}
              value={filters.username}
              onChange={(e) =>
                setFilters({ ...filters, username: e.target.value })
              }
            />

            <input
              className="form-control"
              placeholder="Full Name"
              style={{ width: 180 }}
              value={filters.full_name}
              onChange={(e) =>
                setFilters({ ...filters, full_name: e.target.value })
              }
            />

            <select
              className="form-select"
              style={{ width: 170 }}
              value={filters.role}
              onChange={(e) =>
                setFilters({ ...filters, role: e.target.value })
              }
            >
              <option value="">All Roles</option>
              {roleOptions.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>

            <button
              className="btn btn-sm"
              style={{ background: "#d3e7f3" }}
              onClick={() =>
                setFilters({ username: "", full_name: "", role: "" })
              }
            >
              <RotateCcw size={14} />
            </button>

            {isSuperAdmin && (
              <button
                className="btn btn-danger btn-sm d-flex align-items-center gap-1"
                onClick={handleAdd}
              >
                <Plus size={14} />
                Add User
              </button>
            )}
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="table-responsive card shadow-sm border-0 rounded-4 my-4 mx-2">
        <table className="table table-bordered align-middle mb-0">
          <thead className="border-bottom">
            <tr className="text-muted">
              <th>Sr</th>
              <th>Username</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Mobile No</th>
              <th>Role</th>
              <th>Status</th>
              <th>Created By</th>
              <th>Created At</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan="10" className="text-center py-4">
                  Loading...
                </td>
              </tr>
            )}

            {!loading &&
              filteredUsers.map((row, i) => (
                <tr key={row.user_id}>
                  <td>{i + 1}</td>
                  <td>{row.username}</td>
                  <td>{row.full_name}</td>
                  <td>{row.email || "-"}</td>
                  <td>{row.mobile_no || "-"}</td>

                  <td>
                    <span
                      className="fw-semibold text-dark"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      {formatRole(row.role)}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`badge ${
                        row.is_active ? "bg-success" : "bg-danger"
                      }`}
                    >
                      {row.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>{row.created_by || "-"}</td>

                  <td>
                    {row.created_at
                      ? new Date(row.created_at).toLocaleString()
                      : "-"}
                  </td>

                  <td className="text-end">
                    <button
                      className="btn btn-outline-secondary btn-sm me-2"
                      onClick={() => handleView(row)}
                    >
                      <Eye size={14} />
                    </button>

                    {isSuperAdmin && (
                      <>
                        <button
                          className="btn btn-outline-primary btn-sm me-2"
                          onClick={() => handleEdit(row)}
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          className="btn btn-outline-warning btn-sm me-2"
                          onClick={() => handleOpenPasswordModal(row)}
                        >
                          <KeyRound size={14} />
                        </button>

                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(row.user_id, row.role)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}

            {!loading && filteredUsers.length === 0 && (
              <tr>
                <td colSpan="10" className="text-center text-muted py-4">
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
        >
          <div
            className="bg-white rounded-4 shadow p-4"
            style={{
              width: 520,
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h5 className="mb-3">{isEditing ? "Edit User" : "Add User"}</h5>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Username <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${
                  errors.username ? "is-invalid" : ""
                }`}
                value={formData.username}
                disabled={isEditing}
                placeholder="Enter username"
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
              />
              {errors.username && (
                <div className="invalid-feedback">{errors.username}</div>
              )}
            </div>

            {!isEditing && (
              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Password <span className="text-danger">*</span>
                </label>
                <input
                  type="password"
                  className={`form-control ${
                    errors.password ? "is-invalid" : ""
                  }`}
                  value={formData.password}
                  placeholder="Enter password"
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                />
                {errors.password && (
                  <div className="invalid-feedback">{errors.password}</div>
                )}
              </div>
            )}

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Full Name <span className="text-danger">*</span>
              </label>
              <input
                className={`form-control ${
                  errors.full_name ? "is-invalid" : ""
                }`}
                value={formData.full_name}
                placeholder="Enter full name"
                onChange={(e) =>
                  setFormData({ ...formData, full_name: e.target.value })
                }
              />
              {errors.full_name && (
                <div className="invalid-feedback">{errors.full_name}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Email</label>
              <input
                className={`form-control ${errors.email ? "is-invalid" : ""}`}
                value={formData.email}
                placeholder="Enter email"
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
              {errors.email && (
                <div className="invalid-feedback">{errors.email}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Mobile No</label>
              <input
                className={`form-control ${
                  errors.mobile_no ? "is-invalid" : ""
                }`}
                value={formData.mobile_no}
                placeholder="Enter mobile no"
                maxLength={10}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    mobile_no: e.target.value.replace(/\D/g, ""),
                  })
                }
              />
              {errors.mobile_no && (
                <div className="invalid-feedback">{errors.mobile_no}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Role <span className="text-danger">*</span>
              </label>

              <select
                className={`form-select ${errors.role ? "is-invalid" : ""}`}
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                style={{
                  backgroundColor: "#fff",
                  boxShadow: "none",
                }}
              >
                <option value="">Select Role</option>
                {roleOptions.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>

              {errors.role && (
                <div className="invalid-feedback">{errors.role}</div>
              )}
            </div>

            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) =>
                  setFormData({ ...formData, is_active: e.target.checked })
                }
              />
              <label className="form-check-label fw-semibold">Active</label>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button
                className="btn btn-danger"
                onClick={handleSave}
                disabled={saveMutation.isPending}
              >
                {isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESET PASSWORD MODAL */}
      {showPasswordModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
        >
          <div className="bg-white rounded-4 shadow p-4" style={{ width: 420 }}>
            <h5 className="mb-3">Reset Password</h5>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                New Password <span className="text-danger">*</span>
              </label>
              <input
                type="password"
                className={`form-control ${
                  passwordErrors.password ? "is-invalid" : ""
                }`}
                value={passwordData.password}
                placeholder="Enter new password"
                onChange={(e) =>
                  setPasswordData({ ...passwordData, password: e.target.value })
                }
              />
              {passwordErrors.password && (
                <div className="invalid-feedback">
                  {passwordErrors.password}
                </div>
              )}
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                className="btn btn-secondary"
                onClick={() => setShowPasswordModal(false)}
              >
                Cancel
              </button>

              <button
                className="btn btn-danger"
                onClick={handleResetPassword}
                disabled={resetPasswordMutation.isPending}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {showView && viewData && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.45)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
        >
          <div
            style={{
              width: 500,
              borderRadius: 16,
              background: "#ffffff",
              boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
              overflow: "hidden",
              animation: "fadeInScale 0.2s ease-out",
            }}
          >
            <div
              style={{
                padding: "16px 20px",
                background: "#f8fafc",
                borderBottom: "3px solid #f32c1e",
              }}
            >
              <h5
                style={{
                  margin: 0,
                  fontWeight: 600,
                  color: "#1e293b",
                  letterSpacing: "0.3px",
                }}
              >
                User Details
              </h5>
            </div>

            <div style={{ padding: "20px" }}>
              <div className="d-flex flex-column gap-3">
                {Object.entries(viewData)
                  .filter(([k]) => !["password_hash"].includes(k))
                  .map(([k, v]) => (
                    <div
                      key={k}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "15px",
                        paddingBottom: "8px",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "15px",
                          color: "#64748b",
                          fontWeight: 600,
                          textTransform: "capitalize",
                        }}
                      >
                        {k === "is_active" ? "Status" : k.replace(/_/g, " ")}
                      </span>

                      <span
                        style={{
                          fontSize: "15px",
                          fontWeight: 500,
                          color: "#0f172a",
                          textAlign: "right",
                        }}
                      >
                        {k === "is_active" ? (
                          <span
                            style={{
                              padding: "4px 10px",
                              borderRadius: "20px",
                              fontSize: "13px",
                              fontWeight: 600,
                              backgroundColor: v ? "#dcfce7" : "#fee2e2",
                              color: v ? "#166534" : "#991b1b",
                            }}
                          >
                            {v ? "Active" : "Inactive"}
                          </span>
                        ) : k === "role" ? (
                          formatRole(v)
                        ) : k === "created_at" || k === "updated_at" ? (
                          v ? new Date(v).toLocaleString() : "-"
                        ) : (
                          v ?? "-"
                        )}
                      </span>
                    </div>
                  ))}
              </div>

              <div className="text-end mt-4">
                <button
                  className="btn btn-outline-secondary btn-sm px-4"
                  onClick={() => setShowView(false)}
                  style={{
                    borderRadius: 8,
                    fontWeight: 500,
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>

          <style>
            {`
              @keyframes fadeInScale {
                from {
                  opacity: 0;
                  transform: scale(0.96);
                }
                to {
                  opacity: 1;
                  transform: scale(1);
                }
              }
            `}
          </style>
        </div>
      )}
    </div>
  );
};

export default UserMaster;