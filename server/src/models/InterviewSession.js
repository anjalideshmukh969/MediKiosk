import mongoose from "mongoose";
const { Schema } = mongoose;

// One answer to one question. value is a code ("yes"), a list of codes, text or a number.
const answerSchema = new Schema(
  { questionId: { type: String, required: true }, value: { type: Schema.Types.Mixed, required: true } },
  { _id: false }
);

// One red flag, found by our rules or by the AI service
const flagSchema = new Schema(
  {
    code: String,
    label: String,
    severity: { type: String, enum: ["low", "medium", "high"] },
    source: String,
    evidence: [String],
  },
  { _id: false }
);

const sessionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    language: { type: String, enum: ["en", "hi"], default: "en" },
    patient: {
      age: { type: Number, min: 0, max: 120 },
      gender: { type: String, enum: ["male", "female", "other"] },
    },
    answers: [answerSchema],
    status: { type: String, enum: ["draft", "submitted"], default: "draft" },
    redFlags: [flagSchema],
    urgency: { type: String, enum: ["normal", "urgent"], default: "normal" },
    urgentRank: { type: Number, default: 0 }, // 1 = urgent, 0 = normal (used to sort the doctor list)
    redFlagSource: String,
    summaryStatus: { type: String, enum: ["pending", "ok", "ai_unavailable"], default: "pending" },
    submittedAt: Date,
  },
  { timestamps: true }
);

// Doctor dashboard: submitted sessions, urgent first, newest first
sessionSchema.index({ status: 1, urgentRank: -1, submittedAt: -1 });

export default mongoose.model("InterviewSession", sessionSchema);
