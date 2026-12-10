import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth, homePath } from "../../context/AuthContext";
import { errMsg } from "../../api/axios";

export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const user = await login(form);
      navigate(homePath(user)); // patient and doctor go to different places
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-10">
      <form onSubmit={submit} className="card flex flex-col gap-4">
        <h1 className="font-display text-3xl font-bold">{t("auth.loginTitle")}</h1>
        <div>
          <label className="label" htmlFor="email">{t("auth.email")}</label>
          <input id="email" type="email" required autoComplete="email" className="input" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="password">{t("auth.password")}</label>
          <input id="password" type="password" required autoComplete="current-password" className="input" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {error && <div role="alert" className="alert-box">{error}</div>}
        <button className="btn btn-primary" disabled={busy}>{t("auth.loginBtn")}</button>
        <p className="text-sm text-muted">{t("auth.noAccount")} <Link className="font-semibold text-brand underline" to="/register">{t("auth.registerBtn")}</Link></p>
        <p className="rounded-xl bg-soft p-3 text-sm text-muted">{t("auth.demo")}</p>
      </form>
    </div>
  );
}
