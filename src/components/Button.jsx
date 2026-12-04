import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/**
 * Reusable Luminous Terracotta CTA Button with optional Liquid Glass Cradle.
 */
function Button({
  to,
  label = "Continue",
  icon: Icon = ArrowRight,
  glassCradle = true,
  onClick,
  disabled = false,
  className = "",
}) {
  const btnClass = `group relative w-full h-[52px] rounded-full btn-terracotta text-white font-button text-[12.5px] font-bold tracking-[0.07em] uppercase flex items-center justify-center gap-2.5 transition-all duration-300 active:scale-[0.98] overflow-hidden cursor-pointer ${
    disabled ? "opacity-45 pointer-events-none" : ""
  } ${className}`;

  const inner = (
    <>
      <span className="relative z-10 flex items-center gap-2">
        <span>{label}</span>
        {Icon && (
          <Icon
            size={17}
            strokeWidth={2.2}
            className="group-hover:translate-x-0.5 transition-transform"
          />
        )}
      </span>
      <div className="absolute inset-0 bg-white/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </>
  );

  const buttonEl = to ? (
    <Link to={to} className={btnClass} aria-disabled={disabled}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} disabled={disabled} className={btnClass}>
      {inner}
    </button>
  );

  if (!glassCradle) return buttonEl;

  return (
    <div className="p-1.5 rounded-full liquid-glass-cradle w-full">
      {buttonEl}
    </div>
  );
}

export default Button;
