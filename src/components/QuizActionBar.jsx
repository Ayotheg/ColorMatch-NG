import { ArrowLeft } from "lucide-react";
import Button from "./Button";

/**
 * Responsive Quiz Footer Action Bar:
 * - Mobile (< md): Compact pinned full-width Continue CTA with thumb-friendly breathing room.
 * - Desktop (md+): Full max-w-6xl studio action bar with Back button + selection summary on the left,
 *   and a refined right-aligned primary CTA button so desktop never looks like a stretched mobile screen.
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
  return (
    <div className="shrink-0 px-4 sm:px-6 lg:px-8 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] md:pt-0 md:pb-5 bg-gradient-to-t from-bg via-bg/95 to-transparent md:bg-none">
      {/* Mobile-only compact full-width CTA */}
      <div className="md:hidden w-full">
        <Button
          to={to}
          onClick={onContinue}
          label={label}
          disabled={disabled}
          icon={icon}
        />
      </div>

      {/* Desktop studio action bar aligned with max-w-6xl grid */}
      <div className="hidden md:flex items-center justify-between gap-6 max-w-6xl mx-auto w-full pt-4 border-t border-black/8">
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
  );
}
