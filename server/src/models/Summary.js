import mongoose from "mongoose";
const { Schema } = mongoose;

// The summary for one interview session.
// aiDraft is NEVER overwritten. The doctor's edits go in doctorVersion.
const summarySchema = new Schema(
  {
    session: { type: Schema.Types.ObjectId, ref: "InterviewSession", required: true, unique: true },
    aiStatus: { type: String, enum: ["ok", "ai_unavailable"], default: "ok" },
    aiDraft: Schema.Types.Mixed,
    doctorVersion: Schema.Types.Mixed,
    status: { type: String, enum: ["draft", "approved"], default: "draft" },
    disclaimer: { type: String, default: "AI-generated draft for doctor review. Not a diagnosis." },
    editedBy: { type: Schema.Types.ObjectId, ref: "User" },
    editedAt: Date,
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    approvedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Summary", summarySchema);
