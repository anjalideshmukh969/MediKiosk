import mongoose from "mongoose";

// WHO is logging in and what can they do. Health data lives in other models.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email"],
    },
    // stores the bcrypt HASH. select:false means queries never return it by accident.
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["patient", "doctor"], default: "patient" },
    phone: { type: String, trim: true, match: [/^[6-9]\d{9}$/, "Invalid Indian mobile number"] },
    preferredLanguage: { type: String, enum: ["en", "hi", "mr"], default: "en" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
