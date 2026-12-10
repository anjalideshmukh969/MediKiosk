import InterviewSession from "../models/InterviewSession.js";
import Summary from "../models/Summary.js";
import AbhaLink from "../models/AbhaLink.js";
import User from "../models/User.js";
import { buildFhirBundle } from "../services/fhirService.js";

// GET /api/fhir/:sessionId  (doctor): download FHIR-style JSON
export const exportFhir = async (req, res) => {
  const session = await InterviewSession.findOne({ _id: req.params.sessionId, status: "submitted" });
  if (!session) return res.status(404).json({ message: "Interview not found" });

  const [summary, user, abha] = await Promise.all([
    Summary.findOne({ session: session._id }),
    User.findById(session.user),
    AbhaLink.findOne({ user: session.user }),
  ]);
  if (!summary || (!summary.doctorVersion && !summary.aiDraft))
    return res.status(404).json({ message: "No summary to export yet" });

  res.setHeader("Content-Type", "application/fhir+json");
  res.setHeader("Content-Disposition", `attachment; filename="medikiosk-${session.id}.json"`);
  res.send(JSON.stringify(buildFhirBundle({ user, abha, session, summary }), null, 2));
};
