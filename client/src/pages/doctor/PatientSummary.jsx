import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getSession, saveSummary, approveSummary, exportFhir } from "../../api/doctor";
import { fileUrl } from "../../api/documents";
import { errMsg } from "../../api/axios";
import Loader from "../../components/Loader";
import RedFlagBadge from "../../components/RedFlagBadge";
import { useToast } from "../../components/Toast";

// ---- summary <-> form helpers ----
// Lists are edited as text with one item per line.
const lines = (s) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const toForm = (s = {}) => ({
  chiefComplaint: s.chiefComplaint ?? "",
  historyOfPresentIllness: s.historyOfPresentIllness ?? "",
  pastHistory: (s.pastHistory ?? []).join("\n"),
  currentMedicines: (s.currentMedicines ?? []).map((m) => ({ name: m.name ?? "", dose: m.dose ?? "", frequency: m.frequency ?? "", source: m.source ?? "doctor" })),
  allergies: (s.allergies ?? []).join("\n"),
  familyHistory: (s.familyHistory ?? []).join("\n"),
  diet: s.lifestyle?.diet ?? "", sleep: s.lifestyle?.sleep ?? "", exercise: s.lifestyle?.exercise ?? "",
  prakriti: s.ayushHistory?.prakriti ?? "", ayushNotes: (s.ayushHistory?.notes ?? []).join("\n"),
  redFlags: (s.redFlags ?? []).join("\n"),
  documentFindings: (s.documentFindings ?? []).join("\n"),
  doctorNotes: s.doctorNotes ?? "",
});
const toPayload = (f) => ({
  summary: {
    chiefComplaint: f.chiefComplaint,
    historyOfPresentIllness: f.historyOfPresentIllness,
    pastHistory: lines(f.pastHistory),
    currentMedicines: f.currentMedicines.filter((m) => m.name.trim()).map((m) => ({
      name: m.name.trim(), dose: m.dose, frequency: m.frequency,
      source: ["patient", "document", "doctor"].includes(m.source) ? m.source : "doctor",
    })),
    allergies: lines(f.allergies),
    familyHistory: lines(f.familyHistory),
    lifestyle: { diet: f.diet, sleep: f.sleep, exercise: f.exercise },
    ayushHistory: { prakriti: f.prakriti, notes: lines(f.ayushNotes) },
    redFlags: lines(f.redFlags),
    documentFindings: lines(f.documentFindings),
    doctorNotes: f.doctorNotes,
  },
});
const showAnswer = (a) => (Array.isArray(a) ? a.map((x) => x.label).join(", ") : a?.label ?? String(a));

// One labelled text area. It lives OUTSIDE the page component on purpose:
// a component defined inside another is re-created on every keystroke and loses focus.
function Area({ k, label, rows = 2, hint, form, set, approved }) {
  return (
    <div>
      <label className="label" htmlFor={k}>{label}{hint && <span className="font-normal"> ({hint})</span>}</label>
      <textarea id={k} rows={rows} disabled={approved} className="input py-2.5 disabled:bg-ground" value={form[k]} onChange={set(k)} />
    </div>
  );
}

