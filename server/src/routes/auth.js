import { Router } from "express";
import { register, login, logout, me } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { authLimiter } from "../middleware/rateLimit.js";
import { registerSchema, loginSchema } from "../validators/auth.js";

const r = Router();
r.post("/register", authLimiter, validate(registerSchema), register);
r.post("/login", authLimiter, validate(loginSchema), login);
r.post("/logout", logout);
r.get("/me", protect, me);
export default r;
