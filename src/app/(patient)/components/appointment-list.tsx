"use client";

import { useMemo, useState } from "react";
import type { PatientAppointment } from "@/features/scheduling/types";
import { byStartTime, hospitalDate, hospitalTime, hospitalZone } from "@/lib/hospital-time";

const dayNumber = new Intl.DateTimeFormat("en", { day: "numeric", timeZone: hospitalZone });
const monthName = new Intl.DateTimeFormat("en", { month: "short", timeZone: hospitalZone });

const statusStyles: Record<PatientAppointment["status"], string> = {
  Scheduled: "bg-[#e8f4f2] text-[#176b6a]",
  Cancelled: "bg-[#fdf0f0] text-[#b4232c]",
  Completed: "bg-[#eef1f0] text-[#68777d]",
};

export function AppointmentList({ appointments, error }: {
  appointments: PatientAppointment[];
  error?: string;
}) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [specialtyId, setSpecialtyId] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);

  const doctors = useMemo(() => {
    const unique = new Map(appointments.map((appointment) => [
      appointment.doctorId,
      `${appointment.doctorFirstName} ${appointment.doctorLastName}`,
    ]));
    return [...unique].sort((a, b) => a[1].localeCompare(b[1]));
  }, [appointments]);

  const specialties = useMemo(() => {
    const unique = new Map(appointments.map((appointment) => [
      appointment.medicalSpecialtyId,
      appointment.medicalSpecialtyName,
    ]));
    return [...unique].sort((a, b) => a[1].localeCompare(b[1]));
  }, [appointments]);

  const filteredAppointments = useMemo(() => appointments
    .filter((appointment) => {
      if (!showCompleted && appointment.status === "Completed") return false;
      if (doctorId && appointment.doctorId !== doctorId) return false;
      if (specialtyId && appointment.medicalSpecialtyId !== specialtyId) return false;
      const date = hospitalDate(new Date(appointment.startTime));
      if (dateFrom && date < dateFrom) return false;
      if (dateTo && date > dateTo) return false;
      return true;
    })
    .slice()
    .sort(byStartTime), [appointments, dateFrom, dateTo, doctorId, showCompleted, specialtyId]);

  function clearFilters() {
    setDateFrom("");
    setDateTo("");
    setDoctorId("");
    setSpecialtyId("");
    setShowCompleted(false);
  }

  return (
    <div className="px-6 pb-16 pt-8 sm:px-9 lg:px-[50px]">
      <div className="max-w-[1090px]">
        <header>
          <h1 className="text-[30px] font-semibold tracking-[-0.035em] text-[#20313a] sm:text-[32px]">My appointments</h1>
          <p className="mt-1 text-[15px] text-[#68777d]">Review and manage your visits in one place.</p>
        </header>

        <section aria-label="Appointment filters" className="mt-14">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.2fr_1.2fr_auto] lg:items-end lg:gap-5">
            <label className="grid gap-2 text-[11px] font-medium text-[#68777d]">
              <span>FROM</span>
              <input type="date" value={dateFrom} max={dateTo || undefined} onChange={(event) => setDateFrom(event.target.value)} className="min-h-[42px] w-full rounded-md border border-[#dde5e3] bg-white px-3 text-[13px] text-[#20313a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#258f8c]" />
            </label>
            <label className="grid gap-2 text-[11px] font-medium text-[#68777d]">
              <span>TO</span>
              <input type="date" value={dateTo} min={dateFrom || undefined} onChange={(event) => setDateTo(event.target.value)} className="min-h-[42px] w-full rounded-md border border-[#dde5e3] bg-white px-3 text-[13px] text-[#20313a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#258f8c]" />
            </label>
            <label className="grid gap-2 text-[11px] font-medium text-[#68777d]">
              <span>DOCTOR</span>
              <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} className="min-h-[42px] w-full rounded-md border border-[#dde5e3] bg-white px-3 text-[13px] text-[#20313a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#258f8c]">
                <option value="">All doctors</option>
                {doctors.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-[11px] font-medium text-[#68777d]">
              <span>SPECIALTY</span>
              <select value={specialtyId} onChange={(event) => setSpecialtyId(event.target.value)} className="min-h-[42px] w-full rounded-md border border-[#dde5e3] bg-white px-3 text-[13px] text-[#20313a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#258f8c]">
                <option value="">All specialties</option>
                {specialties.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <button type="button" onClick={clearFilters} className="min-h-[42px] justify-self-start text-[13px] font-semibold text-[#176b6a] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#258f8c] lg:justify-self-end">
              Clear filters
            </button>
          </div>

          <label className="mt-4 inline-flex min-h-6 cursor-pointer items-center gap-3 text-sm text-[#20313a]">
            <input type="checkbox" checked={showCompleted} onChange={(event) => setShowCompleted(event.target.checked)} className="size-5 accent-[#258f8c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#258f8c]" />
            Show completed appointments
          </label>
        </section>

        <section aria-labelledby="appointments-heading" className="mt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="appointments-heading" className="text-2xl font-semibold tracking-[-0.02em] text-[#20313a]">Appointments</h2>
            <p className="text-sm font-medium text-[#68777d]">Soonest first</p>
          </div>

          {error ? (
            <p role="alert" className="border-t border-[#dde5e3] py-6 text-sm text-red-700">{error}</p>
          ) : filteredAppointments.length ? (
            <div className="overflow-x-auto border-t border-[#dde5e3]">
              <table className="w-full min-w-[960px] table-fixed border-collapse text-left">
                <colgroup>
                  <col className="w-[10%]" />
                  <col className="w-[34%]" />
                  <col className="w-[22%]" />
                  <col className="w-[14%]" />
                  <col className="w-[20%]" />
                </colgroup>
                <thead className="border-b border-[#dde5e3] text-xs font-semibold tracking-[0.04em] text-[#68777d]">
                  <tr>
                    <th scope="col" aria-sort="ascending" className="py-3 text-center">DATE</th>
                    <th scope="col" className="py-3 text-center">VISIT</th>
                    <th scope="col" className="py-3 text-center">DOCTOR</th>
                    <th scope="col" className="py-3 text-center">STATUS</th>
                    <th scope="col" className="py-3 text-center">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAppointments.map((appointment) => {
                    const start = new Date(appointment.startTime);
                    return (
                      <tr key={appointment.id} className="border-b border-[#dde5e3]">
                        <td className="py-4 align-middle text-center text-[#20313a]">
                          <time dateTime={appointment.startTime} className="block text-[22px] font-semibold leading-7 tabular-nums">{dayNumber.format(start)}</time>
                          <span className="mt-1 block text-xs font-semibold uppercase text-[#68777d]">{monthName.format(start)}</span>
                        </td>
                        <td className="py-4 align-middle text-center">
                          <p className="text-base font-semibold text-[#20313a]">{appointment.medicalSpecialtyName}</p>
                          <p className="mt-1 text-sm text-[#68777d]">{hospitalTime(appointment.startTime)}</p>
                        </td>
                        <td className="py-4 align-middle text-center text-sm text-base text-[#20313a]">Dr. {appointment.doctorFirstName} {appointment.doctorLastName}</td>
                        <td className="py-4 align-middle text-center">
                          <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[appointment.status]}`}>{appointment.status}</span>
                        </td>
                        <td className="py-4 align-middle text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button type="button" disabled aria-label={`Reschedule ${appointment.medicalSpecialtyName} appointment`} className="min-h-9 rounded-md bg-[#258f8c] px-3 text-xs font-semibold text-white opacity-60 disabled:cursor-not-allowed">
                              Reschedule
                            </button>
                            <button type="button" disabled aria-label={`Cancel ${appointment.medicalSpecialtyName} appointment`} className="min-h-9 rounded-md bg-[#b4232c] px-3 text-xs font-semibold text-white opacity-60 disabled:cursor-not-allowed">
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="border-t border-[#dde5e3] py-7 text-sm text-[#68777d]">
              {appointments.length ? "No appointments match these filters." : "You don’t have any appointments yet."}
            </p>
          )}
          <p className="mt-8 text-xs text-[#68777d]">Completed appointments are hidden by default.</p>
        </section>
      </div>
    </div>
  );
}
