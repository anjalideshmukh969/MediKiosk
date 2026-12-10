import { api } from "./axios";
export const getQuestions = (lang) => api.get("/interview/questions", { params: { lang } }).then((r) => r.data);
export const startInterview = (body) => api.post("/interview", body).then((r) => r.data);
export const saveAnswer = (id, body) => api.put(`/interview/${id}/answer`, body).then((r) => r.data);
export const submitInterview = (id) => api.post(`/interview/${id}/submit`).then((r) => r.data);
export const myInterviews = () => api.get("/interview/mine").then((r) => r.data);
export const getMySummary = (sessionId) => api.get(`/summary/${sessionId}`).then((r) => r.data);
