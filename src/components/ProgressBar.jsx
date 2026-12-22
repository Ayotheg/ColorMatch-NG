import { useLocation, useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { useQuiz } from "../context/QuizContext";
import {
  emulsionColors,
  satinColors,
  glossColors,
  texcoatColors,
} from "../data/colors";

const STEPS = [
  { path: "/step1-room", label: "Room", step: 1 },
  { path: "/exterior", label: "Exterior", step: 1 },
  { path: "/step2-paint-type", label: "Finish", step: 2 },
  { path: "/step3-who-is-it", label: "Style", step: 3 },
  { path: "/step4-color-in-mind", label: "Color", step: 4 },
  { path: "/step5-matching", label: "Match", step: 5 },
  { path: "/step6-concerns", label: "Details", step: 6 },
];

const TOTAL_STEPS = 6;

// Signature Nigerian paint pigment spectrum for the 6-step progress track
const STEP_PIGMENTS = [
  "#E04F26", // Studio Coral
  "#F28B30", // Warm Tangerine
  "#E5B96B", // Warm Ochre
  "#71B5B8", // Sky Blue
  "#2F7358", // Emerald Leaf
  "#1E4D3B", // National Forest
];

const ALL_SWATCHES = [
  ...emulsionColors,
  ...satinColors,
  ...glossColors,
  ...texcoatColors,
];

function resolveSelectedColorHex(colorName) {
  if (!colorName || colorName === "No preference") return null;
  const found = ALL_SWATCHES.find(
    (c) => c.name.toLowerCase() === String(colorName).toLowerCase()
  );
  return found?.hex || null;
}

function ProgressBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { quizState } = useQuiz();

  const currentStepObj = STEPS.find((s) => s.path === pathname);

  if (!currentStepObj) {
    return null;
  }

  const currentStep = currentStepObj.step;
  const chosenShadeHex =
    quizState.hasColorInMind === true
      ? resolveSelectedColorHex(quizState.colorInMind)
      : null;
  const matchingHex =
    quizState.matching?.length > 0 && !quizState.matching.includes("Nothing")
      ? quizState.matchingColor || null
      : null;

  // Live paint tray dots: start with brand studio triad, evolve as user picks real pigments
  const traySwatches = [
    chosenShadeHex || "#E04F26",
    matchingHex || "#71B5B8",
    "#1E4D3B",
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md border-b border-black/[0.06] md:border-b-0 md:bg-transparent md:backdrop-blur-none relative z-20 shrink-0">
      {/* Mobile-Only Slim Studio Header (~52px) — replaces floating NavBar on quiz steps */}
      <div className="md:hidden px-4 pt-[max(0.65rem,env(safe-area-inset-top))] pb-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/saved")}
          aria-label="Exit studio"
          title="Exit studio"
          className="w-9 h-9 rounded-full bg-[#F6F5F2] hover:bg-[#ECEAE5] border border-black/[0.06] text-text flex items-center justify-center active:scale-92 transition-all cursor-pointer shrink-0"
        >
          <X size={16} strokeWidth={2.2} />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="font-num text-[11.5px] font-extrabold text-primary bg-primary-soft/80 px-2.5 py-0.5 rounded-full">
            {currentStep} / {TOTAL_STEPS}
          </span>
          <span className="font-display text-[13px] font-bold tracking-normal text-text truncate">
            {currentStepObj.label}
          </span>
        </div>

        {/* Live Paint Tray Preview */}
        <div
          aria-hidden="true"
          className="flex items-center -space-x-1.5 shrink-0 pr-0.5"
        >
          {traySwatches.map((hex, i) => (
            <span
              key={i}
              className="w-5 h-5 rounded-full border-2 border-white shadow-xs transition-colors duration-300"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      </div>

      {/* Desktop Step Header */}
      <div className="hidden md:block px-6 lg:px-8 pt-1 pb-2.5">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <span className="font-num text-[12.5px] font-extrabold text-primary bg-primary-soft/75 px-3 py-0.5 rounded-full">
                0{currentStep}
                <span className="text-primary/55 font-semibold"> / 0{TOTAL_STEPS}</span>
              </span>
              <span className="font-button text-[11px] font-bold tracking-[0.09em] uppercase text-text-muted">
                {currentStepObj.label}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {chosenShadeHex && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F6F5F2] border border-black/[0.06] font-body text-xs text-text">
                  <span
                    className="w-3 h-3 rounded-full border border-black/15"
                    style={{ backgroundColor: chosenShadeHex }}
                  />
                  <span className="font-medium">{quizState.colorInMind}</span>
                </span>
              )}
              <div aria-hidden="true" className="flex items-center -space-x-1.5">
                {traySwatches.map((hex, i) => (
                  <span
                    key={i}
                    className="w-5 h-5 rounded-full border-2 border-white shadow-xs transition-colors duration-300"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full">
            {Array.from({ length: TOTAL_STEPS }, (_, idx) => {
              const stepNum = idx + 1;
              const isFilled = stepNum <= currentStep;
              const fillColor =
                stepNum === currentStep && chosenShadeHex
                  ? chosenShadeHex
                  : STEP_PIGMENTS[idx];
              return (
                <div
                  key={stepNum}
                  className="flex-1 h-[5px] rounded-full bg-black/[0.07] overflow-hidden"
                >
                  <div
                    className="h-full rounded-full transition-all duration-400 ease-out"
                    style={{
                      width: isFilled ? "100%" : "0%",
                      backgroundColor: fillColor,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Full-Bleed Crisp 3px Pigment Progress Track */}
      <div className="md:hidden flex items-center gap-1 px-4 pb-2">
        {Array.from({ length: TOTAL_STEPS }, (_, idx) => {
          const stepNum = idx + 1;
          const isFilled = stepNum <= currentStep;
          const fillColor =
            stepNum === currentStep && chosenShadeHex
              ? chosenShadeHex
              : STEP_PIGMENTS[idx];
          return (
            <div
              key={stepNum}
              className="flex-1 h-[3.5px] rounded-full bg-black/[0.07] overflow-hidden"
            >
              <div
                className="h-full rounded-full transition-all duration-400 ease-out"
                style={{
                  width: isFilled ? "100%" : "0%",
                  backgroundColor: fillColor,
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ProgressBar;
