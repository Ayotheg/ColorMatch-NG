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
    desc: "Wipeable, deeper stain-hiding finishes",
    icon: Users,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
  },
  {
    id: "Adults Only",
    tag: "MATTE LUXURY",
    desc: "Rich matte textures & moody depth",
    icon: Heart,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
  },
  {
    id: "Elderly & Calm",
    tag: "ACCESSIBLE",
    desc: "Glare-free, warm high-visibility contrast",
    icon: Sun,
    iconBg: "bg-[#FBF1DC]",
    iconColor: "text-[#A66E14]",
  },
  {
    id: "Guests & Hosting",
    tag: "IMPRESSIVE",
    desc: "Statement tones built for traffic",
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
    <div className="flex-1 flex flex-col px-5 pt-1 pb-6">
      <div className="flex-1">
        <h1 className="font-title text-[31px] font-black text-text leading-[1.07] mb-2">
          Who is this
          <br />
          <span className="font-brand font-extrabold text-primary">room</span> for?
        </h1>
        <p className="font-body text-[14px] text-text-muted leading-relaxed mb-5">
          We calibrate sheen, scrub-resistance, and shade depth around the people living here.
        </p>

        <div className="grid grid-cols-2 gap-3 mb-4">
          {OCCUPANTS.map((item) => {
            const Icon = item.icon;
            const isSelected = selectedWho === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAnswer("who", item.id)}
                className={`text-left p-4 rounded-[24px] min-h-[180px] flex flex-col justify-between relative transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "atelier-card-selected -translate-y-0.5"
                    : "atelier-card hover:shadow-md"
                }`}
              >
                {isSelected ? (
                  <span className="w-[22px] h-[22px] rounded-full bg-primary text-white flex items-center justify-center absolute top-3.5 right-3.5">
                    <Check size={13} strokeWidth={3} />
                  </span>
                ) : (
                  <span className="w-[22px] h-[22px] rounded-full border border-[#D5CCC0] bg-white/80 absolute top-3.5 right-3.5" />
                )}

                <div
                  className={`w-[42px] h-[42px] rounded-[14px] flex items-center justify-center transition-colors ${
                    isSelected ? "bg-primary text-white" : `${item.iconBg} ${item.iconColor}`
                  }`}
                >
                  <Icon size={20} strokeWidth={1.85} />
                </div>

                <div className="mt-3">
                  <span
                    className={`font-button text-[8.5px] font-extrabold tracking-[0.08em] uppercase ${
                      isSelected ? "text-primary" : "text-text-soft"
                    }`}
                  >
                    {item.tag}
                  </span>
                  <div className="font-title text-[15.5px] font-extrabold text-text mt-1 leading-snug">
                    {item.id}
                  </div>
                  <p className="font-body text-[11.5px] text-text-muted mt-1 leading-snug">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-white/70 backdrop-blur-md border border-white/95 rounded-[18px] p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
            <ShieldCheck size={18} />
          </div>
          <p className="font-body text-xs text-text-muted leading-snug">
            Homes with young children automatically receive satin &amp; mid-tone recommendations that hide fingerprints.
          </p>
        </div>
      </div>

      <div className="sticky bottom-0 pt-4 pb-1 mt-4 z-30">
        <Button to="/step3-color-in-mind" label="Continue" disabled={!selectedWho} />
      </div>
    </div>
  );
}
