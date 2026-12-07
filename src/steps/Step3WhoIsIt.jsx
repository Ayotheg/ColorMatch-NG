import { useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Palette, Layers, Sparkles, ShieldCheck, Check } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import QuizActionBar from "../components/QuizActionBar";
import { isStep3Skipped } from "../utils/quizFlow";

const PAINT_STYLES = [
  {
    id: "single",
    title: "One clean color",
    tag: "SIMPLE & NEAT",
    who: "One clean color",
    desc: "Same shade on all walls (+ white ceiling indoors). Simple, neat, budget-friendly.",
    icon: Palette,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
  },
  {
    id: "paired",
    title: "Two colors",
    tag: "MAIN + STANDOUT",
    who: "Two colors",
    desc: "Main walls + 1 standout wall (TV wall) — or for houses, body + lower band/pillars.",
    icon: Layers,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
  },
  {
    id: "auto",
    title: "Not sure — let Matchi decide",
    tag: "WE'LL HANDLE IT",
    who: "Let Matchi decide",
    desc: "We apply the best default for your room and finish.",
    icon: Sparkles,
    iconBg: "bg-[#E3EFF5]",
    iconColor: "text-[#2B6A8E]",
  },
];

function getBadge(optionId, state) {
  if (optionId === "single" && (state.room === "Kitchen" || state.paintType === "Satin")) {
    return "Recommended";
  }
  if (
    optionId === "paired" &&
    ((state.room === "Living Room" && state.paintType === "Emulsion") ||
      (state.room === "Exterior" && state.paintType === "Texcoat"))
  ) {
    return "Popular";
  }
  return null;
}

export default function Step3WhoIsIt() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedWho = quizState.who;
  const skipped = isStep3Skipped(quizState);

  const handleSelect = (item) => {
    setAnswer("who", item.who);
    setAnswer("colorCountMode", item.id === "auto" ? null : item.id);
  };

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

  if (skipped) return <Navigate to="/step4-color-in-mind" replace />;

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 lg:px-8 pt-2.5 pb-24 md:py-6 scrollbar-none flex flex-col">
        <div className="max-w-6xl mx-auto w-full lg:my-auto">
          <div className="mb-5 md:mb-6 lg:mb-7">
            <h1 className="font-title text-[27px] sm:text-[32px] lg:text-[42px] font-black text-text leading-[1.12] tracking-tight mb-2">
              How do you want to <span className="font-brand font-extrabold text-primary">paint it</span>?
            </h1>
            <p className="font-body text-[14px] md:text-[15px] lg:text-base text-text-muted leading-relaxed max-w-2xl">
              Most homes use one clean color. Pick two only if you want a standout wall or lower band.
            </p>
          </div>

          {/* Mobile: airy single-column horizontal cards | Tablet/Desktop: spacious 2x2 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 md:gap-4 lg:gap-5 mb-5">
            {PAINT_STYLES.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedWho === item.who;
              const badge = getBadge(item.id, quizState);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`text-left p-4 md:p-5 lg:p-6 rounded-[22px] lg:rounded-[26px] sm:min-h-[156px] lg:min-h-[168px] flex flex-row sm:flex-col lg:flex-row items-center sm:items-start lg:items-center justify-start sm:justify-between lg:justify-start gap-4 lg:gap-5 relative transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  {isSelected ? (
                    <span className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-primary text-white flex items-center justify-center absolute top-4 right-4 lg:top-5 lg:right-5 shadow-sm">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="w-5 h-5 rounded-full border border-[#D5CCC0] bg-white/80 absolute top-4 right-4 lg:top-5 lg:right-5" />
                  )}

                  <div
                    className={`w-11 h-11 lg:w-14 lg:h-14 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? "bg-primary text-white" : `${item.iconBg} ${item.iconColor}`
                    }`}
                  >
                    <Icon size={22} strokeWidth={1.9} />
                  </div>

                  <div className="min-w-0 pr-7 sm:pr-0 lg:pr-8">
                    <span
                      className={`font-button text-[9.5px] lg:text-[10px] font-extrabold tracking-[0.09em] uppercase ${
                        isSelected ? "text-primary" : "text-text-soft"
                      }`}
                    >
                      {item.tag}
                    </span>
                    {badge && (
                      <span className="ml-2 inline-block font-heading text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-primary-soft text-primary align-middle">
                        {badge}
                      </span>
                    )}
                    <div className="font-title text-[16.5px] md:text-[18px] lg:text-[21px] font-extrabold text-text mt-0.5 leading-snug">
                      {item.title}
                    </div>
                    <p className="font-body text-[13px] md:text-[13.5px] lg:text-[14px] text-text-muted mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-white/75 backdrop-blur-md border border-white/95 rounded-[20px] p-4 flex items-center gap-3.5">
            <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <ShieldCheck size={18} />
            </div>
            <p className="font-body text-[13px] lg:text-sm text-text-muted leading-relaxed">
              Bedrooms and bathrooms are always painted in one clean color, so we skip this step for them.
            </p>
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
