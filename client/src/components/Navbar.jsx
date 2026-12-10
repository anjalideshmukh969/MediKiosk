import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth, homePath } from "../context/AuthContext";
import LanguageToggle from "./LanguageToggle";

export default function Navbar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const link = "px-2 py-3 text-sm text-muted hover:text-ink";

  return (
    <header className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-6 py-4">
      <Link to={user ? homePath(user) : "/"} className="flex items-center gap-2.5 font-display text-2xl font-bold">
        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-brand" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
        </span>
        MediKiosk
      </Link>

      <nav className="flex flex-wrap items-center gap-2">
        {!user && (<><a href="/#how" className={link}>{t("nav.how")}</a><a href="/#features" className={link}>{t("nav.features")}</a></>)}
        {user?.role === "patient" && (<><Link to="/patient/interview" className={link}>{t("nav.interview")}</Link><Link to="/patient/status" className={link}>{t("nav.status")}</Link></>)}
        {user?.role === "doctor" && <Link to="/doctor" className={link}>{t("nav.dashboard")}</Link>}
        <LanguageToggle />
        {user ? (
          <button className="btn btn-dark" onClick={async () => { await logout(); navigate("/"); }}>{t("nav.logout")}</button>
        ) : (
          <Link to="/login" className="btn btn-dark">{t("nav.login")}</Link>
        )}
      </nav>
    </header>
  );
}
