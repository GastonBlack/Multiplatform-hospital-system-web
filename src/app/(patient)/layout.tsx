import { redirect } from "next/navigation";
import { PatientNavigation } from "./components/patient-navigation";
import { ApiError } from "@/lib/api/errors";
import { requirePatient } from "@/lib/auth/guards.server";
import { getProfile } from "@/features/users/api.server";

export default async function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token } = await requirePatient();
  let name = "Patient account";
  try {
    const profile = await getProfile(token);
    name = `${profile.firstName} ${profile.lastName}`;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?expired=1");
    }
    throw error;
  }

  return (
    <div className="min-h-screen md:flex">
      <PatientNavigation name={name} />
      <div className="min-w-0 flex-1 bg-[#f7f8f7] text-[#20313a]">
        <header className="flex h-16 items-center justify-between border-b border-[#dde5e3] bg-white px-6 md:px-9">
          <span className="text-sm font-medium text-[#68777d]">Patient portal</span>
          <span className="grid size-8 place-items-center rounded-full bg-[#e8f4f2] text-xs font-semibold text-[#176b6a]" aria-hidden="true">
            {name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
          </span>
        </header>
        <main id="contenido" className="min-h-[calc(100vh-64px)]">
          {children}
        </main>
      </div>
    </div>
  );
}
