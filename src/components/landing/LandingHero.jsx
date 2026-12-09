import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, SwatchBook, CheckCircle2 } from "lucide-react";
import { useQuiz } from "../../context/QuizContext";
import livingRoomImg from "../../assets/nigerian-living-room.jpg";
import exteriorImg from "../../assets/nigerian-exterior.jpg";

const HERO_SCENES = [
  {
    id: "interior",
    label: "Interior Lounge",
    image: livingRoomImg,
    alt: "Modern sunlit Nigerian living room painted in Warm White and Sky Blue",
    badge: "SATIN · 4L & 20L",
    title: "Warm White & Sky Blue",
    subtitle: "Finecoat & Prestige verified lounge pairing",
    topTag: { name: "Warm White", code: "3033", hex: "#F5EED2" },
    sideTag: { name: "Sky Blue", code: "7082", hex: "#71B5B8" },
    swatches: [
      { role: "Main Walls", name: "Warm White", code: "3033", hex: "#F5EED2" },
      { role: "Standout Wall", name: "Sky Blue", code: "7082", hex: "#71B5B8" },
      { role: "Ceiling", name: "Brilliant White", code: "BW", hex: "#F8F8F5" },
    ],
  },
  {
    id: "exterior",
    label: "Exterior Facade",
    image: exteriorImg,
    alt: "Modern Nigerian exterior house facade painted in Magnolia and Abuja Brown",
    badge: "TEXCOAT · 4L & 20L",
    title: "Magnolia & Abuja Brown",
    subtitle: "Harmattan-ready textured exterior pairing",
    topTag: { name: "Magnolia", code: "FT/PPT 17-01", hex: "#DEC6AB" },
    sideTag: { name: "Abuja Brown", code: "FT/PPT 17-16", hex: "#BAA48D" },
    swatches: [
      { role: "Main Facade", name: "Magnolia", code: "FT/PPT 17-01", hex: "#DEC6AB" },
      { role: "Lower Band", name: "Abuja Brown", code: "FT/PPT 17-16", hex: "#BAA48D" },
      { role: "Doors & Trim", name: "Rich Brown", code: "3044", hex: "#6E3A0F" },
    ],
  },
];

const SIGNATURE_SWATCHES = [
  { name: "Warm White", code: "3033", hex: "#F5EED2" },
  { name: "Sky Blue", code: "7082", hex: "#71B5B8" },
  { name: "Magnolia", code: "17-01", hex: "#DEC6AB" },
  { name: "Laterite Red", code: "1710", hex: "#4B221A" },
  { name: "National Green", code: "0010", hex: "#00472F" },
  { name: "Brilliant Black", code: "BB", hex: "#1B1B1B" },
];

