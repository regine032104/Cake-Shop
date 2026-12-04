import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api, { TOKEN_KEY } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const loadMe = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setUser(null);
      setReady(true);
      return;
    }
    try {
      const { data } = await api.get("/me");
      setUser(data.user);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    loadMe();
    const onUnauthorized = () => setUser(null);
    window.addEventListener("wr:unauthorized", onUnauthorized);
    return () => window.removeEventListener("wr:unauthorized", onUnauthorized);
  }, [loadMe]);

  const finish = (data) => {
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setUser(data.user);
    window.dispatchEvent(new Event("wr:login"));
    return data.user;
  };

  const login = async (credentials) => finish((await api.post("/login", credentials)).data);
  const register = async (payload) => finish((await api.post("/register", payload)).data);

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch {
      /* token may already be invalid */
    }
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    window.dispatchEvent(new Event("wr:logout"));
  };

  const value = useMemo(
    () => ({ user, ready, isAdmin: user?.role === "admin", login, register, logout, setUser, reload: loadMe }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, ready, loadMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
