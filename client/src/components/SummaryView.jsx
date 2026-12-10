// Read-only view of a summary (used on the patient's status page)
const Block = ({ title, children }) =>
  children ? (
    <div>
      <div className="text-sm font-semibold text-muted">{title}</div>
      <div className="whitespace-pre-line">{children}</div>
    </div>
  ) : null;

const list = (a) => (Array.isArray(a) && a.length ? a.join("\n") : null);

export default function SummaryView({ summary: s }) {
  if (!s) return null;
  const meds = (s.currentMedicines ?? []).map((m) => [m.name, m.dose, m.frequency].filter(Boolean).join(" ")).join("\n");
  return (
    <div className="flex flex-col gap-3">
      <Block title="Chief complaint">{s.chiefComplaint}</Block>
      <Block title="History">{s.historyOfPresentIllness}</Block>
      <Block title="Past history">{list(s.pastHistory)}</Block>
      <Block title="Medicines">{meds || null}</Block>
      <Block title="Allergies">{list(s.allergies)}</Block>
      <Block title="Family history">{list(s.familyHistory)}</Block>
      <Block title="Doctor notes">{s.doctorNotes}</Block>
    </div>
  );
}
