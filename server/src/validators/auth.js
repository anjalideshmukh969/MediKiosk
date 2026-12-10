import Joi from "joi";

const email = Joi.string().trim().lowercase().email({ tlds: { allow: false } }).required();

export const registerSchema = Joi.object({
  // letters of any language (Hindi, Marathi...), spaces, dots, - and '
  name: Joi.string().trim().min(2).max(80).pattern(/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u).required()
    .messages({ "string.pattern.base": "Name has invalid characters" }),
  email,
  // checked here on the plain text (the model only ever sees the hash)
  password: Joi.string().min(8).max(72).pattern(/[A-Za-z]/).pattern(/\d/).required()
    .messages({ "string.pattern.base": "Password needs a letter and a digit" }),
  phone: Joi.string().pattern(/^[6-9]\d{9}$/).messages({ "string.pattern.base": "Phone must be a 10 digit mobile number" }),
  preferredLanguage: Joi.string().valid("en", "hi", "mr"),
});

// login is lighter on purpose: we only check both were sent
export const loginSchema = Joi.object({
  email,
  password: Joi.string().max(72).required(),
});
