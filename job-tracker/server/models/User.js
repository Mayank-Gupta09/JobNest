import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    skills: { type: [String], default: [] },

    verified: { type: Boolean, default: false },
    otpHash: String,
    otpExpires: Date,
    otpTries: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
