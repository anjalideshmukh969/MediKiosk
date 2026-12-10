import { useRef, useState } from "react";

// Voice input using the browser's built-in speech recognition (works in Chrome and Edge).
// No audio goes to our server, and no API key is needed.
export function useSpeech(lang, onResult) {
  const Rec = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const cbRef = useRef(onResult);
  cbRef.current = onResult; // always call the latest callback

  const start = () => {
    if (!Rec) return;
    const r = new Rec();
    r.lang = lang === "hi" ? "hi-IN" : "en-IN";
    r.interimResults = false;
    r.onresult = (e) => cbRef.current(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recRef.current = r;
    r.start();
    setListening(true);
  };
  const stop = () => recRef.current?.stop();

  return { supported: !!Rec, listening, start, stop };
}
