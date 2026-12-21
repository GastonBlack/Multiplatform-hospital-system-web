"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guards.server";
import { ApiError } from "@/lib/api/errors";
import { createSpecialty, doctorSpecialties, listSpecialties, updateDoctorSpecialty, updateSpecialty } from "@/features/scheduling/api.server";
import { accountRequestError, isAccountTarget } from "@/app/components/account-change.server";
import type { SchedulingState } from "@/app/components/scheduling-form";

const path = "/admin/specialties";
const doctorsPath = "/admin/doctors";

export async function saveSpecialty(id: string | null, _state: SchedulingState, form: FormData): Promise<SchedulingState> {
  const { token } = await requireAdmin();
  const name = form.get("name");
  if (typeof name !== "string" || !name.trim()) return { error: "Enter a specialty name." };
  if (id !== null && !isAccountTarget(id)) return { error: "Invalid specialty." };
  const body = { name: name.trim(), isActive: form.get("isActive") === "on" };
  try {
    if (id) await updateSpecialty(token, id, body);
    else await createSpecialty(token, body);
  } catch (error) {
    return { error: accountRequestError(error, path, "This specialty could not be found.") };
  }
  revalidatePath(path);
  return { notice: id ? "Specialty updated." : "Specialty created." };
}

export async function deleteSpecialty(id: string, name: string): Promise<SchedulingState> {
  const { token } = await requireAdmin();
  if (!isAccountTarget(id) || !name.trim()) return { error: "Invalid specialty." };
  try {
    await updateSpecialty(token, id, { name: name.trim(), isActive: false });
  } catch (error) {
    return { error: accountRequestError(error, path, "This specialty could not be found.") };
  }
  revalidatePath(path);
  return { notice: "Specialty deleted." };
}

export async function getDoctorSpecialties(doctorId: string) {
  const { token } = await requireAdmin();
  if (!isAccountTarget(doctorId)) return { error: "Invalid doctor." };
  try {
    const [assigned, catalog] = await Promise.all([doctorSpecialties(token, doctorId), listSpecialties(token)]);
    return { assigned, catalog };
  } catch (error) {
    return { error: accountRequestError(error, doctorsPath, "The doctor could not be found.") };
  }
}

export async function changeDoctorSpecialty(doctorId: string, id: string, method: "PUT" | "DELETE") {
  const { token } = await requireAdmin();
  if (!isAccountTarget(doctorId) || !isAccountTarget(id) || !["PUT", "DELETE"].includes(method))
    return { error: "Invalid specialty assignment." };
  try {
    await updateDoctorSpecialty(token, doctorId, id, method);
    return { assigned: await doctorSpecialties(token, doctorId) };
  } catch (error) {
    if (method === "DELETE" && error instanceof ApiError && error.status === 409) {
      return { error: "This specialty cannot be removed because it has future scheduled appointments." };
    }
    return { error: accountRequestError(error, doctorsPath, "The doctor or specialty could not be found.") };
  }
}
