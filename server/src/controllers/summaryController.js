import InterviewSession from "../models/InterviewSession.js";
import Summary from "../models/Summary.js";

// GET /api/summary/:sessionId  (patient)
// The patient sees the summary only AFTER the doctor approves it.
// Until then they only see the status (the AI draft is not medical advice).
export const getMine = async (req, res) => {
  const session = await InterviewSession.findOne({ _id: req.params.sessionId, user: req.user.id });
  if (!session) return res.status(404).json({ message: "Interview not found" });

  const summary = await Summary.findOne({ session: session._id });
  if (!summary || summary.status !== "approved")
    return res.json({ status: session.status === "submitted" ? "waiting_for_doctor" : "not_submitted" });

  res.json({ status: "approved", approvedAt: summary.approvedAt, summary: summary.doctorVersion });
};
