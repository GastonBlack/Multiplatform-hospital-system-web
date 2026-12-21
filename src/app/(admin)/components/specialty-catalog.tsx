"use client";

import { useId, useRef, useState, useTransition } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { Specialty } from "@/features/scheduling/types";
import { schedulingField } from "@/app/components/scheduling-styles";
import { ConfirmationDialog } from "@/app/components/confirmation-dialog";
import type { SchedulingState } from "@/app/components/scheduling-form";

type SpecialtyAction = (state: SchedulingState, form: FormData) => Promise<SchedulingState>;

function isOutside(dialog: HTMLDialogElement, x: number, y: number) {
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  return x < left || x > right || y < top || y > bottom;
}

function SpecialtyFormDialog({
  action,
  initialName,
  edit,
}: {
  action: SpecialtyAction;
  initialName?: string;
  edit?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const pressedOutside = useRef(false);
  const titleId = useId();
  const inputId = useId();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function open() {
    setError(undefined);
    if (input.current) input.current.value = initialName ?? "";
    dialog.current?.showModal();
    input.current?.focus();
  }

  return (
    <>
      {edit ? (
        <button type="button" aria-label={`Edit ${initialName}`} title="Edit specialty" onClick={open} className="grid size-9 cursor-pointer place-items-center rounded-md text-[#17191d] hover:bg-[#eef1f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#479e9a]">
          <Pencil size={17} aria-hidden="true" />
        </button>
      ) : (
        <button type="button" onClick={open} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-[#479e9a] px-4 text-sm font-semibold text-white hover:bg-[#287a77] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#479e9a]">
          <Plus size={17} strokeWidth={2} aria-hidden="true" />
          <span>Add specialty</span>
        </button>
      )}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[calc(100%_-_2rem)] max-w-sm rounded-xl border border-[#c8d2e2] bg-white p-0 text-[#242424] shadow-[0_12px_40px_rgba(0,0,0,0.18)] backdrop:bg-black/35"
        onCancel={(event) => { if (pending) event.preventDefault(); }}
        onPointerDown={({ currentTarget, clientX, clientY }) => { pressedOutside.current = isOutside(currentTarget, clientX, clientY); }}
        onPointerUp={({ currentTarget, clientX, clientY }) => {
          if (!pending && pressedOutside.current && isOutside(currentTarget, clientX, clientY)) dialog.current?.close();
          pressedOutside.current = false;
        }}
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#dce2ec] px-4 py-3">
          <h2 id={titleId} className="text-base font-semibold text-[#243754]">{edit ? "Edit specialty" : "Add specialty"}</h2>
          <button type="button" aria-label="Close specialty dialog" disabled={pending} onClick={() => dialog.current?.close()} className="grid size-7 cursor-pointer place-items-center rounded-md text-[#536078] hover:bg-[#eef1f7] disabled:cursor-wait disabled:opacity-50">
            <X size={16} aria-hidden="true" />
          </button>
        </header>
        <form onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          setError(undefined);
          startTransition(async () => {
            const result = await action({}, new FormData(form));
            if (result.error) setError(result.error);
            else dialog.current?.close();
          });
        }}>
          <div className="grid gap-1 px-4 py-4">
            <input ref={input} id={inputId} name="name" aria-label="Specialty name" placeholder="Specialty name" required maxLength={120} className={schedulingField} />
            <input type="hidden" name="isActive" value="on" />
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-[#dce2ec] px-4 py-3">
            <button type="button" disabled={pending} onClick={() => dialog.current?.close()} className="min-h-9 cursor-pointer rounded-md bg-[#b42318] px-4 text-sm font-semibold text-white hover:bg-[#981b12] disabled:cursor-wait disabled:opacity-60">Cancel</button>
            <button type="submit" disabled={pending} className="min-h-9 cursor-pointer rounded-md bg-[#247a4d] px-4 text-sm font-semibold text-white hover:bg-[#1d633e] disabled:cursor-wait disabled:opacity-60">{pending ? "Saving…" : "Accept"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export function SpecialtyCatalog({
  specialties,
  createAction,
  updateActions,
  deleteActions,
}: {
  specialties: Specialty[];
  createAction: SpecialtyAction;
  updateActions: Record<string, SpecialtyAction>;
  deleteActions: Record<string, () => Promise<SchedulingState>>;
}) {
  return (
    <div className="grid gap-5">
      <section className="grid justify-items-center gap-4 rounded-xl bg-white p-5 text-center shadow-sm">
        <SpecialtyFormDialog action={createAction} />
      </section>
      <section className="grid w-full gap-4 rounded-xl bg-white p-5 shadow-sm">
        <div className="text-center">
          <h2 className="font-semibold text-[#243754]">Catalog</h2>
          <p className="mt-1 text-sm text-[#536078]">Manage the specialties available for appointments.</p>
        </div>
        {specialties.length === 0 ? <p>No specialties yet.</p> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {specialties.map((specialty) => (
              <article key={specialty.id} className="flex min-h-20 items-center justify-between gap-3 rounded-lg border border-[#c8d2df] bg-[#fbfcfe] px-4 py-3">
                <span className="min-w-0 wrap-break-word font-semibold text-[#243754]">{specialty.name}</span>
                <div className="flex shrink-0 items-center gap-1">
                  <SpecialtyFormDialog action={updateActions[specialty.id]} initialName={specialty.name} edit />
                  <ConfirmationDialog
                    title="Delete specialty?"
                    description={`Are you sure you want to delete ${specialty.name}? It will no longer be available for new appointments.`}
                    onConfirm={async () => {
                      const result = await deleteActions[specialty.id]();
                      if (result.error) throw new Error(result.error);
                    }}
                    trigger={<button type="button" aria-label={`Delete ${specialty.name}`} title="Delete specialty" className="grid size-9 cursor-pointer place-items-center rounded-md text-[#b42318] hover:bg-[#fef0ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b42318]"><Trash2 size={17} aria-hidden="true" /></button>}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
