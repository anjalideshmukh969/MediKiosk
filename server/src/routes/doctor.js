import { Router } from "express";
import { patients, sessionDetail, editSummary, approveSummary } from "../controllers/doctorController.js";
import { protect, allowRoles } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { editSummarySchema } from "../validators/summary.js";

const r = Router();
r.use(protect, allowRoles("doctor")); // every route here is doctor-only
r.get("/patients", patients);
r.get("/sessions/:id", sessionDetail);
r.put("/summary/:sessionId", validate(editSummarySchema), editSummary);
r.post("/summary/:sessionId/approve", approveSummary);
export default r;
