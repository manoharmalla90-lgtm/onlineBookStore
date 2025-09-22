import axios from "axios";
import { io } from "socket.io-client";

// Detect environment
const isLocal =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

// ✅ Backend URL: Localhost or Online (from env or fallback)
export const BACKEND_URL = isLocal
  ? "http://localhost:5000"
  : import.meta.env.VITE_BACKEND_URL || "https://vsvfj4st-5173.inc1.devtunnels.ms/";

// ✅ Axios instance
export const API = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  withCredentials: true,
});

// ✅ Socket.IO client
export const socket = io(BACKEND_URL, {
  transports: ["websocket", "polling"], // fallback if ws fails
  withCredentials: true,
  autoConnect: true,
});

export default API; // backward compatibility
