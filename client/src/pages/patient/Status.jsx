import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { myInterviews, getMySummary } from "../../api/interview";
import { errMsg } from "../../api/axios";
import Loader from "../../components/Loader";
import SummaryView from "../../components/SummaryView";

// Step 5: what happened to my visits
export default function Status() {
  const { t } = useTranslation();
  const result = useLocation().state?.result; // set right after submitting
  const [sessions, setSessions] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState({}); // sessionId -> summary

  useEffect(() => { myInterviews().then((d) => setSessions(d.sessions)).catch((e) => { setError(errMsg(e)); setSessions([]); }); }, []);

  const toggle = async (id) => {
    if (open[id]) return setOpen({ ...open, [id]: null });
    try { const d = await getMySummary(id); setOpen({ ...open, [id]: d.summary }); } catch (e) { setError(errMsg(e)); }
  };
  const label = (s) => (s.status === "draft" ? t("status.draft") : s.doctorApproved ? t("status.approved") : t("status.waiting"));

  if (!sessions) return <Loader />;
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      {result && (result.urgency === "urgent" ? (
        <div role="alert" className="alert-box mb-6">
          <div className="text-lg font-bold">{t("status.urgentTitle")}</div>
          <div>{t("status.urgentText")}</div>
        </div>
      ) : (
        <div className="mb-6 rounded-xl bg-soft p-4 text-brand-dark">
          <div className="text-lg font-bold">{t("status.okTitle")}</div>
          <div>{t("status.okText")}</div>
        </div>
      ))}

      <div className="card flex flex-col gap-4">
        <h1 className="font-display text-3xl font-bold">{t("status.title")}</h1>
        {error && <div role="alert" className="alert-box">{error}</div>}
        {sessions.length === 0 && <p className="text-muted">{t("status.empty")}</p>}
        {sessions.map((s) => (
          <div key={s.id} className="rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-muted">{s.submittedAt ? new Date(s.submittedAt).toLocaleString() : "—"}</span>
              <span className={`chip ${s.doctorApproved ? "bg-soft text-brand-dark" : "bg-saffron text-saffron-ink"}`}>{label(s)}</span>
            </div>
            {s.doctorApproved && (
              <>
                <button className="btn btn-ghost mt-3" onClick={() => toggle(s.id)}>{open[s.id] ? t("status.hide") : t("status.view")}</button>
                {open[s.id] && <div className="mt-3"><SummaryView summary={open[s.id]} /></div>}
              </>
            )}
          </div>
        ))}
        <Link to="/patient/interview" className="btn btn-primary self-start">{t("status.newVisit")}</Link>
      </div>
    </div>
  );
}
