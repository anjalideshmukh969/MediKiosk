// Red chip for urgent, plain chip for normal
export default function RedFlagBadge({ urgency }) {
  return urgency === "urgent" ? (
    <span className="chip bg-alert text-alert-ink">Urgent</span>
  ) : (
    <span className="chip bg-soft text-brand-dark">Normal</span>
  );
}
