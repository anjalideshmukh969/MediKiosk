import Joi from "joi";

const text = Joi.string().max(3000).allow("", null);
const list = Joi.array().items(Joi.string().max(500)).max(50);

// The doctor can edit these fields of the summary
export const editSummarySchema = Joi.object({
  summary: Joi.object({
    chiefComplaint: text,
    historyOfPresentIllness: text,
    pastHistory: list,
    currentMedicines: Joi.array()
      .items(Joi.object({
        name: Joi.string().max(200).required(),
        dose: Joi.string().max(100).allow("", null),
        frequency: Joi.string().max(100).allow("", null),
        source: Joi.string().valid("patient", "document", "doctor"),
      }))
      .max(50),
    allergies: list,
    familyHistory: list,
    lifestyle: Joi.object({ diet: text, sleep: text, exercise: text }),
    ayushHistory: Joi.object({ prakriti: text, notes: list }),
    redFlags: list,
    documentFindings: list,
    doctorNotes: text,
  }).required(),
});
