import Link from "next/link";
import { getProfile } from "@/features/users/api.server";
import { requireAdmin } from "@/lib/auth/guards.server";
import { LogOut } from "lucide-react";
import { AdminNavigation } from "../components/admin-navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token } = await requireAdmin();
  const profile = await getProfile(token);
  const fullName = `${profile.firstName} ${profile.lastName}`;

  return (
    <div className="grid min-h-svh grid-cols-[220px_minmax(0,1fr)] max-[600px]:grid-cols-1">
      <aside className="flex flex-col border-r border-[#c7d1de] bg-white px-5 py-7 min-[601px]:sticky min-[601px]:top-0 min-[601px]:h-dvh min-[601px]:self-start min-[601px]:overflow-y-auto max-[600px]:border-r-0 max-[600px]:border-b max-[600px]:p-5">
        <Link className="inline-flex w-fit flex-col gap-1" href="/" prefetch={false} aria-label="MHS home">
          <span className="text-[28px] font-bold leading-none text-[#243854]">MHS</span>
          <span className="text-xs text-[#636b78]">Administration</span>
        </Link>
        <div className="mt-7">
          <AdminNavigation />
        </div>
        <div className="mt-8 border-t border-[#c7d1de] pt-4">
          <p className="text-[13px] font-bold text-[#243854]">Administrator</p>
          <p className="mt-2 text-xs leading-5 text-[#636b78]">
            <span className="block">{profile.email}</span>
            <span className="block">{fullName}</span>
          </p>
        </div>
        <div className="mt-auto pt-10">
          <Link href="/" prefetch={false} className="mt-6 inline-flex min-h-10 items-center gap-3 text-xs font-medium text-[#626a78] hover:text-[#479e9a]">
            <LogOut aria-hidden="true" size={16} strokeWidth={1.7} /> Back to site
          </Link>
        </div>
      </aside>
      <main id="contenido" className="bg-[#f5f7fb] p-8 max-[600px]:p-4">
        {children}
      </main>
    </div>
  );
}
