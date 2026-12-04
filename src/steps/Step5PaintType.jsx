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
    sub: "MATTE · INTERIOR STANDARD",
    desc: "Soft flat finish that hides wall imperfections. Ideal for bedrooms & living rooms.",
    icon: Layers,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
  },
  {
    id: "Satin",
    title: "Satin",
    tag: "Best for Kids",
    sub: "SOFT SHEEN · WIPEABLE",
    desc: "Silky, scrub-resistant finish that resists stains without trapping heat.",
    icon: Sparkles,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
  },
  {
    id: "Texcoat",
    title: "Texcoat",
    tag: "Exterior Only",
    sub: "TEXTURED · WEATHERPROOF",
    desc: "Thick sand-textured coating built to survive intense Nigerian sun & rain.",
    icon: ShieldCheck,
    iconBg: "bg-[#EFEAE2]",
    iconColor: "text-[#5A5248]",
  },
  {
    id: "Gloss",
    title: "Gloss",
    tag: "Trims & Doors",
    sub: "HIGH SHINE · BOLD",
    desc: "Mirror-like durable coat for trims, doors, metal gates & school walls.",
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
    <div className="flex-1 flex flex-col px-5 pt-1 pb-6">
      <div className="flex-1">
        <h1 className="font-title text-[31px] font-black text-text leading-[1.07] mb-2">
          Choose your
          <br />
          <span className="font-brand font-extrabold text-primary">paint finish</span>
        </h1>
        <p className="font-body text-[14px] text-text-muted leading-relaxed mb-5">
          Select the sheen and texture that fits how this space is used every day.
        </p>

        <div className="space-y-2.5">
          {PAINT_FINISHES.map((finish) => {
            const Icon = finish.icon;
            const isSelected = selectedPaintType === finish.id;
            return (
              <button
                key={finish.id}
                type="button"
                onClick={() => setAnswer("paintType", finish.id)}
                className={`w-full text-left p-4 rounded-[22px] relative transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "atelier-card-selected -translate-y-0.5"
                    : "atelier-card hover:shadow-md"
                }`}
              >
                {isSelected ? (
                  <span className="w-[22px] h-[22px] rounded-full bg-primary text-white flex items-center justify-center absolute top-4 right-4">
                    <Check size={13} strokeWidth={3} />
                  </span>
                ) : (
                  <span className="w-[22px] h-[22px] rounded-full border border-[#D5CCC0] bg-white/80 absolute top-4 right-4" />
                )}

                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-[42px] h-[42px] rounded-[14px] flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "bg-primary text-white"
                        : `${finish.iconBg} ${finish.iconColor}`
                    }`}
                  >
                    <Icon size={20} strokeWidth={1.85} />
                  </div>

                  <div className="flex-1 pr-7">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-title text-[17px] font-extrabold text-text">
                        {finish.title}
                      </span>
                      <span
                        className={`font-heading text-[10px] font-semibold px-2 py-0.5 rounded-full ${finish.iconBg} ${finish.iconColor}`}
                      >
                        {finish.tag}
                      </span>
                    </div>
                    <p className="font-button text-[9px] font-bold tracking-[0.08em] uppercase text-text-soft mt-1">
                      {finish.sub}
                    </p>
                    <p className="font-body text-[12.5px] text-text-muted leading-snug mt-1.5">
                      {finish.desc}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="sticky bottom-0 pt-4 pb-1 mt-4 z-30">
        <Button
          to="/step6-concerns"
          label="Continue"
          disabled={!selectedPaintType}
        />
      </div>
    </div>
  );
}
