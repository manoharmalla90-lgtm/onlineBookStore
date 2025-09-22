import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String },       // ✅ added
    condition: { type: String },      // ✅ added
    imageUrl: { type: String },       // ✅ added
    seller: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    }, // ✅ ref to User
  },
  { timestamps: true }
);

export default mongoose.model("Item", itemSchema);
