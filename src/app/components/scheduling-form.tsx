"use client";

import { useActionState, type ReactNode } from "react";
import { accountButtonClass } from "./confirm-account-action";

export interface SchedulingState {
  error?: string;
  notice?: string;
}

export function SchedulingForm({ action, children, label, className }: {
  action: (state: SchedulingState, form: FormData) => Promise<SchedulingState>;
  children?: ReactNode;
  label: string;
  className?: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <form action={submit} className={className}>
      <fieldset disabled={pending} className="flex flex-wrap items-end gap-3">
        {children}
        <button className={accountButtonClass}>{pending ? "Saving…" : label}</button>
      </fieldset>
      {state.error && <p role="alert" className="mt-2 text-sm text-red-700">{state.error}</p>}
      {state.notice && <p role="status" className="mt-2 text-sm text-emerald-800">{state.notice}</p>}
    </form>
  );
}
