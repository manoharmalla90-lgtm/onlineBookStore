import express from "express";
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import auth from "../middleware/auth.js";

export default function messageRoutes(io) {
  const router = express.Router();

  // Send message - create or find conversation first
  router.post("/", auth, async (req, res) => {
    try {
      const { receiver, productId, content } = req.body;
      if (!receiver || !productId || !content) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const buyer = req.user.id;
      const seller = receiver;

      // Find or create conversation uniquely for buyer-seller-product
      let conversation = await Conversation.findOne({ buyer, seller, product: productId });
      if (!conversation) {
        conversation = await Conversation.create({ buyer, seller, product: productId });
      }

      // Create message linked to conversation
      const message = new Message({
        sender: buyer,
        receiver: seller,
        content,
        conversation: conversation._id,
      });

      await message.save();

      const populatedMessage = await message.populate([
        { path: "sender", select: "username email _id" },
        { path: "receiver", select: "username email _id" },
        { path: "conversation" },
      ]);

      // Emit to user rooms and conversation room
      io.to(seller.toString()).emit("receiveMessage", populatedMessage);
      io.to(buyer.toString()).emit("receiveMessage", populatedMessage);
      io.to(`conv:${conversation._id.toString()}`).emit("receiveMessage", populatedMessage);

      res.status(201).json(populatedMessage);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Fetch messages by conversationId
  router.get("/conversation/:conversationId", auth, async (req, res) => {
    try {
      const { conversationId } = req.params;
      const messages = await Message.find({ conversation: conversationId })
        .populate("sender", "username email _id")
        .populate("receiver", "username email _id")
        .sort({ createdAt: 1 });

      res.json(messages);
    } catch (err) {
      console.error(err);
      res.status(500).json([]);
    }
  });

  // Fetch conversations for user (seller or buyer)
  router.get("/conversations", auth, async (req, res) => {
    try {
      const userId = req.user.id;
      const conversations = await Conversation.find({
        $or: [{ buyer: userId }, { seller: userId }],
      })
        .populate("buyer", "username email _id")
        .populate("seller", "username email _id")
        .populate("product")
        .sort({ updatedAt: -1 });

      res.json(conversations);
    } catch (err) {
      console.error(err);
      res.status(500).json([]);
    }
  });

  return router;
}
