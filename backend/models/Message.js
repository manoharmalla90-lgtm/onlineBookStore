import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, // ✅ makes queries faster
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000, // ✅ prevents accidental huge payloads
    },
  },
  { timestamps: true }
);

// ✅ Optional: compound index for efficient lookups
messageSchema.index({ sender: 1, receiver: 1, createdAt: 1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;
