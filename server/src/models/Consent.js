import mongoose from "mongoose";

// One record per patient: did they agree to data capture, and when.
const consentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    granted: { type: Boolean, default: false },
    version: { type: String, default: "v1" }, // which consent text they agreed to
    grantedAt: Date,
    withdrawnAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Consent", consentSchema);
