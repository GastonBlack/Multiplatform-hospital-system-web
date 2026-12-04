"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import type { DoctorDirectoryItem, StaffDirectoryItem } from "@/features/admin/types";
import { updateEmployeeDetailsAction } from "../admin/employee-details-action";
import type { EmployeeDetailsResult } from "./employee-details-dialog";

interface EditState {
  message?: string;
  errors?: Record<string, string[]>;
}

const fields = [
  { name: "firstName", label: "First name", minLength: 2, maxLength: 120 },
  { name: "lastName", label: "Last name", minLength: 2, maxLength: 120 },
  { name: "email", label: "Email", type: "email", maxLength: 150 },
  { name: "nationalIdentificationNumber", label: "National ID", pattern: "[0-9]{8}", inputMode: "numeric" },
  { name: "medicalLicenseNumber", label: "Medical license number" },
] as const;

export function EmployeeEditForm({
  employee,
  onCancel,
  onSaved,
  onSaving,
}: {
  employee: DoctorDirectoryItem | StaffDirectoryItem;
  onCancel: () => void;
  onSaved: (detail: EmployeeDetailsResult) => void;
  onSaving: (saving: boolean) => void;
}) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const doctor = "doctorId" in employee ? employee : null;
  const [section, profileId] = "doctorId" in employee
    ? ["doctors", employee.doctorId] as const
    : ["staff", employee.staffId] as const;
  const [values, setValues] = useState({
    firstName: employee.firstName,
    lastName: employee.lastName,
    email: employee.email,
    nationalIdentificationNumber: employee.nationalIdentificationNumber ?? "",
    medicalLicenseNumber: doctor?.medicalLicenseNumber ?? "",
  });
  const [state, action, pending] = useActionState<EditState, FormData>(
    async (_previous, form) => {
      onSaving(true);
      try {
        const result = await updateEmployeeDetailsAction(section, profileId, form);
        if (result.saved) {
          onSaved(result.detail);
          return {};
        }
        return result;
      } finally {
        onSaving(false);
      }
    },
    {},
  );

  useEffect(() => {
    formRef.current?.querySelector<HTMLInputElement>("input")?.focus();
  }, []);

  useEffect(() => {
    if (state.errors)
      formRef.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  return (
    <form ref={formRef} action={action} aria-busy={pending}>
      <fieldset disabled={pending} className="grid gap-4 bg-[#f5f7fb] p-5 min-[420px]:grid-cols-2">
        <legend className="sr-only">Editable employee details</legend>
        {fields.map(({ name, label, ...constraints }) => {
          if (name === "medicalLicenseNumber" && !doctor) return null;
          const fieldId = `${id}-${name}`;
          const isNationalId = name === "nationalIdentificationNumber";
          const error = state.errors?.[name];
          const describedBy = [
            isNationalId ? `${fieldId}-hint` : "",
            error ? `${fieldId}-error` : "",
          ].filter(Boolean).join(" ");
          return (
            <div key={name} className={name === "firstName" || name === "lastName" ? "min-w-0" : "col-span-full"}>
              <label htmlFor={fieldId} className="text-xs font-semibold text-[#344863]">
                {label}
              </label>
              {isNationalId && (
                <p id={`${fieldId}-hint`} className="mt-1 text-xs text-[#536078]">
                  Enter 8 digits. Changing the national ID changes the number used to sign in.
                  {employee.nationalIdentificationNumber === null && " Leave it blank if the account still has no national ID."}
                </p>
              )}
              <input
                {...constraints}
                id={fieldId}
                name={name}
                required={!isNationalId || employee.nationalIdentificationNumber !== null}
                value={values[name]}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setValues((current) => ({ ...current, [name]: value }));
                }}
                aria-invalid={!!error}
                aria-describedby={describedBy || undefined}
                className="mt-1 w-full rounded-md border border-[#bdcada] bg-white px-3 py-2 text-sm user-invalid:border-red-600 aria-invalid:border-red-600"
              />
              {error && (
                <p id={`${fieldId}-error`} className="mt-1 text-xs text-red-700">
                  {error.join(" ")}
                </p>
              )}
            </div>
          );
        })}
        {state.message && (
          <p role="alert" className="col-span-full text-sm text-red-700">{state.message}</p>
        )}
      </fieldset>
      <div className="flex justify-end gap-2 border-t border-[#dce2ec] px-5 py-4">
        <button type="button" disabled={pending} onClick={onCancel} className="min-h-9 cursor-pointer rounded-md border border-[#d7deea] px-4 text-xs font-semibold text-[#243754] disabled:opacity-60">
          Cancel
        </button>
        <button type="submit" disabled={pending} className="min-h-9 cursor-pointer rounded-md bg-[#142375] px-4 text-xs font-semibold text-white hover:bg-[#243889] disabled:opacity-60">
          {pending ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
