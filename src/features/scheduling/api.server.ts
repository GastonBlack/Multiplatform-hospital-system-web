import "server-only";
import { api } from "@/lib/api/client.server";
import type { Agenda, Availability, BookingCalendarAvailability, BookingDoctor, BookingDoctorSlots, BookingRequest, PatientAppointment, Slot, Specialty } from "./types";

const specialties = "/api/medical-specialties";
const availability = "/api/doctors/me/availability";
const appointments = "/api/appointments";

export const listSpecialties = (token?: string) =>
  api<Specialty[]>(token ? specialties + "/all" : specialties, { token });

export const createSpecialty = (token: string, body: Omit<Specialty, "id">) =>
  api<Specialty>(specialties, { method: "POST", token, body });

export const updateSpecialty = (token: string, id: string, body: Omit<Specialty, "id">) =>
  api<void>(specialties + "/" + id, { method: "PUT", token, body });

export const doctorSpecialties = (token: string, doctorId: string) =>
  api<Specialty[]>("/api/doctors/" + doctorId + "/specialties", { token });

export const updateDoctorSpecialty = (token: string, doctorId: string, id: string, method: "PUT" | "DELETE") =>
  api<void>("/api/doctors/" + doctorId + "/specialties/" + id, { method, token });

const dated = (path: string, date: string) => path + "?" + new URLSearchParams({ date });

export const getAgenda = (token: string, date: string) =>
  api<Agenda>(dated("/api/doctors/me/agenda", date), { token });

export const listAvailability = (token: string, date: string) =>
  api<Availability[]>(dated(availability, date), { token });

export const createAvailability = (token: string, body: Slot) =>
  api<Availability>(availability, { method: "POST", token, body });

export const updateAvailability = (token: string, id: string, body: Slot) =>
  api<void>(availability + "/" + id, { method: "PUT", token, body });

export const deleteAvailability = (token: string, id: string) =>
  api<void>(availability + "/" + id, { method: "DELETE", token });

export const listBookingDoctors = (medicalSpecialtyId: string) =>
  api<BookingDoctor[]>(appointments + "/doctors?" + new URLSearchParams({ medicalSpecialtyId }));

export const getBookingCalendar = (medicalSpecialtyId: string, month: string, doctorId?: string) =>
  api<BookingCalendarAvailability>(appointments + "/availability-calendar?" + new URLSearchParams({
    medicalSpecialtyId, month, ...(doctorId ? { doctorId } : {}),
  }));

export const listBookingSlots = (medicalSpecialtyId: string, date: string, doctorId?: string) =>
  api<BookingDoctorSlots[]>(appointments + "/available-slots?" + new URLSearchParams({
    medicalSpecialtyId, date, ...(doctorId ? { doctorId } : {}),
  }));

export const bookAppointment = (token: string, body: BookingRequest) =>
  api<PatientAppointment>(appointments, { method: "POST", token, body });

export const listMyAppointments = (token: string, date?: string) =>
  api<PatientAppointment[]>(date ? dated(appointments + "/me", date) : appointments + "/me", { token });
