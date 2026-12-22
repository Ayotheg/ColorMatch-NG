import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layers, Sparkles, ShieldCheck, Droplet, Check } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import QuizActionBar from "../components/QuizActionBar";
import { emulsionColors, satinColors, glossColors, texcoatColors } from "../data/colors";
import { getAllowedPaintTypes, isStep3Skipped } from "../utils/quizFlow";

const PAINT_FINISHES = [
  {
    id: "Emulsion",
    title: "Emulsion",
    tag: "Budget Friendly",
    sub: "MATTE WALLS · 4L & 20L",
    desc: "Flat architectural finish that hides wall flaws cleanly. Ideal for bedrooms, lounges & ceilings.",
    icon: Layers,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
    swatchHex: "#B24A03",
  },
  {
    id: "Satin",
    title: "Satin",
    tag: "Best for Kids",
    sub: "WIPEABLE WALLS · 4L & 20L",
    desc: "Silky, scrub-resistant coat. Best as one clean color on all walls.",
    icon: Sparkles,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
    swatchHex: "#1E4D3B",
  },
  {
    id: "Texcoat",
    title: "Texcoat",
    tag: "Exterior Only",
    sub: "EXTERIOR WALLS & FENCE · 4L & 20L",
    desc: "Thick textured protective coat engineered for intense Nigerian sunlight and heavy rainy seasons.",
    icon: ShieldCheck,
    iconBg: "bg-[#EFEAE2]",
    iconColor: "text-[#5A5248]",
    swatchHex: "#BC7A58",
  },
  {
    id: "Gloss",
    title: "Gloss",
    tag: "Trims & Doors",
    sub: "DOORS, WINDOWS & EDGES ONLY · 4L TIN",
    desc: "Not for full walls — gloss traps heat and fumes. Built for doors, window frames, burglar-proof, gates & railings.",
    icon: Droplet,
    iconBg: "bg-[#E3EFF5]",
    iconColor: "text-[#2B6A8E]",
    swatchHex: "#2B6A8E",
  },
];

const EXTERIOR_COPY = {
  Texcoat: { sub: "EXTERIOR WALLS & FENCE · 4L & 20L" },
  Gloss: {
    sub: "GATES, DOORS & RAILINGS · 4L TIN",
    desc: "Durable shine for metal gates, doors, burglar-proof and railings. Not for full walls.",
  },
};

const STEP3_AUTO_WHO = ["Doors, Windows & Trim", "Bathroom / Toilet", "1-Color Bedroom"];

export default function Step2PaintType() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedPaintType = quizState.paintType;
  const isExteriorRoom = quizState.room === "Exterior";
  const allowedTypes = getAllowedPaintTypes(quizState.room);
  const finishes = PAINT_FINISHES.filter((f) => allowedTypes.includes(f.id)).map((f) =>
    isExteriorRoom && EXTERIOR_COPY[f.id] ? { ...f, ...EXTERIOR_COPY[f.id] } : f
  );

  // Clear a stored finish that no longer fits the room (e.g. Texcoat after switching to Bedroom)
  useEffect(() => {
    if (quizState.paintType && !allowedTypes.includes(quizState.paintType)) {
      setAnswer("paintType", "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizState.room]);

  useEffect(() => {
    setNavbar({
      left: (
        <div className="pl-1.5">
          <BrandLockup onClick={() => navigate("/saved")} />
        </div>
      ),
      center: null,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  const handleSelectPaintType = (finishId) => {
    setAnswer("paintType", finishId);
    if (quizState.hasColorInMind === true && quizState.colorInMind) {
      const nextPool =
        finishId === "Texcoat"
          ? texcoatColors
          : finishId === "Gloss"
          ? glossColors
          : finishId === "Satin"
          ? satinColors
          : emulsionColors;
      if (!nextPool.some((c) => c.name === quizState.colorInMind)) {
        setAnswer("colorInMind", "");
        setAnswer("hasColorInMind", null);
      }
    }
  };

  const handleBack = () => {
    navigate(quizState.room === "Exterior" ? "/exterior" : "/step1-room");
  };

  const handleContinue = () => {
    if (isStep3Skipped(quizState)) {
      setAnswer("colorCountMode", "single");
      setAnswer(
        "who",
        quizState.paintType === "Gloss"
          ? "Doors, Windows & Trim"
          : quizState.room === "Bathroom"
          ? "Bathroom / Toilet"
          : "1-Color Bedroom"
      );
      navigate("/step4-color-in-mind");
    } else {
      if (STEP3_AUTO_WHO.includes(quizState.who)) {
        setAnswer("who", "");
        setAnswer("colorCountMode", null);
      }
      navigate("/step3-who-is-it");
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 lg:px-8 pt-4 pb-28 md:py-6 scrollbar-none flex flex-col">
        <div className="max-w-6xl mx-auto w-full lg:my-auto">
          <div className="mb-5 md:mb-6 lg:mb-7">
            <h1 className="font-title text-[27px] sm:text-[32px] lg:text-[42px] font-black text-text leading-[1.12] tracking-tight mb-2">
              Choose your <span className="font-brand font-extrabold text-primary">paint finish</span>
            </h1>
            <p className="font-body text-[14px] md:text-[15px] lg:text-base text-text-muted leading-relaxed max-w-2xl">
              Pick the sheen and texture that fits how this space is used every day.
            </p>
          </div>

          {/* Mobile: airy single-column cards | Tablet/Desktop: spacious 2x2 landscape cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 md:gap-4 lg:gap-5">
            {finishes.map((finish) => {
              const Icon = finish.icon;
              const isSelected = selectedPaintType === finish.id;
              return (
                <button
                  key={finish.id}
                  type="button"
                  onClick={() => handleSelectPaintType(finish.id)}
                  className={`text-left p-4 md:p-5 lg:p-6 rounded-[22px] lg:rounded-[26px] sm:min-h-[168px] lg:min-h-[180px] flex flex-col justify-between relative overflow-hidden transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[4px]"
                    style={{ backgroundColor: isSelected ? "#B24A03" : finish.swatchHex }}
                  />
                  {/* Top Row: Icon + Finish Eyebrow + Selection Indicator */}
                  <div className="flex items-start justify-between gap-3 w-full">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 md:w-11 md:h-11 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "bg-primary text-white"
                            : `${finish.iconBg} ${finish.iconColor}`
                        }`}
                      >
                        <Icon size={21} strokeWidth={1.9} />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-button text-[9.5px] lg:text-[10px] font-extrabold tracking-[0.09em] uppercase text-text-soft">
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
                  <div className="mt-3.5 lg:mt-5">
                    <div className="font-title text-[17.5px] md:text-[19px] lg:text-[22px] font-extrabold text-text leading-snug">
                      {finish.title}
                    </div>
                    <p className="font-body text-[13.5px] lg:text-[14.5px] text-text-muted leading-relaxed mt-1.5">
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
        onBack={handleBack}
        onContinue={handleContinue}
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
