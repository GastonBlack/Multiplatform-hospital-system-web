"use client";

import { useState } from "react";
import type { DoctorAppointment } from "@/features/scheduling/types";
import { hospitalTime } from "@/lib/hospital-time";

const statusStyles: Record<DoctorAppointment["status"], string> = {
  Scheduled: "bg-[#e8f4f2] text-[#176b6a]",
  Completed: "bg-[#f1f5f4] text-[#68777d]",
  Cancelled: "bg-[#fdf0f0] text-[#b4232c]",
};

function appointmentRange(appointment: DoctorAppointment) {
  return `${hospitalTime(appointment.startTime)}–${hospitalTime(appointment.endTime)}`;
}

export function DoctorAppointmentsView({
  appointments,
  error,
  todayLabel,
}: {
  appointments: DoctorAppointment[];
  error?: string;
  todayLabel: string;
}) {
  const [selectedId, setSelectedId] = useState(appointments[0]?.id);
  const selected = appointments.find((appointment) => appointment.id === selectedId);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,2.08fr)_minmax(280px,1fr)]">
      <section aria-labelledby="today-appointments-title" className="rounded-[14px] border border-[#dde5e3] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="today-appointments-title" className="text-[17px] font-semibold text-[#20313a] sm:text-[19px]">
            Today's appointments
          </h2>
          <span className="rounded-full bg-[#e8f4f2] px-3 py-1 text-[11px] font-semibold text-[#176b6a]">
            {appointments.length} {appointments.length === 1 ? "appointment" : "appointments"}
          </span>
        </div>
        <p className="mt-2 text-xs text-[#68777d]">{todayLabel}</p>
        <p className="mt-2 text-xs text-[#68777d]">Select an appointment to review the visit details.</p>

        {error ? (
          <p role="alert" className="mt-4 rounded-md border-l-2 border-[#b4232c] bg-[#fdf0f0] px-3 py-3 text-sm text-[#b4232c]">{error}</p>
        ) : appointments.length ? (
          <ul className="mt-4 grid gap-2">
            {appointments.map((appointment) => {
              const active = appointment.id === selectedId;
              return (
                <li key={appointment.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(appointment.id)}
                    className={`grid min-h-[68px] w-full grid-cols-[minmax(0,112px)_minmax(0,1fr)_auto] items-center gap-2 rounded-[10px] border px-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#258f8c] sm:gap-3 ${active ? "border-[#bde4e1] bg-[#f1f8f7]" : "border-[#dde5e3] bg-white hover:bg-[#f8fcfb]"}`}
                  >
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-[#176b6a] sm:text-[13px]">{appointmentRange(appointment)}</span>
                      <span className="mt-1 block text-[10px] text-[#68777d]">Visit time</span>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold text-[#20313a] sm:text-sm">
                        {appointment.patientFirstName} {appointment.patientLastName}
                      </span>
                      <span className="mt-1 block truncate text-[11px] text-[#68777d]">{appointment.medicalSpecialtyName}</span>
                    </span>
                    <span className={`rounded-full px-2 py-1 text-center text-[10px] font-semibold ${statusStyles[appointment.status]}`}>
                      {appointment.status}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-5 rounded-lg bg-[#f7f8f7] px-4 py-5 text-sm text-[#68777d]">No appointments scheduled for today.</p>
        )}
      </section>

      <section aria-labelledby="appointment-details-title" aria-live="polite" className="rounded-[14px] border border-[#dde5e3] bg-white p-5 sm:p-6">
        <h2 id="appointment-details-title" className="text-base font-semibold text-[#20313a]">Appointment details</h2>
        {selected ? (
          <>
            <p className="mt-4 text-[10px] font-semibold tracking-[0.06em] text-[#258f8c]">SELECTED APPOINTMENT</p>
            <h3 className="mt-2 text-xl font-semibold text-[#20313a]">
              {selected.patientFirstName} {selected.patientLastName}
            </h3>
            <p className="mt-1 text-[11px] text-[#68777d]">Patient</p>
            <dl className="mt-5 grid gap-4 border-t border-[#dde5e3] pt-4">
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.04em] text-[#68777d]">SPECIALTY</dt>
                <dd className="mt-1 text-sm font-semibold text-[#20313a]">{selected.medicalSpecialtyName}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.04em] text-[#68777d]">DATE &amp; TIME</dt>
                <dd className="mt-1 text-sm font-semibold text-[#20313a]">
                  <time dateTime={selected.startTime}>{appointmentRange(selected)}</time>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.04em] text-[#68777d]">STATUS</dt>
                <dd className={`mt-2 inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${statusStyles[selected.status]}`}>
                  {selected.status}
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="mt-4 text-sm text-[#68777d]">
            {error ? "Appointment details are unavailable." : "Select an appointment to review its details."}
          </p>
        )}
      </section>
    </div>
  );
}
