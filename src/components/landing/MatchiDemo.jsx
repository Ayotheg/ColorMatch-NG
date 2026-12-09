import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Camera, Sparkles } from "lucide-react";
import { MatchiMark } from "../MatchiMark";
import livingRoomImg from "../../assets/nigerian-living-room.jpg";
import exteriorImg from "../../assets/nigerian-exterior.jpg";

const DEMO_SCENARIOS = [
  {
    id: "living-tiles",
    chip: "Living room + cream tiles",
    userPrompt:
      "My living room has glossy cream floor tiles and gets strong afternoon sun. What won't feel harsh?",
    photo: livingRoomImg,
    photoLabel: "Living room photo attached",
    aiReply:
      "Warm White (3033) in Satin softens afternoon glare and blends seamlessly with cream floor tiles. Pair with Brilliant White (BW) on the ceiling and optional Sky Blue (7082) on one feature wall.",
    recommendation: {
      room: "Living Room",
      paintType: "Satin · 4L & 20L",
      shades: [
        { role: "Main Walls", name: "Warm White", code: "3033", hex: "#F5EED2" },
        { role: "Ceiling", name: "Brilliant White", code: "BW", hex: "#F8F8F5" },
        { role: "Accent Wall", name: "Sky Blue", code: "7082", hex: "#71B5B8" },
      ],
    },
  },
  {
    id: "exterior-facade",
    chip: "Abuja exterior facade",
    userPrompt:
      "Need a clean exterior Texcoat combo that hides harmattan dust along the lower fence band.",
    photo: exteriorImg,
    photoLabel: "Exterior facade photo attached",
    aiReply:
      "Use Magnolia (FT/PPT 17-01) across the upper facade for bright curb appeal, and anchor the lower band & pillars with Abuja Brown (FT/PPT 17-16) so red dust and rain splash stay invisible.",
    recommendation: {
      room: "Exterior Facade",
      paintType: "Texcoat · 4L & 20L",
      shades: [
        { role: "Main Facade", name: "Magnolia", code: "FT/PPT 17-01", hex: "#DEC6AB" },
        { role: "Lower Band", name: "Abuja Brown", code: "FT/PPT 17-16", hex: "#BAA48D" },
      ],
    },
  },
  {
    id: "doors-trim",
    chip: "Doors & window frames",
    userPrompt:
      "What gloss shade looks rich on wooden doors and burglary-proof window frames?",
    photo: null,
    photoLabel: null,
    aiReply:
      "For a timeless Nigerian finish, go with Rich Brown (3044) on wooden doors or Brilliant Black (BB) on iron burglary-proof frames — both in durable 4L Gloss Enamel.",
    recommendation: {
      room: "Doors & Windows",
      paintType: "Gloss · 4L trim-only",
      shades: [
        { role: "Wooden Doors", name: "Rich Brown", code: "3044", hex: "#6E3A0F" },
        { role: "Metal Frames", name: "Brilliant Black", code: "BB", hex: "#1B1B1B" },
      ],
    },
  },
];

