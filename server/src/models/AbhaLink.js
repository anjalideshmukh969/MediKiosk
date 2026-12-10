import mongoose from "mongoose";

// Links a patient to an ABHA ID (mock for now, real ABDM sandbox later).
const abhaSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    abhaNumber: { type: String, required: true },
    abhaAddress: String,
    name: String,
    gender: String,
    yearOfBirth: String,
    verifiedAt: Date,
    mock: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("AbhaLink", abhaSchema);
