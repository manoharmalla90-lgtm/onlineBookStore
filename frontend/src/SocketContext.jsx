import React, { createContext, useEffect, useState, useContext } from "react";
import { io } from "socket.io-client";
import { BACKEND_URL } from "./utils/api"; // Ensure this path and file exist and export BACKEND_URL properly

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.warn("Socket not initialized: no token found");
      return;
    }

    const newSocket = io(BACKEND_URL, {
      auth: { token },
      withCredentials: true,
      transports: ["websocket", "polling"],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on("connect", () => {
      console.log("✅ Connected to socket:", newSocket.id);
    });

    newSocket.on("disconnect", reason => {
      console.log("❌ Disconnected:", reason);
    });

    newSocket.on("connect_error", err => {
      console.error("Socket connection error:", err.message);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, []);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
};

export const useSocket = () => useContext(SocketContext);
