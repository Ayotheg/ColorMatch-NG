import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    id: "real-codes",
    question: "Are these real paint codes I can buy in Nigerian paint shops?",
    answer:
      "Yes. All 70 shades are verified directly against Finecoat/Shield and Prestige physical color charts across Emulsion, Satin, Texcoat, and Gloss. You can take the Walk-In Shop Slip straight to your local dealer.",
  },
  {
    id: "no-account",
    question: "Do I need an account to use ColorMatch NG?",
    answer:
      "No. You can use the 6-Step Studio, browse the full 70-shade catalog, and try Matchi AI as a guest right away. Signing in with Google or email is optional and keeps your saved palettes synced across devices.",
  },
  {
    id: "finish-differences",
    question: "Which finish should I pick — Emulsion, Satin, Texcoat, or Gloss?",
    answer:
      "Emulsion is matte for standard interior walls and ceilings. Satin has a wipeable sheen ideal for living lounges, kitchens, and kids' rooms. Texcoat is a weather-tough textured finish for exterior facades and fences. Gloss Enamel is strictly for doors, window frames, burglary-proof bars, and gates.",
  },
  {
    id: "tin-sizes",
    question: "What tin sizes are available, and how many tins should I buy?",
    answer:
      "Emulsion, Satin, and Texcoat are sold in standard 4L and 20L drums, while Gloss comes in 4L tins. Because wall height, surface roughness, and number of coats vary by building, have your painter confirm exact tin counts using your shop slip.",
  },
  {
    id: "photo-matching",
    question: "Can Matchi AI match my existing floor tiles or curtains?",
    answer:
      "Yes. Open Matchi AI, snap or upload a photo of your room, and it analyzes your lighting and tiles to recommend verified wall, ceiling, and standout pairings that won't clash.",
  },
];

export default function LandingFaq() {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

  const toggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      data-testid="landing-faq"
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-t border-border/70"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left heading */}
        <div className="lg:col-span-4">
          <p className="font-button text-[10px] sm:text-[11px] font-bold tracking-[0.12em] uppercase text-secondary mb-2">
            COMMON QUESTIONS
          </p>
          <h2 className="font-title text-[28px] sm:text-[34px] lg:text-[38px] font-black leading-[1.08] tracking-tight text-text mb-3">
            Quick answers before you paint.
          </h2>
          <p className="font-body text-sm sm:text-[15px] text-text-muted leading-relaxed">
            Straightforward details about Nigerian paint codes, finishes, and
            how ColorMatch NG works.
          </p>
        </div>

        {/* Right accordion list */}
        <div className="lg:col-span-8 space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="atelier-card rounded-2xl overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  data-testid={`faq-toggle-${item.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => toggle(item.id)}
                  className="w-full px-5 sm:px-6 py-4 sm:py-[18px] flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/55"
                >
                  <span className="font-heading text-[14.5px] sm:text-[15.5px] font-semibold text-text leading-snug">
                    {item.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-text-muted transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    className="px-5 sm:px-6 pb-5 pt-0.5 font-body text-[13.5px] sm:text-[14.5px] text-text-muted leading-relaxed border-t border-border/50"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
