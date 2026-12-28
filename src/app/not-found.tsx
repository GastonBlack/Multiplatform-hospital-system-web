import Link from "next/link";
import { ArrowLeft, Hospital } from "lucide-react";

export default function NotFound() {
  return (
    <main
      id="contenido"
      className="grid min-h-svh place-items-center bg-mhs-surface px-4 py-10 text-mhs-on-surface sm:px-6"
    >
      <section className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-mhs-surface-border bg-mhs-surface-raised shadow-sm md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative flex min-h-64 flex-col justify-between overflow-hidden bg-mhs-primary p-7 text-mhs-on-primary sm:min-h-80 sm:p-9 md:min-h-[440px]">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-mhs-on-primary/15">
              <Hospital aria-hidden="true" size={23} strokeWidth={1.8} />
            </span>
            <span className="text-lg font-bold tracking-tight">MHS</span>
          </div>

          <div aria-hidden="true" className="relative mx-auto my-9 grid size-44 place-items-center sm:size-52">
            <span className="absolute inset-0 rounded-full border border-mhs-on-primary/25" />
            <span className="absolute inset-4 rounded-full border border-mhs-on-primary/20" />
            <span className="grid size-28 place-items-center rounded-full bg-mhs-on-primary/15 sm:size-32">
              <Hospital size={58} strokeWidth={1.35} />
            </span>
            <span className="absolute bottom-1 right-0 rounded-lg bg-mhs-clinical-info px-3 py-1.5 text-lg font-bold tracking-wide shadow-sm sm:right-1 sm:text-xl">
              404
            </span>
          </div>

          <p className="text-sm font-medium text-mhs-on-primary/90">MHS · Hospital navigation</p>
        </div>

        <div className="flex flex-col justify-center px-7 py-9 sm:px-10 sm:py-12 md:px-14">
          <p className="text-sm font-semibold text-mhs-clinical-info">Page not found</p>
          <h1 className="mt-3 max-w-lg text-3xl font-bold leading-tight tracking-[-0.035em] text-mhs-on-surface sm:text-4xl">
            We couldn’t find that page.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-mhs-on-surface/75">
            The address may have changed, or the page may no longer be available. Return to MHS home to continue.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex min-h-11 w-fit items-center gap-2 rounded-md bg-mhs-primary px-5 py-3 text-sm font-semibold text-mhs-on-primary transition-colors hover:bg-mhs-primary-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-mhs-clinical-info"
          >
            <ArrowLeft aria-hidden="true" size={17} />
            Return to MHS home
          </Link>
        </div>
      </section>
    </main>
  );
}
