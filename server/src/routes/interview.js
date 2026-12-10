import { Router } from "express";
import { getQuestions, start, saveAnswer, submit, mine } from "../controllers/interviewController.js";
import { protect, allowRoles } from "../middleware/auth.js";
import { requireConsent } from "../middleware/requireConsent.js";
import { validate } from "../middleware/validate.js";
import { startSchema, answerSchema } from "../validators/interview.js";

const r = Router();
r.use(protect, allowRoles("patient"));
r.get("/questions", getQuestions);
r.get("/mine", mine);
r.post("/", requireConsent, validate(startSchema), start);
r.put("/:id/answer", requireConsent, validate(answerSchema), saveAnswer);
r.post("/:id/submit", requireConsent, submit);
export default r;
