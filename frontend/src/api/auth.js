import { apiRequest } from "./client.js";

export const getMe = (signal) =>
  apiRequest("/auth/me", { signal });

export const loginUser = (credentials) =>
  apiRequest("/auth/login", { method: "POST", body: credentials });

export const registerUser = (credentials) =>
  apiRequest("/auth/register", { method: "POST", body: credentials });

export const logoutUser = () =>
  apiRequest("/auth/logout", { method: "POST" });