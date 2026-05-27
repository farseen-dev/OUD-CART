import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

let refreshPromise = null;
const AUTH_REFRESH_BYPASS_PATHS = ["/auth/login", "/auth/register", "/auth/logout", "/auth/refresh", "/auth/forgot-password"];

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("noir-oudh-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error?.response?.status;
    const requestUrl = originalRequest?.url || "";
    const shouldBypassRefresh = AUTH_REFRESH_BYPASS_PATHS.some((path) => requestUrl.includes(path));

    if (!originalRequest || originalRequest._retry || status !== 401 || shouldBypassRefresh) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      refreshPromise ||= api.post("/auth/refresh");
      const { data } = await refreshPromise;
      refreshPromise = null;

      if (data?.token) {
        localStorage.setItem("noir-oudh-token", data.token);
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${data.token}`;
      }

      return api(originalRequest);
    } catch (refreshError) {
      refreshPromise = null;
      localStorage.removeItem("noir-oudh-token");
      return Promise.reject(refreshError);
    }
  },
);

export function extractErrorMessage(error, fallback = "Something went wrong") {
  return error?.response?.data?.message || error?.message || fallback;
}

export function extractAuthErrorMessage(error, mode = "login") {
  const status = error?.response?.status;
  const message = String(error?.response?.data?.message || error?.message || "").toLowerCase();

  if (mode === "login" && status === 401) {
    return "Email or password is incorrect. Please try again.";
  }

  if (mode === "register" && status === 409) {
    return "That email is already registered. Try signing in instead.";
  }

  if (message.includes("refreshtoken") || message.includes("cannot read properties of undefined")) {
    return mode === "register"
      ? "We couldn't create your account right now. Please check your details and try again."
      : "Email or password is incorrect. Please try again.";
  }

  return extractErrorMessage(error, mode === "register" ? "Unable to create your account right now" : "Unable to sign you in right now");
}