export default function MatchiDemo() {
  const navigate = useNavigate();
  const [scenarioId, setScenarioId] = useState(DEMO_SCENARIOS[0].id);
  const [isSwitching, setIsSwitching] = useState(false);

  const scenario =
    DEMO_SCENARIOS.find((s) => s.id === scenarioId) || DEMO_SCENARIOS[0];

  const handleSelectScenario = (nextId) => {
    if (nextId === scenarioId) return;
    setScenarioId(nextId);
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;
    setIsSwitching(true);
  };

  useEffect(() => {
    if (!isSwitching) return undefined;
    const timer = window.setTimeout(() => setIsSwitching(false), 320);
    return () => window.clearTimeout(timer);
  }, [isSwitching]);

  return (
    <section
      id="ai-demo"
      data-testid="landing-ai-demo"
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-t border-border/70"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left column: Pitch + scenario selector */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <MatchiMark size={34} />
            <span className="font-button text-[10px] sm:text-[11px] font-bold tracking-[0.12em] uppercase text-secondary">
              MEET MATCHI AI
            </span>
          </div>

          <h2 className="font-title text-[28px] sm:text-[36px] lg:text-[42px] font-black leading-[1.08] tracking-tight text-text mb-4">
            Snap your room. Get exact codes.
          </h2>

          <p className="font-body text-sm sm:text-[15.5px] text-text-muted leading-[1.65] mb-6">
            Upload a photo of your tiles, curtains, or exterior wall — or simply
            describe the vibe. Matchi AI recommends verified Finecoat &amp;
            Prestige codes that actually exist in Nigerian paint shops.
          </p>

          {/* Interactive prompt chips */}
          <div className="mb-6">
            <p className="font-button text-[9.5px] font-bold tracking-[0.1em] uppercase text-text-soft mb-2.5">
              TRY A SAMPLE PROMPT
            </p>
            <div className="flex flex-wrap gap-2">
              {DEMO_SCENARIOS.map((item) => {
                const active = item.id === scenario.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`ai-demo-scenario-${item.id}`}
                    aria-pressed={active}
                    onClick={() => handleSelectScenario(item.id)}
                    className={`px-3.5 py-2 rounded-full font-heading text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-secondary text-white shadow-sm"
                        : "atelier-card text-text-muted hover:text-text"
                    }`}
                  >
                    {item.chip}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => navigate("/chat")}
              data-testid="ai-demo-open-chat"
              className="btn-terracotta h-11 sm:h-12 px-6 rounded-2xl text-white font-button text-xs font-bold tracking-[0.07em] uppercase inline-flex items-center gap-2 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2"
            >
              <span>Try Matchi AI Live</span>
              <ArrowRight size={15} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Right column: Interactive scripted chat window */}
        <div className="lg:col-span-7">
          <div className="atelier-card rounded-[28px] p-4 sm:p-6 bg-white/90">
            {/* Chat header */}
            <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b border-border/80">
              <div className="flex items-center gap-2.5">
                <MatchiMark size={30} />
                <div>
                  <div className="font-title text-sm font-extrabold text-text leading-tight">
                    Matchi AI
                  </div>
                  <div className="font-body text-[11px] text-text-muted">
                    Nigerian Paint Colorist · Sample Preview
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-light text-secondary font-button text-[9.5px] font-bold tracking-[0.06em] uppercase">
                <Sparkles size={11} />
                <span>Verified Codes</span>
              </span>
            </div>

            {/* User message bubble */}
            <div className="flex justify-end mb-4">
              <div className="max-w-[88%] sm:max-w-[80%] rounded-[20px] rounded-tr-md bg-text text-white px-4 py-3 shadow-sm">
                {scenario.photo && (
                  <div className="mb-2.5 rounded-xl overflow-hidden border border-white/15 relative h-28 sm:h-32">
                    <img
                      src={scenario.photo}
                      alt={scenario.photoLabel}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm text-[10px] font-heading text-white">
                      <Camera size={10} />
                      <span>{scenario.photoLabel}</span>
                    </span>
                  </div>
                )}
                <p className="font-body text-[13px] sm:text-sm leading-relaxed">
                  {scenario.userPrompt}
                </p>
              </div>
            </div>

            {/* Matchi AI reply + structured recommendation card */}
            <div className="flex items-start gap-2.5">
              <MatchiMark size={28} className="mt-0.5" />
              <div className="flex-1 min-w-0">
                {isSwitching ? (
                  <div className="inline-flex items-center gap-1.5 px-4 py-3 rounded-[20px] rounded-tl-md bg-surface-alt border border-border/70">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-bounce" />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-bounce"
                      style={{ animationDelay: "120ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-bounce"
                      style={{ animationDelay: "240ms" }}
                    />
                  </div>
                ) : (
                  <div
                    data-testid="ai-demo-reply"
                    className="rounded-[20px] rounded-tl-md bg-bg/95 border border-border/80 p-3.5 sm:p-4"
                  >
                    <p className="font-body text-[13px] sm:text-sm text-text leading-relaxed mb-3.5">
                      {scenario.aiReply}
                    </p>

                    {/* Structured verified shade strip */}
                    <div className="rounded-2xl bg-gradient-to-br from-[#221F1D] to-[#141210] text-white p-3.5 border border-white/10">
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="font-button text-[9px] font-bold tracking-[0.1em] uppercase text-[#F2A66B]">
                          {scenario.recommendation.room}
                        </span>
                        <span className="font-num text-[10.5px] text-white/70">
                          {scenario.recommendation.paintType}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {scenario.recommendation.shades.map((s) => (
                          <div
                            key={`${s.code}-${s.role}`}
                            className="flex items-center gap-2.5 rounded-xl bg-white/[0.07] border border-white/10 px-2.5 py-2"
                          >
                            <span
                              className="w-7 h-7 rounded-lg border border-white/25 shrink-0"
                              style={{ backgroundColor: s.hex }}
                            />
                            <div className="min-w-0">
                              <div className="font-heading text-[11.5px] font-semibold text-white truncate">
                                {s.name}
                              </div>
                              <div className="font-num text-[10px] text-white/70 truncate">
                                {s.code} · {s.role}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
