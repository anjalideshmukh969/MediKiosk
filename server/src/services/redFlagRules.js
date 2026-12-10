// Our OWN simple emergency rules. They run on every submit, so a patient is
// never missed even if the AI service is down.
const RULES = [
  { code: "CHEST_PAIN_ACTIVE", label: "Chest pain right now", severity: "high", evidence: ["chest_pain_now"], test: (a) => a.chest_pain_now === "yes" },
  { code: "BREATHLESS_AT_REST", label: "Difficulty breathing at rest", severity: "high", evidence: ["breathless"], test: (a) => a.breathless === "rest" },
  { code: "FAINTING", label: "Fainting or near fainting", severity: "high", evidence: ["fainting"], test: (a) => a.fainting === "yes" },
  { code: "HEAVY_BLEEDING", label: "Heavy bleeding or blood in vomit/cough", severity: "high", evidence: ["bleeding"], test: (a) => a.bleeding === "yes" },
  { code: "STROKE_SIGNS", label: "Sudden weakness or trouble speaking", severity: "high", evidence: ["stroke_signs"], test: (a) => a.stroke_signs === "yes" },
  { code: "BREATHLESS_EXERTION", label: "Breathless on exertion", severity: "medium", evidence: ["breathless"], test: (a) => a.breathless === "exertion" },
  { code: "SEVERE_SYMPTOMS", label: "Patient reports severe symptoms", severity: "medium", evidence: ["severity"], test: (a) => a.severity === "severe" },
];

// answers = [{ questionId, value }]
export const runRedFlagRules = (answers) => {
  const map = Object.fromEntries(answers.map((a) => [a.questionId, a.value]));
  const flags = RULES.filter((r) => r.test(map)).map(({ test, ...flag }) => ({ ...flag, source: "node-rules" }));
  return { flags, urgency: flags.some((f) => f.severity === "high") ? "urgent" : "normal" };
};
