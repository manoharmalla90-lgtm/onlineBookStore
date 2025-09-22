import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";

import authRouter from "./routes/auth.js";
import itemsRouter from "./routes/items.js";
import messageRoutes from "./routes/messages.js"; // function that takes io

dotenv.config();

const app = express();
const server = http.createServer(app);

// ---------------- MongoDB Connection ----------------
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ---------------- CORS Setup ----------------
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  process.env.FRONTEND_URL, // ✅ dynamic for deployed frontend
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true); // allow Postman or mobile apps
      if (!allowedOrigins.includes(origin)) {
        console.warn("⚠️  Blocked CORS request from:", origin);
        return callback(new Error("CORS not allowed"), false);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

// ---------------- Middleware ----------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(path.resolve(), "uploads")));

// ---------------- Socket.IO ----------------
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("✅ Socket connected:", socket.id);

  // Join personal room
  socket.on("join", (userId) => {
    if (!userId) return;
    socket.join(userId);
    console.log(`📌 User ${userId} joined room ${userId}`);
  });

  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected:", socket.id);
  });
});

// ---------------- API Routes ----------------
app.use("/api/auth", authRouter);
app.use("/api/items", itemsRouter);
app.use("/api/messages", messageRoutes(io)); // pass io to message routes

// ---------------- Test Route ----------------
app.get("/", (req, res) => {
  res.send("🚀 Server is running!");
});

// ---------------- Start Server ----------------
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "0.0.0.0"; // ✅ allows external access
server.listen(PORT, HOST, () =>
  console.log(`🚀 Server running at http://${HOST}:${PORT}`)
);
