"use client";

import { useId, useState, useTransition } from "react";
import type { AccountStatus } from "@/features/auth/types";
import {
  accountStatusBackgrounds,
  accountStatusLabels,
} from "@/app/(admin)/components/employee-directory-statuses";
import { AccountStatusActions } from "./account-status-actions";
import { accountButtonClass, ConfirmAccountAction } from "./confirm-account-action";
import {
  changePatientAccountAction,
  lookupAdminPatientAction,
  lookupReceptionPatientAction,
  verifyPatientIdentityAction,
} from "./patient-lookup-actions";

const statuses = {
  1: "PendingVerification",
  2: "Active",
  3: "Suspended",
  4: "Deactivated",
} satisfies Record<number, AccountStatus>;

type LookupResult = Awaited<ReturnType<typeof lookupAdminPatientAction>>;

export function PatientLookup({ mode }: { mode: "administration" | "reception" }) {
  const inputId = useId();
  const [nationalId, setNationalId] = useState("");
  const [result, setResult] = useState<LookupResult>({});
  const [notice, setNotice] = useState<{ text: string; error: boolean }>();
  const [pending, startTransition] = useTransition();
  const lookup = mode === "administration" ? lookupAdminPatientAction : lookupReceptionPatientAction;
  const patient = result.patient;
  const status = patient && statuses[patient.accountStatus];
  const name = patient && `${patient.firstName} ${patient.lastName}`;

  async function runChange(
    action: () => ReturnType<typeof verifyPatientIdentityAction>,
    success: string,
  ) {
    setNotice(undefined);
    try {
      const update = await action();
      if (update.detail) setResult(update.detail);
      setNotice(update.message
        ? { text: update.message, error: true }
        : { text: success, error: false });
    } catch {
      setNotice({ text: "Something went wrong. Please try again.", error: true });
    }
  }

  return (
    <div className="grid max-w-2xl gap-4">
      <form
        className="grid gap-3 rounded-xl border border-[#c8d2e2] bg-[#f5f7fb] p-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          setNotice(undefined);
          setResult({});
          startTransition(async () => {
            try {
              setResult(await lookup(nationalId));
            } catch {
              setResult({ message: "Something went wrong. Please try again." });
            }
          });
        }}
      >
        <label htmlFor={inputId} className="text-sm font-semibold text-[#243754]">National ID</label>
        <p id={`${inputId}-hint`} className="text-sm text-[#536078]">Exactly 8 digits. No spaces, dots or hyphens.</p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            id={inputId}
            name="nationalIdentificationNumber"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={nationalId}
            onChange={(event) => setNationalId(event.target.value)}
            readOnly={pending}
            required
            pattern="[0-9]{8}"
            aria-describedby={`${inputId}-hint`}
            className="min-h-10 w-40 rounded-md border border-[#aebcd1] bg-white px-3 text-sm text-[#242424] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142375]"
          />
          <button type="submit" disabled={pending} className={accountButtonClass}>
            {pending ? "Searching…" : "Find patient"}
          </button>
        </div>
      </form>

      {notice && <p role={notice.error ? "alert" : "status"} className={`text-sm ${notice.error ? "text-red-700" : "text-[#32654b]"}`}>{notice.text}</p>}
      {result.message && <p role="alert" className="text-sm text-red-700">{result.message}</p>}
      {patient && name && status && (
        <section className="rounded-xl border border-[#c8d2e2] bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-[#243754]">{name}</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-medium text-[#536078]">National ID</dt>
              <dd className="mt-1">{patient.nationalIdentificationNumber}</dd>
            </div>
            <div>
              <dt className="font-medium text-[#536078]">Account status</dt>
              <dd className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs ${accountStatusBackgrounds[status]}`}>
                {accountStatusLabels[status]}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-[#536078]">Identity verification</dt>
              <dd className="mt-1">
                {patient.identityVerifiedAt
                  ? <time dateTime={patient.identityVerifiedAt}>{new Date(patient.identityVerifiedAt).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}</time>
                  : "Not verified"}
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {mode === "administration" ? (
              <AccountStatusActions
                name={name}
                status={status}
                canReactivate={patient.identityVerifiedAt !== null}
                onChange={(change) => runChange(
                  () => changePatientAccountAction(patient.nationalIdentificationNumber, patient.userId, change),
                  change === "suspend" ? "Account suspended." : "Account reactivated.",
                )}
              />
            ) : patient.identityVerifiedAt === null && (
              <ConfirmAccountAction
                label="Verify identity"
                description={`Confirm that you reviewed the identity document for ${name} in person.`}
                onConfirm={() => runChange(
                  () => verifyPatientIdentityAction(patient.nationalIdentificationNumber, patient.patientId, patient.userId),
                  "Patient identity verified.",
                )}
              />
            )}
          </div>
        </section>
      )}
    </div>
  );
}
