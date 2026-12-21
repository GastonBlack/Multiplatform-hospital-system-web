import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardList, Hospital } from "lucide-react";
import hospitalEntrance from "./assets/hospital-entrance.webp";
import { SiteFooter } from "./components/site-footer";

const patientServices = [
  {
    title: "Book an appointment",
    description: "Choose a specialty, compare available times and reserve a visit.",
    href: "/appointments/book",
    icon: CalendarDays,
  },
  {
    title: "My appointments",
    description: "Review your upcoming visits and appointment history.",
    href: "/appointments",
    icon: ClipboardList,
  },
];

export default function HomePage() {
  return (
    <>
    <div data-home-content className="mx-auto grid w-[calc(100%-48px)] max-w-[1120px] gap-10 py-8 max-[600px]:w-[calc(100%-32px)] sm:gap-16 sm:py-12">
      <section aria-labelledby="home-title" className="grid overflow-hidden rounded-2xl bg-[#f0f5fa] lg:grid-cols-[0.9fr_1.1fr]">
        <div className="flex flex-col items-start justify-center px-6 py-9 sm:p-10 lg:p-12">
          <h1 id="home-title" className="text-4xl leading-[1.06] font-extrabold tracking-[-0.045em] text-[#479e9a] sm:text-5xl xl:text-6xl">
            Multiplatform Hospital System
          </h1>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-slate-700">
            Plan your visit, find a specialty and manage your appointments online.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/appointments/book" className="rounded-md bg-[#479e9a] px-4 py-3 text-sm font-semibold text-white hover:bg-[#287a77]">
              Book an appointment
            </Link>
            <a href="#about" className="rounded-md border border-[#aabbd0] px-4 py-3 text-sm font-semibold text-[#479e9a] hover:bg-white">
              About us
            </a>
          </div>
        </div>
        <figure className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[440px]">
          <Image src={hospitalEntrance} alt="Illustration of a contemporary hospital entrance" fill sizes="(max-width: 1023px) calc(100vw - 32px), 620px" fetchPriority="high" loading="eager" className="object-cover" />
          <figcaption className="absolute right-3 bottom-3 rounded bg-slate-950/75 px-2 py-1 text-xs text-white">Illustrative image</figcaption>
        </figure>
      </section>

      <section id="about" aria-labelledby="about-title" className="grid scroll-mt-6 gap-4 border-y border-slate-200 py-8 sm:grid-cols-[1fr_1.4fr] sm:gap-10 sm:px-4 sm:py-10">
        <h2 id="about-title" className="text-3xl font-bold tracking-tight text-[#479e9a]">About us</h2>
        <p className="max-w-xl text-base leading-relaxed text-slate-700">
          Multiplatform Hospital System brings patient access, clinical scheduling and reception into one service. The patient portal gives you a place to plan visits and keep track of your appointments.
        </p>
      </section>

      <section id="patient-services" aria-labelledby="services-title" className="grid scroll-mt-6 gap-5">
        <h2 id="services-title" className="text-3xl font-bold tracking-tight text-[#479e9a]">Patient services</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {patientServices.map(({ title, description, href, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="h-full w-full rounded-xl border border-slate-200 p-5 hover:border-[#aabbd0] hover:bg-[#f0f5fa] sm:p-6">
                <span className="flex items-center justify-between text-[#479e9a]">
                  <Icon size={23} aria-hidden="true" />
                  <ArrowRight size={18} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#479e9a]">{title}</h3>
                <p className="mt-1 text-sm text-slate-700">{description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="contact" aria-labelledby="contact-title" className="grid scroll-mt-6 gap-5 rounded-2xl bg-[#479e9a] p-6 text-white sm:grid-cols-[1fr_1.4fr] sm:p-10">
        <h2 id="contact-title" className="text-3xl font-bold tracking-tight">Contact</h2>
        <div className="flex items-start gap-3">
          <Hospital size={22} className="mt-0.5 shrink-0 text-[#bde4e1]" aria-hidden="true" />
          <div>
            <h3 className="text-base font-semibold">Hospital reception</h3>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-[#effafa]">Visit reception in person for help with identity verification or questions about your patient account.</p>
          </div>
        </div>
      </section>
    </div>
    <SiteFooter />
    </>
  );
}
