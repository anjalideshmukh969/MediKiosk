import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { listPatients } from "../../api/doctor";
import { errMsg } from "../../api/axios";
import Loader from "../../components/Loader";
import RedFlagBadge from "../../components/RedFlagBadge";

const LIMIT = 10;

// Doctor's list: urgent patients first (the server sorts them)
export default function Dashboard() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState(""); // "" | urgent | normal
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0); // changes when Refresh is pressed

  useEffect(() => {
    setData(null); setError("");
    listPatients({ page, limit: LIMIT, ...(filter ? { urgency: filter } : {}) })
      .then(setData)
      .catch((e) => { setError(errMsg(e)); setData({ patients: [], total: 0 }); });
  }, [filter, page, tick]);

  const pages = data ? Math.max(Math.ceil(data.total / LIMIT), 1) : 1;
  const tab = (value, label) => (
    <button key={label} aria-pressed={filter === value} onClick={() => { setFilter(value); setPage(1); }}
      className={`min-h-11 rounded-xl px-4 font-semibold ${filter === value ? "bg-ink text-white" : "border border-line bg-white"}`}>{label}</button>
  );
  const summaryChip = (p) =>
    p.summaryStatus === "approved" ? <span className="chip bg-soft text-brand-dark">Approved</span>
    : p.aiStatus === "ai_unavailable" ? <span className="chip bg-saffron text-saffron-ink">No AI draft</span>
    : <span className="chip bg-saffron text-saffron-ink">Draft</span>;

  return (
    <div className="mx-auto max-w-[1160px] px-6 py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">{t("doctor.title")}</h1>
        <div className="flex flex-wrap gap-2">
          {tab("", t("doctor.all"))}{tab("urgent", t("doctor.urgent"))}{tab("normal", t("doctor.normal"))}
          <button className="btn btn-ghost" onClick={() => setTick(tick + 1)}>{t("doctor.refresh")}</button>
        </div>
      </div>
      {error && <div role="alert" className="alert-box mb-4">{error}</div>}

      {!data ? <Loader /> : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left">
            <thead className="border-b border-line text-sm text-muted">
              <tr>{["name", "ageGender", "urgency", "submitted", "summary", ""].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h && t(`doctor.${h}`)}</th>)}</tr>
            </thead>
            <tbody>
              {data.patients.map((p) => (
                <tr key={p.sessionId} className={`border-b border-line last:border-0 ${p.urgency === "urgent" ? "bg-alert/40" : ""}`}>
                  <td className="px-4 py-3 font-semibold">{p.name}</td>
                  <td className="px-4 py-3">{p.age} / {p.gender}</td>
                  <td className="px-4 py-3"><RedFlagBadge urgency={p.urgency} />{p.redFlagCount > 0 && <span className="ml-2 text-sm text-muted">{p.redFlagCount} flag(s)</span>}</td>
                  <td className="px-4 py-3 text-sm">{new Date(p.submittedAt).toLocaleString()}</td>
                  <td className="px-4 py-3">{summaryChip(p)}</td>
                  <td className="px-4 py-3"><Link className="btn btn-primary" to={`/doctor/sessions/${p.sessionId}`}>{t("doctor.open")}</Link></td>
                </tr>
              ))}
              {data.patients.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted">{t("doctor.empty")}</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t("doctor.prev")}</button>
        <span className="text-sm text-muted">{page} / {pages}</span>
        <button className="btn btn-ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>{t("doctor.next")}</button>
      </div>
    </div>
  );
}
