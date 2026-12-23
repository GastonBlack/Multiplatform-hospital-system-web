import Link from "next/link";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { readScheduling } from "@/app/components/scheduling-read.server";
import { schedulingField } from "@/app/components/scheduling-styles";
import { getBookingCalendar, listBookingDoctors, listBookingSlots, listSpecialties } from "@/features/scheduling/api.server";
import { requirePatient } from "@/lib/auth/guards.server";
import { bookingWindow, isHospitalDate } from "@/lib/hospital-time";
import { BookingCalendar } from "./booking-calendar";
import { BookingSlots } from "./booking-slots";

const path = "/appointments/book";
const primary = "w-fit rounded-lg bg-[#479e9a] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#287a77]";

export default async function BookAppointmentPage({ searchParams }: {
  searchParams: Promise<{ medicalSpecialtyId?: string; doctorId?: string; month?: string; date?: string }>;
}) {
  await requirePatient();
  const query = await searchParams;
  const { today, lastDate } = bookingWindow();
  const requestedDate = isHospitalDate(query.date) && query.date >= today && query.date <= lastDate ? query.date : undefined;
  const specialties = await readScheduling(listSpecialties, path);
  const specialty = specialties.data?.find(({ id }) => id === query.medicalSpecialtyId);
  const doctors = specialty ? await readScheduling(() => listBookingDoctors(specialty.id), path) : undefined;
  const preferred = doctors?.data?.find(({ doctorId }) => doctorId === query.doctorId);
  const hasInvalidDoctor = !!query.doctorId && !preferred;
  const date = hasInvalidDoctor ? undefined : requestedDate;
  const requestedMonth = typeof query.month === "string" && isHospitalDate(query.month + "-01")
    ? query.month : today.slice(0, 7);
  const month = date?.slice(0, 7) ?? [today.slice(0, 7), requestedMonth, lastDate.slice(0, 7)].sort()[1];
  const showDates = !!specialty && !!doctors?.data?.length && !hasInvalidDoctor && (!!query.month || !!query.date);
  function calendarHref(nextMonth: string, selectedDate?: string) {
    const params = new URLSearchParams({ medicalSpecialtyId: specialty?.id ?? "", month: nextMonth });
    if (preferred) params.set("doctorId", preferred.doctorId);
    if (selectedDate) params.set("date", selectedDate);
    return path + "?" + params;
  }
  const [availability, times] = await Promise.all([
    specialty && showDates
      ? readScheduling(() => getBookingCalendar(specialty.id, month, preferred?.doctorId), path)
      : undefined,
    specialty && date && showDates
      ? readScheduling(() => listBookingSlots(specialty.id, date, preferred?.doctorId), path)
      : undefined,
  ]);
  const step = showDates ? (date ? 3 : 2) : 1;
  const backHref = step === 3 ? calendarHref(month) : specialty && step === 2
    ? path + "?" + new URLSearchParams({ medicalSpecialtyId: specialty.id, doctorId: preferred?.doctorId ?? "" })
    : "/appointments";

  return (
    <div className="mx-auto max-w-3xl py-8">
      <section className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="bg-[#479e9a] px-5 py-5 text-white sm:px-8">
          <div className="flex items-center gap-4">
            <Link href={backHref} prefetch={false} aria-label="Back" className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-[#479e9a] hover:bg-slate-100"><ArrowLeft size={19} /></Link>
            <div>
              <h1 className="text-xl font-bold sm:text-2xl">Book an appointment</h1>
              <p className="mt-1 text-sm text-[#d9f0ee] group-has-[[data-booking-review]]:hidden">Step {step} of 4 · {step === 1 ? "Choose a specialty" : step === 2 ? "Choose a date" : "Choose a time"}</p>
              <p className="mt-1 hidden text-sm text-[#d9f0ee] group-has-[[data-booking-review]]:block">Step 4 of 4 · Confirm booking</p>
            </div>
          </div>
        </header>
        <div className="grid grid-cols-4 gap-1 bg-[#d9f0ee]" aria-hidden="true">
          {[1, 2, 3].map((number) => <span key={number} className={`h-1 ${number <= step ? "bg-[#479e9a]" : ""}`} />)}
          <span className="h-1 group-has-[[data-booking-review]]:bg-[#479e9a]" />
        </div>
        <div className="grid gap-5 p-5 sm:p-8">
          {specialties.error && <p role="alert" className="text-red-700">{specialties.error}</p>}
          {specialties.data?.length === 0 && <p>No specialties are available for booking.</p>}
          {step === 1 && !!specialties.data?.length && (
            <form key={`specialty-${specialty?.id ?? "catalog"}`} action={path} className="grid gap-3">
              <label className="grid gap-1 text-sm font-medium">Specialty
                <select name="medicalSpecialtyId" className={schedulingField} required defaultValue={specialty?.id ?? ""}>
                  <option value="">Choose a specialty</option>
                  {specialties.data.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
              <button className={primary}>{specialty ? "Change specialty" : "Continue"}</button>
            </form>
          )}
          {doctors?.error && <p role="alert" className="text-red-700">{doctors.error}</p>}
          {hasInvalidDoctor && specialty && doctors?.data && <p role="alert" className="text-red-700">That doctor is no longer available for this specialty. Choose another doctor or select Any doctor.</p>}
          {doctors?.data?.length === 0 && <p>No doctors are available for this specialty.</p>}
          {step === 1 && specialty && !!doctors?.data?.length && (
            <form key={`doctor-${specialty.id}`} action={path} className="grid gap-3 border-t border-slate-200 pt-5">
              <input type="hidden" name="medicalSpecialtyId" value={specialty.id} />
              <input type="hidden" name="month" value={today.slice(0, 7)} />
              <label className="grid gap-1 text-sm font-medium">Doctor (optional)
                <select name="doctorId" className={schedulingField} defaultValue={preferred?.doctorId ?? ""}>
                  <option value="">Any doctor</option>
                  {doctors.data.map(({ doctorId, firstName, lastName }) => <option key={doctorId} value={doctorId}>{firstName} {lastName}</option>)}
                </select>
              </label>
              <button className={primary}>Choose a date</button>
            </form>
          )}
          {step > 1 && specialty && (
            <div className="flex gap-3 rounded-xl bg-[#edf7f6] p-4 text-sm text-[#243754]">
              <CalendarDays size={20} className="shrink-0" aria-hidden />
              <div>
                <p className="font-semibold">{specialty.name}{preferred ? " · " + preferred.firstName + " " + preferred.lastName : ""}</p>
                <p>{date ? new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "UTC" }).format(new Date(date + "T00:00:00Z")) : "Select an available day."}</p>
              </div>
            </div>
          )}
          {availability?.error && <p role="alert" className="text-red-700">{availability.error}</p>}
          {step === 2 && availability?.data && <BookingCalendar month={month} today={today} lastDate={lastDate} available={new Set(availability.data.availableDates)} href={calendarHref} />}
          {times?.error && <p role="alert" className="text-red-700">{times.error}</p>}
          {times?.data && specialty && date && (
            <BookingSlots key={specialty.id + date + (preferred?.doctorId ?? "")} specialtyId={specialty.id} specialtyName={specialty.name} date={date} doctorId={preferred?.doctorId} groups={times.data} />
          )}
        </div>
      </section>
    </div>
  );
}
