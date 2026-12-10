import InterviewSession from "../models/InterviewSession.js";
import Summary from "../models/Summary.js";
import Document from "../models/Document.js";
import AbhaLink from "../models/AbhaLink.js";
import { buildAiAnswers } from "../data/questions.js";

// GET /api/doctor/patients?urgency=urgent&page=1&limit=20
// Urgent patients first, then newest first.
export const patients = async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 50);
  const filter = { status: "submitted" };
  if (["urgent", "normal"].includes(req.query.urgency)) filter.urgency = req.query.urgency;

  const [total, sessions] = await Promise.all([
    InterviewSession.countDocuments(filter),
    InterviewSession.find(filter)
      .sort({ urgentRank: -1, submittedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "name email phone"),
  ]);

  const summaries = await Summary.find({ session: { $in: sessions.map((s) => s._id) } }).select("session status aiStatus");
  const byId = Object.fromEntries(summaries.map((s) => [String(s.session), s]));

  res.json({
    total, page, limit,
    patients: sessions.map((s) => ({
      sessionId: s.id,
      name: s.user?.name,
      age: s.patient?.age,
      gender: s.patient?.gender,
      urgency: s.urgency,
      redFlagCount: s.redFlags.length,
      submittedAt: s.submittedAt,
      summaryStatus: byId[String(s._id)]?.status ?? "none",
      aiStatus: byId[String(s._id)]?.aiStatus ?? null,
    })),
  });
};

// GET /api/doctor/sessions/:id: everything the doctor needs for one patient
export const sessionDetail = async (req, res) => {
  const session = await InterviewSession.findOne({ _id: req.params.id, status: "submitted" }).populate("user", "name email phone");
  if (!session) return res.status(404).json({ message: "Interview not found" });

  const [summary, docs, abha] = await Promise.all([
    Summary.findOne({ session: session._id }),
    Document.find({ session: session._id }),
    AbhaLink.findOne({ user: session.user._id }),
  ]);

  res.json({
    session: {
      id: session.id, language: session.language, patient: session.patient, urgency: session.urgency,
      redFlags: session.redFlags, redFlagSource: session.redFlagSource, submittedAt: session.submittedAt,
    },
    user: session.user,
    abha: abha ? { abhaNumber: abha.abhaNumber, abhaAddress: abha.abhaAddress, mock: abha.mock } : null,
    answers: buildAiAnswers(session.answers), // question text + chosen option, in English
    documents: docs.map((d) => ({
      id: d.id, originalName: d.originalName, ocrStatus: d.ocrStatus, ocrConfidence: d.ocrConfidence, medicines: d.medicines,
    })),
    summary: summary && {
      aiStatus: summary.aiStatus, aiDraft: summary.aiDraft, doctorVersion: summary.doctorVersion,
      status: summary.status, disclaimer: summary.disclaimer, approvedAt: summary.approvedAt,
    },
  });
};

// PUT /api/doctor/summary/:sessionId: save the doctor's edited version (AI draft is kept untouched)
export const editSummary = async (req, res) => {
  const summary = await Summary.findOne({ session: req.params.sessionId });
  if (!summary) return res.status(404).json({ message: "Summary not found" });
  if (summary.status === "approved") return res.status(409).json({ message: "Already approved, it cannot be edited" });

  summary.doctorVersion = req.body.summary;
  summary.editedBy = req.user.id;
  summary.editedAt = new Date();
  await summary.save();
  res.json({ message: "Saved", doctorVersion: summary.doctorVersion });
};

// POST /api/doctor/summary/:sessionId/approve
export const approveSummary = async (req, res) => {
  const summary = await Summary.findOne({ session: req.params.sessionId });
  if (!summary) return res.status(404).json({ message: "Summary not found" });
  if (summary.status === "approved") return res.status(409).json({ message: "Already approved" });

  // if the doctor never edited, the AI draft becomes the final version once they approve it
  if (!summary.doctorVersion) {
    if (!summary.aiDraft) return res.status(422).json({ message: "Write the summary before approving" });
    summary.doctorVersion = summary.aiDraft;
  }
  summary.status = "approved";
  summary.approvedBy = req.user.id;
  summary.approvedAt = new Date();
  await summary.save();
  res.json({ message: "Approved", approvedAt: summary.approvedAt });
};
