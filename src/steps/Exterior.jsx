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
    <div className="flex-1 flex flex-col px-5 pt-1 pb-6">
      <div className="flex-1">
        <h1 className="font-title text-[31px] font-black text-text leading-[1.07] mb-2">
          Which <span className="font-brand font-extrabold text-primary">exterior</span>
          <br />
          area?
        </h1>
        <p className="font-body text-[14px] text-text-muted leading-relaxed mb-5">
          We'll match UV-stable, rain-resistant Texcoat and Gloss tones built for Nigerian weather.
        </p>

        <div className="grid grid-cols-2 gap-3 mb-3">
          {EXTERIOR_SPACES.map((item) => {
            const Icon = item.icon;
            const isSelected = selectedType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAnswer("exteriorType", item.id)}
                className={`text-left p-4 rounded-[24px] min-h-[138px] flex flex-col justify-between relative transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "atelier-card-selected -translate-y-0.5"
                    : "atelier-card hover:shadow-md"
                }`}
              >
                {isSelected && (
                  <span className="w-[22px] h-[22px] rounded-full bg-primary text-white flex items-center justify-center absolute top-3.5 right-3.5">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
                <div
                  className={`w-[42px] h-[42px] rounded-[14px] flex items-center justify-center transition-colors ${
                    isSelected ? "bg-primary text-white" : `${item.iconBg} ${item.iconColor}`
                  }`}
                >
                  <Icon size={20} strokeWidth={1.85} />
                </div>
                <div className="mt-3.5">
                  <div className="font-title text-[15.5px] font-extrabold text-text">
                    {item.id}
                  </div>
                  <div className="font-body text-[11.5px] text-text-muted mt-0.5">
                    {item.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Full-width Garage & Compound */}
        <button
          type="button"
          onClick={() => setAnswer("exteriorType", "Garage & Compound")}
          className={`w-full text-left p-3.5 px-4 rounded-[24px] flex items-center gap-3.5 mb-4 transition-all duration-300 cursor-pointer ${
            selectedType === "Garage & Compound"
              ? "atelier-card-selected"
              : "atelier-card hover:shadow-md"
          }`}
        >
          <div
            className={`w-[42px] h-[42px] rounded-[14px] flex items-center justify-center shrink-0 transition-colors ${
              selectedType === "Garage & Compound"
                ? "bg-primary text-white"
                : "bg-surface-alt text-text"
            }`}
          >
            <Car size={20} strokeWidth={1.85} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-title text-[15.5px] font-extrabold text-text">
              Garage &amp; Compound
            </div>
            <div className="font-body text-xs text-text-muted mt-0.5">
              Driveway walls, pillars &amp; trims
            </div>
          </div>
          {selectedType === "Garage & Compound" ? (
            <span className="w-[22px] h-[22px] rounded-full bg-primary text-white flex items-center justify-center shrink-0">
              <Check size={13} strokeWidth={3} />
            </span>
          ) : (
            <ChevronRight size={16} className="text-text-soft shrink-0" />
          )}
        </button>

        {/* Weatherproof info pill */}
        <div className="bg-secondary-light/75 border border-secondary/12 rounded-[18px] p-3.5 flex items-center gap-3">
          <ShieldCheck size={19} className="text-secondary shrink-0" />
          <p className="font-body text-xs text-secondary leading-snug">
            Exterior projects skip room-occupant profiling and optimize for sun fade &amp; rain durability.
          </p>
        </div>
      </div>

      <div className="sticky bottom-0 pt-4 pb-1 mt-4 z-30">
        <Button onClick={handleContinue} label="Continue" disabled={!selectedType} />
      </div>
    </div>
  );
}