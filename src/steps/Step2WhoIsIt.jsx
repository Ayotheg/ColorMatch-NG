import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Heart, Sun, Sparkles, ShieldCheck, Check } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassBackButton, GlassAccountChip } from "../components/Navbar";
import QuizActionBar from "../components/QuizActionBar";

const OCCUPANTS = [
  {
    id: "Family with Kids",
    tag: "HIGH DURABILITY",
    desc: "Wipeable, stain-hiding finishes built for everyday fingerprints & play.",
    icon: Users,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
  },
  {
    id: "Adults Only",
    tag: "MATTE LUXURY",
    desc: "Rich matte & moody architectural depth with refined tonal contrast.",
    icon: Heart,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
  },
  {
    id: "Elderly & Calm",
    tag: "ACCESSIBLE",
    desc: "Glare-free warm contrast designed for visual comfort and serenity.",
    icon: Sun,
    iconBg: "bg-[#FBF1DC]",
    iconColor: "text-[#A66E14]",
  },
  {
    id: "Guests & Hosting",
    tag: "IMPRESSIVE",
    desc: "Memorable statement tones engineered to look crisp under heavy traffic.",
    icon: Sparkles,
    iconBg: "bg-[#E3EFF5]",
    iconColor: "text-[#2B6A8E]",
  },
];

export default function Step2WhoIsIt() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedWho = quizState.who;

  useEffect(() => {
    setNavbar({
      left: <GlassBackButton onClick={() => navigate("/step1-room")} />,
      center: <BrandLockup onClick={() => navigate("/saved")} />,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-1 pb-4 md:py-6 scrollbar-none flex flex-col">
        <div className="max-w-6xl mx-auto w-full lg:my-auto">
          <div className="mb-3.5 md:mb-6 lg:mb-7">
            <h1 className="font-title text-[25px] sm:text-[30px] lg:text-[42px] font-black text-text leading-[1.06] tracking-tight mb-1.5">
              Who is this <span className="font-brand font-extrabold text-primary">room</span> for?
            </h1>
            <p className="font-body text-[13px] md:text-[15px] lg:text-base text-text-muted leading-snug max-w-2xl">
              We calibrate sheen, scrub-resistance, and shade depth around who uses it.
            </p>
          </div>

          {/* Mobile: compact 2x2 | Desktop: spacious 2x2 horizontal cards with generous padding */}
          <div className="grid grid-cols-2 gap-2.5 md:gap-4 lg:gap-5 mb-3.5 md:mb-5">
            {OCCUPANTS.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedWho === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAnswer("who", item.id)}
                  className={`text-left p-3.5 md:p-5 lg:p-6 rounded-[20px] lg:rounded-[26px] min-h-[132px] md:min-h-[156px] lg:min-h-[168px] flex flex-col lg:flex-row lg:items-center justify-between lg:justify-start lg:gap-5 relative transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  {isSelected ? (
                    <span className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-primary text-white flex items-center justify-center absolute top-3.5 right-3.5 lg:top-5 lg:right-5 shadow-sm">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="w-5 h-5 rounded-full border border-[#D5CCC0] bg-white/80 absolute top-3.5 right-3.5 lg:top-5 lg:right-5" />
                  )}

                  <div
                    className={`w-9 h-9 md:w-11 md:h-11 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? "bg-primary text-white" : `${item.iconBg} ${item.iconColor}`
                    }`}
                  >
                    <Icon size={22} strokeWidth={1.9} />
                  </div>

                  <div className="mt-2.5 lg:mt-0 lg:pr-8">
                    <span
                      className={`font-button text-[8px] lg:text-[10px] font-extrabold tracking-[0.09em] uppercase ${
                        isSelected ? "text-primary" : "text-text-soft"
                      }`}
                    >
                      {item.tag}
                    </span>
                    <div className="font-title text-[14.5px] md:text-[18px] lg:text-[21px] font-extrabold text-text mt-0.5 leading-tight">
                      {item.id}
                    </div>
                    <p className="font-body text-[11px] md:text-[13px] lg:text-[14px] text-text-muted mt-1 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-white/75 backdrop-blur-md border border-white/95 rounded-[18px] lg:rounded-[20px] p-3 lg:p-4 flex items-center gap-3">
            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <ShieldCheck size={18} />
            </div>
            <p className="font-body text-[11.5px] lg:text-sm text-text-muted leading-snug">
              Homes with kids automatically prioritize scrub-resistant satin finishes &amp; mid-tone shades that hide everyday wall marks.
            </p>
          </div>
        </div>
      </div>

      <QuizActionBar
        onBack={() => navigate("/step1-room")}
        to="/step3-color-in-mind"
        label="Continue"
        disabled={!selectedWho}
        hint={
          selectedWho
            ? `Occupant profile: ${selectedWho}`
            : "Select who uses this room most"
        }
      />
    </div>
  );
}
