import Consent from "../models/Consent.js";

// Blocks interview and upload routes until the patient has given consent
export const requireConsent = async (req, res, next) => {
  const consent = await Consent.findOne({ user: req.user.id, granted: true });
  if (!consent)
    return res.status(403).json({ message: "Please give consent first", code: "CONSENT_REQUIRED" });
  next();
};
