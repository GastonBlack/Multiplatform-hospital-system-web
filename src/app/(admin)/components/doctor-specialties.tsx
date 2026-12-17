"use client";

import { useState, useTransition } from "react";
import type { Specialty } from "@/features/scheduling/types";
import { accountButtonClass } from "@/app/components/confirm-account-action";
import { schedulingField } from "@/app/components/scheduling-styles";
import { changeDoctorSpecialty, getDoctorSpecialties } from "../admin/specialties/actions";

export function DoctorSpecialties({ doctorId }: { doctorId: string }) {
  const [catalog, setCatalog] = useState<Specialty[]>();
  const [assigned, setAssigned] = useState<Specialty[]>([]);
  const [choice, setChoice] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function load() {
    startTransition(async () => {
      setError(undefined);
      try {
        const result = await getDoctorSpecialties(doctorId);
        setCatalog(result.catalog);
        if (result.assigned) setAssigned(result.assigned);
        setError(result.error);
      } catch {
        setError("Unable to load specialties. Please try again.");
      }
    });
  }

  function change(id: string, method: "PUT" | "DELETE") {
    startTransition(async () => {
      setError(undefined);
      try {
        const result = await changeDoctorSpecialty(doctorId, id, method);
        if (result.assigned) {
          setAssigned(result.assigned);
          setChoice("");
        }
        setError(result.error);
      } catch {
        setError("Unable to change the specialty assignment. Please try again.");
      }
    });
  }

  const available = catalog?.filter((specialty) => !assigned.some(({ id }) => id === specialty.id));
  return (
    <details className="mt-4 rounded-lg border border-[#dce2ec] bg-white p-3" onToggle={(event) => {
      if (event.currentTarget.open && !catalog && !pending) load();
    }}>
      <summary className="cursor-pointer text-sm font-semibold">Medical specialties</summary>
      <div className="mt-3 grid gap-3 text-sm" aria-busy={pending}>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        {!catalog && <button type="button" className={accountButtonClass} disabled={pending} onClick={load}>{pending ? "Loading…" : "Load specialties"}</button>}
        {catalog && (
          <>
            {assigned.length === 0 ? <p>No specialties assigned.</p> : (
              <ul className="grid gap-2">
                {assigned.map((specialty) => (
                  <li key={specialty.id} className="flex flex-wrap items-center justify-between gap-2">
                    <span>{specialty.name}{specialty.isActive ? "" : " (inactive)"}</span>
                    <button type="button" aria-label={"Remove " + specialty.name} disabled={pending} className={accountButtonClass} onClick={() => change(specialty.id, "DELETE")}>Remove</button>
                  </li>
                ))}
              </ul>
            )}
            {!!available?.length && (
              <div className="flex flex-wrap items-end gap-2">
                <label className="grid gap-1">Specialty
                  <select className={schedulingField} value={choice} onChange={(event) => setChoice(event.target.value)} disabled={pending}>
                    <option value="">Select a specialty</option>
                    {available.map(({ id, name, isActive }) => <option key={id} value={id}>{name}{isActive ? "" : " (inactive)"}</option>)}
                  </select>
                </label>
                <button type="button" className={accountButtonClass} disabled={!choice || pending} onClick={() => change(choice, "PUT")}>Assign</button>
              </div>
            )}
          </>
        )}
      </div>
    </details>
  );
}
