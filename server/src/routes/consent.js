import { Router } from "express";
import { grant, withdraw, status } from "../controllers/consentController.js";
import { protect, allowRoles } from "../middleware/auth.js";

const r = Router();
r.use(protect, allowRoles("patient"));
r.post("/", grant);
r.post("/withdraw", withdraw);
r.get("/", status);
export default r;
