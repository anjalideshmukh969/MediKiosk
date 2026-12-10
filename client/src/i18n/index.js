import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import hi from "./hi.json";

// remember the language the user picked
let saved = "en";
try { saved = localStorage.getItem("lang") || "en"; } catch { /* no storage: use English */ }

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hi: { translation: hi } },
  lng: saved === "hi" ? "hi" : "en",
  fallbackLng: "en", // a missing Hindi text falls back to English
  interpolation: { escapeValue: false },
});

export default i18n;
