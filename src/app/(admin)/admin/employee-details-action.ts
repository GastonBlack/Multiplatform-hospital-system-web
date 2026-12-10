"use server";

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import {
  getDoctorDetails,
  getStaffDetails,
  updateDoctorDetails,
  updateStaffDetails,
} from "@/features/admin/api.server";
import type {
  DirectorySection,
  DoctorDirectoryItem,
  StaffDirectoryItem,
} from "@/features/admin/types";
import { ApiError } from "@/lib/api/errors";
import { requireAdmin } from "@/lib/auth/guards.server";
import { renewalPath } from "@/lib/auth/return-path";
import { applyAccountChange, isAccountChange } from "@/app/components/account-change.server";
import type { AccountChange } from "@/features/users/types";

type EmployeeDetailsResult =
  | { data: DoctorDirectoryItem | StaffDirectoryItem; message?: never }
  | { message: string; data?: never };

type EmployeeUpdateResult =
  | { saved: true; detail: EmployeeDetailsResult; message?: never; errors?: never }
  | { saved?: never; message: string; errors?: Record<string, string[]> };

function checkProfile(section: DirectorySection, profileId: string) {
  if (
    (section !== "doctors" && section !== "staff") ||
    typeof profileId !== "string" ||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(profileId)
  ) {
    notFound();
  }
}

function getEmployeeDetails(
  section: DirectorySection,
  token: string,
  profileId: string,
) {
  return section === "doctors"
    ? getDoctorDetails(token, profileId)
    : getStaffDetails(token, profileId);
}

async function detailsError(error: unknown, section: DirectorySection) {
  if (!(error instanceof ApiError)) {
    return { message: "Something went wrong. Please try again." };
  }
  if (error.status === 401) {
    const returnTo = (await headers()).get("x-mhs-return-path");
    redirect(renewalPath(returnTo ?? `/admin/${section}`));
  }
  return {
    message:
      error.status === 404 ? "This profile could not be found." : error.message,
  };
}

async function readDetails(
  section: DirectorySection,
  token: string,
  profileId: string,
): Promise<EmployeeDetailsResult> {
  try {
    return { data: await getEmployeeDetails(section, token, profileId) };
  } catch (error) {
    return detailsError(error, section);
  }
}

export async function getEmployeeDetailsAction(
  section: DirectorySection,
  profileId: string,
) {
  const { token } = await requireAdmin();
  checkProfile(section, profileId);
  return readDetails(section, token, profileId);
}

export async function changeEmployeeAccountAction(
  section: DirectorySection,
  profileId: string,
  change: AccountChange,
) {
  const auth = await requireAdmin();
  checkProfile(section, profileId);
  if (!isAccountChange(change)) notFound();

  const current = await readDetails(section, auth.token, profileId);
  if (!current.data) return { message: current.message };
  const returnTo = (await headers()).get("x-mhs-return-path") ?? `/admin/${section}`;
  const result = await applyAccountChange(auth, current.data.userId, change, returnTo);
  return {
    message: result.message,
    detail: result.refresh ? await readDetails(section, auth.token, profileId) : undefined,
  };
}

export async function updateEmployeeDetailsAction(
  section: DirectorySection,
  profileId: string,
  form: FormData,
): Promise<EmployeeUpdateResult> {
  const { token } = await requireAdmin();
  checkProfile(section, profileId);

  const read = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value : undefined;
  };
  const nationalId = read("nationalIdentificationNumber");
  const body = {
    firstName: read("firstName") ?? "",
    lastName: read("lastName") ?? "",
    email: read("email")?.trim() ?? "",
    nationalIdentificationNumber: nationalId || null,
  };
  const medicalLicenseNumber = read("medicalLicenseNumber") ?? "";
  const errors: Record<string, string[]> = {};
  for (const name of ["firstName", "lastName"] as const) {
    if (!body[name].trim() || body[name].length < 2 || body[name].length > 120)
      errors[name] = ["Enter 2–120 characters."];
  }
  if (!/^[^\s@]+@[^\s@]+$/.test(body.email) || body.email.length > 150)
    errors.email = ["Enter a valid email, up to 150 characters."];
  if (
    nationalId !== "" &&
    (nationalId?.length !== 8 || !/^[0-9]{8}$/.test(nationalId))
  )
    errors.nationalIdentificationNumber = [
      "Enter exactly 8 digits, without spaces, dots or hyphens.",
    ];
  if (section === "doctors" && !medicalLicenseNumber.trim())
    errors.medicalLicenseNumber = ["Enter a medical license number."];
  if (Object.keys(errors).length)
    return { message: "Please check the highlighted fields.", errors };

  try {
    if (nationalId === "") {
      const current = await getEmployeeDetails(section, token, profileId);
      if (current.nationalIdentificationNumber !== null) {
        return {
          message: "Please check the highlighted fields.",
          errors: {
            nationalIdentificationNumber: ["An existing national ID cannot be removed."],
          },
        };
      }
    }
    if (section === "doctors")
      await updateDoctorDetails(token, profileId, { ...body, medicalLicenseNumber });
    else
      await updateStaffDetails(token, profileId, body);
  } catch (error) {
    const result = await detailsError(error, section);
    if (!(error instanceof ApiError) || error.status !== 400) return result;
    return {
      ...result,
      errors: Object.fromEntries(
        Object.keys(error.fields)
          .filter(
            (name) =>
              Object.hasOwn(body, name) ||
              (section === "doctors" && name === "medicalLicenseNumber"),
          )
          .map((name) => [name, ["Check this field. The value was not accepted."]]),
      ),
    };
  }

  return { saved: true, detail: await readDetails(section, token, profileId) };
}
