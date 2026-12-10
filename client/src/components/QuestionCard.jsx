import { useTranslation } from "react-i18next";
import VoiceButton from "./VoiceButton";

// Shows ONE interview question and its answer controls.
// value: a code (choice), a list of codes (multi), or text.
export default function QuestionCard({ question: q, value, onChange }) {
  const { t } = useTranslation();

  const optionClass = (selected) =>
    `min-h-12 w-full rounded-xl px-4 text-left text-base ${selected ? "border-2 border-brand bg-soft font-semibold" : "border border-line bg-white hover:bg-soft"}`;

  // multi-choice: "None" cannot be combined with other choices
  const toggle = (code) => {
    const cur = Array.isArray(value) ? value : [];
    if (code === "none") return onChange(cur.includes("none") ? [] : ["none"]);
    const next = cur.filter((c) => c !== "none");
    onChange(next.includes(code) ? next.filter((c) => c !== code) : [...next, code]);
  };

  // show an emergency hint when a red-flag question is answered with the worst option
  const emergency = q.redFlag && (value === "yes" || value === "rest");

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-bold leading-snug">{q.text}</h2>

      {q.type === "text" && (
        <>
          <textarea className="input min-h-28 py-3" maxLength={1000} value={value ?? ""} aria-label={q.text}
            placeholder={t("interview.typeHere")} onChange={(e) => onChange(e.target.value)} />
          <div><VoiceButton onText={(txt) => onChange(`${value ?? ""} ${txt}`.trim())} /></div>
        </>
      )}

      {(q.type === "single_choice" || q.type === "yes_no") && (
        <div className="flex flex-col gap-2.5" role="radiogroup" aria-label={q.text}>
          {q.options.map((op) => (
            <button type="button" key={op.code} role="radio" aria-checked={value === op.code}
              className={optionClass(value === op.code)} onClick={() => onChange(op.code)}>{op.label}</button>
          ))}
        </div>
      )}

      {q.type === "multi_choice" && (
        <div className="flex flex-col gap-2.5" role="group" aria-label={q.text}>
          {q.options.map((op) => {
            const on = Array.isArray(value) && value.includes(op.code);
            return (
              <button type="button" key={op.code} aria-pressed={on} className={optionClass(on)} onClick={() => toggle(op.code)}>
                {op.label}
              </button>
            );
          })}
        </div>
      )}

      {emergency && <div role="alert" className="alert-box">{t("interview.emergencyNote")}</div>}
    </div>
  );
}
