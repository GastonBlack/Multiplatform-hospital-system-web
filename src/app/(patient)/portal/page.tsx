import Link from "next/link";
import { CalendarDays, MapPin, Stethoscope } from "lucide-react";
import { AppointmentDetailsDialog } from "../components/appointment-details-dialog";
import { accountRequestError } from "@/app/components/account-change.server";
import { getProfile } from "@/features/users/api.server";
import { listMyAppointments } from "@/features/scheduling/api.server";
import type { PatientAppointment } from "@/features/scheduling/types";
import { ApiError } from "@/lib/api/errors";
import { requirePatient } from "@/lib/auth/guards.server";
import { byStartTime, hospitalDate, hospitalTime, hospitalZone } from "@/lib/hospital-time";
import { redirect } from "next/navigation";

const appointmentDate = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: hospitalZone,
});
const dayNumber = new Intl.DateTimeFormat("en", { day: "numeric", timeZone: hospitalZone });
const monthName = new Intl.DateTimeFormat("en", { month: "short", timeZone: hospitalZone });
const todayLabel = new Intl.DateTimeFormat("en", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: hospitalZone,
});

function daysUntil(startTime: string, today: string) {
  const appointmentDay = hospitalDate(new Date(startTime));
  return Math.round(
    (Date.parse(`${appointmentDay}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000,
  );
}

function relativeDay(days: number) {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

export const metadata = { title: "Patient portal" };

export default async function PatientPortalPage() {
  const { token } = await requirePatient();
  let firstName = "there";
  let profileError: string | undefined;
  let appointments: PatientAppointment[] = [];
  let appointmentsError: string | undefined;

  try {
    const profile = await getProfile(token);
    firstName = profile.firstName;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login?expired=1");
    profileError = accountRequestError(error, "/portal", "Your account could not be found.");
  }

  try {
    appointments = await listMyAppointments(token);
  } catch (error) {
    appointmentsError = accountRequestError(error, "/portal", "Your appointments could not be found.");
  }

  const now = new Date();
  const today = hospitalDate(now);
  const upcoming = appointments
    .filter((appointment) => appointment.status === "Scheduled" && Date.parse(appointment.startTime) >= now.getTime())
    .sort(byStartTime);
  const nextAppointment = upcoming[0];
  const todayText = todayLabel.format(now);

  return (
    <div className="px-6 pb-16 pt-8 sm:px-9 lg:px-[50px]">
      <div className="max-w-[1090px]">
        <header>
          <h1 className="text-[30px] font-semibold tracking-[-0.035em] text-[#20313a] sm:text-[32px]">
            Good morning, {firstName}
          </h1>
          <p className="mt-1 text-[15px] text-[#68777d]">Keep control over your appointments.</p>
          <p className="mt-8 border-b border-[#dde5e3] text-sm font-bold uppercase text-[#20313a]">Present date:</p>
          <p className="text-sm font-bold text-[#258f8c]">{todayText}</p>
        </header>

        <section aria-labelledby="next-visit-title" className="border-b border-[#dde5e3] py-7 sm:py-8">
          <h2 id="next-visit-title" className="text-[13px] font-semibold uppercase text-[#68777d]">Your next visit</h2>
          {profileError ? (
            <p role="alert" className="mt-4 text-sm text-red-700">{profileError}</p>
          ) : appointmentsError ? (
            <p role="alert" className="mt-4 text-sm text-red-700">{appointmentsError}</p>
          ) : nextAppointment ? (
            <>
              <div className="mt-3 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
                <div>
                  <h3 className="text-2xl font-semibold tracking-[-0.025em] text-[#20313a] sm:text-[27px]">
                    {nextAppointment.medicalSpecialtyName}
                  </h3>
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#68777d]">
                    <Stethoscope aria-hidden="true" size={15} />
                    Dr. {nextAppointment.doctorFirstName} {nextAppointment.doctorLastName}
                  </p>
                </div>
                <div className="md:min-w-[245px]">
                  <p className="font-semibold text-[#20313a]">{appointmentDate.format(new Date(nextAppointment.startTime))}</p>
                  <p className="mt-1 text-sm text-[#68777d]">
                    <time dateTime={nextAppointment.startTime}>{hospitalTime(nextAppointment.startTime)}</time>
                    <span> · Arrive 10 min early</span>
                  </p>
                  <p className={`mt-2 inline-flex items-center gap-2 text-sm font-semibold ${daysUntil(nextAppointment.startTime, today) === 0 ? "text-[#b4232c]" : "text-[#176b6a]"}`}>
                    <span aria-hidden="true" className={`size-2 rounded-full ${daysUntil(nextAppointment.startTime, today) === 0 ? "bg-[#c43c43]" : "bg-[#258f8c]"}`} />
                    {relativeDay(daysUntil(nextAppointment.startTime, today))}
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[#258f8c]/70 pt-4">
                <div>
                  <p className="text-sm font-semibold text-[#176b6a]">Prepare for your visit</p>
                  <p className="mt-1 text-sm text-[#68777d]">Bring your ID and any recent test results.</p>
                </div>
                <AppointmentDetailsDialog appointment={nextAppointment} />
              </div>
            </>
          ) : (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xl font-semibold text-[#20313a]">No upcoming visits</p>
                <p className="mt-1 text-sm text-[#68777d]">When you have an appointment, its details will appear here.</p>
              </div>
              <Link href="/appointments/book" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#258f8c] px-4 text-sm font-semibold text-white hover:bg-[#176b6a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b6a]">
                <CalendarDays aria-hidden="true" size={16} /> Book an appointment
              </Link>
            </div>
          )}
        </section>

        <section aria-labelledby="care-timeline-title" className="pt-7 sm:pt-8">
          <h2 id="care-timeline-title" className="text-xl font-semibold tracking-[-0.02em] text-[#20313a]">Your care timeline</h2>
          <p className="mt-1 text-sm text-[#68777d]">What’s coming up.</p>

          {appointmentsError ? (
            <p role="alert" className="mt-6 border-l-2 border-[#c43c43] bg-white px-4 py-3 text-sm text-red-800">{appointmentsError}</p>
          ) : upcoming.length ? (
            <ol className="relative mt-7 grid gap-7 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-[#dde5e3] sm:gap-8">
              {upcoming.map((appointment) => {
                const start = new Date(appointment.startTime);
                const days = daysUntil(appointment.startTime, today);
                const isToday = days === 0;
                return (
                  <li key={appointment.id} className="relative grid grid-cols-[34px_52px_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[34px_62px_minmax(0,1fr)] sm:gap-4">
                    <span aria-hidden="true" className={`relative z-[1] mt-2 size-[22px] rounded-full border-2 border-[#f7f8f7] ${isToday ? "bg-[#c43c43]" : "bg-[#258f8c]"}`} />
                    <time dateTime={appointment.startTime} className="pt-1 text-[#20313a]">
                      <span className="block text-[15px] font-semibold tabular-nums">{dayNumber.format(start)}</span>
                      <span className="mt-1 block text-[10px] font-semibold uppercase text-[#68777d]">{monthName.format(start)}</span>
                    </time>
                    <div className="min-w-0 pb-1">
                      <p className={`text-[10px] font-semibold ${isToday ? "text-[#b4232c]" : "text-[#258f8c]"}`}>{relativeDay(days)}</p>
                      <h3 className="mt-1 text-[15px] font-medium text-[#20313a] sm:text-base">
                        {appointment.medicalSpecialtyName} · Dr. {appointment.doctorFirstName} {appointment.doctorLastName}
                      </h3>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#68777d]">
                        <time dateTime={appointment.startTime}>{hospitalTime(appointment.startTime)}</time>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1"><MapPin aria-hidden="true" size={13} /> MHS Central Clinic</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="mt-6 text-sm text-[#68777d]">You don’t have any upcoming appointments scheduled.</p>
          )}
        </section>
      </div>
    </div>
  );
}
