import { useTranslation } from "react-i18next";

export default function LanguageToggle() {
  const { i18n } = useTranslation();
  const set = (lng) => {
    i18n.changeLanguage(lng);
    try { localStorage.setItem("lang", lng); } catch { /* ignore */ }
    document.documentElement.lang = lng;
  };
  const btn = (lng, text) => (
    <button
      type="button"
      onClick={() => set(lng)}
      aria-pressed={i18n.language === lng}
      className={`min-h-11 px-3 text-sm font-semibold ${i18n.language === lng ? "bg-ink text-white" : "bg-white text-ink"}`}
    >
      {text}
    </button>
  );
  return (
    <div className="flex overflow-hidden rounded-xl border border-line" role="group" aria-label="Language">
      {btn("en", "EN")}
      {btn("hi", "हिंदी")}
    </div>
  );
}
