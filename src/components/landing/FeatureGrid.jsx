const PILLARS = [
  {
    number: "01",
    accent: "#B24A03",
    title: "60-Second Room Studio",
    description:
      "Answer six quick questions about your room, daylight, floor tiles, and finish rules — our engine builds a tailored palette automatically.",
  },
  {
    number: "02",
    accent: "#1E4D3B",
    title: "Chart-Verified Nigerian Codes",
    description:
      "70 real Finecoat/Shield and Prestige codes across Emulsion, Satin, Texcoat (4L & 20L), and trim-only Gloss (4L). Zero foreign names you can't buy locally.",
  },
  {
    number: "03",
    accent: "#E88D01",
    title: "Shareable Walk-In Paint Slip",
    description:
      "Preview interior walls, exterior facades, or gloss doors & windows live, then export a crisp PNG slip or sync palettes to your account.",
  },
];

export default function FeatureGrid() {
  return (
    <section
      id="features"
      data-testid="landing-features"
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-[540px] mb-8 sm:mb-10">
          <p className="font-num text-[11px] font-bold tracking-[0.12em] uppercase text-primary mb-2">
            03 · WHY COLORMATCH NG
          </p>
          <h2 className="font-display text-[28px] sm:text-[38px] lg:text-[44px] font-extrabold leading-[1.06] tracking-[-0.035em] text-text">
            Built for how Nigerians actually buy paint.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.number}
              className="rounded-[24px] bg-white border border-border p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-6">
                  <span className="font-num text-xs font-extrabold tracking-[0.08em] text-text-muted">
                    {pillar.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-3 h-3 rounded-[3px]"
                    style={{ backgroundColor: pillar.accent }}
                  />
                </div>

                <h3 className="font-display text-xl sm:text-[22px] font-extrabold tracking-tight text-text mb-2.5 leading-snug">
                  {pillar.title}
                </h3>

                <p className="font-body text-sm sm:text-[14.5px] text-text-muted leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
