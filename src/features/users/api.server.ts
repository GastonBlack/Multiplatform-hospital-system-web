import "server-only";
import { api } from "@/lib/api/client.server";
import type { AccountChange, UserProfile } from "./types";

export const getProfile = (token: string) =>
  api<UserProfile>("/api/users/me", { token });

export const changeAccountStatus = (token: string, userId: string, change: AccountChange) =>
  api<void>(`/api/users/${encodeURIComponent(userId)}/${change}`, { method: "POST", token });
