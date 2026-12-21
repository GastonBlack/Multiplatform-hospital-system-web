import Link from "next/link";
import { CalendarDays, Clock3, Stethoscope } from "lucide-react";
import { accountRequestError } from "@/app/components/account-change.server";
import { schedulingField, schedulingPanel } from "@/app/components/scheduling-styles";
import { listMyAppointments } from "@/features/scheduling/api.server";
import type { PatientAppointment } from "@/features/scheduling/types";
import { ApiError } from "@/lib/api/errors";
import { requirePatient } from "@/lib/auth/guards.server";
import { byStartTime, hospitalTime, hospitalZone, isHospitalDate } from "@/lib/hospital-time";

const statusClass = {
  Scheduled: "bg-[#d9f0ee] text-[#1f5c59]",
  Completed: "bg-emerald-100 text-emerald-900",
  Cancelled: "bg-red-100 text-red-900",
};

const appointmentDate = new Intl.DateTimeFormat("en", {
  dateStyle: "full",
  timeZone: hospitalZone,
});
const dayNumber = new Intl.DateTimeFormat("en", { day: "numeric", timeZone: hospitalZone });
const monthName = new Intl.DateTimeFormat("en", { month: "short", timeZone: hospitalZone });

function AppointmentCard({ appointment }: { appointment: PatientAppointment }) {
  const start = new Date(appointment.startTime);
  return (
    <article className="grid h-full content-start gap-4 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm sm:p-5">
      <header className="flex items-start gap-3">
        <div aria-hidden="true" className="grid min-w-13 shrink-0 place-items-center rounded-lg bg-[#edf7f6] px-2 py-2 text-[#479e9a]">
          <span className="text-xs font-semibold uppercase">{monthName.format(start)}</span>
          <span className="text-xl font-bold leading-tight tabular-nums">{dayNumber.format(start)}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="wrap-break-word text-base font-bold">{appointment.medicalSpecialtyName}</h3>
            <time className="mt-1 block text-sm text-slate-600" dateTime={appointment.startTime}>{appointmentDate.format(start)}</time>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass[appointment.status]}`}>{appointment.status}</span>
        </div>
      </header>
      <div className="grid gap-2.5 border-t border-slate-100 pt-3 text-sm text-slate-700">
        <p className="flex items-center gap-2"><Stethoscope size={17} className="shrink-0 text-[#479e9a]" aria-hidden /> {appointment.doctorFirstName} {appointment.doctorLastName}</p>
        <p className="flex items-center gap-2 font-semibold"><Clock3 size={17} className="shrink-0 text-[#479e9a]" aria-hidden />
          <span><time dateTime={appointment.startTime}>{hospitalTime(appointment.startTime)}</time>–<time dateTime={appointment.endTime}>{hospitalTime(appointment.endTime)}</time> <span className="font-normal text-slate-600">· Montevideo</span></span>
        </p>
        {appointment.cancellationReason && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-red-900"><span className="font-semibold">Cancellation reason</span><br />{appointment.cancellationReason}</p>
        )}
      </div>
    </article>
  );
}

export default async function MyAppointmentsPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { token } = await requirePatient();
  const query = await searchParams;
  const date = isHospitalDate(query.date) ? query.date : undefined;
  const path = date ? "/appointments?date=" + date : "/appointments";
  let appointments: PatientAppointment[] = [];
  let error: string | undefined;
  try {
    appointments = await listMyAppointments(token, date);
  } catch (cause) {
    error = !date && cause instanceof ApiError && cause.status === 400
      ? "The full appointment history is unavailable. Choose a date to view appointments for that day."
      : accountRequestError(cause, path, "The appointment list could not be found.");
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">My appointments</h1>
        <Link className="rounded-lg bg-[#479e9a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#287a77]" href="/appointments/book">Book an appointment</Link>
      </header>
      <form key={date ?? "all"} action="/appointments" className={schedulingPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm font-medium text-slate-700">Filter by date
            <input type="date" name="date" defaultValue={date} required className={schedulingField} />
          </label>
          <button type="submit" className="min-h-10 rounded-md border border-[#c8d2e2] px-4 text-sm font-semibold text-[#479e9a] hover:bg-[#edf7f6]">Apply filter</button>
          {date && <Link href="/appointments" className="inline-flex min-h-10 items-center px-2 text-sm font-semibold text-[#479e9a] underline">Clear filter</Link>}
        </div>
      </form>
      <section className="grid gap-3" aria-labelledby="appointments-heading">
        <h2 id="appointments-heading" className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <CalendarDays size={18} className="text-[#479e9a]" aria-hidden />
          {date ? appointmentDate.format(new Date(date + "T12:00:00Z")) : "All appointments"}
        </h2>
        {error ? <p role="alert" className={schedulingPanel + " text-red-700"}>{error}</p> : (
          appointments.length ? (
            <ol className="grid gap-4 sm:grid-cols-2">
              {appointments.slice().sort(byStartTime).map((appointment) => (
                <li key={appointment.id}><AppointmentCard appointment={appointment} /></li>
              ))}
            </ol>
          ) : <p className={schedulingPanel}>{date ? "No appointments for this day." : "You have no appointments yet."}</p>
        )}
      </section>
    </div>
  );
}
