import { api } from "./api";
import { AppUser } from "../types";

export async function registerUser(payload: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  confirmPassword: string;
  areasCovered?: string[];
  canHelpWith?: string[];
  hasVehicle?: boolean;
}) {
  const { data } = await api.post("/auth/register", payload);
  localStorage.setItem("rg_token", data.token);
  return data.user as AppUser;
}

export async function loginUser(email: string, password: string) {
  const { data } = await api.post("/auth/login", { email, password });
  localStorage.setItem("rg_token", data.token);
  return data.user as AppUser;
}

export async function logoutUser() {
  try {
    await api.post("/auth/logout");
  } finally {
    localStorage.removeItem("rg_token");
  }
}

export async function fetchProfile(): Promise<AppUser> {
  const { data } = await api.get("/user/profile");
  return data.user;
}

export async function updateProfile(payload: Partial<AppUser>) {
  const { data } = await api.put("/user/profile", payload);
  return data.user as AppUser;
}
