import { createContext, useContext, useEffect, useState } from "react";
import { loginApi, registerApi, logoutApi, meApi } from "../api/auth";

// Holds "who is logged in" for the whole app.
// The token itself is in an httpOnly cookie, so JavaScript never sees it.
const AuthContext = createContext(null);

export const homePath = (user) => (user?.role === "doctor" ? "/doctor" : "/patient/consent");

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // when the page loads, ask the server if the cookie is still valid
  useEffect(() => {
    meApi()
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (body) => { const d = await loginApi(body); setUser(d.user); return d.user; };
  const register = async (body) => { const d = await registerApi(body); setUser(d.user); return d.user; };
  const logout = async () => { await logoutApi().catch(() => {}); setUser(null); };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
