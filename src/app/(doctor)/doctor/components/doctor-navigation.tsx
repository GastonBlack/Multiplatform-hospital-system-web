"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState } from "react";
import { CalendarDays, Clock3, Hospital, LogOut, UserRound } from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";

const links = [
  { href: "/doctor/agenda", label: "Agenda", icon: CalendarDays, active: true },
  { href: "/doctor/availability", label: "Availability", icon: Clock3, active: false },
  { href: "/doctor/profile", label: "My profile", icon: UserRound, active: false },
];

export function DoctorNavigation() {
  const pathname = usePathname();
  const [state, action, pending] = useActionState(logoutAction, {});

  return (
    <aside className="sticky top-0 z-10 flex w-full shrink-0 flex-col border-b border-[#dde5e3] bg-white px-4 py-2 md:h-screen md:w-[230px] md:border-r md:border-b-0 md:px-5 md:py-[25px]">
      <div className="flex items-center justify-between">
        <Link
          href="/doctor/agenda"
          className="flex w-fit items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#258f8c]"
          aria-label="MHS doctor portal"
        >
          <span className="grid size-[34px] place-items-center rounded-[10px] bg-[#258f8c] text-white">
            <Hospital aria-hidden="true" size={20} strokeWidth={1.7} />
          </span>
          <span>
            <span className="block text-[21px] font-bold tracking-[-0.03em] text-[#20313a]">MHS</span>
            <span className="block text-[11px] leading-none text-[#68777d] md:text-[11px]">Doctor</span>
          </span>
        </Link>
        <span
          aria-hidden="true"
          className="grid size-8 place-items-center rounded-full bg-[#e8f4f2] text-[10px] font-semibold text-[#176b6a] md:hidden"
        >
          DR
        </span>
      </div>

      <p className="mt-5 hidden text-[10px] font-semibold tracking-[0.08em] text-[#68777d] md:block">CARE TEAM</p>
      <div className="my-4 hidden border-t border-[#dde5e3] md:block" />

      <nav aria-label="Doctor portal" className="mt-2 flex gap-1 overflow-x-auto md:mt-0 md:grid md:gap-2 md:overflow-x-hidden">
        {links.map(({ href, label, icon: Icon, active }) => {
          const isActive = (active && pathname === "/doctor/agenda") || pathname === href;
          const className = `relative flex min-h-[42px] shrink-0 items-center gap-3 rounded-lg px-3 text-sm transition-[transform,background-color,color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#258f8c] md:before:absolute md:before:left-0 md:before:top-1/2 md:before:w-[3px] md:before:-translate-y-1/2 md:before:rounded-none md:before:bg-[#258f8c] md:before:transition-[height] md:before:duration-150 md:before:content-[''] md:hover:translate-x-1 ${isActive ? "bg-[#e8f4f2] font-semibold text-[#176b6a] md:rounded-none md:before:h-full" : "text-[#20313a] hover:bg-[#f1f5f4] md:before:h-0 md:hover:before:h-3"}`;
          return (
            <Link
              key={label}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={className}
            >
              <Icon aria-hidden="true" size={17} strokeWidth={1.8} className={isActive ? "text-[#176b6a]" : "text-[#68777d]"} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 hidden border-t border-[#dde5e3] pt-5 md:mt-auto md:block">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e8f4f2] text-[10px] font-semibold text-[#176b6a]">DR</span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-[#20313a]">Doctor account</p>
            <p className="text-[11px] text-[#68777d]">Doctor</p>
          </div>
        </div>
        <form action={action} className="mt-3">
          <button disabled={pending} className="ml-10 flex min-h-9 items-center gap-2 rounded px-0 text-xs font-bold text-[#b4232c] underline underline-offset-2 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#258f8c] disabled:opacity-60">
            <LogOut aria-hidden="true" size={15} />
            {pending ? "Signing out..." : "Log out"}
          </button>
          {state.message && <p role="alert" className="mt-1 px-2 text-xs leading-5 text-red-700">{state.message}</p>}
        </form>
      </div>
    </aside>
  );
}
