export interface Specialty {
  id: string;
  name: string;
  isActive: boolean;
}

export interface Slot {
  startTime: string;
  endTime: string;
}

export interface Availability extends Slot {
  id: string;
}

interface Appointment extends Availability {
  medicalSpecialtyId: string;
  medicalSpecialtyName: string;
  status: "Scheduled" | "Cancelled" | "Completed";
}

export interface DoctorAppointment extends Appointment {
  patientId: string;
  patientFirstName: string;
  patientLastName: string;
}

export interface BookingDoctor {
  doctorId: string;
  firstName: string;
  lastName: string;
}

export interface BookingCalendarAvailability {
  month: string;
  availableDates: string[];
}

export interface BookingSlot extends Slot {
  status: "Available" | "Booked";
}

export interface BookingDoctorSlots extends BookingDoctor {
  slots: BookingSlot[];
}

export interface PatientAppointment extends Appointment {
  doctorId: string;
  doctorFirstName: string;
  doctorLastName: string;
  cancellationReason: string | null;
}

export interface Agenda {
  date: string;
  freeSlots: Slot[];
  appointments: DoctorAppointment[];
}

export interface BookingRequest {
  doctorId: string;
  medicalSpecialtyId: string;
  startTime: string;
}
