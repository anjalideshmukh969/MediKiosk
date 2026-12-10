import { api } from "./axios";
export const sendOtp = (abhaNumber) => api.post("/abha/send-otp", { abhaNumber }).then((r) => r.data);
export const verifyOtp = (txnId, otp) => api.post("/abha/verify-otp", { txnId, otp }).then((r) => r.data);
export const getAbha = () => api.get("/abha").then((r) => r.data);
