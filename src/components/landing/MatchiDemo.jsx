import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Camera } from "lucide-react";
import { MatchiMark } from "../MatchiMark";
import livingRoomImg from "../../assets/nigerian-living-room.jpg";
import exteriorImg from "../../assets/nigerian-exterior.jpg";

const DEMO_SCENARIOS = [
  {
    id: "living-tiles",
    chip: "Cream Tiles Lounge",
    userPrompt:
      "My living room has glossy cream floor tiles and strong afternoon sun. What shade won't feel harsh?",
    photo: livingRoomImg,
    photoLabel: "Living room photo",
    aiReply:
      "Warm White (3033) in Satin softens afternoon glare and blends naturally with cream tiles. Pair with Brilliant White (BW) ceiling and optional Sky Blue (7082) on one standout wall.",
    recommendation: {
      room: "Living Room",
      paintType: "Satin · 4L & 20L",
      shades: [
        { role: "Main Walls", name: "Warm White", code: "3033", hex: "#F5EED2" },
        { role: "Ceiling", name: "Brilliant White", code: "BW", hex: "#F8F8F5" },
        { role: "Standout", name: "Sky Blue", code: "7082", hex: "#71B5B8" },
      ],
    },
  },
  {
    id: "exterior-facade",
    chip: "Harmattan Exterior",
    userPrompt:
      "Need an exterior Texcoat pairing that hides harmattan dust along the lower fence band.",
    photo: exteriorImg,
    photoLabel: "Exterior facade photo",
    aiReply:
      "Use Magnolia (FT/PPT 17-01) across the upper facade for bright curb appeal, and anchor the lower band & pillars with Abuja Brown (FT/PPT 17-16) so dust and rain splash stay hidden.",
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
    chip: "Doors & Iron Bars",
    userPrompt:
      "What gloss shade looks rich on wooden doors and burglary-proof window frames?",
    photo: null,
    photoLabel: null,
    aiReply:
      "Go with Rich Brown (3044) on wooden doors or Brilliant Black (BB) on iron burglary-proof frames — both in durable 4L Gloss Enamel.",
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
    const timer = window.setTimeout(() => setIsSwitching(false), 260);
    return () => window.clearTimeout(timer);
  }, [isSwitching]);

  return (
    <section
      id="ai-demo"
      data-testid="landing-ai-demo"
      className="px-3 sm:px-6 lg:px-8 py-6 sm:py-10"
    >
      {/* Contrast warm-sand chapter block */}
      <div className="max-w-6xl mx-auto rounded-[24px] sm:rounded-[32px] bg-surface-alt border border-border px-5 sm:px-9 lg:px-12 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left column: Clear copy + scenario selector */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <MatchiMark size={30} />
              <span className="font-num text-[11px] font-bold tracking-[0.12em] uppercase text-secondary">
                02 · MATCHI AI COLORIST
              </span>
            </div>

            <h2 className="font-display text-[28px] sm:text-[38px] lg:text-[44px] font-extrabold leading-[1.06] tracking-[-0.035em] text-text mb-3.5">
              Snap your room. Get verified codes.
            </h2>

            <p className="font-body text-sm sm:text-[15.5px] text-text-muted leading-[1.6] mb-6">
              Upload a photo of your tiles, curtains, or exterior wall — or
              describe your space. Matchi AI recommends real Finecoat &amp;
              Prestige codes that actually exist in Nigerian shops.
            </p>

            {/* Horizontal scrollable scenario chips on mobile */}
            <div className="mb-6">
              <p className="font-num text-[10px] font-bold tracking-[0.11em] uppercase text-text-muted mb-2.5">
                TAP A SAMPLE PROMPT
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
                      className={`px-3.5 py-2 rounded-full font-display text-xs font-semibold tracking-normal transition-all cursor-pointer ${
                        active
                          ? "bg-text text-white shadow-xs"
                          : "bg-white text-text border border-border hover:border-text/40"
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
                className="h-11 sm:h-12 px-6 rounded-full bg-text hover:bg-primary text-white font-display text-sm font-semibold tracking-normal inline-flex items-center gap-2 active:scale-[0.98] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2"
              >
                <span>Chat live with Matchi AI</span>
                <ArrowRight size={15} strokeWidth={2.3} />
              </button>
            </div>
          </div>

          {/* Right column: Clean framed Matchi AI app preview */}
          <div className="lg:col-span-7">
            <div className="rounded-[24px] bg-white border border-border p-4 sm:p-6 shadow-[0_12px_36px_rgba(23,22,21,0.06)]">
              <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b border-border/80">
                <div className="flex items-center gap-2.5">
                  <MatchiMark size={28} />
                  <div>
                    <div className="font-display text-sm font-bold tracking-normal text-text leading-tight">
                      Matchi AI
                    </div>
                    <div className="font-body text-[11px] text-text-muted">
                      Interactive sample · Zero quota used
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-secondary-light text-secondary font-num text-[10px] font-bold tracking-[0.06em] uppercase">
                  Verified Codes
                </span>
              </div>

              {/* User prompt bubble */}
              <div className="flex justify-end mb-4">
                <div className="max-w-[90%] sm:max-w-[82%] rounded-[20px] rounded-tr-md bg-text text-white px-4 py-3">
                  {scenario.photo && (
                    <div className="mb-2.5 rounded-xl overflow-hidden border border-white/15 relative h-24 sm:h-32">
                      <img
                        src={scenario.photo}
                        alt={scenario.photoLabel}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-sm text-[10px] font-body text-white">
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

              {/* Matchi AI reply + verified code strip */}
              <div className="flex items-start gap-2.5">
                <MatchiMark size={26} className="mt-0.5" />
                <div className="flex-1 min-w-0">
                  {isSwitching ? (
                    <div className="inline-flex items-center gap-1.5 px-4 py-3 rounded-[20px] rounded-tl-md bg-bg border border-border">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-bounce" />
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-bounce"
                        style={{ animationDelay: "110ms" }}
                      />
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-bounce"
                        style={{ animationDelay: "220ms" }}
                      />
                    </div>
                  ) : (
                    <div
                      data-testid="ai-demo-reply"
                      className="rounded-[20px] rounded-tl-md bg-bg border border-border p-3.5 sm:p-4"
                    >
                      <p className="font-body text-[13px] sm:text-sm text-text leading-relaxed mb-3.5">
                        {scenario.aiReply}
                      </p>

                      <div className="rounded-2xl bg-text text-white p-3.5">
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <span className="font-num text-[9.5px] font-bold tracking-[0.1em] uppercase text-[#F2A66B]">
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
                              className="flex items-center gap-2.5 rounded-xl bg-white/[0.08] border border-white/10 px-2.5 py-2"
                            >
                              <span
                                className="w-7 h-7 rounded-lg border border-white/25 shrink-0"
                                style={{ backgroundColor: s.hex }}
                              />
                              <div className="min-w-0">
                                <div className="font-display text-xs font-bold tracking-normal text-white truncate">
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
      </div>
    </section>
  );
}
