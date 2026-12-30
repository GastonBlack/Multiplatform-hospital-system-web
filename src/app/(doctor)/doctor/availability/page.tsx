import { readScheduling } from "@/app/components/scheduling-read.server";
import { SchedulingForm } from "@/app/components/scheduling-form";
import { schedulingField } from "@/app/components/scheduling-styles";
import { getAgenda, listAvailability } from "@/features/scheduling/api.server";
import type { Availability, DoctorAppointment, Slot } from "@/features/scheduling/types";
import { requireDoctor } from "@/lib/auth/guards.server";
import { byStartTime, hospitalDate, hospitalTime, hospitalZone, isHospitalDate } from "@/lib/hospital-time";
import { saveAvailability } from "../agenda/actions";
import { RemovePeriod } from "../agenda/remove-period";

export const metadata = { title: "Availability" };

const shortDate = new Intl.DateTimeFormat("en", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: hospitalZone,
});

const appointmentStatusStyles: Record<DoctorAppointment["status"], string> = {
  Scheduled: "bg-[#e8f4f2] text-[#176b6a]",
  Completed: "bg-[#f1f5f4] text-[#68777d]",
  Cancelled: "bg-[#fdf0f0] text-[#b4232c]",
};

function range(slot: Slot) {
  return `${hospitalTime(slot.startTime)}-${hospitalTime(slot.endTime)}`;
}

function dateValue(date: string) {
  return new Date(`${date}T12:00:00Z`);
}

function nextHospitalDate(date: string) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + 1);
  return value.toISOString().slice(0, 10);
}

function PeriodForm({ date, period }: { date: string; period?: Availability }) {
  return (
    <SchedulingForm action={saveAvailability.bind(null, date, period?.id ?? null)} label={period ? "Save changes" : "Add period"}>
      <label className="grid gap-1 text-sm">Start time
        <input className={schedulingField} type="time" name="startTime" min="09:00" max="18:00" required defaultValue={period ? hospitalTime(period.startTime) : undefined} />
      </label>
      <label className="grid gap-1 text-sm">End time
        <input className={schedulingField} type="time" name="endTime" min="09:00" max="18:00" required defaultValue={period ? hospitalTime(period.endTime) : undefined} />
      </label>
    </SchedulingForm>
  );
}

export default async function AvailabilityPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { token } = await requireDoctor();
  const query = await searchParams;
  const today = hospitalDate();
  const date = isHospitalDate(query.date) ? query.date : nextHospitalDate(today);
  const path = "/doctor/availability?date=" + date;
  const [agenda, availability] = await Promise.all([
    readScheduling(() => getAgenda(token, date), path),
    readScheduling(() => listAvailability(token, date), path),
  ]);
  const appointments = agenda.data?.appointments.slice().sort(byStartTime) ?? [];

  return (
    <div className="px-6 pb-16 pt-8 sm:px-9 lg:px-[50px]">
      <div className="mx-auto grid max-w-[1090px] gap-6">
        <header>
          <h1 className="text-[30px] font-semibold tracking-[-0.035em] text-[#20313a] sm:text-[32px]">Availability</h1>
          <p className="mt-1 text-[15px] text-[#68777d]">Review appointments on another day and manage booking periods.</p>
        </header>

        <section aria-labelledby="availability-day-title" className="rounded-[14px] border border-[#dde5e3] bg-white p-4 sm:p-5">
          <h2 id="availability-day-title" className="text-[17px] font-semibold text-[#20313a] sm:text-[18px]">Appointments for a selected day</h2>
          <p className="mt-1 text-xs text-[#68777d]">Choose a date to review that day&apos;s schedule.</p>
          <form action="/doctor/availability" className="mt-4 flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-xs font-medium text-[#68777d]">
              Date
              <input type="date" name="date" defaultValue={date} required className={schedulingField} />
            </label>
            <button className="min-h-10 rounded-md bg-[#258f8c] px-4 text-sm font-semibold text-white hover:bg-[#176b6a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b6a]">
              Show day
            </button>
          </form>

          {agenda.error ? (
            <p role="alert" className="mt-4 border-l-2 border-[#b4232c] bg-[#fdf0f0] px-3 py-3 text-sm text-[#b4232c]">{agenda.error}</p>
          ) : agenda.data ? (
            <>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#68777d]">Appointments - {shortDate.format(dateValue(date))}</p>
              {appointments.length ? (
                <ul className="mt-2 grid gap-2">
                  {appointments.map((appointment) => (
                    <li key={appointment.id} className="grid grid-cols-[minmax(0,112px)_minmax(0,1fr)_auto] items-center gap-3 rounded-[10px] border border-[#dde5e3] bg-white px-3 py-3">
                      <span className="text-xs font-semibold text-[#176b6a]">{range(appointment)}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-[#20313a]">{appointment.patientFirstName} {appointment.patientLastName}</span>
                        <span className="mt-1 block truncate text-[11px] text-[#68777d]">{appointment.medicalSpecialtyName}</span>
                      </span>
                      <span className={`rounded-full px-2 py-1 text-center text-[10px] font-semibold ${appointmentStatusStyles[appointment.status]}`}>
                        {appointment.status}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-lg bg-[#f7f8f7] px-4 py-4 text-sm text-[#68777d]">No appointments scheduled for this day.</p>
              )}
            </>
          ) : null}

          {availability.error && <p role="alert" className="mt-4 border-l-2 border-[#b4232c] bg-[#fdf0f0] px-3 py-3 text-sm text-[#b4232c]">{availability.error}</p>}
          <details className="mt-4 border-t border-[#dde5e3]">
            <summary className="flex min-h-[76px] cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-[15px] font-semibold text-[#20313a]">Availability periods</span>
                <span className="mt-1 block text-xs text-[#68777d]">Manage the periods available for booking</span>
              </span>
              <span className="shrink-0 text-xs font-semibold text-[#176b6a]">Manage</span>
            </summary>
            <div className="grid gap-4 border-t border-[#dde5e3] py-4">
              {availability.data?.length === 0 && <p className="text-sm text-[#68777d]">No availability periods for this day.</p>}
              {availability.data?.slice().sort(byStartTime).map((period) => (
                <div key={period.id} className="grid justify-items-start gap-2 border-t border-[#dde5e3] pt-3">
                  <PeriodForm key={period.startTime + period.endTime} date={date} period={period} />
                  <RemovePeriod date={date} id={period.id} range={range(period)} />
                </div>
              ))}
              <div className="border-t border-[#dde5e3] pt-3"><PeriodForm key={date} date={date} /></div>
            </div>
          </details>
        </section>
      </div>
    </div>
  );
}
