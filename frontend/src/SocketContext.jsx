import React, { createContext, useEffect, useState, useContext } from "react";
import { io } from "socket.io-client";
import { BACKEND_URL } from "./utils/api";

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) return; // Skip if no user ID

    const newSocket = io(BACKEND_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
      autoConnect: true,
    });

    newSocket.on("connect", () => {
      console.log("✅ Connected to socket:", newSocket.id);
      setConnected(true);
      newSocket.emit("join", userId); // join user-specific room
      console.log("📌 Joined room for user:", userId);
    });

    newSocket.on("disconnect", (reason) => {
      console.log("❌ Disconnected from socket:", reason);
      setConnected(false);
    });

    newSocket.on("connect_error", (err) => {
      console.error("❌ Socket connection error:", err.message);
    });

    setSocket(newSocket);

    return () => {
      if (newSocket) newSocket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
};

// Custom hook for easy access
export const useSocket = () => useContext(SocketContext);
