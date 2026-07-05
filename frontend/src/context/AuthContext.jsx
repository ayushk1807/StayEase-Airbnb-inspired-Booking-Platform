import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      async login(credentials) {
        const { data } = await api.post("/auth/login", credentials);
        setUser(data.user);
        return data.user;
      },
      async register(details) {
        const { data } = await api.post("/auth/register", details);
        setUser(data.user);
        return data.user;
      },
      async logout() {
        await api.post("/auth/logout");
        setUser(null);
      },
      async updateProfile(formData) {
        const { data } = await api.patch("/auth/profile", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setUser(data.user);
        return data.user;
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

