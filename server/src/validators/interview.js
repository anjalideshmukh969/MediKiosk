import Joi from "joi";

export const startSchema = Joi.object({
  language: Joi.string().valid("en", "hi").default("en"),
  patient: Joi.object({
    age: Joi.number().integer().min(0).max(120).required(),
    gender: Joi.string().valid("male", "female", "other").required(),
  }).required(),
});

// value can be a code, a list of codes, text, or a number.
// The controller then checks it against the question's type.
export const answerSchema = Joi.object({
  questionId: Joi.string().max(50).required(),
  value: Joi.alternatives()
    .try(Joi.string().trim().max(1000), Joi.number(), Joi.array().items(Joi.string().max(50)).max(20))
    .required(),
});
