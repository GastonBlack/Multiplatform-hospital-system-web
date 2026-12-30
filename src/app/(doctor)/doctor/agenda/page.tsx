import { readScheduling } from "@/app/components/scheduling-read.server";
import { getAgenda } from "@/features/scheduling/api.server";
import { requireDoctor } from "@/lib/auth/guards.server";
import { byStartTime, hospitalDate, hospitalZone } from "@/lib/hospital-time";
import { DoctorAppointmentsView } from "../components/doctor-agenda-view";

export const metadata = { title: "Doctor agenda" };

const longDate = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: hospitalZone,
});

export default async function AgendaPage() {
  const { token } = await requireDoctor();
  const today = hospitalDate();
  const agenda = await readScheduling(() => getAgenda(token, today), "/doctor/agenda");
  const appointments = agenda.data?.appointments.slice().sort(byStartTime) ?? [];
  const todayLabel = longDate.format(new Date(`${today}T12:00:00Z`));

  return (
    <div className="px-6 pb-16 pt-8 sm:px-9 lg:px-[50px]">
      <div className="mx-auto grid max-w-[1090px] gap-6">
        <header>
          <h1 className="text-[30px] font-semibold tracking-[-0.035em] text-[#20313a] sm:text-[32px]">Doctor agenda</h1>
          <p className="mt-1 text-[15px] text-[#68777d]">Your appointments and availability at a glance.</p>
          <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#258f8c]">Today: {todayLabel}</p>
        </header>
        <DoctorAppointmentsView appointments={appointments} error={agenda.error} todayLabel={todayLabel} />
      </div>
    </div>
  );
}
