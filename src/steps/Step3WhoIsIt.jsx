import { useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Check, Sparkles } from "lucide-react";
import { useQuiz } from "../context/QuizContext";
import QuizActionBar from "../components/QuizActionBar";
import { isStep3Skipped } from "../utils/quizFlow";

function OneColorIllustration() {
  return (
    <svg viewBox="0 0 220 130" className="w-full h-full" fill="none" aria-hidden="true">
      {/* Ceiling */}
      <polygon points="0,0 220,0 172,26 48,26" fill="#F8F8F5" stroke="#E7E5E4" strokeWidth="1" />
      {/* Left Wall */}
      <polygon points="0,0 48,26 48,104 0,130" fill="#68ACB0" />
      {/* Back Wall — SAME color */}
      <rect x="48" y="26" width="124" height="78" fill="#71B5B8" />
      {/* Right Wall */}
      <polygon points="172,26 220,0 220,130 172,104" fill="#63A5A9" />
      {/* Floor */}
      <polygon points="0,130 48,104 172,104 220,130" fill="#EFEAE2" />
      {/* Minimal Sofa */}
      <rect x="76" y="84" width="68" height="20" rx="5" fill="#2A2725" />
    </svg>
  );
}

function TwoColorIllustration() {
  return (
    <svg viewBox="0 0 220 130" className="w-full h-full" fill="none" aria-hidden="true">
      {/* Ceiling */}
      <polygon points="0,0 220,0 172,26 48,26" fill="#F8F8F5" stroke="#E7E5E4" strokeWidth="1" />
      {/* Left Wall — Main */}
      <polygon points="0,0 48,26 48,104 0,130" fill="#71B5B8" />
      {/* Back Wall — Standout 2nd color */}
      <rect x="48" y="26" width="124" height="78" fill="#EAD8A4" />
      {/* Right Wall — Main */}
      <polygon points="172,26 220,0 220,130 172,104" fill="#65A8AC" />
      {/* Floor */}
      <polygon points="0,130 48,104 172,104 220,130" fill="#EFEAE2" />
      {/* Minimal Sofa */}
      <rect x="76" y="84" width="68" height="20" rx="5" fill="#2A2725" />
    </svg>
  );
}

function AutoDecideIllustration() {
  return (
    <div className="w-full h-full bg-[#F7F6F4] flex items-center justify-center relative overflow-hidden">
      <div className="flex items-center -space-x-3">
        <span className="w-14 h-16 rounded-xl bg-[#E04F26] border-2 border-white shadow-sm -rotate-12" />
        <span className="w-14 h-16 rounded-xl bg-[#EAD8A4] border-2 border-white shadow-sm z-10" />
        <span className="w-14 h-16 rounded-xl bg-[#1E4D3B] border-2 border-white shadow-sm rotate-12" />
      </div>
      <span className="absolute bottom-3 right-3 w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center text-primary">
        <Sparkles size={14} />
      </span>
    </div>
  );
}

const PAINT_STYLES = [
  {
    id: "single",
    title: "One clean color",
    sub: "All walls, one shade",
    who: "One clean color",
    Visual: OneColorIllustration,
  },
  {
    id: "paired",
    title: "Two colors",
    sub: "Main + 1 standout wall",
    who: "Two colors",
    Visual: TwoColorIllustration,
  },
  {
    id: "auto",
    title: "Not sure",
    sub: "Let Matchi decide",
    who: "Let Matchi decide",
    Visual: AutoDecideIllustration,
  },
];

export default function Step3WhoIsIt() {
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();
  const railRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const selectedWho = quizState.who;
  const skipped = isStep3Skipped(quizState);

  if (skipped) return <Navigate to="/step4-color-in-mind" replace />;

  const handleSelect = (item, idx) => {
    setActiveIdx(idx);
    setAnswer("who", item.who);
    setAnswer("colorCountMode", item.id === "auto" ? null : item.id);
  };

  const handleScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const cardWidth = el.firstElementChild?.clientWidth || 240;
    const idx = Math.round(el.scrollLeft / (cardWidth + 14));
    setActiveIdx(Math.max(0, Math.min(PAINT_STYLES.length - 1, idx)));
  };

  const scrollToCard = (idx) => {
    const child = railRef.current?.children?.[idx];
    if (child) {
      child.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setActiveIdx(idx);
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 lg:px-8 pt-4 pb-20 md:py-6 scrollbar-none flex flex-col">
        <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col lg:flex-none lg:my-auto">
          <div className="mb-4 md:mb-7">
            <h1 className="font-display text-[26px] sm:text-[32px] lg:text-[40px] font-extrabold text-text leading-[1.12] tracking-[-0.03em] mb-1.5">
              How do you want to <span className="text-primary">paint it</span>?
            </h1>
            <p className="font-body text-[14px] md:text-[15px] text-text-muted">
              Swipe and pick your wall layout.
            </p>
          </div>

          {/* Mobile: Swipeable 3D-feel Visual Cards centered cleanly in remaining space */}
          <div className="flex-1 flex flex-col justify-center md:block">
            <div
              ref={railRef}
              onScroll={handleScroll}
              className="flex md:grid md:grid-cols-3 gap-3.5 md:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-5 px-7 md:mx-0 md:px-0 py-3 scrollbar-none"
            >
              {PAINT_STYLES.map((item, idx) => {
                const Visual = item.Visual;
                const isSelected = selectedWho === item.who;
                const isFocused = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item, idx)}
                    className={`text-left w-[74vw] max-w-[270px] md:w-auto md:max-w-none shrink-0 snap-center rounded-[24px] bg-white overflow-hidden transition-all duration-300 ease-out cursor-pointer ${
                      isSelected
                        ? "ring-2 ring-primary ring-offset-2 ring-offset-white shadow-[0_20px_42px_rgba(224,79,38,0.18)] -translate-y-1.5 scale-100"
                        : isFocused
                        ? "border border-black/12 shadow-[0_14px_30px_rgba(23,22,21,0.08)] scale-100 hover:-translate-y-1"
                        : "border border-black/[0.08] shadow-xs scale-[0.93] opacity-80 md:scale-100 md:opacity-100 hover:border-black/20 hover:-translate-y-1"
                    }`}
                  >
                    {/* Visual Room / Swatch Illustration */}
                    <div className="h-44 md:h-40 w-full relative border-b border-black/[0.06] overflow-hidden">
                      <Visual />
                      {isSelected && (
                        <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shadow-md">
                          <Check size={14} strokeWidth={3} />
                        </span>
                      )}
                    </div>

                    {/* Clean Minimal Label */}
                    <div className="p-4 md:p-5">
                      <div className="font-display text-[19px] md:text-[20px] font-extrabold text-text tracking-[-0.02em]">
                        {item.title}
                      </div>
                      <p className="font-body text-[13px] text-text-muted mt-0.5">
                        {item.sub}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mobile Swipe Dots */}
            <div className="flex md:hidden items-center justify-center gap-1.5 mt-3">
              {PAINT_STYLES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`View ${item.title}`}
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
        onBack={() => navigate("/step2-paint-type")}
        to="/step4-color-in-mind"
        label="Continue"
        disabled={!selectedWho}
        hint={
          selectedWho
            ? `Paint style: ${selectedWho}`
            : "Choose how you want to paint it"
        }
      />
    </div>
  );
}