export default function LandingHero({ onJumpTo }) {
  const navigate = useNavigate();
  const { resetQuiz } = useQuiz();
  const [sceneId, setSceneId] = useState("interior");

  const scene = HERO_SCENES.find((s) => s.id === sceneId) || HERO_SCENES[0];

  const handleStartStudio = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <section
      id="landing-top"
      data-testid="landing-hero"
      className="px-4 sm:px-6 lg:px-8 pt-7 sm:pt-11 lg:pt-14 pb-12 sm:pb-16 lg:pb-20"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left column: Strong editorial typography + tactile Nigerian swatch strip */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="inline-flex items-center gap-2 mb-3.5">
            <span className="w-6 h-[2px] bg-primary rounded-full" />
            <p className="font-button text-[10.5px] sm:text-[11px] font-bold tracking-[0.14em] uppercase text-secondary">
              NIGERIAN PAINT ATELIER
            </p>
          </div>

          <h1 className="font-title text-[40px] sm:text-[52px] lg:text-[60px] xl:text-[66px] font-black leading-[1.0] tracking-tight text-text mb-4 sm:mb-5">
            Pure{" "}
            <span className="font-brand font-extrabold text-primary">
              Tone.
            </span>
            <br />
            Mixed Right for Nigerian Spaces.
          </h1>

          <p className="font-body text-[15px] sm:text-[16.5px] lg:text-[17.5px] text-text-muted leading-[1.65] max-w-[510px] mb-6 sm:mb-8">
            Stop guessing from tiny shop cards. Match your room, tiles, and
            lighting to{" "}
            <strong className="font-semibold text-text">
              70 verified Finecoat &amp; Prestige codes
            </strong>{" "}
            and walk into any paint shop with an exact slip.
          </p>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-7 sm:mb-9">
            <button
              type="button"
              onClick={handleStartStudio}
              data-testid="hero-start-studio-btn"
              className="btn-terracotta h-12 sm:h-[54px] px-6 sm:px-7 rounded-2xl text-white font-button text-xs sm:text-[12.5px] font-bold tracking-[0.07em] uppercase flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2"
            >
              <span>Start 6-Step Studio</span>
              <ArrowRight size={15} strokeWidth={2.5} />
            </button>

            <button
              type="button"
              onClick={() => onJumpTo?.("catalog-demo")}
              data-testid="hero-try-demo-btn"
              className="h-12 sm:h-[54px] px-5 sm:px-6 rounded-2xl bg-white hover:bg-surface-warm text-text border border-border shadow-sm font-heading text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
            >
              <SwatchBook size={16} className="text-primary" />
              <span>Try Live Demos</span>
            </button>
          </div>

          {/* Tactile Verified Swatch Bar */}
          <div className="pt-5 border-t border-border max-w-[500px]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-button text-[9.5px] font-bold tracking-[0.11em] uppercase text-text-muted">
                REAL CHART SHADES · FINECOAT &amp; PRESTIGE
              </span>
              <span className="font-num text-[11px] font-bold text-secondary">
                70 Codes · Free
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {SIGNATURE_SWATCHES.map((swatch) => (
                <button
                  key={swatch.code}
                  type="button"
                  onClick={() => onJumpTo?.("catalog-demo")}
                  title={`${swatch.name} (${swatch.code})`}
                  className="group flex flex-col items-start text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 rounded-lg"
                >
                  <span
                    className="w-full h-8 sm:h-9 rounded-lg border border-black/10 shadow-xs transition-transform duration-200 group-hover:-translate-y-0.5"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span className="font-num text-[10px] font-bold text-text mt-1 leading-none">
                    {swatch.code}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Full-bleed Nigerian Architectural Photo Showcase + Floating Shop Slip */}
        <div className="lg:col-span-6">
          <div className="relative rounded-[30px] sm:rounded-[34px] overflow-hidden shadow-[0_28px_68px_rgba(23,22,21,0.18)] border-2 border-white bg-[#171615] h-[440px] sm:h-[520px] lg:h-[560px] group">
            <img
              src={scene.image}
              alt={scene.alt}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />

            {/* Subtle editorial scrim for legibility */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-[#141210]/90" />

            {/* Top bar inside photo: floating shade tag + Interior/Exterior toggle */}
            <div className="absolute top-3.5 sm:top-5 left-3.5 sm:left-5 right-3.5 sm:right-5 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 py-1.5 pl-1.5 pr-3 rounded-full bg-white/90 backdrop-blur-md border border-white shadow-md">
                <span
                  className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: scene.topTag.hex }}
                />
                <div className="leading-tight">
                  <div className="font-heading text-[10.5px] font-bold text-text">
                    {scene.topTag.name}
                  </div>
                  <div className="font-num text-[9.5px] font-bold text-text-muted">
                    {scene.topTag.code}
                  </div>
                </div>
              </div>

              <div
                className="inline-flex items-center gap-1 p-1 rounded-full bg-[#141210]/65 backdrop-blur-md border border-white/20"
                role="tablist"
                aria-label="Hero showcase scene"
              >
                {HERO_SCENES.map((item) => {
                  const active = item.id === scene.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSceneId(item.id)}
                      className={`px-2.5 sm:px-3 py-1 rounded-full font-heading text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        active
                          ? "bg-white text-text shadow-sm"
                          : "text-white/80 hover:text-white"
                      }`}
                    >
                      {item.id === "interior" ? "Interior" : "Exterior"}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom floating Obsidian Walk-In Shop Slip */}
            <div className="absolute bottom-3.5 sm:bottom-5 left-3.5 sm:left-5 right-3.5 sm:right-5 rounded-[22px] bg-[#171412]/88 backdrop-blur-xl border border-white/15 p-4 text-white shadow-2xl">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#F2A66B] shrink-0" />
                  <span className="font-button text-[9px] sm:text-[9.5px] font-bold tracking-[0.11em] uppercase text-[#F2A66B]">
                    {scene.badge}
                  </span>
                </div>
                <span className="font-body text-[11px] text-white/70 hidden sm:inline">
                  {scene.subtitle}
                </span>
              </div>

              <div className="font-title text-lg sm:text-xl font-extrabold text-white mb-3">
                {scene.title}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {scene.swatches.map((s) => (
                  <div
                    key={s.code}
                    className="rounded-xl bg-white/[0.08] border border-white/10 p-2 flex items-center gap-2 min-w-0"
                  >
                    <span
                      className="w-6 h-6 rounded-md border border-white/25 shrink-0"
                      style={{ backgroundColor: s.hex }}
                    />
                    <div className="min-w-0">
                      <div className="font-heading text-[10.5px] font-semibold text-white truncate">
                        {s.name}
                      </div>
                      <div className="font-num text-[9.5px] text-white/70 truncate">
                        {s.code}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
