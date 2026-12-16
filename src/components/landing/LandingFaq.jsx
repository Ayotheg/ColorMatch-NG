import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    id: "real-codes",
    question: "Are these real paint codes I can buy in Nigerian paint shops?",
    answer:
      "Yes. All 70 shades are verified directly against Finecoat/Shield and Prestige physical color charts across Emulsion, Satin, Texcoat, and Gloss. Show your Walk-In Shop Slip straight to your dealer.",
  },
  {
    id: "no-account",
    question: "Do I need an account to use ColorMatch NG?",
    answer:
      "No. You can run the 6-Step Studio, browse all 70 shades, and try Matchi AI as a guest right away. Signing in with Google or email is optional and keeps your saved palettes synced across devices.",
  },
  {
    id: "finish-differences",
    question: "Which finish should I pick — Emulsion, Satin, Texcoat, or Gloss?",
    answer:
      "Emulsion is matte for standard interior walls and ceilings. Satin adds a wipeable sheen for living lounges, kitchens, and kids' rooms. Texcoat is weather-tough textured paint for exterior facades and fences. Gloss Enamel is strictly for doors, window frames, burglary-proof bars, and gates.",
  },
  {
    id: "tin-sizes",
    question: "What tin sizes are available, and how many tins should I buy?",
    answer:
      "Emulsion, Satin, and Texcoat come in standard 4L and 20L drums, while Gloss comes in 4L tins. Because wall height, texture, and coat count vary per house, ask your painter to confirm final tin quantities using your shop slip.",
  },
  {
    id: "photo-matching",
    question: "Can Matchi AI match my existing floor tiles or curtains?",
    answer:
      "Yes. Open Matchi AI, snap or upload a photo of your room, and it recommends verified wall, ceiling, and standout pairings that suit your actual lighting and floor tiles.",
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
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-t border-border/80"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-4">
          <p className="font-num text-[11px] font-bold tracking-[0.12em] uppercase text-secondary mb-2">
            04 · COMMON QUESTIONS
          </p>
          <h2 className="font-display text-[28px] sm:text-[36px] font-extrabold leading-[1.08] tracking-[-0.035em] text-text mb-3">
            Quick answers before you paint.
          </h2>
          <p className="font-body text-sm sm:text-[15px] text-text-muted leading-relaxed">
            Honest details about Nigerian paint codes, finishes, and how
            ColorMatch NG works.
          </p>
        </div>

        <div className="lg:col-span-8 divide-y divide-border border-y border-border bg-white rounded-[24px] px-5 sm:px-7">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  data-testid={`faq-toggle-${item.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => toggle(item.id)}
                  className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 rounded-md"
                >
                  <span className="font-display text-[15px] sm:text-[16.5px] font-bold tracking-normal text-text leading-snug">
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
                    className="pb-5 font-body text-[14px] sm:text-[14.5px] text-text-muted leading-relaxed"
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
