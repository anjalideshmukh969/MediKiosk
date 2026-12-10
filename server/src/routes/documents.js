import { Router } from "express";
import { uploadDoc, list, getOne, getFile, retryOcr } from "../controllers/documentController.js";
import { protect, allowRoles } from "../middleware/auth.js";
import { requireConsent } from "../middleware/requireConsent.js";
import { upload } from "../config/multer.js";

const r = Router();
r.use(protect);
// consent is checked BEFORE multer, so no file is saved without consent
r.post("/", allowRoles("patient"), requireConsent, upload.single("file"), uploadDoc);
r.get("/", allowRoles("patient"), list);
r.get("/:id", getOne);          // patient (own) or doctor
r.get("/:id/file", getFile);    // patient (own) or doctor
r.post("/:id/retry-ocr", allowRoles("patient"), retryOcr);
export default r;
