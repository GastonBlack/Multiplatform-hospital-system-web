import { accountRequestError } from "@/app/components/account-change.server";
import { AppointmentList } from "../components/appointment-list";
import { listMyAppointments } from "@/features/scheduling/api.server";
import type { PatientAppointment } from "@/features/scheduling/types";
import { ApiError } from "@/lib/api/errors";
import { requirePatient } from "@/lib/auth/guards.server";

export const metadata = { title: "My appointments" };

export default async function MyAppointmentsPage() {
  const { token } = await requirePatient();
  let appointments: PatientAppointment[] = [];
  let error: string | undefined;

  try {
    appointments = await listMyAppointments(token);
  } catch (cause) {
    error = cause instanceof ApiError && cause.status === 400
      ? "The appointment list could not be loaded. Please try again."
      : accountRequestError(cause, "/appointments", "The appointment list could not be found.");
  }

  return <AppointmentList appointments={appointments} error={error} />;
}
