import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layers, Sparkles, ShieldCheck, Droplet, Check } from "lucide-react";
import { useQuiz } from "../context/QuizContext";
import QuizActionBar from "../components/QuizActionBar";
import { emulsionColors, satinColors, glossColors, texcoatColors } from "../data/colors";
import { getAllowedPaintTypes, isStep3Skipped } from "../utils/quizFlow";

const PAINT_FINISHES = [
  {
    id: "Emulsion",
    title: "Emulsion",
    desc: "Matte finish for walls & ceilings",
    icon: Layers,
    iconBg: "bg-[#FFF0EB]",
    iconColor: "text-primary",
    swatchHex: "#E04F26",
  },
  {
    id: "Satin",
    title: "Satin",
    desc: "Wipeable silky finish for walls",
    icon: Sparkles,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
    swatchHex: "#1E4D3B",
  },
  {
    id: "Texcoat",
    title: "Texcoat",
    desc: "Weatherproof exterior texture",
    icon: ShieldCheck,
    iconBg: "bg-[#F3ECE6]",
    iconColor: "text-[#8A5A3B]",
    swatchHex: "#BC7A58",
  },
  {
    id: "Gloss",
    title: "Gloss",
    desc: "Shine for doors, trims & gates",
    icon: Droplet,
    iconBg: "bg-[#E3EFF5]",
    iconColor: "text-[#2B6A8E]",
    swatchHex: "#2B6A8E",
  },
];

const STEP3_AUTO_WHO = ["Doors, Windows & Trim", "Bathroom / Toilet", "1-Color Bedroom"];

export default function Step2PaintType() {
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedPaintType = quizState.paintType;
  const allowedTypes = getAllowedPaintTypes(quizState.room);
  const finishes = PAINT_FINISHES.filter((f) => allowedTypes.includes(f.id));

  useEffect(() => {
    if (quizState.paintType && !allowedTypes.includes(quizState.paintType)) {
      setAnswer("paintType", "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizState.room]);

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
        <div className="max-w-4xl mx-auto w-full lg:my-auto">
          <div className="mb-5 md:mb-7">
            <h1 className="font-display text-[26px] sm:text-[32px] lg:text-[40px] font-extrabold text-text leading-[1.12] tracking-[-0.03em] mb-1.5">
              Choose your <span className="text-primary">paint finish</span>
            </h1>
            <p className="font-body text-[14px] md:text-[15px] text-text-muted leading-relaxed">
              Pick the finish for your surface.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5 md:gap-4 lg:gap-5">
            {finishes.map((finish) => {
              const Icon = finish.icon;
              const isSelected = selectedPaintType === finish.id;
              return (
                <button
                  key={finish.id}
                  type="button"
                  onClick={() => handleSelectPaintType(finish.id)}
                  className={`text-left p-4 md:p-5 lg:p-6 rounded-[20px] lg:rounded-[24px] min-h-[132px] md:min-h-[156px] flex flex-col justify-between relative overflow-hidden transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[4px]"
                    style={{ backgroundColor: isSelected ? "#E04F26" : finish.swatchHex }}
                  />

                  <div className="flex items-start justify-between gap-2 w-full">
                    <div
                      className={`w-10 h-10 md:w-11 md:h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "bg-primary text-white"
                          : `${finish.iconBg} ${finish.iconColor}`
                      }`}
                    >
                      <Icon size={20} strokeWidth={1.9} />
                    </div>

                    {isSelected ? (
                      <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    ) : (
                      <span className="w-5 h-5 rounded-full border border-[#D5CCC0] bg-white shrink-0" />
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="font-display text-[17px] md:text-[19px] font-extrabold text-text tracking-[-0.02em] leading-snug">
                      {finish.title}
                    </div>
                    <p className="font-body text-[12.5px] md:text-[13.5px] text-text-muted leading-snug mt-1">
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
