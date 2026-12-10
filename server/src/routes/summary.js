import { Router } from "express";
import { getMine } from "../controllers/summaryController.js";
import { protect, allowRoles } from "../middleware/auth.js";

const r = Router();
r.get("/:sessionId", protect, allowRoles("patient"), getMine);
export default r;
