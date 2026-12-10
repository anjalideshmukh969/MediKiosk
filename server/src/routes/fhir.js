import { Router } from "express";
import { exportFhir } from "../controllers/fhirController.js";
import { protect, allowRoles } from "../middleware/auth.js";

const r = Router();
r.get("/:sessionId", protect, allowRoles("doctor"), exportFhir);
export default r;
