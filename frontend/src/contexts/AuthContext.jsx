import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, extractErrorMessage } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("noir-oudh-token"));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      try {
        let activeToken = token;

        if (!activeToken) {
          const refreshResponse = await api.post("/auth/refresh");
          activeToken = refreshResponse.data.token;
          if (activeToken) {
            localStorage.setItem("noir-oudh-token", activeToken);
            setToken(activeToken);
          }
        }

        if (!activeToken) {
          setUser(null);
          return;
        }

        const { data } = await api.get("/auth/me");
        setUser(data.user);
      } catch (error) {
        if (error?.response?.status !== 401) {
          console.error(error);
        }
        localStorage.removeItem("noir-oudh-token");
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    bootstrap();
  }, [token]);

  const authAction = async (mode, payload) => {
    const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
    const { data } = await api.post(endpoint, payload);
    localStorage.setItem("noir-oudh-token", data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async (payload) => {
    try {
      const { data } = await api.put("/users/profile", payload);
      setUser(data.user);
      return data.user;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Unable to update profile"));
    }
  };

  const logout = () => {
    api.post("/auth/logout").catch(() => {});
    localStorage.removeItem("noir-oudh-token");
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === "admin",
      login: (payload) => authAction("login", payload),
      register: (payload) => authAction("register", payload),
      updateProfile,
      setUser,
      logout,
    }),
    [user, token, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
