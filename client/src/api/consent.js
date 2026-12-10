import { api } from "./axios";
export const getConsent = () => api.get("/consent").then((r) => r.data);
export const grantConsent = () => api.post("/consent").then((r) => r.data);
export const withdrawConsent = () => api.post("/consent/withdraw").then((r) => r.data);
