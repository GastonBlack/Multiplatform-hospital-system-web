"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, List, Stethoscope, UsersRound } from "lucide-react";

const sections = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/doctors", label: "Doctors", icon: Stethoscope },
  { href: "/admin/staff", label: "Staff", icon: UsersRound },
  { href: "/admin/specialties", label: "Specialties", icon: List },
];

export function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Administration" className="flex flex-col gap-1">
      <div className="mb-2 border-t border-[#c7d1de] pt-3">
        <p className="text-[11px] font-bold text-[#636b78]">MANAGEMENT</p>
      </div>
      {sections.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            prefetch={false}
            aria-current={active ? "page" : undefined}
            className={`group flex h-[42px] items-center gap-3 rounded-md border px-2.5 text-left text-[13px] outline-offset-4 transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-[#479e9a] ${active ? "border-[#c7d1de] bg-[#edf7f5] font-bold text-[#479e99]" : "border-[#c7d1de] bg-white text-[#636b78] hover:bg-[#f5f6fa] hover:text-[#242424]"}`}
          >
            <Icon aria-hidden="true" size={16} strokeWidth={1.7} className="shrink-0" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
