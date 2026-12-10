import type { AccountStatus, ProfileType } from "@/features/auth/types";

export interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  profileType: ProfileType;
  accountStatus: AccountStatus;
}

export type AccountChange = "suspend" | "deactivate" | "reactivate";
