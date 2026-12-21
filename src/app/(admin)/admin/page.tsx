import Link from "next/link";
import { ArrowUpRight, CircleCheck, List, Mail, ShieldCheck, Stethoscope, UserRound, UsersRound } from "lucide-react";
import { getProfile } from "@/features/users/api.server";
import { requireAdmin } from "@/lib/auth/guards.server";
import { AdminSection } from "@/app/(admin)/components/admin-section";

export const metadata = { title: "Administration" };

const accountStatuses = {
  PendingVerification: "Pending verification",
  Active: "Active",
  Suspended: "Suspended",
  Deactivated: "Deactivated",
} as const;

const sections = [
  { href: "/admin/doctors", label: "Doctors", description: "Manage doctor accounts and details.", icon: Stethoscope },
  { href: "/admin/staff", label: "Staff", description: "Manage reception and admin staff.", icon: UsersRound },
  { href: "/admin/patients", label: "Patients", description: "Review patient accounts and status.", icon: UserRound },
  { href: "/admin/specialties", label: "Specialties", description: "Manage the appointment catalog.", icon: List },
];

export default async function AdminPage() {
  const { token } = await requireAdmin();
  const profile = await getProfile(token);
  const fullName = `${profile.firstName} ${profile.lastName}`;
  const status = accountStatuses[profile.accountStatus] ?? "Unknown";

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6">
      <AdminSection title="Dashboard" />

      <section aria-labelledby="account-summary" className="grid justify-items-center gap-4 rounded-xl border border-[#c8d2df] bg-white p-5 text-center shadow-sm">
        <div className="grid size-14 place-items-center rounded-xl bg-[#edf7f6] text-[#479e9a]">
          <UserRound aria-hidden="true" size={28} strokeWidth={1.6} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <h2 id="account-summary" className="text-lg font-semibold text-[#242424]">{fullName}</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0f7f3] px-2.5 py-1 text-xs font-medium text-[#32654b]">
              <CircleCheck aria-hidden="true" size={13} />
              {status}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-[#626a78]">
            <span className="inline-flex items-center gap-2"><Mail aria-hidden="true" size={15} />{profile.email}</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck aria-hidden="true" size={15} />Administrator</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="quick-access" className="grid justify-items-center gap-4">
        <h2 id="quick-access" className="text-center text-base font-semibold text-[#242424]">Quick access</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map(({ href, label, description, icon: Icon }) => (
            <Link key={href} href={href} prefetch={false} className="group flex min-h-36 flex-col items-center justify-between rounded-xl border border-[#c8d2df] bg-white p-4 text-center outline-offset-4 shadow-sm transition-colors hover:border-[#479e9a] hover:bg-[#f8fcfb] focus-visible:outline-2 focus-visible:outline-[#479e9a]">
              <div className="relative flex w-full items-start justify-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-[#edf7f6] text-[#479e9a]">
                  <Icon aria-hidden="true" size={19} strokeWidth={1.7} />
                </span>
                <ArrowUpRight aria-hidden="true" size={17} className="absolute right-0 top-0 text-[#737986] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#242424]">{label}</h3>
                <p className="mt-1 text-sm leading-5 text-[#626a78]">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
