import mongoose from "mongoose";
const { Schema } = mongoose;

const medicineSchema = new Schema(
  { name: String, dose: String, frequency: String, confidence: Number },
  { _id: false }
);

// An uploaded report or prescription, plus what OCR found in it
const documentSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    session: { type: Schema.Types.ObjectId, ref: "InterviewSession", index: true },
    originalName: String,
    storedName: { type: String, required: true }, // random file name on disk
    mimeType: String,
    size: Number,
    ocrStatus: { type: String, enum: ["pending", "done", "failed"], default: "pending" },
    ocrText: String,
    ocrConfidence: Number,
    pages: Number,
    medicines: [medicineSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Document", documentSchema);
