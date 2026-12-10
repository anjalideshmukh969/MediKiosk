import multer from "multer";
import path from "path";
import crypto from "crypto";
import fs from "fs";

// Uploaded reports are saved here. This folder is NOT public:
// files are only served through a protected API route.
export const UPLOAD_DIR = path.resolve("uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Only these file types are accepted
const ALLOWED = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "application/pdf": ".pdf",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  // random name, so the patient's original file name never touches the disk path
  filename: (req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED[file.mimetype]),
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED[file.mimetype]) return cb(null, true);
  const err = new Error("Only JPG, PNG or PDF files are allowed");
  err.status = 415;
  cb(err);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 }, // 10 MB, one file
});
