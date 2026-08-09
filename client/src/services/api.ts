import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1`,
  headers: {
    "Content-Type": "application/json",
  },
});

// ------------------------------------------
// REQUEST INTERCEPTOR
// ------------------------------------------

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  },
);

// ------------------------------------------
// RESPONSE INTERCEPTOR
// ------------------------------------------

api.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    const status = error.response?.status;

    const requestUrl = error.config?.url ?? "";

    /*
     * Login failures are handled by LoginPage.
     *
     * Do NOT redirect when:
     *
     * /auth/login
     * /admin/login
     */

    const isLoginRequest =
      requestUrl === "/auth/login" || requestUrl === "/admin/login";

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("admin");

      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);

export default api;
