import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layers, Sparkles, ShieldCheck, Droplet, Check } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassBackButton, GlassAccountChip } from "../components/Navbar";
import QuizActionBar from "../components/QuizActionBar";

const PAINT_FINISHES = [
  {
    id: "Emulsion",
    title: "Emulsion",
    tag: "Budget Friendly",
    sub: "MATTE FINISH",
    desc: "Flat architectural finish that hides wall flaws cleanly. Ideal for bedrooms, ceilings & lounges.",
    icon: Layers,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
  },
  {
    id: "Satin",
    title: "Satin",
    tag: "Best for Kids",
    sub: "WIPEABLE SHEEN",
    desc: "Silky, scrub-resistant coat that shrugs off stains and fingerprints without trapping tropical heat.",
    icon: Sparkles,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
  },
  {
    id: "Texcoat",
    title: "Texcoat",
    tag: "Exterior Only",
    sub: "WEATHERPROOF",
    desc: "Thick textured protective coat engineered for intense Nigerian sunlight and heavy rainy seasons.",
    icon: ShieldCheck,
    iconBg: "bg-[#EFEAE2]",
    iconColor: "text-[#5A5248]",
  },
  {
    id: "Gloss",
    title: "Gloss",
    tag: "Trims & Doors",
    sub: "HIGH SHINE",
    desc: "Mirror-like durable coat built for trims, doors, compound gates, classrooms & high-wear edges.",
    icon: Droplet,
    iconBg: "bg-[#E3EFF5]",
    iconColor: "text-[#2B6A8E]",
  },
];

export default function Step5PaintType() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedPaintType = quizState.paintType;

  useEffect(() => {
    setNavbar({
      left: <GlassBackButton onClick={() => navigate("/step4-matching")} />,
      center: <BrandLockup onClick={() => navigate("/saved")} />,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-1 pb-4 md:py-6 scrollbar-none flex flex-col">
        <div className="max-w-6xl mx-auto w-full lg:my-auto">
          <div className="mb-3.5 md:mb-6 lg:mb-7">
            <h1 className="font-title text-[25px] sm:text-[30px] lg:text-[42px] font-black text-text leading-[1.06] tracking-tight mb-1.5">
              Choose your <span className="font-brand font-extrabold text-primary">paint finish</span>
            </h1>
            <p className="font-body text-[13px] md:text-[15px] lg:text-base text-text-muted leading-snug max-w-2xl">
              Pick the sheen and texture that fits how this space is used every day.
            </p>
          </div>

          {/* Mobile: compact 2x2 | Desktop: spacious 2x2 landscape cards with consistent alignment */}
          <div className="grid grid-cols-2 gap-2.5 md:gap-4 lg:gap-5">
            {PAINT_FINISHES.map((finish) => {
              const Icon = finish.icon;
              const isSelected = selectedPaintType === finish.id;
              return (
                <button
                  key={finish.id}
                  type="button"
                  onClick={() => setAnswer("paintType", finish.id)}
                  className={`text-left p-3.5 md:p-5 lg:p-6 rounded-[20px] lg:rounded-[26px] min-h-[158px] lg:min-h-[180px] flex flex-col justify-between relative transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  {/* Top Row: Icon + Finish Eyebrow + Selection Indicator */}
                  <div className="flex items-start justify-between gap-3 w-full">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 md:w-11 md:h-11 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "bg-primary text-white"
                            : `${finish.iconBg} ${finish.iconColor}`
                        }`}
                      >
                        <Icon size={20} strokeWidth={1.9} />
                      </div>
                      <div className="hidden lg:flex flex-col">
                        <span className="font-button text-[10px] font-extrabold tracking-[0.09em] uppercase text-text-soft">
                          {finish.sub}
                        </span>
                        <span
                          className={`inline-block w-fit font-heading text-[11px] font-semibold px-2.5 py-0.5 rounded-full mt-1 ${finish.iconBg} ${finish.iconColor}`}
                        >
                          {finish.tag}
                        </span>
                      </div>
                    </div>

                    {isSelected ? (
                      <span className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-primary text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Check size={13} strokeWidth={3} />
                      </span>
                    ) : (
                      <span className="w-5 h-5 rounded-full border border-[#D5CCC0] bg-white/80 shrink-0" />
                    )}
                  </div>

                  {/* Bottom Content: strictly aligned across all 4 cards */}
                  <div className="mt-3 lg:mt-5">
                    <span
                      className={`lg:hidden inline-block font-heading text-[9px] font-semibold px-2 py-0.5 rounded-full mb-1 ${finish.iconBg} ${finish.iconColor}`}
                    >
                      {finish.tag}
                    </span>
                    <div className="font-title text-[16px] md:text-[19px] lg:text-[22px] font-extrabold text-text leading-tight">
                      {finish.title}
                    </div>
                    <p className="font-body text-[11px] md:text-[13px] lg:text-[14.5px] text-text-muted leading-relaxed mt-1 lg:mt-1.5">
                      {finish.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <QuizActionBar
        onBack={() => navigate("/step4-matching")}
        to="/step6-concerns"
        label="Continue"
        disabled={!selectedPaintType}
        hint={
          selectedPaintType
            ? `Selected finish: ${selectedPaintType}`
            : "Select a paint finish to continue"
        }
      />
    </div>
  );
}
