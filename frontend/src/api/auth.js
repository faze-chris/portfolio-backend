import { apiRequest } from "./client.js";

export const getMe = (signal) =>
  apiRequest("/auth/me", { signal });

export const logoutUser = () =>
  apiRequest("/auth/logout", { method: "POST" });

export async function loginUser(credentials) {
  const response = await fetch("/login?useCookies=true", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) throw new Error("Invalid email or password.");
}

export async function registerUser(credentials) {
  const response = await fetch("/register", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) throw new Error("Registration failed.");
}