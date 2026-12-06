import { useId } from "react";

/**
 * Bespoke flat matte fanned paint-swatch emblem for Matchi AI.
 * Pure vector geometry in Earthen Digital Atelier tones — zero glossy gradients.
 */
export function MatchiMark({ size = 44, className = "" }) {
  const uid = useId();
  const maskId = `matchi-cutout-${uid}`;

  return (
    <svg
      data-testid="matchi-mark"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="40" height="40" fill="white" />
          <rect
            x="12.5"
            y="9"
            width="15"
            height="24"
            rx="5"
            fill="black"
            stroke="black"
            strokeWidth="2.4"
          />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        {/* Back-left matte terracotta swatch */}
        <rect
          x="13"
          y="7"
          width="14"
          height="22"
          rx="4.5"
          fill="#C45714"
          transform="rotate(-24 20 29)"
        />

        {/* Back-right matte ochre sand swatch */}
        <rect
          x="13"
          y="7"
          width="14"
          height="22"
          rx="4.5"
          fill="#E3A556"
          transform="rotate(24 20 29)"
        />
      </g>

      {/* Front-center matte forest green swatch */}
      <rect
        x="12.5"
        y="9"
        width="15"
        height="24"
        rx="5"
        fill="#1E4D3B"
      />

      {/* Minimal friendly Matchi expression */}
      <rect x="16.4" y="16.2" width="2.2" height="3.8" rx="1.1" fill="#F6F3EE" />
      <rect x="21.4" y="16.2" width="2.2" height="3.8" rx="1.1" fill="#F6F3EE" />
      <path
        d="M17.4 23.4Q20 25.3 22.6 23.4"
        stroke="#F6F3EE"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
    </svg>
  );
}
