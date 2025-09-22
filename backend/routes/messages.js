// backend/routes/messages.js
import express from "express";
import Message from "../models/Message.js";
import auth from "../middleware/auth.js";

export default function messageRoutes(io) {
  const router = express.Router();

  // ---------------- Send a new message ----------------
  router.post("/", auth, async (req, res) => {
    try {
      const { receiver, content } = req.body;

      if (!receiver || !content) {
        return res
          .status(400)
          .json({ message: "Receiver and content are required" });
      }

      const newMessage = new Message({
        sender: req.user.id,
        receiver,
        content,
      });

      await newMessage.save();

      const populatedMessage = await newMessage.populate([
        { path: "sender", select: "username email _id" },
        { path: "receiver", select: "username email _id" },
      ]);

      // ✅ Emit via socket to both sender and receiver rooms
      if (io) {
        io.to(receiver.toString()).emit("receiveMessage", populatedMessage);
        io.to(req.user.id.toString()).emit("receiveMessage", populatedMessage);
      }

      res.status(201).json(populatedMessage);
    } catch (err) {
      console.error("❌ Error sending message:", err);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // ---------------- Fetch all messages with a specific user ----------------
  router.get("/:receiverId", auth, async (req, res) => {
    try {
      const { receiverId } = req.params;

      const messages = await Message.find({
        $or: [
          { sender: req.user.id, receiver: receiverId },
          { sender: receiverId, receiver: req.user.id },
        ],
      })
        .populate("sender", "username email _id")
        .populate("receiver", "username email _id")
        .sort({ createdAt: 1 });

      res.json(messages);
    } catch (err) {
      console.error("❌ Error fetching messages:", err);
      res.status(500).json([]);
    }
  });

  // ---------------- Fetch conversation list ----------------
  router.get("/", auth, async (req, res) => {
    try {
      const messages = await Message.find({
        $or: [{ sender: req.user.id }, { receiver: req.user.id }],
      })
        .populate("sender", "username email _id")
        .populate("receiver", "username email _id")
        .sort({ createdAt: -1 });

      const conversationsMap = new Map();

      messages.forEach((msg) => {
        const partner =
          msg.sender._id.toString() === req.user.id.toString()
            ? msg.receiver
            : msg.sender;

        if (!conversationsMap.has(partner._id.toString())) {
          conversationsMap.set(partner._id.toString(), {
            user: partner,
            lastMessage: msg.content,
            lastDate: msg.createdAt,
          });
        }
      });

      const conversations = Array.from(conversationsMap.values()).sort(
        (a, b) => new Date(b.lastDate) - new Date(a.lastDate)
      );

      res.json(conversations);
    } catch (err) {
      console.error("❌ Error fetching conversations:", err);
      res.status(500).json([]);
    }
  });

  return router;
}
