"use server";

import { revalidatePath } from "next/cache";
import { requireDoctor } from "@/lib/auth/guards.server";
import { hospitalTimestamp } from "@/lib/hospital-time";
import { createAvailability, deleteAvailability, updateAvailability } from "@/features/scheduling/api.server";
import { accountRequestError, isAccountTarget } from "@/app/components/account-change.server";
import type { SchedulingState } from "@/app/components/scheduling-form";

export async function saveAvailability(date: string, id: string | null, _state: SchedulingState, form: FormData): Promise<SchedulingState> {
  const { token } = await requireDoctor();
  if (id !== null && !isAccountTarget(id)) return { error: "Invalid availability period." };
  const startTime = hospitalTimestamp(date, String(form.get("startTime") ?? ""));
  const endTime = hospitalTimestamp(date, String(form.get("endTime") ?? ""));
  if (!startTime || !endTime || startTime >= endTime)
    return { error: "Choose a start and end time between 09:00 and 18:00, with the end after the start." };
  const body = { startTime, endTime };
  try {
    if (id) await updateAvailability(token, id, body);
    else await createAvailability(token, body);
  } catch (error) {
    return { error: accountRequestError(error, "/doctor/agenda?date=" + date, "This availability period could not be found.") };
  }
  revalidatePath("/doctor/agenda");
  return { notice: "Availability saved." };
}

export async function removeAvailability(date: string, id: string): Promise<SchedulingState> {
  const { token } = await requireDoctor();
  if (!isAccountTarget(id)) return { error: "Invalid availability period." };
  try {
    await deleteAvailability(token, id);
  } catch (error) {
    return { error: accountRequestError(error, "/doctor/agenda?date=" + date, "This availability period could not be found.") };
  }
  revalidatePath("/doctor/agenda");
  return { notice: "Availability removed." };
}
