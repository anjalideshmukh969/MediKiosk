import Joi from "joi";

// ABHA number: 14 digits, hyphens allowed (91-1234-5678-9012)
export const sendOtpSchema = Joi.object({
  abhaNumber: Joi.string().trim().pattern(/^\d{2}-?\d{4}-?\d{4}-?\d{4}$/).required()
    .messages({ "string.pattern.base": "ABHA number must be 14 digits" }),
});

export const verifyOtpSchema = Joi.object({
  txnId: Joi.string().max(100).required(),
  otp: Joi.string().pattern(/^\d{6}$/).required().messages({ "string.pattern.base": "OTP must be 6 digits" }),
});
