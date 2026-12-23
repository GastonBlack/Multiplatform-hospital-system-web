import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function BookingCalendar({ month, today, lastDate, available, href }: {
  month: string;
  today: string;
  lastDate: string;
  available: Set<string>;
  href: (month: string, date?: string) => string;
}) {
  const first = new Date(month + "-01T00:00:00Z");
  const display = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });
  const fullDate = new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "UTC" });
  function adjacent(offset: number) {
    const date = new Date(first);
    date.setUTCMonth(date.getUTCMonth() + offset);
    return date.toISOString().slice(0, 7);
  }
  const previous = adjacent(-1);
  const next = adjacent(1);
  const lastDay = new Date(first);
  lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0);
  return (
    <section className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
      <header className="mb-3 flex items-center justify-between">
        {previous >= today.slice(0, 7) ? (
          <Link href={href(previous)} prefetch={false} aria-label="Previous month" className="grid size-10 place-items-center rounded-full hover:bg-slate-100"><ChevronLeft size={19} /></Link>
        ) : <span className="size-10" />}
        <h2 className="font-semibold text-slate-900">{display.format(first)}</h2>
        {next <= lastDate.slice(0, 7) ? (
          <Link href={href(next)} prefetch={false} aria-label="Next month" className="grid size-10 place-items-center rounded-full hover:bg-slate-100"><ChevronRight size={19} /></Link>
        ) : <span className="size-10" />}
      </header>
      <div className="grid grid-cols-7 place-items-center gap-y-1 text-sm">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day} className="pb-2 text-xs font-medium text-slate-600">{day}</span>)}
        {Array.from({ length: first.getUTCDay() }, (_, index) => <span key={index} aria-hidden="true" />)}
        {Array.from({ length: lastDay.getUTCDate() }, (_, index) => {
          const day = index + 1;
          const date = month + "-" + String(day).padStart(2, "0");
          const label = fullDate.format(new Date(date + "T00:00:00Z"));
          const inWindow = date >= today && date <= lastDate;
          return inWindow && available.has(date) ? (
            <Link key={date} href={href(month, date)} prefetch={false} aria-label={label + ", available"} className="grid size-8 place-items-center rounded-full bg-emerald-100 font-semibold text-emerald-900 underline decoration-emerald-600 underline-offset-2 hover:bg-emerald-200 focus-visible:outline-2 focus-visible:outline-emerald-800 sm:size-9">{day}</Link>
          ) : (
            <span key={date} aria-label={label + (inWindow ? ", unavailable" : ", outside the booking window")} className={`grid size-8 place-items-center rounded-full sm:size-9 ${inWindow ? "bg-red-100 text-red-900" : "text-slate-500"}`}>{day}</span>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-4 border-t border-slate-200 pt-3 text-xs text-slate-700">
        <span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-emerald-600" /> Available</span>
        <span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-red-500" /> Unavailable</span>
      </div>
    </section>
  );
}
