import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth, homePath } from "../../context/AuthContext";
import { errMsg } from "../../api/axios";

export default function Register() {
  const { t, i18n } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const body = { name: form.name, email: form.email, password: form.password, preferredLanguage: i18n.language === "hi" ? "hi" : "en" };
      if (form.phone.trim()) body.phone = form.phone.trim(); // phone is optional
      const user = await register(body);
      navigate(homePath(user));
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-10">
      <form onSubmit={submit} className="card flex flex-col gap-4">
        <h1 className="font-display text-3xl font-bold">{t("auth.registerTitle")}</h1>
        <div><label className="label" htmlFor="name">{t("auth.name")}</label>
          <input id="name" required autoComplete="name" className="input" value={form.name} onChange={set("name")} /></div>
        <div><label className="label" htmlFor="email">{t("auth.email")}</label>
          <input id="email" type="email" required autoComplete="email" className="input" value={form.email} onChange={set("email")} /></div>
        <div><label className="label" htmlFor="phone">{t("auth.phone")} ({t("common.optional")})</label>
          <input id="phone" inputMode="numeric" maxLength={10} autoComplete="tel" className="input" value={form.phone} onChange={set("phone")} /></div>
        <div><label className="label" htmlFor="password">{t("auth.password")}</label>
          <input id="password" type="password" required autoComplete="new-password" className="input" value={form.password} onChange={set("password")} />
          <p className="mt-1 text-sm text-muted">{t("auth.passwordHint")}</p></div>
        {error && <div role="alert" className="alert-box">{error}</div>}
        <button className="btn btn-primary" disabled={busy}>{t("auth.registerBtn")}</button>
        <p className="text-sm text-muted">{t("auth.haveAccount")} <Link className="font-semibold text-brand underline" to="/login">{t("auth.loginBtn")}</Link></p>
      </form>
    </div>
  );
}
