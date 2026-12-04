import { useLocation } from "react-router-dom";

const STEPS = [
  { path: "/step1-room", label: "ROOM TYPE", step: 1 },
  { path: "/exterior", label: "EXTERIOR SPACE", step: 1 },
  { path: "/step2-who-is-it", label: "USER PROFILE", step: 2 },
  { path: "/step3-color-in-mind", label: "COLOR CHOICE", step: 3 },
  { path: "/step4-matching", label: "COLOR MATCHING", step: 4 },
  { path: "/step5-paint-type", label: "PAINT FINISH", step: 5 },
  { path: "/step6-concerns", label: "FINAL DETAILS", step: 6 },
];

const TOTAL_STEPS = 6;

function ProgressBar() {
  const { pathname } = useLocation();
  const currentStepObj = STEPS.find((s) => s.path === pathname);

  if (!currentStepObj) {
    return null;
  }

  const currentStep = currentStepObj.step;

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-0.5 pb-2.5 lg:pb-3 relative z-10 shrink-0">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-1.5 lg:mb-2">
          <span className="font-num text-[11.5px] lg:text-[13px] font-extrabold text-primary bg-white/85 border border-white/95 shadow-xs px-2.5 lg:px-3.5 py-0.5 lg:py-1 rounded-full">
            0{currentStep}
            <span className="text-text-soft font-semibold"> / 0{TOTAL_STEPS}</span>
          </span>
          <span className="font-button text-[10px] lg:text-[11px] font-bold tracking-[0.09em] uppercase text-text-muted">
            {currentStepObj.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 lg:gap-2 w-full">
          {Array.from({ length: TOTAL_STEPS }, (_, idx) => {
            const stepNum = idx + 1;
            const isCompleted = stepNum < currentStep;
            const isActive = stepNum === currentStep;
            return (
              <div
                key={stepNum}
                className={`progress-bar-segment lg:!h-[5px] ${
                  isCompleted
                    ? "segment-completed"
                    : isActive
                    ? "segment-active"
                    : ""
                }`}
              >
                <div
                  className="segment-fill"
                  style={{ width: isCompleted || isActive ? "100%" : "0%" }}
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