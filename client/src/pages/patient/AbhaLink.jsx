import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { sendOtp, verifyOtp, getAbha } from "../../api/abha";
import { errMsg } from "../../api/axios";

// Step 2 (optional): link an ABHA ID with an OTP. Mock for now, real ABDM sandbox later.
export default function AbhaLink() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [number, setNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [txnId, setTxnId] = useState(null);
  const [linked, setLinked] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getAbha().then((d) => setLinked(d.abha)).catch((e) => {
      if (e.response?.data?.code === "CONSENT_REQUIRED") navigate("/patient/consent");
    });
  }, [navigate]);

  const run = async (fn) => { setBusy(true); setError(""); try { await fn(); } catch (e) { setError(errMsg(e)); } finally { setBusy(false); } };
  const send = () => run(async () => { const d = await sendOtp(number); setTxnId(d.txnId); });
  const verify = () => run(async () => { const d = await verifyOtp(txnId, otp); setLinked(d.abha); setTxnId(null); });

  return (
    <div className="mx-auto max-w-lg px-6 py-10">
      <div className="card flex flex-col gap-4">
        <h1 className="font-display text-3xl font-bold">{t("abha.title")}</h1>
        <p className="text-muted">{t("abha.intro")}</p>

        {linked ? (
          <div className="rounded-xl bg-soft p-4">
            <div className="font-semibold text-brand-dark">{t("abha.linked")}</div>
            <div className="mt-1 text-sm">{t("abha.address")}: {linked.abhaAddress}</div>
          </div>
        ) : !txnId ? (
          <>
            <div><label className="label" htmlFor="abha">{t("abha.number")}</label>
              <input id="abha" inputMode="numeric" className="input" placeholder="91-1234-5678-9012" value={number} onChange={(e) => setNumber(e.target.value)} /></div>
            <button className="btn btn-primary" disabled={busy || !number} onClick={send}>{t("abha.sendOtp")}</button>
          </>
        ) : (
          <>
            <p className="rounded-xl bg-saffron p-3 text-sm text-saffron-ink">{t("abha.demo")}</p>
            <div><label className="label" htmlFor="otp">{t("abha.otp")}</label>
              <input id="otp" inputMode="numeric" maxLength={6} className="input" value={otp} onChange={(e) => setOtp(e.target.value)} /></div>
            <button className="btn btn-primary" disabled={busy || otp.length !== 6} onClick={verify}>{t("abha.verify")}</button>
          </>
        )}

        {error && <div role="alert" className="alert-box">{error}</div>}
        <button className={`btn ${linked ? "btn-primary" : "btn-ghost"}`} onClick={() => navigate("/patient/interview")}>
          {linked ? t("abha.continue") : t("abha.skip")}
        </button>
      </div>
    </div>
  );
}
