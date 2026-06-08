import { api } from "./client";

// Create guest session
export const guest = async () => {
  const { data } = await api.post("/api/auth/guest");
  return data;
};

// Register new user
export const register = async (email, password) => {
  const { data } = await api.post("/api/auth/register", { 
    email, 
    password 
  });
  return data;
};

// Login existing user
export const login = async (email, password) => {
  const { data } = await api.post("/api/auth/login", { 
    email, 
    password 
  });
  return data;
};

// Get current user info
export const me = async () => {
  const { data } = await api.get("/api/auth/me");
  return data;
};