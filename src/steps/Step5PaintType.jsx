import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layers, Sparkles, ShieldCheck, Droplet, Check } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassBackButton, GlassAccountChip } from "../components/Navbar";
import Button from "../components/Button";

const PAINT_FINISHES = [
  {
    id: "Emulsion",
    title: "Emulsion",
    tag: "Budget Friendly",
    sub: "MATTE FINISH",
    desc: "Flat finish that hides wall flaws. Great for bedrooms & lounges.",
    icon: Layers,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
  },
  {
    id: "Satin",
    title: "Satin",
    tag: "Best for Kids",
    sub: "WIPEABLE SHEEN",
    desc: "Silky, scrub-resistant coat that resists stains without trapping heat.",
    icon: Sparkles,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
  },
  {
    id: "Texcoat",
    title: "Texcoat",
    tag: "Exterior Only",
    sub: "WEATHERPROOF",
    desc: "Thick textured coat built for Nigerian sun & heavy rain.",
    icon: ShieldCheck,
    iconBg: "bg-[#EFEAE2]",
    iconColor: "text-[#5A5248]",
  },
  {
    id: "Gloss",
    title: "Gloss",
    tag: "Trims & Doors",
    sub: "HIGH SHINE",
    desc: "Mirror-like durable coat for trims, doors, gates & schools.",
    icon: Droplet,
    iconBg: "bg-[#E3EFF5]",
    iconColor: "text-[#2B6A8E]",
  },
];

export default function Step5PaintType() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedPaintType = quizState.paintType;

  useEffect(() => {
    setNavbar({
      left: <GlassBackButton onClick={() => navigate("/step4-matching")} />,
      center: <BrandLockup onClick={() => navigate("/")} />,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-1 pb-3 scrollbar-none">
        <h1 className="font-title text-[25px] sm:text-[27px] font-black text-text leading-[1.08] mb-1">
          Choose your <span className="font-brand font-extrabold text-primary">paint finish</span>
        </h1>
        <p className="font-body text-[13px] text-text-muted leading-snug mb-3.5">
          Pick the sheen and texture that fits how this space is used every day.
        </p>

        {/* Compact 2x2 Grid — all 4 finishes visible with zero scrolling */}
        <div className="grid grid-cols-2 gap-2.5">
          {PAINT_FINISHES.map((finish) => {
            const Icon = finish.icon;
            const isSelected = selectedPaintType === finish.id;
            return (
              <button
                key={finish.id}
                type="button"
                onClick={() => setAnswer("paintType", finish.id)}
                className={`text-left p-3.5 rounded-[20px] min-h-[158px] flex flex-col justify-between relative transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "atelier-card-selected"
                    : "atelier-card hover:shadow-md"
                }`}
              >
                {isSelected ? (
                  <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center absolute top-3 right-3">
                    <Check size={12} strokeWidth={3} />
                  </span>
                ) : (
                  <span className="w-5 h-5 rounded-full border border-[#D5CCC0] bg-white/80 absolute top-3 right-3" />
                )}

                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                    isSelected
                      ? "bg-primary text-white"
                      : `${finish.iconBg} ${finish.iconColor}`
                  }`}
                >
                  <Icon size={18} strokeWidth={1.9} />
                </div>

                <div className="mt-2.5">
                  <span
                    className={`inline-block font-heading text-[9px] font-semibold px-2 py-0.5 rounded-full mb-1 ${finish.iconBg} ${finish.iconColor}`}
                  >
                    {finish.tag}
                  </span>
                  <div className="font-title text-[16px] font-extrabold text-text leading-tight">
                    {finish.title}
                  </div>
                  <p className="font-body text-[11px] text-text-muted leading-snug mt-1">
                    {finish.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="shrink-0 px-4 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-bg via-bg/95 to-transparent">
        <Button
          to="/step6-concerns"
          label="Continue"
          disabled={!selectedPaintType}
        />
      </div>
    </div>
  );
}
