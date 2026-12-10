import Consent from "../models/Consent.js";

// POST /api/consent
export const grant = async (req, res) => {
  const c = await Consent.findOneAndUpdate(
    { user: req.user.id },
    { granted: true, grantedAt: new Date(), withdrawnAt: null },
    { upsert: true, new: true }
  );
  res.status(201).json({ granted: c.granted, grantedAt: c.grantedAt });
};

// POST /api/consent/withdraw
export const withdraw = async (req, res) => {
  const c = await Consent.findOneAndUpdate(
    { user: req.user.id },
    { granted: false, withdrawnAt: new Date() },
    { upsert: true, new: true }
  );
  res.json({ granted: c.granted, withdrawnAt: c.withdrawnAt });
};

// GET /api/consent
export const status = async (req, res) => {
  const c = await Consent.findOne({ user: req.user.id });
  res.json({ granted: !!c?.granted, grantedAt: c?.grantedAt ?? null, withdrawnAt: c?.withdrawnAt ?? null });
};
