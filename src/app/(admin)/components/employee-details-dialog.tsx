"use client";

import { DoctorSpecialties } from "./doctor-specialties";

import { useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { Pencil, UserRound, X } from "lucide-react";
import { changeEmployeeAccountAction, type getEmployeeDetailsAction } from "../admin/employee-details-action";
import { AccountStatusActions, accountChangeMessages } from "@/app/components/account-status-actions";
import { EmployeeEditForm } from "./employee-edit-form";
import {
  accountStatusBackgrounds,
  accountStatusLabels,
} from "./employee-directory-statuses";

export type EmployeeDetailsResult = Awaited<
  ReturnType<typeof getEmployeeDetailsAction>
>;

function isOutside(dialog: HTMLDialogElement, x: number, y: number) {
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  return x < left || x > right || y < top || y > bottom;
}

export function EmployeeDetailsDialog({
  dialogRef,
  result,
  onClose,
  onSaved,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  result: EmployeeDetailsResult | null;
  onClose: () => void;
  onSaved: (detail: EmployeeDetailsResult) => void;
}) {
  const titleId = useId();
  const pressedOutside = useRef(false);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; error: boolean }>();
  const employee = result?.data;
  const fields: (readonly [string, ReactNode])[] = employee
    ? [
        ["First name", employee.firstName],
        ["Last name", employee.lastName],
        ["Email", employee.email],
        ["National ID", employee.nationalIdentificationNumber ?? "—"],
        ["Employee number", employee.employeeNumber],
        [
          "Status",
          <span
            key="status"
            className={`inline-block rounded-full px-2.5 py-1 text-xs text-[#242424] ${accountStatusBackgrounds[employee.accountStatus]}`}
          >
            {accountStatusLabels[employee.accountStatus]}
          </span>,
        ],
        ...("doctorId" in employee
          ? [
              ["Medical license number", employee.medicalLicenseNumber],
              ["Doctor ID", employee.doctorId],
            ] as const
          : [
              ["Role", employee.staffRole],
              ["Staff ID", employee.staffId],
            ] as const),
        ["User ID", employee.userId],
      ]
    : [];

  return (
    <dialog
      ref={dialogRef}
      {...{ closedby: saving ? "none" : "any" }}
      aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-xl border border-[#c8d2e2] bg-white p-0 text-[#242424] shadow-[0_12px_40px_rgba(0,0,0,0.13)] backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/35 [&:modal]:overscroll-contain"
      onClose={() => {
        setEditing(false);
        setSaved(false);
        setStatusMessage(undefined);
        onClose();
      }}
      onCancel={(event) => {
        if (saving) event.preventDefault();
      }}
      onPointerDown={({ currentTarget, clientX, clientY }) => {
        pressedOutside.current =
          !("closedBy" in HTMLDialogElement.prototype) &&
          isOutside(currentTarget, clientX, clientY);
      }}
      onPointerUp={({ currentTarget, clientX, clientY }) => {
        if (
          !saving && pressedOutside.current &&
          isOutside(currentTarget, clientX, clientY)
        ) {
          currentTarget.close();
        }
        pressedOutside.current = false;
      }}
    >
      <header className="flex items-center justify-between gap-4 border-b border-[#dce2ec] px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#edf7f6] text-[#479e9a]">
            <UserRound size={18} strokeWidth={1.6} aria-hidden="true" />
          </span>
          <h2 id={titleId} className="text-base font-semibold text-[#243754]">
            {editing ? "Edit details" : "Employee details"}
          </h2>
        </div>
        <form method="dialog">
          <button
            type="submit"
            aria-label="Close details"
            disabled={saving}
            className="grid size-9 cursor-pointer place-items-center rounded-md text-[#243754] hover:bg-[#dce7f6]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </form>
      </header>
      {editing && employee ? (
        <EmployeeEditForm
          employee={employee}
          onCancel={() => setEditing(false)}
          onSaving={setSaving}
          onSaved={(detail) => {
            if (dialogRef.current?.open) {
              setEditing(false);
              setSaved(true);
            }
            onSaved(detail);
          }}
        />
      ) : (
        <>
          <div className="bg-[#f5f7fb] p-5">
            {saved && <p role="status" className="mb-3 text-sm text-[#32654b]">Changes saved.</p>}
            {statusMessage && (
              <p role={statusMessage.error ? "alert" : "status"} className={`mb-3 text-sm ${statusMessage.error ? "text-red-700" : "text-[#32654b]"}`}>
                {statusMessage.text}
              </p>
            )}
            {result?.message && (
              <p role="alert" className="text-sm text-red-700">{result.message}</p>
            )}
            {employee && (
              <dl className="grid gap-3 text-sm min-[420px]:grid-cols-2">
                {fields.map(([label, value]) => (
                  <div key={label} className="min-w-0 rounded-lg border border-[#dce2ec] bg-white px-3 py-2.5">
                    <dt className="text-xs font-semibold text-[#536078]">{label}</dt>
                    <dd className="mt-1 wrap-break-word font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {employee && "doctorId" in employee && <DoctorSpecialties key={employee.doctorId} doctorId={employee.doctorId} />}
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-[#dce2ec] px-5 py-4">
            {employee && (
              <AccountStatusActions
                name={`${employee.firstName} ${employee.lastName}`}
                status={employee.accountStatus}
                onChange={async (change) => {
                  setSaved(false);
                  setStatusMessage(undefined);
                  try {
                    const updated = "doctorId" in employee
                      ? await changeEmployeeAccountAction("doctors", employee.doctorId, change)
                      : await changeEmployeeAccountAction("staff", employee.staffId, change);
                    if (updated.detail) onSaved(updated.detail);
                    setStatusMessage(updated.message
                      ? { text: updated.message, error: true }
                      : { text: accountChangeMessages[change], error: false });
                  } catch {
                    setStatusMessage({ text: "Something went wrong. Please try again.", error: true });
                  }
                }}
              />
            )}
            <button
              type="button"
              disabled={!employee}
              onClick={() => {
                setSaved(false);
                setStatusMessage(undefined);
                setEditing(true);
              }}
              className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md border border-[#d7deea] bg-[#f6f8fb] px-4 text-xs font-semibold text-[#243754] hover:bg-[#e5ecf6] disabled:opacity-60"
            >
              <Pencil size={14} aria-hidden="true" />
              Edit details
            </button>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="min-h-9 cursor-pointer rounded-md bg-[#479e9a] px-4 text-xs font-semibold text-white hover:bg-[#287a77] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#479e9a]"
            >
              Close
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
