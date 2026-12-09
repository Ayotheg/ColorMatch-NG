import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, SwatchBook, CheckCircle2 } from "lucide-react";
import RoomPreviewDiagram from "../RoomPreviewDiagram";
import { useQuiz } from "../../context/QuizContext";
import { emulsionColors, texcoatColors, glossColors } from "../../data/colors";

const byId = (list, id) => list.find((c) => c.id === id) || list[0];

const HERO_PRESETS = [
  {
    id: "living",
    label: "Living Room",
    paintType: "Satin",
    isExterior: false,
    singleColor: false,
    roomName: "Living Room",
    primary: byId(emulsionColors, "int-3033"), // Warm White 3033
    standout: byId(emulsionColors, "int-7082"), // Sky Blue 7082
    tinSize: "4L & 20L",
    brandNote: "Finecoat & Prestige",
  },
  {
    id: "exterior",
    label: "Exterior",
    paintType: "Texcoat",
    isExterior: true,
    singleColor: false,
    roomName: "Exterior Facade",
    primary: byId(texcoatColors, "tex-17-01"), // Magnolia FT/PPT 17-01
    standout: byId(texcoatColors, "tex-17-16"), // Abuja Brown FT/PPT 17-16
    tinSize: "4L & 20L",
    brandNote: "Finetex & Flex",
  },
  {
    id: "gloss",
    label: "Doors & Trim",
    paintType: "Gloss",
    isExterior: false,
    singleColor: true,
    roomName: "Doors & Windows",
    primary: byId(glossColors, "int-3044"), // Rich Brown 3044
    standout: null,
    tinSize: "4L trim-only",
    brandNote: "Gloss Enamel",
  },
];

