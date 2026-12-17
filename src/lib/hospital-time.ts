export const hospitalZone = "America/Montevideo";

export function hospitalDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: hospitalZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value;
  return [part("year"), part("month"), part("day")].join("-");
}

export function isHospitalDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value && !value.startsWith("0000");
}

export function bookingWindow(now = new Date()) {
  const today = hospitalDate(now);
  const [year, month, day] = today.split("-").map(Number);
  // Work on the hospital calendar date using UTC fields to avoid host time zone drift.
  const lastDayOfTargetMonth = new Date(Date.UTC(year, month + 6, 0)).getUTCDate();
  const lastDate = new Date(Date.UTC(year, month + 5, Math.min(day, lastDayOfTargetMonth)));
  return { today, lastDate: lastDate.toISOString().slice(0, 10) };
}

export function hospitalTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: hospitalZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(new Date(value));
}

export function hospitalTimestamp(date: string, time: string) {
  if (!isHospitalDate(date) || !/^(?:09|1[0-7]):[0-5]\d$|^18:00$/.test(time)) return null;
  // Business hours are safely away from Montevideo's overnight offset transitions.
  const offset = new Intl.DateTimeFormat("en", {
    timeZone: hospitalZone, timeZoneName: "longOffset",
  }).formatToParts(new Date(date + "T15:00:00Z")).find(({ type }) => type === "timeZoneName")?.value;
  const timestamp = date + "T" + time + ":00" + (offset?.slice(3) || "+00:00");
  return hospitalTime(timestamp) === time ? timestamp : null;
}

export function byStartTime(a: { startTime: string }, b: { startTime: string }) {
  return Date.parse(a.startTime) - Date.parse(b.startTime);
}
