import { Link } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./Button";

/**
 * Responsive Quiz Action Control:
 * - Mobile (< md): Symmetrical floating `<` (bottom-left) and `>` (bottom-right) circular glass
 *   icon buttons so zero vertical bar space is consumed and step layouts can breathe.
 * - Desktop (md+): Full max-w-6xl studio action bar with Back button + selection summary on the
 *   left, and a refined right-aligned primary CTA button.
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
  const mobileBackOrbClass =
    "fixed md:hidden left-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 w-[52px] h-[52px] rounded-full flex items-center justify-center backdrop-blur-xl bg-white/92 border border-black/10 text-text shadow-[0_8px_24px_rgba(31,26,23,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] active:scale-92 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55";

  const mobileOrbClass = `fixed md:hidden right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 w-[52px] h-[52px] rounded-full flex items-center justify-center backdrop-blur-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 ${
    disabled
      ? "bg-white/65 border border-black/8 text-text-soft/70 shadow-sm opacity-55 pointer-events-none"
      : "bg-white/92 border border-primary/25 text-primary shadow-[0_8px_24px_rgba(31,26,23,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] active:scale-92 cursor-pointer"
  }`;

  const mobileOrbIcon = (
    <ChevronRight size={24} strokeWidth={1.75} className="translate-x-[1px]" />
  );

  return (
    <>
      {/* Mobile-only light floating < Back icon button */}
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          data-testid="mobile-quiz-back"
          aria-label="Go back"
          title="Back"
          className={mobileBackOrbClass}
        >
          <ChevronLeft size={24} strokeWidth={1.75} className="-translate-x-[1px]" />
        </button>
      )}

      {/* Mobile-only light floating > Continue icon button (takes 0px of vertical flex flow) */}
      {to ? (
        <Link
          to={to}
          data-testid="mobile-quiz-continue"
          aria-label={label}
          title={label}
          aria-disabled={disabled}
          tabIndex={disabled ? -1 : undefined}
          className={mobileOrbClass}
        >
          {mobileOrbIcon}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onContinue}
          disabled={disabled}
          data-testid="mobile-quiz-continue"
          aria-label={label}
          title={label}
          className={mobileOrbClass}
        >
          {mobileOrbIcon}
        </button>
      )}

      {/* Desktop studio action bar aligned with max-w-6xl grid */}
      <div className="hidden md:block shrink-0 px-6 lg:px-8 pt-0 pb-5">
        <div className="flex items-center justify-between gap-6 max-w-6xl mx-auto w-full pt-4 border-t border-black/8">
          <div className="flex items-center gap-4 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="h-11 px-4 rounded-full bg-white/85 hover:bg-white border border-border/90 text-text font-heading text-sm font-semibold inline-flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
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

          <div className="w-[270px] lg:w-[290px] shrink-0">
            <Button
              to={to}
              onClick={onContinue}
              label={label}
              disabled={disabled}
              icon={icon}
            />
          </div>
        </div>
      </div>
    </>
  );
}
