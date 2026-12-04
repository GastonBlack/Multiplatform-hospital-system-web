import "server-only";
import { api } from "@/lib/api/client.server";
import type {
  DoctorDirectoryItem,
  StaffDirectoryItem,
  PagedResponse,
  RegisterDoctorRequest,
  RegisterDoctorResponse,
  RegisterStaffRequest,
  RegisterStaffResponse,
  UpdateDoctorRequest,
  UpdateEmployeeRequest,
} from "./types";

export const getDoctorDirectory = (token: string, query: URLSearchParams) =>
  api<PagedResponse<DoctorDirectoryItem>>(`/api/doctors?${query}`, { token });

export const getStaffDirectory = (token: string, query: URLSearchParams) =>
  api<PagedResponse<StaffDirectoryItem>>(`/api/staff?${query}`, { token });

export const getDoctorDetails = (token: string, doctorId: string) =>
  api<DoctorDirectoryItem>(`/api/doctors/${encodeURIComponent(doctorId)}`, {
    token,
  });

export const getStaffDetails = (token: string, staffId: string) =>
  api<StaffDirectoryItem>(`/api/staff/${encodeURIComponent(staffId)}`, { token });

export const updateDoctorDetails = (
  token: string,
  doctorId: string,
  body: UpdateDoctorRequest,
) =>
  api<void>(`/api/doctors/${encodeURIComponent(doctorId)}`, {
    method: "PUT",
    token,
    body,
  });

export const updateStaffDetails = (
  token: string,
  staffId: string,
  body: UpdateEmployeeRequest,
) =>
  api<void>(`/api/staff/${encodeURIComponent(staffId)}`, {
    method: "PUT",
    token,
    body,
  });

export const registerDoctor = (token: string, body: RegisterDoctorRequest) =>
  api<RegisterDoctorResponse>("/api/doctors/register", {
    method: "POST",
    token,
    body,
  });

export const registerStaff = (token: string, body: RegisterStaffRequest) =>
  api<RegisterStaffResponse>("/api/staff/register", {
    method: "POST",
    token,
    body,
  });
