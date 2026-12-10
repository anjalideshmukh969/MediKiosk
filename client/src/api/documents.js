import { api } from "./axios";

export const uploadDocument = (file, sessionId) => {
  const form = new FormData();
  form.append("sessionId", sessionId); // text fields must come BEFORE the file
  form.append("file", file);
  return api.post("/documents", form).then((r) => r.data);
};
export const listDocuments = () => api.get("/documents").then((r) => r.data);
export const retryOcr = (id) => api.post(`/documents/${id}/retry-ocr`).then((r) => r.data);
// the file itself is protected, so the browser must be logged in to open it
export const fileUrl = (id) => `${api.defaults.baseURL}/documents/${id}/file`;
