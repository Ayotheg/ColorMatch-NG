import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Heart, Sun, Sparkles, ShieldCheck, Check } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassBackButton, GlassAccountChip } from "../components/Navbar";
import Button from "../components/Button";

const OCCUPANTS = [
  {
    id: "Family with Kids",
    tag: "HIGH DURABILITY",
    desc: "Wipeable, stain-hiding finishes",
    icon: Users,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
  },
  {
    id: "Adults Only",
    tag: "MATTE LUXURY",
    desc: "Rich matte & moody depth",
    icon: Heart,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
  },
  {
    id: "Elderly & Calm",
    tag: "ACCESSIBLE",
    desc: "Glare-free warm contrast",
    icon: Sun,
    iconBg: "bg-[#FBF1DC]",
    iconColor: "text-[#A66E14]",
  },
  {
    id: "Guests & Hosting",
    tag: "IMPRESSIVE",
    desc: "Statement tones for traffic",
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
      center: <BrandLockup onClick={() => navigate("/")} />,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 pt-1 md:pt-4 pb-3 scrollbar-none">
        <div className="max-w-3xl mx-auto w-full">
          <h1 className="font-title text-[25px] sm:text-[28px] md:text-[32px] font-black text-text leading-[1.08] mb-1">
            Who is this <span className="font-brand font-extrabold text-primary">room</span> for?
          </h1>
          <p className="font-body text-[13px] md:text-sm text-text-muted leading-snug mb-3.5 md:mb-5">
            We calibrate sheen, scrub-resistance, and shade depth around who uses it.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3.5 mb-3 md:mb-4">
            {OCCUPANTS.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedWho === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAnswer("who", item.id)}
                  className={`text-left p-3.5 md:p-4 rounded-[20px] min-h-[132px] md:min-h-[168px] flex flex-col justify-between relative transition-all duration-200 cursor-pointer ${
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
                    className={`w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center transition-colors ${
                      isSelected ? "bg-primary text-white" : `${item.iconBg} ${item.iconColor}`
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.9} />
                  </div>

                  <div className="mt-2.5">
                    <span
                      className={`font-button text-[8px] font-extrabold tracking-[0.08em] uppercase ${
                        isSelected ? "text-primary" : "text-text-soft"
                      }`}
                    >
                      {item.tag}
                    </span>
                    <div className="font-title text-[14.5px] md:text-[15.5px] font-extrabold text-text mt-0.5 leading-tight">
                      {item.id}
                    </div>
                    <p className="font-body text-[11px] md:text-xs text-text-muted mt-0.5 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-white/70 backdrop-blur-md border border-white/95 rounded-[16px] p-3 md:p-3.5 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <ShieldCheck size={16} />
            </div>
            <p className="font-body text-[11.5px] md:text-xs text-text-muted leading-snug">
              Homes with kids get satin &amp; mid-tone suggestions that hide marks.
            </p>
          </div>
        </div>
      </div>

      <div className="shrink-0 px-4 sm:px-6 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-6 bg-gradient-to-t from-bg via-bg/95 to-transparent">
        <div className="max-w-md mx-auto w-full">
          <Button to="/step3-color-in-mind" label="Continue" disabled={!selectedWho} />
        </div>
      </div>
    </div>
  );
}
