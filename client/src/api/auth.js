import { api } from "./axios";
export const registerApi = (body) => api.post("/auth/register", body).then((r) => r.data);
export const loginApi = (body) => api.post("/auth/login", body).then((r) => r.data);
export const logoutApi = () => api.post("/auth/logout").then((r) => r.data);
export const meApi = () => api.get("/auth/me").then((r) => r.data);
