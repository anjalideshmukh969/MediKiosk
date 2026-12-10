import fs from "fs/promises";
import path from "path";
import Document from "../models/Document.js";
import InterviewSession from "../models/InterviewSession.js";
import { aiOcr } from "../services/aiService.js";
import { UPLOAD_DIR } from "../config/multer.js";

// what we send to the browser (never the disk file name)
const publicDoc = (d) => ({
  id: d.id, originalName: d.originalName, mimeType: d.mimeType, size: d.size, session: d.session,
  ocrStatus: d.ocrStatus, ocrText: d.ocrText, ocrConfidence: d.ocrConfidence, medicines: d.medicines, createdAt: d.createdAt,
});

// runs OCR and saves the result. A failure never loses the upload.
async function runOcr(doc, language) {
  try {
    const r = await aiOcr({
      filePath: path.join(UPLOAD_DIR, doc.storedName),
      originalName: doc.originalName, mimeType: doc.mimeType, language,
    });
    doc.ocrStatus = "done";
    doc.ocrText = r.text;
    doc.ocrConfidence = r.confidence;
    doc.pages = r.pages;
    doc.medicines = r.medicines ?? [];
  } catch (err) {
    console.log("OCR failed:", err.message);
    doc.ocrStatus = "failed";
  }
  await doc.save();
}

// POST /api/documents  (form-data: file, optional sessionId)
export const uploadDoc = async (req, res) => {
  if (!req.file) return res.status(422).json({ message: "Please choose a file" });

  const { sessionId } = req.body;
  let language = "en";
  if (sessionId) {
    const session = await InterviewSession.findOne({ _id: sessionId, user: req.user.id, status: "draft" });
    if (!session) {
      await fs.unlink(req.file.path).catch(() => {}); // remove the file we just saved
      return res.status(404).json({ message: "Open interview not found" });
    }
    language = session.language;
  }

  const doc = await Document.create({
    user: req.user.id,
    session: sessionId || undefined,
    originalName: req.file.originalname,
    storedName: req.file.filename,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });
  await runOcr(doc, language);
  res.status(201).json({ document: publicDoc(doc) });
};

// GET /api/documents: my own reports
export const list = async (req, res) => {
  const docs = await Document.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json({ documents: docs.map(publicDoc) });
};

// patients can open their own files, doctors can open anyone's
async function findAllowed(req) {
  const filter = req.user.role === "doctor" ? { _id: req.params.id } : { _id: req.params.id, user: req.user.id };
  return Document.findOne(filter);
}

// GET /api/documents/:id
export const getOne = async (req, res) => {
  const doc = await findAllowed(req);
  if (!doc) return res.status(404).json({ message: "Report not found" });
  res.json({ document: publicDoc(doc) });
};

// GET /api/documents/:id/file: the actual file (protected, uploads/ is never public)
export const getFile = async (req, res) => {
  const doc = await findAllowed(req);
  if (!doc) return res.status(404).json({ message: "Report not found" });
  res.type(doc.mimeType).sendFile(path.join(UPLOAD_DIR, doc.storedName));
};

// POST /api/documents/:id/retry-ocr
export const retryOcr = async (req, res) => {
  const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
  if (!doc) return res.status(404).json({ message: "Report not found" });
  if (doc.ocrStatus !== "failed") return res.status(409).json({ message: "Nothing to retry" });
  await runOcr(doc);
  res.json({ document: publicDoc(doc) });
};
