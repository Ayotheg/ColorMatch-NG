import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Fence,
  Sun,
  Waves,
  Car,
  ShieldCheck,
  Check,
  ChevronRight,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassBackButton, GlassAccountChip } from "../components/Navbar";
import Button from "../components/Button";

const EXTERIOR_SPACES = [
  {
    id: "Main Facade",
    sub: "House exterior walls",
    icon: Building2,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
  },
  {
    id: "Gate & Fence",
    sub: "Perimeter & security",
    icon: Fence,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
  },
  {
    id: "Patio / Veranda",
    sub: "Covered outdoor lounge",
    icon: Sun,
    iconBg: "bg-[#FBF1DC]",
    iconColor: "text-[#B87A14]",
  },
  {
    id: "Pool & Courtyard",
    sub: "Splash & sun exposed",
    icon: Waves,
    iconBg: "bg-[#E3EFF5]",
    iconColor: "text-[#2B6A8E]",
  },
];

export default function Exterior() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { setAnswer, quizState } = useQuiz();

  const selectedType = quizState.exteriorType || "";

  useEffect(() => {
    setNavbar({
      left: <GlassBackButton onClick={() => navigate("/step1-room")} />,
      center: <BrandLockup onClick={() => navigate("/")} />,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  const handleContinue = () => {
    setAnswer("room", "Exterior");
    setAnswer("who", "");
    navigate("/step3-color-in-mind");
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 pt-1 md:pt-4 pb-3 scrollbar-none">
        <div className="max-w-3xl mx-auto w-full">
          <h1 className="font-title text-[25px] sm:text-[28px] md:text-[32px] font-black text-text leading-[1.08] mb-1">
            Which <span className="font-brand font-extrabold text-primary">exterior</span> area?
          </h1>
          <p className="font-body text-[13px] md:text-sm text-text-muted leading-snug mb-3.5 md:mb-5">
            UV-stable, rain-resistant Texcoat and Gloss tones built for Nigerian weather.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3.5 mb-2.5 md:mb-3.5">
            {EXTERIOR_SPACES.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAnswer("exteriorType", item.id)}
                  className={`text-left p-3 md:p-4 rounded-[20px] min-h-[98px] md:min-h-[126px] flex flex-col justify-between relative transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-md"
                  }`}
                >
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center absolute top-3 right-3">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                  <div
                    className={`w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center transition-colors ${
                      isSelected ? "bg-primary text-white" : `${item.iconBg} ${item.iconColor}`
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.9} />
                  </div>
                  <div className="mt-2">
                    <div className="font-title text-[14.5px] md:text-[15.5px] font-extrabold text-text leading-tight">
                      {item.id}
                    </div>
                    <div className="font-body text-[11px] md:text-xs text-text-muted mt-0.5">
                      {item.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3.5">
            <button
              type="button"
              onClick={() => setAnswer("exteriorType", "Garage & Compound")}
              className={`w-full text-left py-2.5 px-3.5 md:p-4 rounded-[20px] flex items-center gap-3 transition-all duration-200 cursor-pointer ${
                selectedType === "Garage & Compound"
                  ? "atelier-card-selected"
                  : "atelier-card hover:shadow-md"
              }`}
            >
              <div
                className={`w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  selectedType === "Garage & Compound"
                    ? "bg-primary text-white"
                    : "bg-surface-alt text-text"
                }`}
              >
                <Car size={18} strokeWidth={1.9} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-title text-[14.5px] md:text-[15.5px] font-extrabold text-text leading-tight">
                  Garage &amp; Compound
                </div>
                <div className="font-body text-[11px] md:text-xs text-text-muted mt-0.5">
                  Driveway walls, pillars &amp; trims
                </div>
              </div>
              {selectedType === "Garage & Compound" ? (
                <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                  <Check size={12} strokeWidth={3} />
                </span>
              ) : (
                <ChevronRight size={15} className="text-text-soft shrink-0" />
              )}
            </button>

            <div className="bg-secondary-light/75 border border-secondary/12 rounded-[20px] p-3 md:p-4 flex items-center gap-2.5">
              <ShieldCheck size={18} className="text-secondary shrink-0" />
              <p className="font-body text-[11.5px] md:text-xs text-secondary leading-snug">
                Exterior spaces optimize automatically for sun fade &amp; rain durability.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="shrink-0 px-4 sm:px-6 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-6 bg-gradient-to-t from-bg via-bg/95 to-transparent">
        <div className="max-w-md mx-auto w-full">
          <Button onClick={handleContinue} label="Continue" disabled={!selectedType} />
        </div>
      </div>
    </div>
  );
}