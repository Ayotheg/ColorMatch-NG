import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./Button";

/**
 * Responsive Quiz Action Control:
 * - Mobile (< md): Clean, crisp floating `<` (bottom-left) and `>` (bottom-right) circular
 *   arrow buttons over a subtle white edge fade so scrolling cards never collide harshly.
 * - Desktop (md+): Full max-w-6xl studio action bar with Back button + selection summary on the
 *   left, and a right-aligned primary CTA button.
 */
export default function QuizActionBar({
  onBack,
  onContinue,
  to,
  label = "Continue",
  disabled = false,
  icon,
  hint,
}) {
  const { pathname } = useLocation();
  const hasBottomDock = pathname === "/step1-room";
  const bottomOffsetClass = hasBottomDock
    ? "bottom-[calc(4.75rem+env(safe-area-inset-bottom))]"
    : "bottom-[max(1.25rem,env(safe-area-inset-bottom))]";

  const mobileBackOrbClass =
    `fixed md:hidden left-5 ${bottomOffsetClass} z-40 w-[52px] h-[52px] rounded-full flex items-center justify-center bg-white border border-black/12 text-text shadow-[0_8px_22px_rgba(23,22,21,0.10)] active:scale-92 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55`;

  const mobileOrbClass =
    `fixed md:hidden right-5 ${bottomOffsetClass} z-40 w-[54px] h-[54px] rounded-full flex items-center justify-center bg-primary hover:bg-primary-hover border border-white/25 text-white shadow-[0_10px_26px_rgba(224,79,38,0.34)] active:scale-92 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2`;

  const mobileOrbIcon = (
    <ChevronRight size={25} strokeWidth={2.25} className="translate-x-[1px]" />
  );

  return (
    <>
      {/* Subtle bottom-edge white fade on mobile so scrolling cards transition cleanly under the arrows */}
      <div
        aria-hidden="true"
        className="fixed md:hidden inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white via-white/85 to-transparent pointer-events-none z-30"
      />

      {/* Mobile-only crisp floating < Back arrow button */}
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          data-testid="mobile-quiz-back"
          aria-label="Go back"
          title="Back"
          className={mobileBackOrbClass}
        >
          <ChevronLeft size={24} strokeWidth={2.1} className="-translate-x-[1px]" />
        </button>
      )}

      {/* Mobile-only bold floating > Continue arrow button — appears once an option is chosen */}
      {!disabled &&
        (to ? (
          <Link
            to={to}
            data-testid="mobile-quiz-continue"
            aria-label={label}
            title={label}
            className={mobileOrbClass}
          >
            {mobileOrbIcon}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onContinue}
            data-testid="mobile-quiz-continue"
            aria-label={label}
            title={label}
            className={mobileOrbClass}
          >
            {mobileOrbIcon}
          </button>
        ))}

      {/* Desktop studio action bar aligned with max-w-6xl grid */}
      <div className="hidden md:block shrink-0 px-6 lg:px-8 pt-0 pb-5 bg-white">
        <div className="flex items-center justify-between gap-6 max-w-6xl mx-auto w-full pt-4 border-t border-black/8 min-h-[60px]">
          <div className="flex items-center gap-4 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="h-11 px-4 rounded-full bg-[#F6F5F2] hover:bg-[#ECEAE5] border border-black/[0.08] text-text font-heading text-sm font-semibold inline-flex items-center gap-2 transition-all active:scale-95 cursor-pointer shrink-0"
              >
                <ArrowLeft size={16} strokeWidth={2.1} />
                <span>Back</span>
              </button>
            )}
            {hint && (
              <span className="font-body text-sm text-text-muted truncate">
                {hint}
              </span>
            )}
          </div>

          {!disabled && (
            <div className="w-[270px] lg:w-[290px] shrink-0">
              <Button
                to={to}
                onClick={onContinue}
                label={label}
                icon={icon}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
