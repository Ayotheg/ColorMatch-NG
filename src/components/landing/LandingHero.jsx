import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowDown } from "lucide-react";
import { useQuiz } from "../../context/QuizContext";
import livingRoomImg from "../../assets/nigerian-living-room.jpg";
import exteriorImg from "../../assets/nigerian-exterior.jpg";

const HERO_SCENES = [
  {
    id: "interior",
    label: "Interior",
    image: livingRoomImg,
    alt: "Sunlit Nigerian living room painted in Warm White 3033 and Sky Blue 7082",
    finish: "Satin · 4L & 20L",
    shades: [
      { name: "Warm White", code: "3033", hex: "#F5EED2" },
      { name: "Sky Blue", code: "7082", hex: "#71B5B8" },
      { name: "Brilliant White", code: "BW", hex: "#F8F8F5" },
    ],
  },
  {
    id: "exterior",
    label: "Exterior",
    image: exteriorImg,
    alt: "Nigerian exterior house facade painted in Magnolia FT/PPT 17-01 and Abuja Brown FT/PPT 17-16",
    finish: "Texcoat · 4L & 20L",
    shades: [
      { name: "Magnolia", code: "17-01", hex: "#DEC6AB" },
      { name: "Abuja Brown", code: "17-16", hex: "#BAA48D" },
      { name: "Rich Brown", code: "3044", hex: "#6E3A0F" },
    ],
  },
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
      className="px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14 lg:pt-16 pb-12 sm:pb-16 lg:pb-20"
    >
      <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
        {/* 5-second clarity headline */}
        <h1 className="font-title text-[34px] sm:text-[52px] lg:text-[62px] font-black leading-[1.04] tracking-[-0.035em] text-text max-w-[760px] mb-3.5 sm:mb-4">
          Find your exact Nigerian{" "}
          <span className="font-brand font-extrabold text-primary">
            paint code.
          </span>
        </h1>

        {/* Single crisp tagline */}
        <p className="font-body text-[15px] sm:text-[17.5px] text-text-muted leading-[1.55] max-w-[520px] mb-6 sm:mb-7">
          Match any room to 70 verified Finecoat &amp; Prestige shades — preview
          live before you buy.
        </p>

        {/* Focused single primary CTA + quiet secondary link */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 mb-7 sm:mb-10">
          <button
            type="button"
            onClick={handleStartStudio}
            data-testid="hero-start-studio-btn"
            className="btn-terracotta h-11 sm:h-12 px-6 sm:px-7 rounded-xl text-white font-heading text-sm font-semibold inline-flex items-center gap-2 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2"
          >
            <span>Match My Room</span>
            <ArrowRight size={15} strokeWidth={2.3} />
          </button>

          <button
            type="button"
            onClick={() => onJumpTo?.("catalog-demo")}
            data-testid="hero-try-demo-btn"
            className="h-11 sm:h-12 px-3 font-heading text-sm font-semibold text-text hover:text-primary inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 rounded-lg"
          >
            <span>Try live demo</span>
            <ArrowDown size={14} strokeWidth={2.2} />
          </button>
        </div>

        {/* Clean, immediate visual frame — visible above the fold on mobile & desktop */}
        <div className="w-full relative rounded-[24px] sm:rounded-[30px] overflow-hidden border border-border bg-[#171615] shadow-[0_24px_60px_rgba(23,22,21,0.12)] aspect-[16/11] sm:aspect-[16/9] max-h-[470px]">
          <img
            src={scene.image}
            alt={scene.alt}
            className="w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15" />

          {/* Minimal top-right Interior / Exterior switch */}
          <div
            className="absolute top-3 right-3 sm:top-4 sm:right-4 inline-flex items-center gap-1 p-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20"
            role="tablist"
            aria-label="Preview space"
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
                  className={`px-3 py-1 rounded-full font-heading text-[11px] font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-white text-text shadow-xs"
                      : "text-white/85 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Single clean bottom swatch strip */}
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#171412]/80 backdrop-blur-md border border-white/15 px-3.5 py-2.5 text-left">
            <div className="flex flex-wrap items-center gap-3 sm:gap-5">
              {scene.shades.map((s) => (
                <div key={s.code} className="inline-flex items-center gap-2">
                  <span
                    className="w-4 h-4 sm:w-5 sm:h-5 rounded-md border border-white/30 shrink-0"
                    style={{ backgroundColor: s.hex }}
                  />
                  <span className="font-heading text-[11.5px] sm:text-xs font-semibold text-white">
                    {s.name}
                  </span>
                  <span className="font-num text-[11px] text-white/65">
                    {s.code}
                  </span>
                </div>
              ))}
            </div>
            <span className="hidden sm:inline font-num text-[11px] font-semibold text-[#F2A66B]">
              {scene.finish}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
