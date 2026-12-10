import { api } from "./axios";
export const listPatients = (params) => api.get("/doctor/patients", { params }).then((r) => r.data);
export const getSession = (id) => api.get(`/doctor/sessions/${id}`).then((r) => r.data);
export const saveSummary = (id, body) => api.put(`/doctor/summary/${id}`, body).then((r) => r.data);
export const approveSummary = (id) => api.post(`/doctor/summary/${id}/approve`).then((r) => r.data);

// downloads the FHIR JSON file
export const exportFhir = async (id) => {
  const res = await api.get(`/fhir/${id}`, { responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `medikiosk-${id}.json`;
  a.click();
  URL.revokeObjectURL(url);
};
