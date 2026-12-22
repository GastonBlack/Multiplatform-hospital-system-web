import Link from "next/link";
import { CalendarDays, ClipboardList, Hospital, Mail, MapPin, Phone } from "lucide-react";

const navigationColumns = [
  [
    { label: "About Us", href: "/#about" },
    { label: "Patient Services", href: "/#patient-services" },
    { label: "Contact Us", href: "/#contact" },
  ],
  [
    { label: "Book an Appointment", href: "/appointments/book" },
    { label: "My Appointments", href: "/appointments" },
  ],
];

const linkClass = "text-[13px] font-medium transition-colors hover:text-[#287a77] focus-visible:outline-2 focus-visible:outline-offset-4";
const portalLinkClass = "flex size-8 items-center justify-center rounded-full text-white transition-transform hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25324b]";

export function SiteFooter() {
  return (
    <footer className="w-full bg-white text-[#1e293b]">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-10">
        <div className="mb-12 border-t border-slate-200" />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <Link
              href="/"
              aria-label="MHS home"
              className="group mb-7 inline-flex items-center gap-2.5 text-[21px] font-bold tracking-tight text-[#25324b] focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <Hospital size={34} strokeWidth={1.7} className="shrink-0 text-[#479e9a] transition-transform group-hover:scale-105" aria-hidden="true" />
              MHS
            </Link>
            <p className="mb-7 max-w-xs text-[13px] leading-relaxed text-[#626a78]">Your trusted hospital.</p>

            <nav aria-label="Hospital information" className="grid grid-cols-2 gap-6">
              {navigationColumns.map((column) => (
                <ul key={column[0].href} className="space-y-3.5">
                  {column.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href} className={linkClass}>{label}</Link>
                    </li>
                  ))}
                </ul>
              ))}
            </nav>
          </div>

          <section aria-labelledby="footer-contact-title" className="lg:col-span-4 lg:pt-1.5">
            <h2 id="footer-contact-title" className="mb-7 text-[15px] font-semibold">Contact</h2>
            <address className="space-y-3.5 text-[13px] leading-relaxed not-italic">
              <p className="flex items-center gap-2">
                <Phone size={14} className="shrink-0 text-[#242424]" aria-hidden="true" />
                <span className="sr-only">Phone: </span>
                +1 (202) 555-0147
              </p>
              <p className="flex items-center gap-2">
                <Mail size={14} className="shrink-0 text-[#242424]" aria-hidden="true" />
                <span className="sr-only">Email: </span>
                reception@mhs.example
              </p>
              <p className="flex items-center gap-2">
                <MapPin size={14} className="shrink-0 text-[#242424]" aria-hidden="true" />
                <span className="sr-only">Address: </span>
                120 Harborview Avenue
              </p>
            </address>
          </section>

          <nav aria-labelledby="footer-portal-title" className="lg:col-span-2 lg:pt-1.5">
            <h2 id="footer-portal-title" className="mb-7 text-[15px] font-semibold">Patient Portal</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link href="/appointments/book" aria-label="Book an Appointment" className={portalLinkClass + " bg-[#3b5998]"}>
                <CalendarDays size={15} aria-hidden="true" />
              </Link>
              <Link href="/appointments" aria-label="My Appointments" className={portalLinkClass + " bg-[#287a77]"}>
                <ClipboardList size={15} aria-hidden="true" />
              </Link>
            </div>
          </nav>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-slate-200 pt-7 text-[13px] font-medium">
          <p>© {new Date().getFullYear()} MHS Hospital</p>
          <Link href="/#home-title" className={linkClass}>Back to Top</Link>
        </div>
      </div>
    </footer>
  );
}
