// import axios from "axios";

// axios.interceptors.request.use(
//   (config) => {
//     const token =
//       localStorage.getItem("token") ||
//       localStorage.getItem("authToken") ||
//       localStorage.getItem("accessToken");

//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );





import axios from "axios";

let isRedirectingToLogin = false;

function clearAuthentication() {
  localStorage.removeItem("token");
  localStorage.removeItem("authToken");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("isAuthenticated");
  localStorage.removeItem("user");

  sessionStorage.clear();
}

/* ============================================================
   ADD TOKEN TO EVERY REQUEST
============================================================ */
axios.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("authToken") ||
      localStorage.getItem("accessToken");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* ============================================================
   HANDLE INVALID / DELETED USER SESSION
============================================================ */
axios.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;
    const requestUrl = String(error.config?.url || "");

    /*
     * Do not treat an incorrect login attempt as an expired
     * logged-in session.
     */
    const isLoginRequest =
      requestUrl.includes("/api/users/login") ||
      requestUrl.includes("/users/login");

    const shouldLogout =
      status === 401 ||
      code === "USER_NOT_FOUND" ||
      code === "USER_INACTIVE" ||
      code === "INVALID_TOKEN" ||
      code === "INVALID_TOKEN_PAYLOAD" ||
      code === "TOKEN_REQUIRED";

    if (
      !isLoginRequest &&
      shouldLogout &&
      !isRedirectingToLogin
    ) {
      isRedirectingToLogin = true;

      clearAuthentication();

      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      } else {
        /*
         * Normally the application reloads during redirect.
         * Reset this flag when already on the login page.
         */
        isRedirectingToLogin = false;
      }
    }

    return Promise.reject(error);
  }
);