import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

let refreshPromise = null;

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

    if (!originalRequest || originalRequest._retry || status !== 401 || originalRequest.url?.includes("/auth/refresh")) {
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
