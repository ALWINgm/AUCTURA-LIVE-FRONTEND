// src/api.js
import axios from "axios";

const baseURL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const instance = axios.create({ baseURL });

instance.defaults.headers.post["Content-Type"] = "application/json";

/* ==================================================
   🔐 ATTACH JWT TOKEN (WITHOUT CHANGING INSTANCE)
   ================================================== */
instance.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default instance;
