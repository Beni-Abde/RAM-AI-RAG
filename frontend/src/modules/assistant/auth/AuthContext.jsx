import React, { createContext, useContext, useEffect, useState } from "react";
import {
  login as apiLogin,
  guest as apiGuest,
  register as apiRegister,
  me as apiMe
} from "../api/auth.api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!user;
  const isAdmin = user?.role === "ADMIN";

  const setSession = ({ token, user }) => {
    console.log("💾 Saving session:", { role: user.role, id: user.id?.slice(0, 8) });
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
  };

  const logout = () => {
    console.log("🚪 Logging out");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const login = async (email, password) => {
    console.log("🔐 Logging in:", email);
    const data = await apiLogin(email, password);
    setSession(data);
    return data;
  };

  const register = async (email, password) => {
    console.log("✨ Registering:", email);
    const data = await apiRegister(email, password);
    setSession(data);
    return data;
  };

  const refreshUser = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.log("⚠️ No token found, skipping refresh");
        return;
      }

      console.log("🔄 Refreshing user data...");
      const data = await apiMe();

      if (data.user) {
        console.log("✅ User refreshed:", data.user.email || data.user.role);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
      }
    } catch (e) {
      console.error("❌ Failed to refresh user:", e);

      if (e?.response?.status === 401) {
        console.log("🚫 Invalid token, clearing session");
        logout();
      }
    }
  };

  const ensureGuest = async () => {
    const token = localStorage.getItem("token");

    if (token) {
      const saved = localStorage.getItem("user");
      if (saved) {
        try {
          const savedUser = JSON.parse(saved);
          console.log("📂 Loaded saved user:", savedUser.email || savedUser.role);
          setUser(savedUser);

          try {
            const data = await apiMe();
            if (data.user) {
              console.log("✅ Token valid, user verified");
              localStorage.setItem("user", JSON.stringify(data.user));
              setUser(data.user);
            }
          } catch (meError) {
            console.error("⚠️ Token verification failed:", meError);
            if (meError?.response?.status === 401) {
              console.log("🔄 Token expired, creating new guest session");
              localStorage.clear();
              await createGuestSession();
            }
          }
        } catch (parseError) {
          console.error("❌ Failed to parse saved user:", parseError);
          localStorage.clear();
          await createGuestSession();
        }
      } else {
        try {
          const data = await apiMe();
          if (data.user) {
            console.log("✅ Fetched user data:", data.user.email || data.user.role);
            localStorage.setItem("user", JSON.stringify(data.user));
            setUser(data.user);
          }
        } catch (meError) {
          console.error("❌ Failed to fetch user:", meError);
          localStorage.clear();
          await createGuestSession();
        }
      }
    } else {
      await createGuestSession();
    }

    setLoading(false);
  };

  const createGuestSession = async () => {
    try {
      console.log("👤 Creating guest session...");
      const data = await apiGuest();
      setSession(data);
      console.log("✅ Guest created:", data.user.id.slice(0, 8) + "...");
    } catch (e) {
      console.error("❌ Failed to create guest:", e);
      setUser(null);
    }
  };

  useEffect(() => {
    ensureGuest();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-red-600 flex items-center justify-center text-white">
        <div className="text-center">
          <div className="text-4xl mb-2">✈️</div>
          <div>Initialisation...</div>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isAuthenticated,
        login,
        register,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);