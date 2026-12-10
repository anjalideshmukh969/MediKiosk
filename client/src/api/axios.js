import axios from "axios";

// ALL requests go to our Node server only. The browser never talks to the AI service.
// withCredentials: true sends the login cookie with every request.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
});

// Turns any axios error into one readable sentence
export const errMsg = (e) => {
  const d = e?.response?.data;
  if (d?.errors?.length) return d.errors.map((x) => x.message).join(". ");
  if (d?.message) return d.message;
  return e?.request ? "Cannot reach the server. Is it running?" : "Something went wrong";
};
