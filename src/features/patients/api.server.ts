import "server-only";
import { api } from "@/lib/api/client.server";
import type { PatientLookup, PatientProfile } from "./types";

export const getPatientProfile = (token: string) =>
  api<PatientProfile>("/api/patients/me", { token });

export const lookupPatient = (token: string, nationalIdentificationNumber: string) =>
  api<PatientLookup>(`/api/patients/lookup?${new URLSearchParams({ nationalIdentificationNumber })}`, { token });

export const verifyPatientIdentity = (token: string, patientId: string) =>
  api<void>(`/api/patients/${encodeURIComponent(patientId)}/verify-identity`, { method: "POST", token });
