import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import homeAbout from "./assets/home-about.png";
import homeHero from "./assets/home-hero.png";
import teamClinical from "./assets/team-clinical.png";
import teamMedical from "./assets/team-medical.png";
import teamReception from "./assets/team-reception.png";
import teamSupport from "./assets/team-support.png";
import { SiteFooter } from "./components/site-footer";

const whyUs = [
  { title: "Accessible", description: "A direct starting point for the next action." },
  { title: "Connected", description: "The same platform supports different hospital roles." },
  { title: "Thoughtful", description: "Every interaction is designed to reduce uncertainty." },
];

const team = [
  { label: "Reception team", description: "Here to help with your visit, appointments and questions.", image: teamReception, alt: "Hospital reception team working together" },
  { label: "Clinical team", description: "Professionals focused on thoughtful, respectful care.", image: teamClinical, alt: "Hospital clinical team in a corridor" },
  { label: "Patient support", description: "Guidance and practical help before and during your visit.", image: teamSupport, alt: "Hospital reception area supporting a visitor" },
  { label: "Medical team", description: "Experienced people working together around each patient.", image: teamMedical, alt: "Hospital medical team gathered together" },
];

export default function HomePage() {
  return (
    <>
      <div data-home-content className="mx-auto grid w-full max-w-[1440px] gap-6 px-4 py-5 sm:px-6 lg:px-10">
        <section aria-labelledby="home-title" className="relative min-h-[610px] overflow-hidden rounded-2xl border border-[#dee3eb] bg-[#e5edf5]">
          <Image
            src={homeHero}
            alt="MHS hospital entrance"
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 1440px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[#25324b]/20" />
          <div className="relative flex min-h-[610px] items-center justify-center p-6 sm:p-10">
            <div className="w-full max-w-[600px] rounded-[14px] border border-[#dee3eb] bg-white p-7 shadow-[0_8px_24px_rgba(36,36,36,0.12)] sm:p-8">
              <p className="text-[11px] font-bold text-[#479e9a]">WELCOME TO MHS</p>
              <h1 id="home-title" className="mt-4 text-4xl leading-[1.06] font-extrabold tracking-[-0.04em] text-[#25324b] sm:text-5xl">
                Good care begins with a clear plan.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#626a78]">
                Find the right service, prepare for your visit and keep the next step in view.
              </p>
              <Link href="/appointments/book" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-[#479e9a] px-4 py-3 text-sm font-semibold text-white hover:bg-[#287a77] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25324b]">
                Book a visit
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section id="about" aria-labelledby="about-title" className="grid gap-8 border border-[#dee3eb] bg-white p-0 lg:grid-cols-[540px_minmax(0,1fr)] lg:gap-8">
          <div className="relative min-h-40 overflow-hidden rounded-xl border border-[#dee3eb] bg-[#e5edf5]">
            <Image src={homeAbout} alt="MHS hospital interior" fill sizes="(max-width: 1023px) 100vw, 540px" className="object-cover" />
          </div>
          <div className="flex flex-col items-start justify-center gap-4 px-6 py-8 sm:px-8 lg:py-10">
            <p className="text-[11px] font-bold text-[#479e9a]">ABOUT THE HOSPITAL</p>
            <h2 id="about-title" className="text-3xl font-bold tracking-tight text-[#25324b] sm:text-4xl">A place to feel looked after.</h2>
            <p className="max-w-2xl text-base leading-relaxed text-[#626a78]">From the moment you arrive, our teams are here to make your visit clear, comfortable and respectful.</p>
            <a href="#why-us" className="inline-flex min-h-11 items-center rounded-md border border-[#aabbd0] px-4 py-3 text-sm font-semibold text-[#479e9a] hover:bg-[#f0f5fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25324b]">Learn about us</a>
          </div>
        </section>

        <section id="why-us" aria-labelledby="why-us-title" className="rounded-[14px] border border-[#dee3eb] bg-[#f0f7f7] p-6 sm:p-8">
          <p className="text-[11px] font-bold text-[#479e9a]">WHY CHOOSE US</p>
          <h2 id="why-us-title" className="mt-2 text-3xl font-bold tracking-tight text-[#25324b]">Care that feels considered</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#626a78]">Every part of your visit should feel organized, welcoming and easy to follow.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {whyUs.map(({ title, description }) => (
              <article key={title} className="rounded-xl border border-[#dee3eb] bg-white p-5">
                <h3 className="text-lg font-bold text-[#25324b]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#626a78]">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="our-team" aria-labelledby="team-title" className="grid gap-5">
          <div>
            <p className="text-[11px] font-bold text-[#479e9a]">OUR PEOPLE</p>
            <h2 id="team-title" className="mt-2 text-3xl font-bold tracking-tight text-[#25324b]">The people you meet matter</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#626a78]">Our reception, clinical and support teams work together to make each visit feel more human.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {team.map(({ label, description, image, alt }) => (
              <article key={label} className="overflow-hidden rounded-xl border border-[#dee3eb] bg-white">
                <div className="relative h-56 overflow-hidden bg-[#e5edf5]">
                  <Image src={image} alt={alt} fill sizes="(max-width: 1279px) 50vw, 25vw" className="object-cover" />
                </div>
                <div className="p-4">
                  <h3 className="text-base font-bold text-[#25324b]">{label}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#626a78]">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="flex flex-col gap-6 rounded-[14px] border border-[#dee3eb] bg-[#f0f5fa] p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="contact-title" className="text-3xl font-bold tracking-tight text-[#25324b]">Need a hand?<span className="block">We are here to help.</span></h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#626a78]">Contact reception for help with appointments, directions or your account.</p>
          </div>
          <Link href="/appointments/book" className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md bg-[#479e9a] px-4 py-3 text-sm font-semibold text-white hover:bg-[#287a77] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25324b]">Contact reception<ArrowRight aria-hidden="true" size={16} /></Link>
        </section>
      </div>
      <SiteFooter />
    </>
  );
}
