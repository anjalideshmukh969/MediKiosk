import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const OK_TYPES = ["image/jpeg", "image/png", "application/pdf"];

// Tap to choose or drag a file. Checks type and size before uploading.
export default function FileDropzone({ onFile, busy }) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [error, setError] = useState("");

  const pick = (file) => {
    if (!file) return;
    if (!OK_TYPES.includes(file.type) || file.size > 10 * 1024 * 1024) return setError(t("upload.badType"));
    setError("");
    onFile(file);
  };

  return (
    <div>
      <button type="button" disabled={busy}
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
        className="flex min-h-32 w-full cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-line bg-white p-6 text-center text-muted hover:bg-soft disabled:opacity-60">
        {busy ? t("upload.uploading") : t("upload.drop")}
      </button>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,application/pdf" className="hidden"
        onChange={(e) => { pick(e.target.files[0]); e.target.value = ""; }} />
      {error && <p role="alert" className="mt-2 text-sm text-alert-ink">{error}</p>}
    </div>
  );
}
