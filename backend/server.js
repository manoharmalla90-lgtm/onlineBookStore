import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import jwt from "jsonwebtoken";

import authRouter from "./routes/auth.js";
import itemsRouter from "./routes/items.js";
import messageRoutes from "./routes/messages.js"; // REST API
import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  process.env.FRONTEND_URL,
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (!allowedOrigins.includes(origin)) return callback(new Error("CORS not allowed"), false);
    return callback(null, true);
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(path.resolve(), "uploads")));

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  }
});

// JWT authentication for Socket.IO
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error("Authentication error: token missing"));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch {
    next(new Error("Authentication error: invalid token"));
  }
});

io.on("connection", socket => {
  console.log("✅ Socket connected:", socket.id);
  socket.join(socket.userId);

  // Join conversation room for real-time updates
  socket.on("joinConversation", (conversationId) => {
    if (conversationId) {
      socket.join(`conv:${conversationId}`);
    }
  });

  // Real-time message sending
  socket.on("sendMessage", async ({ receiver, productId, content, conversationId }) => {
    try {
      const buyer = socket.userId;
      const seller = receiver;

      // Find or create conversation by buyer/seller/product
      let conversation = conversationId
        ? await Conversation.findById(conversationId)
        : await Conversation.findOne({ buyer, seller, product: productId });
      if (!conversation) {
        conversation = await Conversation.create({ buyer, seller, product: productId });
      }

      const message = new Message({
        sender: buyer,
        receiver: seller,
        content,
        conversation: conversation._id,
      });
      await message.save();

      const populatedMessage = await message
        .populate([
          { path: "sender", select: "username email _id" },
          { path: "receiver", select: "username email _id" },
          { path: "conversation" }
        ]);

      io.to(seller.toString()).emit("receiveMessage", populatedMessage);
      io.to(buyer.toString()).emit("receiveMessage", populatedMessage);
      io.to(`conv:${conversation._id.toString()}`).emit("receiveMessage", populatedMessage);
    } catch (err) {
      console.error("Socket message error:", err);
      socket.emit("messageError", { message: "Failed to send message" });
    }
  });

  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected:", socket.id);
  });
});

// REST API routes
app.use("/api/auth", authRouter);
app.use("/api/items", itemsRouter);
app.use("/api/messages", messageRoutes(io));

app.get("/", (req, res) => {
  res.send("🚀 Server is running!");
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "0.0.0.0";

server.listen(PORT, HOST, () => {
  console.log(`🚀 Server running at http://${HOST}:${PORT}`);
});
