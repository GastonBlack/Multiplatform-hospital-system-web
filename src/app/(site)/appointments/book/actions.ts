"use server";

import { revalidatePath } from "next/cache";
import { bookAppointment } from "@/features/scheduling/api.server";
import type { PatientAppointment } from "@/features/scheduling/types";
import { requirePatient } from "@/lib/auth/guards.server";
import { ApiError } from "@/lib/api/errors";
import { accountRequestError, isAccountTarget } from "@/app/components/account-change.server";
import { bookingWindow, hospitalDate, isHospitalDate } from "@/lib/hospital-time";

export interface BookingState {
  appointment?: PatientAppointment;
  error?: string;
  conflictCount?: number;
}

export async function reserveAppointment(
  medicalSpecialtyId: string,
  date: string,
  preferredDoctorId: string | undefined,
  state: BookingState,
  form: FormData,
): Promise<BookingState> {
  const { token } = await requirePatient();
  const choice = form.get("slot");
  const [doctorId, startTime] = typeof choice === "string" ? choice.split("|") : [];
  const { today, lastDate } = bookingWindow();
  if (!isHospitalDate(date) || date < today || date > lastDate) {
    return { error: "Choose a date within the six-month booking window." };
  }
  if (!isAccountTarget(doctorId) || !isAccountTarget(medicalSpecialtyId) || typeof startTime !== "string" ||
    (preferredDoctorId && doctorId !== preferredDoctorId) ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(startTime) ||
    !Number.isFinite(Date.parse(startTime)) || hospitalDate(new Date(startTime)) !== date) {
    return { error: "Choose an available appointment time." };
  }
  const path = "/appointments/book?" + new URLSearchParams({
    medicalSpecialtyId, date, ...(preferredDoctorId ? { doctorId: preferredDoctorId } : {}),
  });
  try {
    const appointment = await bookAppointment(token, { doctorId, medicalSpecialtyId, startTime });
    revalidatePath("/appointments/book");
    revalidatePath("/appointments");
    return { appointment };
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      revalidatePath("/appointments/book");
      return {
        error: "That time is no longer available. Choose another time.",
        conflictCount: (state.conflictCount ?? 0) + 1,
      };
    }
    if (error instanceof ApiError && error.status === 403)
      return { error: "Booking requires an active patient account with verified identity." };
    return { error: accountRequestError(error, path, "The doctor or specialty could not be found.") };
  }
}
