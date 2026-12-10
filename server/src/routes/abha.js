import { Router } from "express";
import { sendOtp, verifyOtp, getLink } from "../controllers/abhaController.js";
import { protect, allowRoles } from "../middleware/auth.js";
import { requireConsent } from "../middleware/requireConsent.js";
import { validate } from "../middleware/validate.js";
import { otpLimiter } from "../middleware/rateLimit.js";
import { sendOtpSchema, verifyOtpSchema } from "../validators/abha.js";

const r = Router();
r.use(protect, allowRoles("patient"), requireConsent);
r.post("/send-otp", otpLimiter, validate(sendOtpSchema), sendOtp);
r.post("/verify-otp", otpLimiter, validate(verifyOtpSchema), verifyOtp);
r.get("/", getLink);
export default r;
