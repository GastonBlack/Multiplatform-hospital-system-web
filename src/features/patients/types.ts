import type { AccountStatus } from "@/features/auth/types";

export interface PatientLookup {
  patientId: string;
  userId: string;
  firstName: string;
  lastName: string;
  nationalIdentificationNumber: string;
  accountStatus: 1 | 2 | 3 | 4;
  identityVerifiedAt: string | null;
}

export interface PatientProfile {
  firstName: string;
  lastName: string;
  email: string;
  nationalIdentificationNumber: string;
  phoneNumber: string;
  dateOfBirth: string;
  accountStatus: AccountStatus;
}
