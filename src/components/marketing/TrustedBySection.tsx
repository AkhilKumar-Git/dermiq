const brands = [
  { name: "GlowSkin Clinic", initials: "GS" },
  { name: "StyleCraft Salon", initials: "SC" },
  { name: "DermaCare Mumbai", initials: "DC" },
  { name: "Aura Aesthetics", initials: "AA" },
  { name: "Luxe Beauty Bar", initials: "LB" },
  { name: "SkinFirst Derm", initials: "SF" },
];

export function TrustedBySection() {
  return (
    <section className="border-y border-slate-100 bg-slate-50/50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="mb-8 text-center text-sm font-medium uppercase tracking-wider text-slate-muted">
          Trusted by beauty professionals across India
        </p>
        <div className="grid grid-cols-2 items-center gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((brand) => (
            <div
              key={brand.name}
              className="flex flex-col items-center gap-2 opacity-60 transition-opacity hover:opacity-100"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-slate-200 bg-white">
                <span className="font-mono text-xs font-bold text-slate-muted">
                  {brand.initials}
                </span>
              </div>
              <span className="text-center text-xs text-slate-muted">
                {brand.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
