import { useId } from "react";
import { ArrowUpRight } from "lucide-react";

export const BUY_ME_A_MALT_URL = "https://buymeamalt.com/@ayotheg";

/**
 * Custom Nigerian malt bottle vector tuned to Earthen Digital Atelier tones.
 * Uses React useId() so multiple instances on the same page never share gradient IDs.
 */
export function MaltIcon({ size = 20, className = "" }) {
  const uid = useId();
  const bodyGradId = `malt-body-${uid}`;
  const labelGradId = `malt-label-${uid}`;
  const capGradId = `malt-cap-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient
          id={bodyGradId}
          x1="7"
          y1="4"
          x2="17"
          y2="21.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#5C311B" />
          <stop offset="45%" stopColor="#3B1D10" />
          <stop offset="100%" stopColor="#210F08" />
        </linearGradient>
        <linearGradient
          id={labelGradId}
          x1="7.4"
          y1="12.2"
          x2="16.6"
          y2="17.7"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F5AF42" />
          <stop offset="55%" stopColor="#D96518" />
          <stop offset="100%" stopColor="#B24A03" />
        </linearGradient>
        <linearGradient
          id={capGradId}
          x1="9.3"
          y1="1.75"
          x2="14.7"
          y2="4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F8CA74" />
          <stop offset="60%" stopColor="#EFA435" />
          <stop offset="100%" stopColor="#C97A1E" />
        </linearGradient>
      </defs>

      {/* Crown cap + subtle neck lip shadow */}
      <rect
        x="9.5"
        y="3.65"
        width="5"
        height="0.7"
        rx="0.35"
        fill="#1E0E07"
        opacity="0.35"
      />
      <rect
        x="9.3"
        y="1.75"
        width="5.4"
        height="2.2"
        rx="0.9"
        fill={`url(#${capGradId})`}
        stroke="#B36812"
        strokeWidth="0.35"
      />

      {/* Stout Nigerian malt bottle silhouette */}
      <path
        d="M10 3.9H14V6.6C14 8.0 17.2 9.4 17.2 11.8V19.1C17.2 20.43 16.13 21.5 14.8 21.5H9.2C7.87 21.5 6.8 20.43 6.8 19.1V11.8C6.8 9.4 10 8.0 10 6.6V3.9Z"
        fill={`url(#${bodyGradId})`}
        stroke="#6B3A20"
        strokeOpacity="0.45"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />

      {/* Signature warm malt waist label */}
      <rect
        x="7.4"
        y="12.2"
        width="9.2"
        height="5.5"
        rx="1.1"
        fill={`url(#${labelGradId})`}
      />
      <line
        x1="7.8"
        y1="12.8"
        x2="16.2"
        y2="12.8"
        stroke="#3A1B0D"
        strokeOpacity="0.32"
        strokeWidth="0.45"
      />
      <line
        x1="7.8"
        y1="17.1"
        x2="16.2"
        y2="17.1"
        stroke="#3A1B0D"
        strokeOpacity="0.32"
        strokeWidth="0.45"
      />
      <path
        d="M12 13.45L13.25 14.95L12 16.45L10.75 14.95Z"
        fill="#FFF4E0"
      />

      {/* Chilled glass specular glints */}
      <path
        d="M9.1 11.1C9.1 9.4 10.6 8.3 10.85 6.8"
        stroke="#FFFFFF"
        strokeOpacity="0.38"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <path
        d="M8.8 18.6V20.1"
        stroke="#FFFFFF"
        strokeOpacity="0.24"
        strokeWidth="1.0"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Icon-only Liquid Glass Orb linking to Buy Me a Malt (Navbar + Auth corner).
 * Uses strict `flex` and zero horizontal expansion; shows hover tooltip on md+.
 */
export function MaltSupportOrb({ dark = false, className = "" }) {
  return (
    <a
      href={BUY_ME_A_MALT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Buy me a malt — Support ColorMatch NG"
      title="Buy me a malt"
      className={`flex items-center justify-center shrink-0 relative group rounded-full w-9 h-9 lg:w-10 lg:h-10 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${
        dark
          ? "bg-white/10 hover:bg-white/18 border border-white/18 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_rgba(0,0,0,0.28)]"
          : "liquid-glass-orb hover:border-[#D96518]/40 hover:bg-[#FFF9F1]"
      } ${className}`}
    >
      <MaltIcon
        size={19}
        className="lg:w-5 lg:h-5 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105"
      />

      <span
        role="tooltip"
        className="hidden md:flex items-center gap-1.5 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-200 absolute top-[calc(100%+8px)] right-0 z-50 px-3 py-1.5 rounded-full bg-[#1C1612]/95 border border-white/15 shadow-lg text-[#FFF7EC] font-heading text-[11px] font-semibold whitespace-nowrap"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#F2A649] shrink-0" />
        <span>Buy me a malt</span>
      </span>
    </a>
  );
}

/**
 * Warm creator support card for Results (post-match gratitude) and Profile settings.
 */
export function MaltSupportCard({ variant = "results", className = "" }) {
  if (variant === "profile") {
    return (
      <a
        href={BUY_ME_A_MALT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`w-full px-4 lg:px-6 py-3.5 lg:py-5 flex items-center justify-between gap-3 hover:bg-[#FDF5EA]/60 transition-colors text-left group ${className}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FBEBD9] to-[#F4D5B2] border border-[#D96518]/20 flex items-center justify-center shrink-0">
            <MaltIcon
              size={21}
              className="transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105"
            />
          </div>
          <div className="min-w-0">
            <div className="font-heading text-[13.5px] lg:text-[15.5px] font-semibold text-text">
              Buy Me a Malt
            </div>
            <div className="font-body text-[11.5px] lg:text-[13px] text-text-muted mt-0.5 leading-snug">
              Enjoying ColorMatch NG? Treat @ayotheg to a cold malt
            </div>
          </div>
        </div>

        <span className="flex items-center gap-1 font-heading text-xs lg:text-sm font-semibold text-primary bg-primary-soft/80 group-hover:bg-primary group-hover:text-white px-3 py-1 rounded-full transition-colors whitespace-nowrap shrink-0">
          <span>Support</span>
          <ArrowUpRight size={14} className="shrink-0" />
        </span>
      </a>
    );
  }

  return (
    <a
      href={BUY_ME_A_MALT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`w-full rounded-[20px] lg:rounded-[22px] p-3.5 lg:p-4 bg-gradient-to-r from-[#FFF9F2]/95 via-[#FBF1E3]/92 to-[#FFF8EE]/95 border border-[#D96518]/20 hover:border-[#D96518]/45 shadow-[0_4px_16px_rgba(178,74,3,0.06)] hover:shadow-[0_8px_22px_rgba(178,74,3,0.12)] transition-all duration-200 flex items-center justify-between gap-3 group ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl bg-gradient-to-br from-[#FBEAD6] to-[#F3CFA6] border border-[#D96518]/20 flex items-center justify-center shrink-0">
          <MaltIcon
            size={22}
            className="transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105"
          />
        </div>
        <div className="min-w-0">
          <div className="font-heading text-[13px] lg:text-[14px] font-semibold text-text leading-snug">
            Found your shade?
          </div>
          <div className="font-body text-[11.5px] lg:text-[12.5px] text-text-muted leading-snug mt-0.5">
            ColorMatch NG is free — buy the creator a cold malt.
          </div>
        </div>
      </div>

      <span className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/92 border border-[#D96518]/25 text-primary font-heading text-[11.5px] lg:text-xs font-semibold group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-colors whitespace-nowrap shrink-0">
        <span>Buy a malt</span>
        <ArrowUpRight size={13} className="shrink-0" />
      </span>
    </a>
  );
}
