"use server";

import { notFound } from "next/navigation";
import { lookupPatient, verifyPatientIdentity } from "@/features/patients/api.server";
import type { PatientLookup } from "@/features/patients/types";
import type { AccountChange } from "@/features/users/types";
import { requireAdmin, requireReceptionist } from "@/lib/auth/guards.server";
import { ApiError } from "@/lib/api/errors";
import {
  accountRequestError,
  applyAccountChange,
  isAccountChange,
  isAccountTarget,
  submitAccountChange,
} from "./account-change.server";

type LookupResult = { patient?: PatientLookup; message?: string };
const adminPath = "/admin/patients";
const receptionPath = "/reception";

function isNationalId(value: unknown): value is string {
  return typeof value === "string" && value.length === 8 && /^[0-9]{8}$/.test(value);
}

async function findPatient(token: string, nationalId: string, path: string): Promise<LookupResult> {
  if (!isNationalId(nationalId)) return { message: "Enter exactly 8 digits without spaces, dots or hyphens." };
  try {
    return { patient: await lookupPatient(token, nationalId) };
  } catch (error) {
    return {
      message: error instanceof ApiError && error.status === 400
        ? "Enter exactly 8 digits without spaces, dots or hyphens."
        : accountRequestError(error, path, "No patient was found with this national ID."),
    };
  }
}

export async function lookupAdminPatientAction(nationalId: string) {
  const { token } = await requireAdmin();
  return findPatient(token, nationalId, adminPath);
}

export async function lookupReceptionPatientAction(nationalId: string) {
  const { token } = await requireReceptionist();
  return findPatient(token, nationalId, receptionPath);
}

async function refreshPatient(token: string, nationalId: string, userId: string, path: string) {
  const refreshed = await findPatient(token, nationalId, path);
  if (refreshed.patient && refreshed.patient.userId !== userId) {
    return { message: "The national ID now belongs to a different record. Search again." };
  }
  return refreshed;
}

export async function changePatientAccountAction(nationalId: string, userId: string, change: AccountChange) {
  const auth = await requireAdmin();
  if (!isAccountTarget(userId) || !isAccountChange(change) || !isNationalId(nationalId)) notFound();
  const result = await applyAccountChange(
    auth, userId, change, adminPath,
    change === "reactivate"
      ? "The patient must be verified and suspended or deactivated before reactivation."
      : undefined,
  );
  return {
    message: result.message,
    detail: result.refresh ? await refreshPatient(auth.token, nationalId, userId, adminPath) : undefined,
  };
}

export async function verifyPatientIdentityAction(nationalId: string, patientId: string, userId: string) {
  const { token } = await requireReceptionist();
  if (!isNationalId(nationalId) || !isAccountTarget(patientId) || !isAccountTarget(userId)) notFound();
  const result = await submitAccountChange(
    () => verifyPatientIdentity(token, patientId),
    receptionPath,
    "Identity could not be verified. It may already have been verified.",
  );
  return {
    message: result.message,
    detail: result.refresh ? await refreshPatient(token, nationalId, userId, receptionPath) : undefined,
  };
}
