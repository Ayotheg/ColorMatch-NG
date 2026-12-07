import { isLightHex } from "../utils/colorEngine.js";

function PillLabel({ x, y, text, bgHex, width = 92 }) {
  const lightBg = isLightHex(bgHex || "#71B5B8");
  const fill = lightBg ? "rgba(23,22,21,0.82)" : "rgba(255,255,255,0.92)";
  const textFill = lightBg ? "#FFFFFF" : "#171615";

  return (
    <g transform={`translate(${x - width / 2}, ${y - 11})`}>
      <rect
        width={width}
        height={22}
        rx={11}
        fill={fill}
        stroke={lightBg ? "rgba(255,255,255,0.18)" : "rgba(23,22,21,0.10)"}
        strokeWidth={1}
      />
      <text
        x={width / 2}
        y={14.5}
        textAnchor="middle"
        fill={textFill}
        fontSize="9.5"
        fontWeight="700"
        fontFamily="Manrope, Inter, sans-serif"
      >
        {text}
      </text>
    </g>
  );
}

export default function RoomPreviewDiagram({
  primary,
  standout,
  secondaryTrim = null,
  isExterior = false,
  roomName = "Living Room",
  paintType = "Emulsion",
  showCeiling = true,
  singleColor = false,
  mainShortLabel = isExterior ? "Main Facade" : "3 Main Walls",
  standoutShortLabel = isExterior ? "Lower Band & Pillars" : "1 Standout Wall",
}) {
  const mainHex = primary?.hex || "#71B5B8";
  const standoutHex = singleColor ? mainHex : standout?.hex || secondaryTrim?.hex || mainHex;
  const trimHex = secondaryTrim?.hex || "#3A3734";
  const ceilingHex = "#F8F8F5";

  const isBedroom = /bed/i.test(roomName || "");
  const isGlossSplit = !isExterior && String(paintType || "").toLowerCase() === "gloss";
  const effectiveMainShort = singleColor && isGlossSplit
    ? "Doors & Edges"
    : singleColor
    ? isExterior
      ? "Full Facade"
      : "All 4 Walls"
    : mainShortLabel;

  const segments = singleColor && isGlossSplit
    ? [{ label: "Doors, Windows & Edges (100% trim)", hex: mainHex, pct: 100 }]
    : singleColor
    ? isExterior
      ? [{ label: "Full Exterior Facade (100%)", hex: mainHex, pct: 100 }]
      : [
          { label: `All 4 Walls (~${showCeiling ? 80 : 100}%)`, hex: mainHex, pct: showCeiling ? 80 : 100 },
          ...(showCeiling ? [{ label: "Ceiling · BW (~20%)", hex: ceilingHex, pct: 20 }] : []),
        ]
    : isExterior
    ? [
        { label: `${mainShortLabel} (~70%)`, hex: mainHex, pct: 70 },
        { label: `${standoutShortLabel} (~30%)`, hex: standoutHex, pct: 30 },
      ]
    : isGlossSplit
    ? [
        { label: `${mainShortLabel} (~55%)`, hex: mainHex, pct: 55 },
        ...(showCeiling ? [{ label: "Ceiling · BW (~15%)", hex: ceilingHex, pct: 15 }] : []),
        { label: `${standoutShortLabel} (~30%)`, hex: standoutHex, pct: showCeiling ? 30 : 45 },
      ]
    : [
        { label: `${mainShortLabel} (~70%)`, hex: mainHex, pct: 70 },
        ...(showCeiling ? [{ label: "Ceiling · BW (~20%)", hex: ceilingHex, pct: 20 }] : []),
        { label: `${standoutShortLabel} (~10%)`, hex: standoutHex, pct: showCeiling ? 10 : 30 },
      ];

  const mainStroke = isLightHex(mainHex) ? "rgba(23,22,21,0.16)" : "rgba(255,255,255,0.22)";
  const standoutInkStroke = isLightHex(standoutHex)
    ? "rgba(23,22,21,0.22)"
    : "rgba(255,255,255,0.30)";

  const headerSub = singleColor && isGlossSplit
    ? "Gloss on doors, window frames & edges only"
    : singleColor
    ? isExterior
      ? "Single-color exterior facade"
      : "All 4 walls + standard white ceiling"
    : isExterior
    ? "Facade & lower band"
    : "3 main walls + 1 standout wall";

  return (
    <div
      data-testid="room-preview-card"
      className="atelier-card p-3.5 lg:p-4 rounded-[22px] lg:rounded-[26px] bg-white/85"
    >
      <div className="flex items-center justify-between gap-2 mb-2.5 px-1">
        <p className="font-button text-[9px] lg:text-[10px] font-bold tracking-[0.09em] uppercase text-primary">
          {isExterior ? "EXTERIOR HOUSE PREVIEW" : "LIVE ROOM PREVIEW"}
        </p>
        <span className="font-heading text-[10.5px] lg:text-[11px] font-medium text-text-muted">
          {headerSub}
        </span>
      </div>

      <div className="rounded-[18px] overflow-hidden border border-black/[0.08] bg-[#F5F1EB]">
        {isExterior ? (
          <svg
            data-testid="room-preview-svg"
            data-preview-mode="exterior"
            data-single-color={singleColor ? "true" : "false"}
            viewBox="0 0 440 230"
            role="img"
            aria-label={
              singleColor
                ? `Exterior preview showing ${primary?.name || "selected shade"} across the full facade`
                : `Exterior preview showing ${primary?.name || "main shade"} on facade and ${standout?.name || "trim shade"} on lower band and pillars`
            }
            className="w-full h-auto block"
          >
            <defs>
              <linearGradient id="cmng-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E9F0F4" />
                <stop offset="100%" stopColor="#FAF6F0" />
              </linearGradient>
            </defs>

            {/* Sky & compound floor */}
            <rect width="440" height="196" fill="url(#cmng-sky)" />
            <rect y="194" width="440" height="36" fill="#D9D0C4" />
            <line x1="0" y1="194" x2="440" y2="194" stroke="rgba(23,22,21,0.14)" strokeWidth="1" />

            {/* Modern pitched roof */}
            <polygon points="48,66 220,16 392,66 376,72 64,72" fill="#2D3236" />
            <polygon points="70,66 220,23 370,66" fill="#3B4248" opacity="0.55" />

            {/* Main Upper Facade Walls */}
            <rect
              x="72"
              y="72"
              width="296"
              height="122"
              fill={mainHex}
              stroke="rgba(23,22,21,0.15)"
              strokeWidth="1"
            />

            {/* Lower Splash Band (~1m base band) */}
            <rect
              x="72"
              y="150"
              width="296"
              height="44"
              fill={standoutHex}
              stroke="rgba(23,22,21,0.14)"
              strokeWidth="1"
            />

            {/* Left & Right Structural Pillars */}
            <rect
              x="72"
              y="72"
              width="28"
              height="122"
              fill={standoutHex}
              stroke="rgba(23,22,21,0.14)"
              strokeWidth="1"
            />
            <rect
              x="340"
              y="72"
              width="28"
              height="122"
              fill={standoutHex}
              stroke="rgba(23,22,21,0.14)"
              strokeWidth="1"
            />

            {/* Windows with contrast borders */}
            <rect
              x="118"
              y="92"
              width="54"
              height="40"
              rx="3"
              fill={standoutHex}
              stroke="rgba(23,22,21,0.18)"
              strokeWidth="1"
            />
            <rect x="123" y="97" width="44" height="30" rx="2" fill="#D5E3EC" />
            <line x1="145" y1="97" x2="145" y2="127" stroke="rgba(23,22,21,0.22)" strokeWidth="1.2" />

            <rect
              x="268"
              y="92"
              width="54"
              height="40"
              rx="3"
              fill={standoutHex}
              stroke="rgba(23,22,21,0.18)"
              strokeWidth="1"
            />
            <rect x="273" y="97" width="44" height="30" rx="2" fill="#D5E3EC" />
            <line x1="295" y1="97" x2="295" y2="127" stroke="rgba(23,22,21,0.22)" strokeWidth="1.2" />

            {/* Entrance Door */}
            <rect
              x="202"
              y="108"
              width="36"
              height="86"
              rx="2"
              fill={trimHex}
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="1.2"
            />
            <circle cx="232" cy="152" r="2.2" fill="#E8C99B" />

            {/* Crisp Role Pills */}
            <PillLabel x={220} y={88} text={effectiveMainShort} bgHex={mainHex} width={88} />
            {!singleColor && (
              <PillLabel
                x={150}
                y={173}
                text={standoutShortLabel}
                bgHex={standoutHex}
                width={92}
              />
            )}
          </svg>
        ) : (
          <svg
            data-testid="room-preview-svg"
            data-preview-mode="interior"
            data-single-color={singleColor ? "true" : "false"}
            viewBox="0 0 440 230"
            role="img"
            aria-label={
              singleColor
                ? `Room preview showing ${primary?.name || "selected shade"} on all 4 walls and Brilliant White on ceiling`
                : `Room preview showing ${primary?.name || "main shade"} on 3 main walls, Brilliant White on ceiling, and ${standout?.name || "standout shade"} on 1 standout wall`
            }
            className="w-full h-auto block"
          >
            {/* Ceiling (Standard Nigerian Brilliant White) */}
            <polygon
              points="0,0 440,0 334,48 106,48"
              fill={showCeiling ? ceilingHex : mainHex}
              stroke="rgba(23,22,21,0.12)"
              strokeWidth="1"
            />
            {showCeiling && (
              <>
                <polygon
                  points="64,12 376,12 320,38 120,38"
                  fill="none"
                  stroke="rgba(23,22,21,0.09)"
                  strokeWidth="1"
                />
                <circle cx="136" cy="25" r="4" fill="#FFF3D6" stroke="rgba(23,22,21,0.18)" />
                <circle cx="304" cy="25" r="4" fill="#FFF3D6" stroke="rgba(23,22,21,0.18)" />
              </>
            )}

            {/* Left Main Wall */}
            <polygon
              points="0,0 106,48 106,174 0,230"
              fill={mainHex}
              stroke={mainStroke}
              strokeWidth="1"
            />
            <polygon points="0,0 106,48 106,174 0,230" fill="rgba(0,0,0,0.04)" />

            {/* Right Main Wall */}
            <polygon
              points="440,0 334,48 334,174 440,230"
              fill={mainHex}
              stroke={mainStroke}
              strokeWidth="1"
            />
            <polygon points="440,0 334,48 334,174 440,230" fill="rgba(255,255,255,0.04)" />

            {/* Center 1 Standout Wall */}
            <rect
              x="106"
              y="48"
              width="228"
              height="126"
              fill={standoutHex}
              stroke="rgba(23,22,21,0.16)"
              strokeWidth="1"
            />

            {/* Minimal Architectural Room Cue */}
            {isBedroom ? (
              <g opacity="0.9">
                <rect
                  x="156"
                  y="118"
                  width="128"
                  height="56"
                  rx="6"
                  fill="rgba(255,255,255,0.18)"
                  stroke={standoutInkStroke}
                  strokeWidth="1.4"
                />
                <rect
                  x="170"
                  y="132"
                  width="44"
                  height="18"
                  rx="4"
                  fill="rgba(255,255,255,0.72)"
                  stroke="rgba(23,22,21,0.15)"
                />
                <rect
                  x="226"
                  y="132"
                  width="44"
                  height="18"
                  rx="4"
                  fill="rgba(255,255,255,0.72)"
                  stroke="rgba(23,22,21,0.15)"
                />
                <rect
                  x="148"
                  y="150"
                  width="144"
                  height="24"
                  rx="4"
                  fill="rgba(255,255,255,0.88)"
                  stroke="rgba(23,22,21,0.14)"
                />
              </g>
            ) : (
              <g opacity="0.9">
                {/* TV Screen & Console on the 1 Standout Wall */}
                <rect
                  x="178"
                  y="96"
                  width="84"
                  height="46"
                  rx="3"
                  fill="#1C1B1A"
                  stroke={standoutInkStroke}
                  strokeWidth="1.5"
                />
                <rect x="183" y="100" width="74" height="38" rx="1.5" fill="#2A2B2E" />
                <rect
                  x="148"
                  y="154"
                  width="144"
                  height="18"
                  rx="3"
                  fill="#EDE6DC"
                  stroke="rgba(23,22,21,0.20)"
                  strokeWidth="1"
                />
              </g>
            )}

            {/* Floor plane */}
            <polygon
              points="106,174 334,174 440,230 0,230"
              fill="#E5DCD0"
              stroke="rgba(23,22,21,0.12)"
              strokeWidth="1"
            />
            <line x1="164" y1="174" x2="120" y2="230" stroke="rgba(23,22,21,0.07)" strokeWidth="1" />
            <line x1="220" y1="174" x2="220" y2="230" stroke="rgba(23,22,21,0.07)" strokeWidth="1" />
            <line x1="276" y1="174" x2="320" y2="230" stroke="rgba(23,22,21,0.07)" strokeWidth="1" />

            {/* Crisp Room Role Pills */}
            {showCeiling && (
              <PillLabel x={220} y={24} text="Ceiling · BW" bgHex={ceilingHex} width={88} />
            )}
            {singleColor ? (
              <PillLabel x={220} y={72} text={isGlossSplit ? "Doors & Edges" : "All 4 Walls"} bgHex={mainHex} width={isGlossSplit ? 110 : 96} />
            ) : (
              <>
                <PillLabel x={53} y={110} text={mainShortLabel} bgHex={mainHex} width={84} />
                <PillLabel x={220} y={72} text={standoutShortLabel} bgHex={standoutHex} width={118} />
              </>
            )}
          </svg>
        )}
      </div>

      {/* Proportion Ratio Strip */}
      <div className="mt-3">
        <div
          data-testid="proportion-bar"
          className="h-2.5 w-full rounded-full overflow-hidden flex border border-black/10 shadow-inner"
        >
          {segments.map((seg, idx) => (
            <div
              key={idx}
              style={{ width: `${seg.pct}%`, backgroundColor: seg.hex }}
              title={seg.label}
              className="h-full transition-all duration-300"
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 mt-2 px-0.5">
          {segments.map((seg, idx) => (
            <div key={idx} className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: seg.hex }}
              />
              <span className="font-num text-[10.5px] font-bold text-text-muted">
                {seg.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
