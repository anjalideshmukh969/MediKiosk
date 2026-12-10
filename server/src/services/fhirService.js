// Builds a FHIR-style Bundle (JSON). Demo only: not validated against ABDM profiles.
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const div = (lines) => ({ status: "generated", div: `<div xmlns="http://www.w3.org/1999/xhtml">${lines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>` });
const arr = (x) => (Array.isArray(x) ? x.filter(Boolean) : []);

export const buildFhirBundle = ({ user, abha, session, summary }) => {
  const s = summary.doctorVersion ?? summary.aiDraft ?? {};
  const patientId = String(user._id);
  const gender = ["male", "female"].includes(session.patient?.gender) ? session.patient.gender : "other";

  const patient = {
    resourceType: "Patient",
    id: patientId,
    ...(abha ? { identifier: [{ system: "https://healthid.ndhm.gov.in", value: abha.abhaNumber }] } : {}),
    name: [{ text: user.name }],
    gender,
  };

  const sections = [
    ["Chief complaint", [s.chiefComplaint]],
    ["History of present illness", [s.historyOfPresentIllness]],
    ["Past history", arr(s.pastHistory)],
    ["Allergies", arr(s.allergies)],
    ["Family history", arr(s.familyHistory)],
    ["Red flags", arr(s.redFlags)],
    ["Document findings", arr(s.documentFindings)],
    ["Doctor notes", [s.doctorNotes]],
  ]
    .filter(([, lines]) => lines.filter(Boolean).length)
    .map(([title, lines]) => ({ title, text: div(lines.filter(Boolean)) }));

  const composition = {
    resourceType: "Composition",
    id: String(session._id),
    status: summary.status === "approved" ? "final" : "preliminary",
    type: { text: "OPD pre-visit summary" },
    subject: { reference: `Patient/${patientId}` },
    date: (summary.approvedAt ?? summary.updatedAt ?? new Date()).toISOString?.() ?? new Date().toISOString(),
    title: "OPD pre-visit summary (prototype)",
    section: sections,
  };

  const medicines = arr(s.currentMedicines).map((m, i) => ({
    resourceType: "MedicationStatement",
    id: `${session._id}-med-${i}`,
    status: "active",
    medicationCodeableConcept: { text: m.name },
    subject: { reference: `Patient/${patientId}` },
    dosage: [{ text: [m.dose, m.frequency].filter(Boolean).join(" ") || "not stated" }],
  }));

  return {
    resourceType: "Bundle",
    type: "collection",
    timestamp: new Date().toISOString(),
    entry: [patient, composition, ...medicines].map((resource) => ({ resource })),
  };
};
