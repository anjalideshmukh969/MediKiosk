import { rateLimit } from "express-rate-limit";

// Counts requests per IP. This version keeps counts in memory (fine for ONE server).
// With several servers you would store the counts in Redis (rate-limit-redis).
const base = {
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later" },
};

export const globalLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 300 });
// login and register: strict, but successful logins do not count
export const authLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true });
// OTP requests: very strict
export const otpLimiter = rateLimit({ ...base, windowMs: 10 * 60 * 1000, limit: 5 });
