import { createContext, useContext, useEffect, useState } from "react";
import { getMe, loginUser, logoutUser, registerUser } from "../api/auth.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser(signal) {
    try {
      const data = await getMe(signal);
      setUser(data);
    } catch (err) {
      if (err.name !== "AbortError") {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    refreshUser(controller.signal);
    return () => controller.abort();
  }, []);

  async function login(credentials) {
    await loginUser(credentials);
    await refreshUser();
  }

  async function register(credentials) {
    await registerUser(credentials);
  }

  async function logout() {
    await logoutUser();
    setUser(null);
  }

  const isAdmin = Boolean(
    user?.roles?.includes("Admin") || user?.role === "Admin"
  );

  return (
    <AuthContext.Provider
      value={{ user, loading, isAdmin, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}