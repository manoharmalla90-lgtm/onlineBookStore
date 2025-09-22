import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,   // ✅ matches Register.jsx frontend
    },
    email: {
      type: String,
      required: true,
      unique: true,     // ✅ prevents duplicate emails
    },
    password: {
      type: String,
      required: true,
    },
  },
  { timestamps: true } // ✅ adds createdAt & updatedAt automatically
);

const User = mongoose.model("User", userSchema);

export default User;
