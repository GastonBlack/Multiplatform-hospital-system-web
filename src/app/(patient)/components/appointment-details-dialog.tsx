"use client";

import { useId, useRef } from "react";
import { CalendarDays, Clock3, MapPin, Stethoscope, X } from "lucide-react";
import type { PatientAppointment } from "@/features/scheduling/types";
import { hospitalTime, hospitalZone } from "@/lib/hospital-time";

const appointmentDate = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: hospitalZone,
});

export function AppointmentDetailsDialog({ appointment }: { appointment: PatientAppointment }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const start = new Date(appointment.startTime);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="rounded-sm text-sm font-semibold text-[#176b6a] underline decoration-transparent underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#258f8c]"
      >
        View appointment details
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="m-auto w-[calc(100%_-_2rem)] max-w-lg rounded-xl border border-[#dde5e3] bg-white p-0 text-[#20313a] shadow-[0_12px_40px_rgba(0,0,0,0.18)] backdrop:bg-black/35"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#dde5e3] px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase text-[#258f8c]">Appointment details</p>
            <h2 id={titleId} className="mt-2 text-xl font-semibold">{appointment.medicalSpecialtyName}</h2>
          </div>
          <button type="button" aria-label="Close appointment details" onClick={() => dialog.current?.close()} className="grid size-8 shrink-0 place-items-center rounded-md text-[#68777d] hover:bg-[#f1f5f4] focus-visible:outline-2 focus-visible:outline-[#258f8c]">
            <X aria-hidden="true" size={18} />
          </button>
        </header>
        <dl className="grid gap-5 px-6 py-6 text-sm">
          <div className="flex items-start gap-3">
            <CalendarDays aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-[#258f8c]" />
            <div>
              <dt className="text-xs text-[#68777d]">Date</dt>
              <dd className="mt-1 font-medium">{appointmentDate.format(start)}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock3 aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-[#258f8c]" />
            <div>
              <dt className="text-xs text-[#68777d]">Time</dt>
              <dd className="mt-1 font-medium"><time dateTime={appointment.startTime}>{hospitalTime(appointment.startTime)}</time></dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Stethoscope aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-[#258f8c]" />
            <div>
              <dt className="text-xs text-[#68777d]">Doctor</dt>
              <dd className="mt-1 font-medium">Dr. {appointment.doctorFirstName} {appointment.doctorLastName}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-[#258f8c]" />
            <div>
              <dt className="text-xs text-[#68777d]">Location</dt>
              <dd className="mt-1 font-medium">MHS Central Clinic</dd>
            </div>
          </div>
        </dl>
        <footer className="flex justify-end border-t border-[#dde5e3] px-6 py-4">
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-10 rounded-md bg-[#258f8c] px-5 text-sm font-semibold text-white hover:bg-[#176b6a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b6a]">
            Close
          </button>
        </footer>
      </dialog>
    </>
  );
}
