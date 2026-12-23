import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { useQuiz } from "../context/QuizContext";
import QuizActionBar from "../components/QuizActionBar";
import { emulsionColors, satinColors, glossColors, texcoatColors } from "../data/colors";
import { getAllowedPaintTypes, isStep3Skipped } from "../utils/quizFlow";

const PAINT_FINISHES = [
  {
    id: "Emulsion",
    title: "Emulsion",
    desc: "Flat matte walls",
    swatchStyle: {
      background: "#EAD8A4",
    },
    sheenLabel: "MATTE",
    accent: "#E04F26",
  },
  {
    id: "Satin",
    title: "Satin",
    desc: "Wipeable soft sheen",
    swatchStyle: {
      background:
        "linear-gradient(135deg, #5F9EA3 0%, #8CC8CC 42%, #71B5B8 58%, #4F8C90 100%)",
    },
    sheenLabel: "SILKY",
    accent: "#1E4D3B",
  },
  {
    id: "Texcoat",
    title: "Texcoat",
    desc: "Exterior weather texture",
    swatchStyle: {
      backgroundColor: "#C88A65",
      backgroundImage:
        "radial-gradient(rgba(255,255,255,0.22) 1.2px, transparent 1.2px), radial-gradient(rgba(23,22,21,0.12) 1px, transparent 1px)",
      backgroundSize: "10px 10px",
      backgroundPosition: "0 0, 5px 5px",
    },
    sheenLabel: "TEXTURED",
    accent: "#BC7A58",
  },
  {
    id: "Gloss",
    title: "Gloss",
    desc: "Doors, trims & gates",
    swatchStyle: {
      background:
        "linear-gradient(125deg, #1E4D3B 0%, #2C6B53 38%, rgba(255,255,255,0.55) 48%, #1E4D3B 58%, #123326 100%)",
    },
    sheenLabel: "HIGH SHINE",
    accent: "#2B6A8E",
  },
];

const STEP3_AUTO_WHO = ["Doors, Windows & Trim", "Bathroom / Toilet", "1-Color Bedroom"];

export default function Step2PaintType() {
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();
  const railRef = useRef(null);

  const selectedPaintType = quizState.paintType;
  const allowedTypes = getAllowedPaintTypes(quizState.room);
  const finishes = PAINT_FINISHES.filter((f) => allowedTypes.includes(f.id));
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (quizState.paintType && !allowedTypes.includes(quizState.paintType)) {
      setAnswer("paintType", "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizState.room]);

  const handleSelectPaintType = (finishId, idx) => {
    setActiveIdx(idx);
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

  const handleScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const cardWidth = el.firstElementChild?.clientWidth || 240;
    const idx = Math.round(el.scrollLeft / (cardWidth + 14));
    setActiveIdx(Math.max(0, Math.min(finishes.length - 1, idx)));
  };

  const scrollToCard = (idx) => {
    const child = railRef.current?.children?.[idx];
    if (child) {
      child.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setActiveIdx(idx);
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

  const desktopCols =
    finishes.length === 2
      ? "md:grid-cols-2 max-w-2xl"
      : finishes.length === 3
      ? "md:grid-cols-3 max-w-4xl"
      : "md:grid-cols-4 max-w-5xl";

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 lg:px-8 pt-4 pb-20 md:py-6 scrollbar-none flex flex-col">
        <div className={`${desktopCols} mx-auto w-full flex-1 flex flex-col lg:flex-none lg:my-auto`}>
          <div className="mb-4 md:mb-7">
            <h1 className="font-display text-[26px] sm:text-[32px] lg:text-[40px] font-extrabold text-text leading-[1.12] tracking-[-0.03em] mb-1.5">
              Choose your <span className="text-primary">paint finish</span>
            </h1>
            <p className="font-body text-[14px] md:text-[15px] text-text-muted">
              Swipe to compare finishes and tap to select.
            </p>
          </div>

          {/* Mobile: Swipeable 3D-feel Finish Swatch Deck centered cleanly in remaining space */}
          <div className="flex-1 flex flex-col justify-center md:block">
            <div
              ref={railRef}
              onScroll={handleScroll}
              className={`flex md:grid ${desktopCols} gap-3.5 md:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-5 px-7 md:mx-0 md:px-0 py-3 scrollbar-none`}
            >
              {finishes.map((finish, idx) => {
                const isSelected = selectedPaintType === finish.id;
                const isFocused = idx === activeIdx;
                return (
                  <button
                    key={finish.id}
                    type="button"
                    onClick={() => handleSelectPaintType(finish.id, idx)}
                    className={`text-left w-[72vw] max-w-[264px] md:w-auto md:max-w-none shrink-0 snap-center rounded-[24px] bg-white overflow-hidden transition-all duration-300 ease-out cursor-pointer ${
                      isSelected
                        ? "ring-2 ring-primary ring-offset-2 ring-offset-white shadow-[0_20px_42px_rgba(224,79,38,0.18)] -translate-y-1.5 scale-100"
                        : isFocused
                        ? "border border-black/12 shadow-[0_14px_30px_rgba(23,22,21,0.08)] scale-100 hover:-translate-y-1"
                        : "border border-black/[0.08] shadow-xs scale-[0.93] opacity-80 md:scale-100 md:opacity-100 hover:border-black/20 hover:-translate-y-1"
                    }`}
                  >
                    {/* Visual Paint-Finish Texture Swatch */}
                    <div
                      className="h-44 md:h-40 w-full relative border-b border-black/[0.06]"
                      style={finish.swatchStyle}
                    >
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/88 backdrop-blur-sm font-num text-[10px] font-extrabold tracking-[0.08em] text-text">
                        {finish.sheenLabel}
                      </span>

                      {isSelected && (
                        <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shadow-md">
                          <Check size={14} strokeWidth={3} />
                        </span>
                      )}
                    </div>

                    {/* Clean Minimal Footer: Title + Short 3-Word Subtitle */}
                    <div className="p-4 md:p-5">
                      <div className="font-display text-[19px] md:text-[21px] font-extrabold text-text tracking-[-0.02em]">
                        {finish.title}
                      </div>
                      <p className="font-body text-[13px] text-text-muted mt-0.5">
                        {finish.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile Swipe Dots */}
            <div className="flex md:hidden items-center justify-center gap-1.5 mt-3">
              {finishes.map((f, idx) => (
                <button
                  key={f.id}
                  type="button"
                  aria-label={`View ${f.title}`}
                  onClick={() => scrollToCard(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIdx ? "w-5 bg-primary" : "w-1.5 bg-black/15"
                  }`}
                />
              ))}
            </div>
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
