import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { uploadDocument, listDocuments, retryOcr } from "../../api/documents";
import { submitInterview } from "../../api/interview";
import { errMsg } from "../../api/axios";
import FileDropzone from "../../components/FileDropzone";
import { useToast } from "../../components/Toast";

// Step 4: upload old reports (optional), then submit everything to the doctor
export default function Upload() {
  const { t } = useTranslation();
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [docs, setDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    listDocuments().then((d) => setDocs(d.documents.filter((x) => x.session === sessionId))).catch((e) => setError(errMsg(e)));
  }, [sessionId]);
  useEffect(load, [load]);

  const onFile = async (file) => {
    setUploading(true); setError("");
    try { await uploadDocument(file, sessionId); load(); }
    catch (e) { setError(errMsg(e)); }
    finally { setUploading(false); }
  };
  const retry = async (id) => { try { await retryOcr(id); load(); } catch (e) { toast(errMsg(e), "error"); } };

  const submit = async () => {
    setSubmitting(true); setError("");
    try {
      const result = await submitInterview(sessionId);
      navigate("/patient/status", { state: { result } }); // the status page shows the outcome
    } catch (e) { setError(errMsg(e)); setSubmitting(false); }
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="card flex flex-col gap-5">
        <h1 className="font-display text-3xl font-bold">{t("upload.title")}</h1>
        <p className="text-muted">{t("upload.intro")}</p>
        <FileDropzone onFile={onFile} busy={uploading} />

        {docs.map((d) => (
          <div key={d.id} className="rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{d.originalName}</span>
              {d.ocrStatus === "done" && <span className="chip bg-soft text-brand-dark">{t("upload.ocrDone")}</span>}
              {d.ocrStatus === "failed" && <span className="chip bg-alert text-alert-ink">{t("upload.ocrFailed")}</span>}
            </div>
            {d.ocrStatus === "done" && (
              <p className="mt-2 text-sm text-muted">
                {t("upload.medicines")}: {d.medicines.length ? d.medicines.map((m) => [m.name, m.dose, m.frequency].filter(Boolean).join(" ")).join(", ") : t("upload.none")}
              </p>
            )}
            {d.ocrStatus === "failed" && <button className="btn btn-ghost mt-2" onClick={() => retry(d.id)}>{t("common.retry")}</button>}
          </div>
        ))}

        {error && <div role="alert" className="alert-box">{error}</div>}
        <p className="text-sm text-muted">{t("upload.skipNote")}</p>
        <button className="btn btn-primary" disabled={submitting || uploading} onClick={submit}>
          {submitting ? t("upload.submitting") : t("upload.submit")}
        </button>
      </div>
    </div>
  );
}
