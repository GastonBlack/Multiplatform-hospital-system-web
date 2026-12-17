import { HospitalDateForm } from "@/app/components/hospital-date-form";
import { SchedulingForm } from "@/app/components/scheduling-form";
import { schedulingField, schedulingPanel } from "@/app/components/scheduling-styles";
import { readScheduling } from "@/app/components/scheduling-read.server";
import { getAgenda, listAvailability } from "@/features/scheduling/api.server";
import type { Availability, Slot } from "@/features/scheduling/types";
import { requireDoctor } from "@/lib/auth/guards.server";
import { byStartTime, hospitalDate, hospitalTime, isHospitalDate } from "@/lib/hospital-time";
import { saveAvailability } from "./actions";
import { RemovePeriod } from "./remove-period";

function range(slot: Slot) {
  return hospitalTime(slot.startTime) + " – " + hospitalTime(slot.endTime);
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

export default async function AgendaPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { token } = await requireDoctor();
  const query = await searchParams;
  const date = isHospitalDate(query.date) ? query.date : hospitalDate();
  const path = "/doctor/agenda?date=" + date;
  const [agenda, availability] = await Promise.all([
    readScheduling(() => getAgenda(token, date), path),
    readScheduling(() => listAvailability(token, date), path),
  ]);
  const entries = [
    ...(agenda.data?.appointments ?? []).map((appointment) => ({ appointment, startTime: appointment.startTime })),
    ...(agenda.data?.freeSlots ?? []).map((slot) => ({ slot, startTime: slot.startTime })),
  ].sort(byStartTime);

  return (
    <div className="grid max-w-3xl gap-4 py-8">
      <h1 className="text-2xl font-bold">Doctor agenda</h1>
      <p className="text-sm text-slate-600">Times shown in America/Montevideo.</p>
      <HospitalDateForm key={date} path="/doctor/agenda" date={date} />
      <section className={schedulingPanel}>
        <h2 className="font-semibold">Daily schedule</h2>
        {agenda.error && <p role="alert" className="text-red-700">{agenda.error}</p>}
        {agenda.data && !entries.length && <p>No appointments or free slots for this day.</p>}
        <ul className="divide-y divide-slate-200">
          {entries.map((entry) => "appointment" in entry ? (
            <li key={entry.appointment.id} className="py-2">
              <details>
                <summary className="cursor-pointer font-medium">{range(entry.appointment)} · {entry.appointment.medicalSpecialtyName} · {entry.appointment.status}</summary>
                <dl className="mt-2 grid gap-1 text-sm">
                  <div><dt className="inline font-semibold">Patient </dt><dd className="inline">{entry.appointment.patientFirstName} {entry.appointment.patientLastName}</dd></div>
                  <div><dt className="inline font-semibold">Specialty </dt><dd className="inline">{entry.appointment.medicalSpecialtyName}</dd></div>
                  <div><dt className="inline font-semibold">Time </dt><dd className="inline">{range(entry.appointment)}</dd></div>
                  <div><dt className="inline font-semibold">Status </dt><dd className="inline">{entry.appointment.status}</dd></div>
                </dl>
              </details>
            </li>
          ) : <li key={entry.slot.startTime} className="py-2 text-sm">{range(entry.slot)} · Free slot</li>)}
        </ul>
      </section>
      <section className={schedulingPanel}>
        <h2 className="font-semibold">Availability periods</h2>
        {availability.error && <p role="alert" className="text-red-700">{availability.error}</p>}
        {availability.data?.length === 0 && <p>No availability periods for this day.</p>}
        {availability.data?.slice().sort(byStartTime).map((period) => (
          <div key={period.id} className="grid justify-items-start gap-2 border-t border-slate-200 pt-3">
            <PeriodForm key={period.startTime + period.endTime} date={date} period={period} />
            <RemovePeriod date={date} id={period.id} range={range(period)} />
          </div>
        ))}
        <div className="border-t border-slate-200 pt-3"><PeriodForm key={date} date={date} /></div>
      </section>
    </div>
  );
}
