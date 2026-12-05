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
import QuizActionBar from "../components/QuizActionBar";

const EXTERIOR_SPACES = [
  {
    id: "Main Facade",
    sub: "House exterior walls",
    desktopDesc: "UV-stable Texcoat shades for full front & side building walls.",
    icon: Building2,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
  },
  {
    id: "Gate & Fence",
    sub: "Perimeter & security",
    desktopDesc: "Bold weather-resistant tones for compound fences & metal gates.",
    icon: Fence,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
  },
  {
    id: "Patio / Veranda",
    sub: "Covered outdoor lounge",
    desktopDesc: "Warm, glare-soft tones for shaded sit-outs and verandas.",
    icon: Sun,
    iconBg: "bg-[#FBF1DC]",
    iconColor: "text-[#B87A14]",
  },
  {
    id: "Pool & Courtyard",
    sub: "Splash & sun exposed",
    desktopDesc: "Moisture-safe, algae-resistant tones built for sunny courtyards.",
    icon: Waves,
    iconBg: "bg-[#E3EFF5]",
    iconColor: "text-[#2B6A8E]",
  },
  {
    id: "Garage & Compound",
    sub: "Driveway walls & pillars",
    desktopDesc: "Scuff-hiding finishes for pillars, trims & high-traffic driveways.",
    icon: Car,
    iconBg: "bg-surface-alt",
    iconColor: "text-text",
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
      center: <BrandLockup onClick={() => navigate("/saved")} />,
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
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 lg:px-8 pt-2.5 pb-24 md:py-6 scrollbar-none flex flex-col">
        <div className="max-w-6xl mx-auto w-full lg:my-auto">
          <div className="mb-5 md:mb-6 lg:mb-7">
            <h1 className="font-title text-[27px] sm:text-[32px] lg:text-[42px] font-black text-text leading-[1.12] tracking-tight mb-2">
              Which <span className="font-brand font-extrabold text-primary">exterior</span> area?
            </h1>
            <p className="font-body text-[14px] md:text-[15px] lg:text-base text-text-muted leading-relaxed max-w-2xl">
              UV-stable, rain-resistant Texcoat and Gloss tones built for Nigerian weather.
            </p>
          </div>

          {/* Mobile: airy 2x2 + stacked row | Desktop (lg+): Balanced 3x2 Bento Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 md:gap-4 lg:gap-5">
            {EXTERIOR_SPACES.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = selectedType === item.id;
              const isFullWidthMobile = idx === 4;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAnswer("exteriorType", item.id)}
                  className={`${
                    isFullWidthMobile ? "col-span-2 lg:col-span-1" : ""
                  } text-left p-4 md:p-5 lg:p-6 rounded-[22px] lg:rounded-[26px] ${
                    isFullWidthMobile
                      ? "flex items-center lg:flex-col lg:items-start lg:justify-between gap-3.5 lg:gap-0 lg:min-h-[178px]"
                      : "min-h-[124px] md:min-h-[146px] lg:min-h-[178px] flex flex-col justify-between"
                  } relative transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  {isSelected ? (
                    <span className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-primary text-white flex items-center justify-center absolute top-4 right-4 lg:top-5 lg:right-5 shadow-sm">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="hidden lg:block w-5 h-5 rounded-full border border-[#D5CCC0] bg-white/80 absolute top-5 right-5" />
                  )}

                  <div
                    className={`w-10 h-10 md:w-11 md:h-11 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? "bg-primary text-white" : `${item.iconBg} ${item.iconColor}`
                    }`}
                  >
                    <Icon size={21} strokeWidth={1.9} />
                  </div>

                  <div className={isFullWidthMobile ? "flex-1 min-w-0 lg:mt-4" : "mt-3.5 lg:mt-4"}>
                    <div className="font-title text-[16px] md:text-[17px] lg:text-[19px] font-extrabold text-text leading-snug">
                      {item.id}
                    </div>
                    <div className="font-body text-[12.5px] md:text-[13px] text-text-muted mt-1 leading-snug lg:hidden">
                      {item.sub}
                    </div>
                    <div className="hidden lg:block font-body text-[13.5px] text-text-muted mt-1.5 leading-snug">
                      {item.desktopDesc}
                    </div>
                  </div>
                </button>
              );
            })}

            {/* 6th Bento Slot: Weatherproof Protection Assurance Card */}
            <div className="col-span-2 lg:col-span-1 bg-secondary-light/80 border border-secondary/18 rounded-[20px] lg:rounded-[26px] p-4 lg:p-6 flex lg:flex-col items-center lg:items-start lg:justify-between gap-3.5">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-secondary text-white flex items-center justify-center shrink-0">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="hidden lg:block font-button text-[10px] font-bold tracking-[0.09em] uppercase text-secondary mb-1">
                  CLIMATE TUNED
                </p>
                <div className="hidden lg:block font-title text-[18px] font-extrabold text-text leading-tight mb-1">
                  Nigerian Weather Guard
                </div>
                <p className="font-body text-[13px] lg:text-[13.5px] text-secondary leading-relaxed">
                  Exterior spaces optimize automatically for tropical sun fade, heavy rain &amp; algae durability.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <QuizActionBar
        onBack={() => navigate("/step1-room")}
        onContinue={handleContinue}
        label="Continue"
        disabled={!selectedType}
        hint={
          selectedType
            ? `Exterior zone: ${selectedType}`
            : "Select an exterior area to continue"
        }
      />
    </div>
  );
}