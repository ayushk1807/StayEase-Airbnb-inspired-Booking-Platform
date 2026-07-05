import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (response) => response,
  (error) =>
    Promise.reject(
      new Error(error.response?.data?.message || "Unable to complete that request"),
    ),
);

export default api;

