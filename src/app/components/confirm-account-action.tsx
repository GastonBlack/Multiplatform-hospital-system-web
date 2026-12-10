"use client";

import { useId, useRef, useTransition } from "react";

export const accountButtonClass =
  "min-h-9 cursor-pointer rounded-md border border-[#c8d2e2] bg-white px-4 py-2 text-sm font-semibold text-[#243754] hover:bg-[#e5ecf6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142375] disabled:cursor-wait disabled:opacity-60";

export function ConfirmAccountAction({
  label,
  description,
  destructive = false,
  onConfirm,
}: {
  label: string;
  description: string;
  destructive?: boolean;
  onConfirm: () => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [pending, startTransition] = useTransition();

  return (
    <>
      <button type="button" aria-haspopup="dialog" className={accountButtonClass} onClick={() => dialog.current?.showModal()}>
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-xl border border-[#c8d2e2] bg-white p-5 text-[#242424] shadow-xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/35 [&:modal]:overscroll-contain"
        onCancel={(event) => {
          event.stopPropagation();
          if (pending) event.preventDefault();
        }}
        onClose={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        onPointerUp={(event) => event.stopPropagation()}
      >
        <h1 id={titleId} className="font-semibold">{label}?</h1>
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-[#536078]">{description}</p>
        <form
          method="dialog"
          className="mt-5 flex flex-wrap justify-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (pending) return;
            startTransition(async () => {
              try {
                await onConfirm();
              } finally {
                dialog.current?.close();
              }
            });
          }}
        >
          <button type="button" autoFocus disabled={pending} className={accountButtonClass} onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button type="submit" disabled={pending} className={`${accountButtonClass} ${destructive ? "text-red-700" : ""}`}>
            {pending ? "Working…" : label}
          </button>
        </form>
      </dialog>
    </>
  );
}
