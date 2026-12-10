import crypto from "crypto";

// ABHA login. Today this is a MOCK with a fixed OTP (123456).
// Later, only this file changes to call the real ABDM sandbox.
// Pending OTPs are kept in memory (Redis with a 5 minute expiry would be the next step).
const pending = new Map(); // txnId -> { abhaNumber, otp, expiresAt, tries }

const fail = (status, message) => Object.assign(new Error(message), { status });

export const sendOtp = async (abhaNumber) => {
  if (process.env.ABHA_MOCK !== "true") throw fail(501, "Real ABDM sandbox is not connected yet");
  const txnId = crypto.randomUUID();
  pending.set(txnId, { abhaNumber, otp: "123456", expiresAt: Date.now() + 5 * 60 * 1000, tries: 0 });
  return { txnId, message: "OTP sent. For this demo the OTP is 123456" };
};

export const verifyOtp = async (txnId, otp) => {
  const p = pending.get(txnId);
  if (!p || p.expiresAt < Date.now()) {
    pending.delete(txnId);
    throw fail(400, "OTP expired, please request a new one");
  }
  if (++p.tries > 3) {
    pending.delete(txnId);
    throw fail(429, "Too many wrong attempts, please request a new OTP");
  }
  if (p.otp !== otp) throw fail(400, "Wrong OTP");

  pending.delete(txnId);
  const last4 = p.abhaNumber.slice(-4);
  // fake profile (the real API would return the person's real ABHA profile)
  return {
    abhaNumber: p.abhaNumber,
    abhaAddress: `demo${last4}@sbx`,
    name: "Demo ABHA User",
    gender: "M",
    yearOfBirth: "1990",
  };
};
