import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getQuestions, startInterview, saveAnswer } from "../../api/interview";
import { errMsg } from "../../api/axios";
import QuestionCard from "../../components/QuestionCard";

const hasAnswer = (v) => (Array.isArray(v) ? v.length > 0 : v !== undefined && String(v).trim() !== "");

// Step 3: age and gender, then the questions one by one. Each answer is saved as you go.
export default function Interview() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [phase, setPhase] = useState("start"); // start -> questions
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const begin = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const lang = i18n.language === "hi" ? "hi" : "en";
      const s = await startInterview({ language: lang, patient: { age: Number(age), gender } });
      const q = await getQuestions(lang);
      setSessionId(s.session.id); setQuestions(q.questions); setPhase("questions");
    } catch (err) {
      if (err.response?.data?.code === "CONSENT_REQUIRED") return navigate("/patient/consent");
      setError(errMsg(err));
    } finally { setBusy(false); }
  };

  const q = questions[idx];
  const value = q ? answers[q.id] : undefined;
  const answered = hasAnswer(value);
  const isFirst = idx === 0; // the first question (main problem) is required

  const next = async () => {
    setBusy(true); setError("");
    try {
      if (answered) await saveAnswer(sessionId, { questionId: q.id, value: typeof value === "string" ? value.trim() : value });
      if (idx + 1 < questions.length) setIdx(idx + 1);
      else navigate(`/patient/upload/${sessionId}`);
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  if (phase === "start")
    return (
      <div className="mx-auto max-w-lg px-6 py-10">
        <form onSubmit={begin} className="card flex flex-col gap-4">
          <h1 className="font-display text-3xl font-bold">{t("interview.startTitle")}</h1>
          <div><label className="label" htmlFor="age">{t("interview.age")}</label>
            <input id="age" type="number" min="0" max="120" required className="input" value={age} onChange={(e) => setAge(e.target.value)} /></div>
          <div role="radiogroup" aria-label={t("interview.gender")}>
            <span className="label">{t("interview.gender")}</span>
            <div className="flex flex-wrap gap-2.5">
              {["male", "female", "other"].map((g) => (
                <button type="button" key={g} role="radio" aria-checked={gender === g} onClick={() => setGender(g)}
                  className={`min-h-12 flex-1 rounded-xl px-4 ${gender === g ? "border-2 border-brand bg-soft font-semibold" : "border border-line bg-white"}`}>
                  {t(`interview.${g}`)}
                </button>
              ))}
            </div>
          </div>
          {error && <div role="alert" className="alert-box">{error}</div>}
          <button className="btn btn-primary" disabled={busy || !age || !gender}>{t("interview.begin")}</button>
        </form>
      </div>
    );

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="card flex flex-col gap-5 p-7">
        <div className="flex justify-between text-sm text-muted">
          <span>{t("interview.progress", { n: idx + 1, total: questions.length })}</span>
        </div>
        <div className="h-2 rounded bg-soft" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={idx + 1}>
          <div className="h-2 rounded bg-brand transition-all" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
        </div>

        <QuestionCard key={q.id} question={q} value={value} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />

        {error && <div role="alert" className="alert-box">{error}</div>}
        {isFirst && !answered && <p className="text-sm text-muted">{t("interview.required")}</p>}
        <div className="flex justify-between gap-3">
          <button className="btn btn-ghost" disabled={busy || isFirst} onClick={() => setIdx(idx - 1)}>{t("common.back")}</button>
          <button className="btn btn-primary" disabled={busy || (isFirst && !answered)} onClick={next}>
            {idx + 1 === questions.length ? t("interview.toUpload") : answered ? t("common.next") : t("common.skip")}
          </button>
        </div>
      </div>
    </div>
  );
}
