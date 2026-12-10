import { useTranslation } from "react-i18next";

export default function Loader() {
  const { t } = useTranslation();
  return (
    <div role="status" className="flex items-center justify-center gap-3 p-10 text-muted">
      <span className="size-5 animate-spin rounded-full border-2 border-line border-t-brand" />
      {t("common.loading")}
    </div>
  );
}
