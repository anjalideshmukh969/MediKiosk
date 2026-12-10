import fs from "fs/promises";

// All calls to the Python AI service live here. See docs/api-contract.md.
// AI_MOCK=true returns sample answers, so nothing depends on the AI service running.
const isMock = () => process.env.AI_MOCK === "true";

async function call(path, { json, form, timeout }) {
  const res = await fetch(process.env.AI_SERVICE_URL + path, {
    method: "POST",
    headers: {
      "X-AI-KEY": process.env.AI_SERVICE_KEY, // secret shared with the AI service
      ...(json ? { "Content-Type": "application/json" } : {}),
    },
    body: json ? JSON.stringify(json) : form,
    signal: AbortSignal.timeout(timeout), // give up if the AI service is too slow
  });
  if (!res.ok) throw new Error(`AI service ${path} failed with status ${res.status}`);
  return res.json();
}

// ---------- call #1: read a report ----------
export const aiOcr = async ({ filePath, originalName, mimeType, language }) => {
  if (isMock())
    return {
      text: "Tab Metformin 500mg twice daily after food",
      medicines: [{ name: "Metformin", dose: "500 mg", frequency: "twice daily", confidence: 0.91 }],
      confidence: 0.84, pages: 1, model_version: "mock",
    };
  const form = new FormData();
  form.append("file", new Blob([await fs.readFile(filePath)], { type: mimeType }), originalName || "report");
  if (language) form.append("language", language);
  return call("/ocr", { form, timeout: 30000 });
};

// ---------- call #2: emergency check ----------
export const aiRedFlags = async (payload) => {
  if (isMock()) {
    const chest = payload.answers.find((a) => a.questionId === "chest_pain_now")?.answer?.code === "yes";
    return chest
      ? { urgency: "urgent", model_version: "mock",
          flags: [{ code: "CHEST_PAIN_ACTIVE", label: "Chest pain right now", severity: "high", source: "rule", evidence: ["chest_pain_now"] }] }
      : { urgency: "normal", flags: [], model_version: "mock" };
  }
  return call("/redflags", { json: payload, timeout: 10000 });
};

// ---------- call #3: write the draft summary ----------
export const aiSummarize = async (payload) => {
  if (isMock()) return mockSummary(payload);
  return call("/summarize", { json: payload, timeout: 30000 });
};

// ---------- health check ----------
export const aiHealth = async () => {
  if (isMock()) return { status: "mock" };
  const res = await fetch(process.env.AI_SERVICE_URL + "/health", { signal: AbortSignal.timeout(3000) });
  return res.json();
};

// Sample summary built from the real answers, so the demo looks realistic
function mockSummary(p) {
  const get = (id) => p.answers.find((a) => a.questionId === id)?.answer;
  const label = (x) => (Array.isArray(x) ? x.map((i) => i.label) : x?.label ?? x ?? null);
  const list = (id) => [].concat(label(get(id)) ?? []).filter((v) => v !== "None");
  const typed = get("current_medicines");
  const fromDocs = p.documents.flatMap((d) => d.medicines.map((m) => ({ ...m, source: "document" })));
  const fromPatient = typed && !/^(none|no|कोई नहीं)$/i.test(typed.trim())
    ? [{ name: typed.trim(), dose: null, frequency: null, source: "patient" }] : [];
  return {
    draft: true,
    summary: {
      chiefComplaint: label(get("chief_complaint")),
      historyOfPresentIllness: `${p.patient.age}-year-old ${p.patient.gender} reports "${label(get("chief_complaint"))}". Duration: ${label(get("duration")) ?? "not stated"}. Severity: ${label(get("severity")) ?? "not stated"}.`,
      pastHistory: list("past_conditions"),
      currentMedicines: [...fromPatient, ...fromDocs],
      allergies: [label(get("allergies")) ?? "Not stated"],
      familyHistory: list("family_history"),
      lifestyle: { diet: label(get("diet")), sleep: label(get("sleep")), exercise: null },
      ayushHistory: { prakriti: null, notes: [`Appetite: ${label(get("appetite"))}`, `Digestion: ${label(get("digestion"))}`, `Body feels: ${label(get("body_temp"))}`] },
      redFlags: p.redFlags.map((f) => f.label),
      documentFindings: p.documents.map((d) => `${d.filename}: ${d.medicines.map((m) => m.name).join(", ") || "no medicines found"}`),
    },
    disclaimer: "AI-generated draft for doctor review. Not a diagnosis.",
    model_version: "mock",
  };
}
