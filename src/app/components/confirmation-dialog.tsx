"use client";

import { useId, useRef, useState, useTransition } from "react";
import { X } from "lucide-react";

function isOutside(dialog: HTMLDialogElement, x: number, y: number) {
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  return x < left || x > right || y < top || y > bottom;
}

export function ConfirmationDialog({
  trigger,
  title,
  description,
  onConfirm,
}: {
  trigger: React.ReactNode;
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const titleId = useId();
  const descriptionId = useId();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function close() {
    if (!pending) dialog.current?.close();
  }

  return (
    <>
      <span onClick={() => { setError(undefined); dialog.current?.showModal(); }}>
        {trigger}
      </span>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-xl border border-[#c8d2e2] bg-white p-0 text-[#242424] shadow-[0_12px_40px_rgba(0,0,0,0.18)] backdrop:bg-black/35"
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        onPointerDown={({ currentTarget, clientX, clientY }) => {
          pressedOutside.current = isOutside(currentTarget, clientX, clientY);
        }}
        onPointerUp={({ currentTarget, clientX, clientY }) => {
          if (pressedOutside.current && isOutside(currentTarget, clientX, clientY)) close();
          pressedOutside.current = false;
        }}
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#dce2ec] px-5 py-4">
          <h2 id={titleId} className="text-base font-semibold text-[#243754]">{title}</h2>
          <button type="button" aria-label="Close confirmation" disabled={pending} onClick={close} className="grid size-7 cursor-pointer place-items-center rounded-md text-[#536078] hover:bg-[#eef1f7] disabled:cursor-wait disabled:opacity-50">
            <X size={16} aria-hidden="true" />
          </button>
        </header>
        <div className="px-5 py-4">
          <p id={descriptionId} className="text-sm leading-relaxed text-[#536078]">{description}</p>
          {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#dce2ec] px-5 py-4">
          <button type="button" disabled={pending} onClick={close} className="min-h-9 cursor-pointer rounded-md bg-[#b42318] px-4 text-sm font-semibold text-white hover:bg-[#981b12] disabled:cursor-wait disabled:opacity-60">
            Cancel
          </button>
          <button type="button" disabled={pending} onClick={() => startTransition(async () => {
            try {
              await onConfirm();
              dialog.current?.close();
            } catch {
              setError("The action could not be completed. Please try again.");
            }
          })} className="min-h-9 cursor-pointer rounded-md bg-[#247a4d] px-4 text-sm font-semibold text-white hover:bg-[#1d633e] disabled:cursor-wait disabled:opacity-60">
            {pending ? "Working…" : "Accept"}
          </button>
        </div>
      </dialog>
    </>
  );
}
