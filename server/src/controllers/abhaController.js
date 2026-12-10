import AbhaLink from "../models/AbhaLink.js";
import * as abha from "../services/abhaService.js";

// POST /api/abha/send-otp
export const sendOtp = async (req, res) => {
  const abhaNumber = req.body.abhaNumber.replace(/-/g, ""); // keep digits only
  res.json(await abha.sendOtp(abhaNumber));
};

// POST /api/abha/verify-otp: on success the ABHA is linked to the patient
export const verifyOtp = async (req, res) => {
  const profile = await abha.verifyOtp(req.body.txnId, req.body.otp);
  const link = await AbhaLink.findOneAndUpdate(
    { user: req.user.id },
    { ...profile, verifiedAt: new Date(), mock: process.env.ABHA_MOCK === "true" },
    { upsert: true, new: true }
  );
  res.json({ message: "ABHA linked", abha: link });
};

// GET /api/abha
export const getLink = async (req, res) => {
  res.json({ abha: await AbhaLink.findOne({ user: req.user.id }) });
};