export default function LandingHero({ onJumpTo }) {
  const navigate = useNavigate();
  const { resetQuiz } = useQuiz();
  const [activePresetId, setActivePresetId] = useState("living");

  const activePreset =
    HERO_PRESETS.find((p) => p.id === activePresetId) || HERO_PRESETS[0];

  const handleStartStudio = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <section
      id="landing-top"
      data-testid="landing-hero"
      className="px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 lg:pt-14 pb-12 sm:pb-16 lg:pb-20"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left column: Clear editorial pitch + primary CTAs */}
        <div className="lg:col-span-6 flex flex-col">
          <p className="font-button text-[10px] sm:text-[11px] font-bold tracking-[0.12em] uppercase text-secondary mb-3">
            VERIFIED NIGERIAN PAINT STUDIO
          </p>

          <h1 className="font-title text-[38px] sm:text-[50px] lg:text-[58px] xl:text-[64px] font-black leading-[1.02] tracking-tight text-text mb-4 sm:mb-5">
            Pick the right{" "}
            <span className="font-brand font-extrabold text-primary">
              paint code
            </span>{" "}
            before you buy.
          </h1>

          <p className="font-body text-[15px] sm:text-[16.5px] lg:text-[17.5px] text-text-muted leading-[1.65] max-w-[520px] mb-6 sm:mb-8">
            ColorMatch NG matches your room, lighting, and tiles to verified{" "}
            <strong className="font-semibold text-text">
              Finecoat &amp; Prestige
            </strong>{" "}
            shade codes — so you preview walls live and walk into any paint shop
            with confidence.
          </p>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-7 sm:mb-9">
            <button
              type="button"
              onClick={handleStartStudio}
              data-testid="hero-start-studio-btn"
              className="btn-terracotta h-12 sm:h-[52px] px-6 sm:px-7 rounded-2xl text-white font-button text-xs sm:text-[12.5px] font-bold tracking-[0.07em] uppercase flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2"
            >
              <span>Start 6-Step Studio</span>
              <ArrowRight size={15} strokeWidth={2.5} />
            </button>

            <button
              type="button"
              onClick={() => onJumpTo?.("catalog-demo")}
              data-testid="hero-try-demo-btn"
              className="h-12 sm:h-[52px] px-5 sm:px-6 rounded-2xl atelier-card hover:bg-white text-text font-heading text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
            >
              <SwatchBook size={16} className="text-primary" />
              <span>Try Live Demos</span>
            </button>
          </div>

          {/* Grounded proof strip */}
          <div className="grid grid-cols-3 gap-4 pt-5 border-t border-border max-w-[480px]">
            <div>
              <div className="font-num text-xl sm:text-2xl font-extrabold text-text">
                70
              </div>
              <div className="font-body text-xs text-text-muted mt-0.5">
                Verified shade codes
              </div>
            </div>
            <div>
              <div className="font-num text-xl sm:text-2xl font-extrabold text-primary">
                4
              </div>
              <div className="font-body text-xs text-text-muted mt-0.5">
                Nigerian finishes
              </div>
            </div>
            <div>
              <div className="font-num text-xl sm:text-2xl font-extrabold text-secondary">
                Free
              </div>
              <div className="font-body text-xs text-text-muted mt-0.5">
                Instant shop slip
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Interactive live preview + obsidian walk-in shop slip */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          {/* Interactive surface preset selector */}
          <div
            className="flex items-center justify-center sm:justify-between gap-2 px-1"
            role="tablist"
            aria-label="Preview space type"
          >
            <span className="hidden sm:flex font-heading text-xs font-semibold text-text-muted items-center gap-1.5 whitespace-nowrap">
              <Sparkles size={13} className="text-primary" />
              <span>Live preview</span>
            </span>
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-alt/90 border border-border/80">
              {HERO_PRESETS.map((preset) => {
                const active = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActivePresetId(preset.id)}
                    className={`px-3 py-1 rounded-full font-heading text-[11.5px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? "bg-white text-text shadow-sm"
                        : "text-text-muted hover:text-text"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <RoomPreviewDiagram
            primary={activePreset.primary}
            standout={activePreset.standout}
            isExterior={activePreset.isExterior}
            roomName={activePreset.roomName}
            paintType={activePreset.paintType}
            singleColor={activePreset.singleColor}
            showCeiling={!activePreset.isExterior && !activePreset.singleColor}
          />

          {/* Compact Obsidian Walk-In Shop Slip preview */}
          <div className="rounded-[22px] bg-gradient-to-br from-[#221F1D] to-[#141210] text-white p-4 sm:p-5 border border-white/10 shadow-[0_18px_40px_rgba(20,18,16,0.18)]">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-[#F2A66B] shrink-0" />
                <span className="font-button text-[9.5px] font-bold tracking-[0.11em] uppercase text-[#F2A66B]">
                  WALK-IN SHOP SLIP · {activePreset.paintType.toUpperCase()}
                </span>
              </div>
              <span className="font-num text-[11px] font-semibold text-white/70">
                {activePreset.tinSize}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex items-center gap-3 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5">
                <span
                  className="w-8 h-8 rounded-lg border border-white/25 shrink-0"
                  style={{ backgroundColor: activePreset.primary.hex }}
                />
                <div className="min-w-0">
                  <div className="font-heading text-xs font-semibold text-white truncate">
                    {activePreset.primary.name}
                  </div>
                  <div className="font-num text-[11px] text-white/70">
                    Code {activePreset.primary.code}
                  </div>
                </div>
              </div>

              {activePreset.standout ? (
                <div className="flex items-center gap-3 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5">
                  <span
                    className="w-8 h-8 rounded-lg border border-white/25 shrink-0"
                    style={{ backgroundColor: activePreset.standout.hex }}
                  />
                  <div className="min-w-0">
                    <div className="font-heading text-xs font-semibold text-white truncate">
                      {activePreset.standout.name}
                    </div>
                    <div className="font-num text-[11px] text-white/70">
                      Code {activePreset.standout.code}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5">
                  <div>
                    <div className="font-heading text-xs font-semibold text-white">
                      {activePreset.brandNote}
                    </div>
                    <div className="font-body text-[11px] text-white/65">
                      Doors, window frames &amp; gates
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
