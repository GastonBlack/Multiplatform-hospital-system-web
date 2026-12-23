export function RolePortalShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-5xl gap-6 py-8">
      <header className="rounded-2xl border border-[#c8d2df] bg-white p-7 shadow-sm">
        <p className="text-[11px] font-semibold tracking-[0.1em] text-[#626a78]">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.035em] text-[#242424]">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#626a78]">{description}</p>
      </header>
      {children ?? (
        <section className="rounded-2xl border border-dashed border-[#c8d2df] bg-white p-8 text-center text-sm text-[#626a78]">
          This area is ready for the next portal features.
        </section>
      )}
    </div>
  );
}
