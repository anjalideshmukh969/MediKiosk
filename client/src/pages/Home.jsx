import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth, homePath } from "../context/AuthContext";

export default function Home() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const steps = ["s1", "s2", "s3", "s4"];
  const features = ["f1", "f2", "f3", "f4", "f5", "f6"];
  const sampleOpt = "min-h-12 w-full rounded-xl border border-line bg-white px-4 text-left";

  return (
    <div>
      {/* ---- hero ---- */}
      <section className="mx-auto flex max-w-[1160px] flex-wrap items-center gap-14 px-6 pb-16 pt-10">
        <div className="flex flex-1 basis-[440px] flex-col gap-6">
          <span className="chip self-start bg-saffron text-saffron-ink">{t("home.badge")}</span>
          <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
            {t("home.title1")} <span className="text-brand">{t("home.title2")}</span>
          </h1>
          <p className="max-w-[520px] text-lg leading-relaxed text-muted">{t("home.sub")}</p>
          <div className="flex flex-wrap gap-3.5">
            <Link to={user ? homePath(user) : "/register"} className="btn btn-primary min-h-13 px-7 text-lg">{t("home.ctaPatient")}</Link>
            <Link to="/login" className="btn btn-ghost min-h-13 px-7 text-lg">{t("home.ctaDoctor")}</Link>
          </div>
          <p className="text-sm text-muted">{t("home.langNote")}</p>
        </div>

        {/* sample interview card */}
        <div className="card flex flex-1 basis-[380px] flex-col gap-4.5 p-7" aria-hidden="true">
          <div className="flex justify-between text-sm text-muted"><span>{t("home.sampleCount")}</span><span>{t("home.sampleVoice")}</span></div>
          <div className="h-2 rounded bg-soft"><div className="h-2 w-1/3 rounded bg-brand" /></div>
          <div className="font-display text-2xl font-bold leading-snug">{t("home.sampleQ")}</div>
          <div className="flex flex-col gap-2.5">
            <div className={`${sampleOpt} flex items-center border-2 !border-brand bg-soft font-semibold`}>{t("home.sampleA1")}</div>
            <div className={`${sampleOpt} flex items-center`}>{t("home.sampleA2")}</div>
            <div className={`${sampleOpt} flex items-center`}>{t("home.sampleA3")}</div>
          </div>
          <div className="alert-box text-[15px] leading-normal"><strong>{t("home.sampleFlagTitle")}</strong> {t("home.sampleFlagText")}</div>
        </div>
      </section>

      {/* ---- how it works ---- */}
      <section id="how" className="border-y border-line bg-white">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-8 px-6 py-16">
          <h2 className="font-display text-3xl font-bold">{t("home.howTitle")}</h2>
          <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
            {steps.map((s, i) => (
              <div key={s} className="flex flex-col gap-2.5">
                <div className="flex size-10 items-center justify-center rounded-full bg-brand font-bold text-white">{i + 1}</div>
                <div className="text-lg font-semibold">{t(`home.${s}t`)}</div>
                <div className="leading-relaxed text-muted">{t(`home.${s}d`)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- features ---- */}
      <section id="features" className="mx-auto flex max-w-[1160px] flex-col gap-8 px-6 py-16">
        <h2 className="font-display text-3xl font-bold">{t("home.featTitle")}</h2>
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(300px,1fr))]">
          {features.map((f) => (
            <div key={f} className="card flex flex-col gap-2">
              <div className="text-lg font-semibold">{t(`home.${f}t`)}</div>
              <div className="leading-relaxed text-muted">{t(`home.${f}d`)}</div>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted">{t("home.sih")}</p>
      </section>
    </div>
  );
}
