import { useId } from "react";
import { ArrowUpRight } from "lucide-react";

export const BUY_ME_A_MALT_URL = "https://buymeamalt.com/@ayotheg";

/**
 * Custom Nigerian malt bottle vector tuned to Earthen Digital Atelier tones.
 * Uses React useId() so SVG gradient IDs never collide in the DOM.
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
 * Creator support card exclusively for the Profile screen.
 */
export function MaltSupportCard({ className = "" }) {
  return (
    <a
      href={BUY_ME_A_MALT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`w-full px-4 lg:px-6 py-3.5 lg:py-5 flex items-center justify-between gap-3 hover:bg-[#FDF5EA]/60 transition-colors text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60 ${className}`}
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
