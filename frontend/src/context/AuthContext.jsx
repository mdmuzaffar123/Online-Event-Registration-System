import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authService } from "../services/authService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Try to restore session from the backend (HTTP-only cookie / token).
  const refresh = useCallback(async () => {
    try {
      const me = await authService.me();
      setUser(me || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (credentials) => {
    const res = await authService.login(credentials);
    if (res.token) localStorage.setItem("eh_token", res.token);
    const u = res.user || res.data || (await authService.me());
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await authService.register(payload);
    if (res.token) localStorage.setItem("eh_token", res.token);
    if (res.user || res.data) setUser(res.user || res.data);
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      /* ignore network errors on logout */
    }
    localStorage.removeItem("eh_token");
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    login,
    register,
    logout,
    refresh,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
