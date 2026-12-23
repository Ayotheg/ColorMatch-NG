import { useLocation } from "react-router-dom";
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

  const traySwatches = [
    chosenShadeHex || "#E04F26",
    matchingHex || "#71B5B8",
    "#1E4D3B",
  ];

  return (
    <div className="bg-white border-b border-black/[0.05] relative z-20 shrink-0">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-2.5 pb-2.5">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-num text-[11.5px] font-extrabold text-primary bg-primary-soft px-2.5 py-0.5 rounded-full shrink-0">
              {currentStep} / {TOTAL_STEPS}
            </span>
            <span className="font-display text-[13px] font-bold tracking-normal text-text truncate">
              {currentStepObj.label}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {chosenShadeHex && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F6F5F2] border border-black/[0.06] font-body text-xs text-text">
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
                  className="w-4 h-4 rounded-full border-2 border-white shadow-xs transition-colors duration-300"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 w-full">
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
                className="flex-1 h-[4px] rounded-full bg-black/[0.07] overflow-hidden"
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
  );
}

export default ProgressBar;
