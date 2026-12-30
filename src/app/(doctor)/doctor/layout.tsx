import { DoctorNavigation } from "./components/doctor-navigation";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen md:flex">
      <DoctorNavigation />
      <div className="min-w-0 flex-1 bg-[#f7f8f7] text-[#20313a]">
        <header className="hidden h-16 items-center justify-between border-b border-[#dde5e3] bg-white px-6 md:flex md:px-9">
          <span className="text-sm font-semibold text-[#68777d]">Doctor portal</span>
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-full bg-[#e8f4f2] text-[10px] font-semibold text-[#176b6a]"
          >
            DR
          </span>
        </header>
        <main id="contenido" className="min-h-screen md:min-h-[calc(100vh-64px)]">
          {children}
        </main>
      </div>
    </div>
  );
}
