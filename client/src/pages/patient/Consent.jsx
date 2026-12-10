import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getConsent, grantConsent, withdrawConsent } from "../../api/consent";
import { errMsg } from "../../api/axios";
import Loader from "../../components/Loader";

// Step 1 of the patient flow. Nothing else works until consent is given.
export default function Consent() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [granted, setGranted] = useState(null); // null = still loading
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { getConsent().then((d) => setGranted(d.granted)).catch((e) => { setError(errMsg(e)); setGranted(false); }); }, []);

  const agree = async () => {
    setBusy(true); setError("");
    try { await grantConsent(); navigate("/patient/abha"); }
    catch (e) { setError(errMsg(e)); setBusy(false); }
  };
  const withdraw = async () => {
    setBusy(true);
    try { await withdrawConsent(); setGranted(false); setChecked(false); }
    catch (e) { setError(errMsg(e)); }
    finally { setBusy(false); }
  };

  if (granted === null) return <Loader />;
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="card flex flex-col gap-5">
        <h1 className="font-display text-3xl font-bold">{t("consent.title")}</h1>
        <p className="text-muted">{t("consent.intro")}</p>
        <ul className="list-disc space-y-2 pl-5 leading-relaxed">
          {["p1", "p2", "p3", "p4"].map((p) => <li key={p}>{t(`consent.${p}`)}</li>)}
        </ul>
        {error && <div role="alert" className="alert-box">{error}</div>}

        {granted ? (
          <>
            <div className="rounded-xl bg-soft p-4 font-semibold text-brand-dark">{t("consent.given")}</div>
            <div className="flex flex-wrap gap-3">
              <button className="btn btn-primary" onClick={() => navigate("/patient/abha")}>{t("common.continue")}</button>
              <button className="btn btn-ghost" disabled={busy} onClick={withdraw}>{t("consent.withdraw")}</button>
            </div>
          </>
        ) : (
          <>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
              <input type="checkbox" className="size-5 accent-[#0F766E]" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
              {t("consent.check")}
            </label>
            <button className="btn btn-primary self-start" disabled={!checked || busy} onClick={agree}>{t("consent.agree")}</button>
          </>
        )}
      </div>
    </div>
  );
}
