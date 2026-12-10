import { useTranslation } from "react-i18next";
import { useSpeech } from "../hooks/useSpeech";

// Mic button: the spoken words are passed to onText
export default function VoiceButton({ onText }) {
  const { t, i18n } = useTranslation();
  const { supported, listening, start, stop } = useSpeech(i18n.language, onText);

  if (!supported) return <p className="text-sm text-muted">{t("interview.noVoice")}</p>;
  return (
    <button type="button" onClick={listening ? stop : start} aria-pressed={listening}
      className={`btn ${listening ? "bg-alert text-alert-ink" : "btn-ghost"}`}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="mr-2" aria-hidden="true">
        <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </svg>
      {listening ? t("interview.listening") : t("interview.speak")}
    </button>
  );
}