export default function PatientSummary() {
  const { t } = useTranslation();
  const { id } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSession(id)
      .then((d) => { setData(d); setForm(toForm(d.summary?.doctorVersion ?? d.summary?.aiDraft ?? {})); })
      .catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error && !data) return <div className="mx-auto max-w-2xl p-6"><div role="alert" className="alert-box">{error}</div></div>;
  if (!data || !form) return <Loader />;

  const approved = data.summary?.status === "approved";
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setMed = (i, k, v) => setForm({ ...form, currentMedicines: form.currentMedicines.map((m, j) => (j === i ? { ...m, [k]: v } : m)) });

  const run = async (fn, okMsg) => {
    setBusy(true); setError("");
    try { await fn(); toast(okMsg); } catch (e) { setError(errMsg(e)); }
    finally { setBusy(false); }
  };
  const save = () => run(() => saveSummary(id, toPayload(form)), t("doctor.saved"));
  const approve = () => run(async () => {
    await saveSummary(id, toPayload(form)); // approve what is on screen
    await approveSummary(id);
    setData({ ...data, summary: { ...data.summary, status: "approved" } });
  }, t("doctor.approvedDone"));

  const ctx = { form, set, approved }; // shared by every <Area>

  return (
    <div className="mx-auto max-w-[1160px] px-6 py-8">
      <Link to="/doctor" className="text-sm font-semibold text-brand underline">← {t("doctor.back")}</Link>

      {/* ---- patient header ---- */}
      <div className="card mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">{data.user?.name}</h1>
          <p className="text-muted">{data.session.patient?.age} / {data.session.patient?.gender}
            {data.abha && <> · ABHA {data.abha.abhaAddress}{data.abha.mock && " (mock)"}</>}</p>
        </div>
        <RedFlagBadge urgency={data.session.urgency} />
      </div>

      <div className="mt-6 grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(340px,1fr))]">
        {/* ---- left: facts ---- */}
        <div className="flex flex-col gap-6">
          <section className="card">
            <h2 className="mb-3 font-display text-xl font-bold">{t("doctor.redFlags")}</h2>
            {data.session.redFlags.length === 0 ? <p className="text-muted">{t("doctor.noFlags")}</p> : (
              <ul className="flex flex-col gap-2">
                {data.session.redFlags.map((f) => (
                  <li key={f.code} className={`rounded-xl p-3 ${f.severity === "high" ? "bg-alert text-alert-ink" : "bg-saffron text-saffron-ink"}`}>
                    <strong>{f.label}</strong> <span className="text-sm">({f.severity}, {f.source})</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <h2 className="mb-3 font-display text-xl font-bold">{t("doctor.reports")}</h2>
            {data.documents.length === 0 ? <p className="text-muted">{t("doctor.noReports")}</p> : data.documents.map((d) => (
              <div key={d.id} className="mb-3 rounded-xl border border-line p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{d.originalName}</span>
                  <a className="text-sm font-semibold text-brand underline" href={fileUrl(d.id)} target="_blank" rel="noreferrer">{t("doctor.viewFile")}</a>
                </div>
                <p className="mt-1 text-sm text-muted">{t("doctor.medicines")}: {d.medicines.map((m) => [m.name, m.dose, m.frequency].filter(Boolean).join(" ")).join(", ") || "—"}
                  {d.ocrConfidence != null && ` · confidence ${Math.round(d.ocrConfidence * 100)}%`}</p>
              </div>
            ))}
          </section>

          <section className="card">
            <h2 className="mb-3 font-display text-xl font-bold">{t("doctor.answers")}</h2>
            <dl className="flex flex-col gap-3">
              {data.answers.map((a) => (
                <div key={a.questionId}><dt className="text-sm text-muted">{a.question}</dt><dd className="font-semibold">{showAnswer(a.answer)}</dd></div>
              ))}
            </dl>
          </section>
        </div>

        {/* ---- right: the summary the doctor edits ---- */}
        <section className="card flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold">{t("doctor.summaryTitle")}</h2>
          {data.summary?.aiStatus === "ai_unavailable" && <div className="rounded-xl bg-saffron p-3 text-saffron-ink">{t("doctor.aiDown")}</div>}
          {approved && <div className="rounded-xl bg-soft p-3 font-semibold text-brand-dark">{t("doctor.approvedNote")}</div>}

          <Area {...ctx} k="chiefComplaint" label="Chief complaint" />
          <Area {...ctx} k="historyOfPresentIllness" label="History of present illness" rows={4} />
          <Area {...ctx} k="pastHistory" label="Past history" hint={t("doctor.onePerLine")} />

          <div>
            <span className="label">Current medicines</span>
            {form.currentMedicines.map((m, i) => (
              <div key={i} className="mb-2 flex flex-wrap gap-2">
                {["name", "dose", "frequency"].map((k) => (
                  <input key={k} aria-label={k} placeholder={k} disabled={approved} className="input flex-1 basis-28" value={m[k]} onChange={(e) => setMed(i, k, e.target.value)} />
                ))}
                {!approved && <button className="btn btn-ghost" onClick={() => setForm({ ...form, currentMedicines: form.currentMedicines.filter((_, j) => j !== i) })}>{t("doctor.remove")}</button>}
              </div>
            ))}
            {!approved && <button className="btn btn-ghost" onClick={() => setForm({ ...form, currentMedicines: [...form.currentMedicines, { name: "", dose: "", frequency: "", source: "doctor" }] })}>{t("doctor.addMedicine")}</button>}
          </div>

          <Area {...ctx} k="allergies" label="Allergies" hint={t("doctor.onePerLine")} />
          <Area {...ctx} k="familyHistory" label="Family history" hint={t("doctor.onePerLine")} />
          <div className="grid gap-3 sm:grid-cols-3">
            {[["diet", "Diet"], ["sleep", "Sleep"], ["exercise", "Exercise"]].map(([k, l]) => (
              <div key={k}><label className="label" htmlFor={k}>{l}</label><input id={k} disabled={approved} className="input disabled:bg-ground" value={form[k]} onChange={set(k)} /></div>
            ))}
          </div>
          <div><label className="label" htmlFor="prakriti">Prakriti</label><input id="prakriti" disabled={approved} className="input disabled:bg-ground" value={form.prakriti} onChange={set("prakriti")} /></div>
          <Area {...ctx} k="ayushNotes" label="Ayurveda notes" hint={t("doctor.onePerLine")} />
          <Area {...ctx} k="redFlags" label="Red flags in summary" hint={t("doctor.onePerLine")} />
          <Area {...ctx} k="documentFindings" label="Document findings" hint={t("doctor.onePerLine")} />
          <Area {...ctx} k="doctorNotes" label="Doctor notes" rows={3} />

          {data.summary?.disclaimer && <p className="text-sm text-muted">{data.summary.disclaimer}</p>}
          {error && <div role="alert" className="alert-box">{error}</div>}
          <div className="flex flex-wrap gap-3">
            {!approved && <button className="btn btn-ghost" disabled={busy} onClick={save}>{t("doctor.save")}</button>}
            {!approved && <button className="btn btn-primary" disabled={busy} onClick={approve}>{t("doctor.approve")}</button>}
            <button className="btn btn-dark" disabled={busy} onClick={() => run(() => exportFhir(id), "FHIR file downloaded")}>{t("doctor.export")}</button>
          </div>
        </section>
      </div>
    </div>
  );
}
