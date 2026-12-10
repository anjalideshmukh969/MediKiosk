import InterviewSession from "../models/InterviewSession.js";
import Summary from "../models/Summary.js";
import Document from "../models/Document.js";
import { localizeQuestions, getQuestion, checkAnswer, buildAiAnswers } from "../data/questions.js";
import { runRedFlagRules } from "../services/redFlagRules.js";
import { aiRedFlags, aiSummarize } from "../services/aiService.js";

// GET /api/interview/questions?lang=hi
export const getQuestions = (req, res) => {
  res.json({ questions: localizeQuestions(req.query.lang) });
};

// POST /api/interview: start a new session
export const start = async (req, res) => {
  const session = await InterviewSession.create({
    user: req.user.id,
    language: req.body.language,
    patient: req.body.patient,
  });
  res.status(201).json({ session: { id: session.id, language: session.language, status: session.status } });
};

// PUT /api/interview/:id/answer: save (or change) one answer
export const saveAnswer = async (req, res) => {
  const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user.id, status: "draft" });
  if (!session) return res.status(404).json({ message: "Open interview not found" });

  const { questionId, value } = req.body;
  const question = getQuestion(questionId);
  if (!question) return res.status(422).json({ message: "Unknown question" });
  const problem = checkAnswer(question, value);
  if (problem) return res.status(422).json({ message: problem });

  session.answers = session.answers.filter((a) => a.questionId !== questionId); // replace old answer
  session.answers.push({ questionId, value });
  await session.save();
  res.json({ saved: questionId, answered: session.answers.length });
};

// POST /api/interview/:id/submit
// 1. emergency check (our rules ALWAYS run, AI result is added on top)
// 2. AI draft summary
export const submit = async (req, res) => {
  const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user.id });
  if (!session) return res.status(404).json({ message: "Interview not found" });
  if (session.status !== "draft") return res.status(409).json({ message: "Already submitted" });
  if (!session.answers.some((a) => a.questionId === "chief_complaint"))
    return res.status(422).json({ message: "Please answer the main health problem question first" });

  const aiAnswers = buildAiAnswers(session.answers);
  const docs = await Document.find({ session: session._id, ocrStatus: "done" });

  // ---- step 1: red flags ----
  const rules = runRedFlagRules(session.answers);
  let flags = [...rules.flags];
  let source = "node-rules";
  try {
    const ai = await aiRedFlags({ language: session.language, answers: aiAnswers, patient: session.patient });
    for (const f of ai.flags ?? []) if (!flags.some((x) => x.code === f.code)) flags.push(f);
    source = "ai+rules";
  } catch (err) {
    console.log("AI red-flag check failed, using our rules only:", err.message);
  }
  const urgency = flags.some((f) => f.severity === "high") ? "urgent" : "normal";

  // ---- step 2: summary ----
  let aiStatus = "ok";
  let aiDraft = null;
  let disclaimer;
  try {
    const out = await aiSummarize({
      language: session.language,
      answers: aiAnswers,
      patient: session.patient,
      redFlags: flags,
      documents: docs.map((d) => ({ filename: d.originalName, text: d.ocrText, medicines: d.medicines })),
    });
    aiDraft = out.summary;
    disclaimer = out.disclaimer;
  } catch (err) {
    console.log("AI summary failed:", err.message);
    aiStatus = "ai_unavailable"; // the doctor still sees the raw answers
  }

  await Summary.findOneAndUpdate(
    { session: session._id },
    { aiStatus, aiDraft, ...(disclaimer ? { disclaimer } : {}) },
    { upsert: true, new: true }
  );

  session.redFlags = flags;
  session.urgency = urgency;
  session.urgentRank = urgency === "urgent" ? 1 : 0;
  session.redFlagSource = source;
  session.summaryStatus = aiStatus === "ok" ? "ok" : "ai_unavailable";
  session.status = "submitted";
  session.submittedAt = new Date();
  await session.save();

  res.json({ message: "Submitted to your doctor", urgency, redFlags: flags, summaryStatus: session.summaryStatus });
};

// GET /api/interview/mine
export const mine = async (req, res) => {
  const sessions = await InterviewSession.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(20);
  const approved = await Summary.find({ session: { $in: sessions.map((s) => s._id) }, status: "approved" }).select("session");
  const approvedIds = new Set(approved.map((a) => String(a.session)));
  res.json({
    sessions: sessions.map((s) => ({
      id: s.id, status: s.status, urgency: s.urgency, answered: s.answers.length,
      submittedAt: s.submittedAt, doctorApproved: approvedIds.has(String(s._id)),
    })),
  });
};
