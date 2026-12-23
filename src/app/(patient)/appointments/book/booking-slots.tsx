"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { UserRound } from "lucide-react";
import type { BookingDoctorSlots } from "@/features/scheduling/types";
import { byStartTime, hospitalTime } from "@/lib/hospital-time";
import { accountButtonClass } from "@/app/components/confirm-account-action";
import { schedulingPanel } from "@/app/components/scheduling-styles";
import { reserveAppointment } from "./actions";

export function BookingSlots({ specialtyId, specialtyName, date, doctorId, groups }: {
  specialtyId: string;
  specialtyName: string;
  date: string;
  doctorId?: string;
  groups: BookingDoctorSlots[];
}) {
  const [choice, setChoice] = useState("");
  const [review, setReview] = useState(false);
  const summaryHeading = useRef<HTMLHeadingElement>(null);
  const [selectedDoctorId, selectedStartTime] = choice.split("|");
  const selectedDoctor = groups.find((group) => group.doctorId === selectedDoctorId);
  const selectedSlot = selectedDoctor?.slots.find((slot) => slot.startTime === selectedStartTime && slot.status === "Available");
  const [state, submit, pending] = useActionState(async (previous: Awaited<ReturnType<typeof reserveAppointment>>, form: FormData) => {
    const result = await reserveAppointment(specialtyId, date, doctorId, previous, form);
    if (result.conflictCount) {
      setChoice("");
      setReview(false);
    }
    return result;
  }, {});
  useEffect(() => {
    if (review) summaryHeading.current?.focus();
  }, [review]);
  const appointment = state.appointment;
  if (appointment) {
    return (
      <section className={schedulingPanel} role="status" data-booking-review>
        <h2 className="font-semibold text-emerald-800">Appointment booked</h2>
        <p>{appointment.medicalSpecialtyName} with {appointment.doctorFirstName} {appointment.doctorLastName}</p>
        <p>{date} · {hospitalTime(appointment.startTime)}–{hospitalTime(appointment.endTime)} · {appointment.status}</p>
        <Link className="font-semibold text-[#479e9a] underline" href="/appointments">View my appointments</Link>
      </section>
    );
  }

  const error = state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{state.error}</p>;
  if (review && selectedDoctor && selectedSlot) {
    const formattedDate = new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "UTC" })
      .format(new Date(date + "T00:00:00Z"));
    return (
      <section className={schedulingPanel} data-booking-review>
        <h2 ref={summaryHeading} tabIndex={-1} className="text-lg font-semibold text-[#243754]">Review your appointment</h2>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-600">Specialty</dt><dd className="font-semibold">{specialtyName}</dd></div>
          <div><dt className="text-slate-600">Doctor</dt><dd className="font-semibold">{selectedDoctor.firstName} {selectedDoctor.lastName}</dd></div>
          <div><dt className="text-slate-600">Date</dt><dd className="font-semibold">{formattedDate}</dd></div>
          <div><dt className="text-slate-600">Time (Montevideo)</dt><dd className="font-semibold">{hospitalTime(selectedSlot.startTime)}–{hospitalTime(selectedSlot.endTime)}</dd></div>
        </dl>
        {error}
        <form action={submit} className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-4">
          <input type="hidden" name="slot" value={choice} />
          <button type="button" className={accountButtonClass} disabled={pending} onClick={() => setReview(false)}>Back to times</button>
          <button type="submit" disabled={pending} className="rounded-lg bg-[#479e9a] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#287a77] disabled:opacity-60">{pending ? "Booking…" : "Confirm booking"}</button>
        </form>
      </section>
    );
  }

  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      if (selectedSlot) setReview(true);
    }} className="grid gap-4">
      {error}
      {!groups.length ? <p>No free slots for this day. Choose another date.</p> : (
        <fieldset key={state.conflictCount ?? 0} disabled={pending} className="grid gap-4">
          <legend className="mb-3 text-sm text-slate-600">Appointment times in Montevideo</legend>
          {groups.map((doctor) => (
            <section key={doctor.doctorId} className="rounded-xl border border-slate-200 p-4">
              <h2 className="mb-3 flex items-center gap-2 font-semibold text-[#243754]">
                <UserRound size={17} aria-hidden /> {doctor.firstName} {doctor.lastName}
              </h2>
              {!doctor.slots.some(({ status }) => status === "Available") && (
                <p className="mb-3 text-sm text-slate-600">No available times for this doctor</p>
              )}
              <div className="flex flex-wrap gap-2">
                {doctor.slots.slice().sort(byStartTime).map((slot) => {
                  const value = doctor.doctorId + "|" + slot.startTime;
                  const booked = slot.status === "Booked";
                  const selectable = slot.status === "Available";
                  return (
                    <label key={slot.startTime} className={`flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold ${booked
                      ? "cursor-not-allowed border-red-300 bg-red-50 text-red-800"
                      : "cursor-pointer border-[#bde4e1] text-[#479e9a] hover:bg-[#effafa] has-checked:border-[#479e9a] has-checked:bg-[#d9f0ee] has-focus-visible:outline-2 has-focus-visible:outline-offset-2"}`}>
                      <input className="accent-[#479e9a]" type="radio" name="slot" value={value} checked={selectable && choice === value} onChange={(event) => setChoice(event.target.value)} disabled={!selectable} required={selectable} />
                      <span className="sr-only">{doctor.firstName} {doctor.lastName}, </span>
                      {hospitalTime(slot.startTime)}
                      {booked && <span className="text-xs">Booked</span>}
                    </label>
                  );
                })}
              </div>
            </section>
          ))}
          <button className={accountButtonClass + " justify-self-end"} disabled={!selectedSlot}>Continue</button>
        </fieldset>
      )}
    </form>
  );
}
