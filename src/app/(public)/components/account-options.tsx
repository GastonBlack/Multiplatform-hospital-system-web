"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { CalendarDays, ChevronDown, ClipboardCheck, LogOut, Stethoscope, UserRound, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";

export function AccountOptions({ canAdmin, canUseReception, canPatient, canUseDoctor }: { canAdmin: boolean; canUseReception: boolean; canPatient: boolean; canUseDoctor: boolean }) {
  const [state, action, pending] = useActionState(logoutAction, {});
  const dropdownRef = useRef<HTMLDetailsElement>(null);
  const profileHref = canPatient ? "/portal/profile" : canUseDoctor ? "/doctor/profile" : "/profile";

  function closeDropdown() {
    if (dropdownRef.current) dropdownRef.current.open = false;
  }

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      const dropdown = dropdownRef.current;
      if (dropdown?.open && event.target instanceof Node && !dropdown.contains(event.target)) {
        dropdown.open = false;
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      const dropdown = dropdownRef.current;
      if (dropdown?.open && event.key === "Escape") {
        dropdown.open = false;
        dropdown.querySelector("summary")?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOutside, true);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside, true);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <details ref={dropdownRef} className="group relative">
      <summary className="relative flex min-h-10 cursor-pointer list-none items-center gap-2 px-3 text-xs font-semibold text-[#242424] after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-4/5 after:-translate-x-1/2 after:scale-x-0 after:bg-[#479e9a] after:transition-transform hover:after:scale-x-100 focus-visible:after:scale-x-100 group-open:after:scale-x-100 [&::-webkit-details-marker]:hidden">
        Options{" "}
        <ChevronDown
          aria-hidden="true"
          size={14}
          className="transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="absolute left-1/2 top-full z-20 mt-2 w-48 -translate-x-1/2 rounded-sm border border-[#e7eeeb] bg-white p-2 shadow-lg">
        <Link
          href={profileHref}
          prefetch={false}
          onClick={closeDropdown}
          className="relative flex min-h-10 items-center gap-2 px-3 text-xs font-semibold text-[#242424] after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-4/5 after:-translate-x-1/2 after:scale-x-0 after:bg-[#479e9a] after:transition-transform hover:bg-[#f8fcfb] hover:after:scale-x-100 focus-visible:after:scale-x-100"
        >
          <UserRound aria-hidden="true" size={16} /> My profile
        </Link>
        {canPatient && (
          <Link href="/portal" prefetch={false} onClick={closeDropdown} className="flex min-h-10 items-center gap-2 px-3 text-xs font-semibold text-[#242424] hover:bg-[#f8fcfb]">
            <CalendarDays aria-hidden="true" size={16} /> Patient portal
          </Link>
        )}
        {canAdmin && (
          <Link href="/admin" prefetch={false} onClick={closeDropdown} className="relative flex min-h-10 items-center gap-2 px-3 text-xs font-semibold text-[#242424] after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-4/5 after:-translate-x-1/2 after:scale-x-0 after:bg-[#479e9a] after:transition-transform hover:bg-[#f8fcfb] hover:after:scale-x-100 focus-visible:after:scale-x-100">
            <ShieldCheck aria-hidden="true" size={16} /> Go to admin panel
          </Link>
        )}
        {canUseReception && (
          <Link href="/reception" prefetch={false} onClick={closeDropdown} className="flex min-h-10 items-center gap-2 px-3 text-xs font-semibold text-[#242424] hover:bg-[#f8fcfb]">
            <ClipboardCheck aria-hidden="true" size={16} /> Reception
          </Link>
        )}
        {canUseDoctor && (
          <Link href="/doctor" prefetch={false} onClick={closeDropdown} className="flex min-h-10 items-center gap-2 px-3 text-xs font-semibold text-[#242424] hover:bg-[#f8fcfb]">
            <Stethoscope aria-hidden="true" size={16} /> Doctor portal
          </Link>
        )}
        <form action={action}>
          <button
            disabled={pending}
            className="relative flex min-h-10 w-full cursor-pointer items-center gap-2 px-3 text-left text-xs font-bold text-red-700 after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-4/5 after:-translate-x-1/2 after:scale-x-0 after:bg-[#479e9a] after:transition-transform hover:bg-red-50 hover:after:scale-x-100 focus-visible:after:scale-x-100 disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut aria-hidden="true" size={16} />{" "}
            {pending ? "Signing out..." : "Logout"}
          </button>
          {state.message && (
            <p
              role="alert"
              className="px-3 py-2 text-xs leading-5 text-red-700"
            >
              {state.message}
            </p>
          )}
        </form>
      </div>
    </details>
  );
}
