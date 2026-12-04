import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Sparkles,
  SunDim,
  Sun,
  Layers,
  Paintbrush,
  ShieldCheck,
  Droplets,
  Flame,
  CloudRain,
  Wind,
  Heart,
  Check,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassBackButton, GlassAccountChip } from "../components/Navbar";
import Button from "../components/Button";

const SHARED_CONCERNS = [
  {
    id: "Need easy-to-clean walls",
    label: "Easy-to-clean walls",
    desc: "Low-texture wipeable surface",
    icon: Paintbrush,
    iconBg: "bg-[#F3EBF5]",
    iconColor: "text-[#6E4A7D]",
    group: "PRACTICAL",
  },
  {
    id: "Working with a tight budget",
    label: "Tight paint budget",
    desc: "Max impact, fewer colors",
    icon: ShieldCheck,
    iconBg: "bg-[#EFEAE2]",
    iconColor: "text-[#645E58]",
    group: "PRACTICAL",
  },
];

const ROOM_CONCERNS = {
  Bedroom: [
    {
      id: "Kids that may stain walls",
      label: "Kids may stain walls",
      desc: "Deeper tones hide marks",
      icon: Users,
      iconBg: "bg-[#FCEBE8]",
      iconColor: "text-[#B4473A]",
      group: "SPACE & USAGE",
    },
    {
      id: "Master bedroom — needs a calm feel",
      label: "Calm sleep retreat",
      desc: "Soft, relaxing tones",
      icon: Heart,
      iconBg: "bg-[#E3EFF5]",
      iconColor: "text-[#2B6A8E]",
      group: "SPACE & USAGE",
    },
    {
      id: "Little light in the room",
      label: "Little natural light",
      desc: "Brighter reflective shades",
      icon: SunDim,
      iconBg: "bg-[#E1EFE8]",
      iconColor: "text-secondary",
      group: "SPACE & USAGE",
    },
    {
      id: "Want a warm and cosy feel",
      label: "Warm & cosy feel",
      desc: "Earthy & amber tones",
      icon: Sun,
      iconBg: "bg-[#FBF1DC]",
      iconColor: "text-[#A66E14]",
      group: "SPACE & USAGE",
    },
  ],
  "Living Room": [
    {
      id: "Kids that may stain walls",
      label: "Kids may stain walls",
      desc: "Deeper tones hide marks",
      icon: Users,
      iconBg: "bg-[#FCEBE8]",
      iconColor: "text-[#B4473A]",
      group: "SPACE & USAGE",
    },
    {
      id: "Frequent guests & entertaining",
      label: "Frequent guests",
      desc: "Welcoming, refined tone",
      icon: Sparkles,
      iconBg: "bg-[#E3EFF5]",
      iconColor: "text-[#2B6A8E]",
      group: "SPACE & USAGE",
    },
    {
      id: "Little light in the room",
      label: "Little natural light",
      desc: "Light-reflecting shades",
      icon: SunDim,
      iconBg: "bg-[#E1EFE8]",
      iconColor: "text-secondary",
      group: "SPACE & USAGE",
    },
    {
      id: "Open plan — connects to dining",
      label: "Open plan dining",
      desc: "Smooth color flow",
      icon: Layers,
      iconBg: "bg-[#FBF1DC]",
      iconColor: "text-[#A66E14]",
      group: "SPACE & USAGE",
    },
  ],
  Kitchen: [
    {
      id: "Heavy cooking — heat & grease",
      label: "Grease & steam",
      desc: "Wipeable satin shades",
      icon: Flame,
      iconBg: "bg-[#FCEBE8]",
      iconColor: "text-[#B4473A]",
      group: "ENVIRONMENT",
    },
    {
      id: "Little light in the room",
      label: "Little natural light",
      desc: "Bright creams & whites",
      icon: SunDim,
      iconBg: "bg-[#E1EFE8]",
      iconColor: "text-secondary",
      group: "ENVIRONMENT",
    },
  ],
  Bathroom: [
    {
      id: "High humidity & steam",
      label: "Humidity & damp",
      desc: "Moisture-resistant finish",
      icon: Droplets,
      iconBg: "bg-[#E3EFF5]",
      iconColor: "text-[#2B6A8E]",
      group: "ENVIRONMENT",
    },
    {
      id: "Small space — want it brighter",
      label: "Compact space",
      desc: "Airy light tones",
      icon: Wind,
      iconBg: "bg-[#E1EFE8]",
      iconColor: "text-secondary",
      group: "ENVIRONMENT",
    },
  ],
  Exterior: [
    {
      id: "Heavy rain & algae risk",
      label: "Heavy rain & moss",
      desc: "Weatherproof Texcoat",
      icon: CloudRain,
      iconBg: "bg-[#E3EFF5]",
      iconColor: "text-[#2B6A8E]",
      group: "WEATHER",
    },
    {
      id: "Harsh direct sunlight",
      label: "Harsh direct sun",
      desc: "UV-stable earthy shades",
      icon: Sun,
      iconBg: "bg-[#FBF1DC]",
      iconColor: "text-[#A66E14]",
      group: "WEATHER",
    },
  ],
};

export default function Step6Concerns() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedConcerns = quizState.concerns || [];
  const room = quizState.room || "Living Room";

  useEffect(() => {
    setNavbar({
      left: <GlassBackButton onClick={() => navigate("/step5-paint-type")} />,
      center: <BrandLockup onClick={() => navigate("/")} />,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  const items = [
    ...(ROOM_CONCERNS[room] || ROOM_CONCERNS["Living Room"]),
    ...SHARED_CONCERNS,
  ];

  const toggleConcern = (id) => {
    const next = selectedConcerns.includes(id)
      ? selectedConcerns.filter((c) => c !== id)
      : [...selectedConcerns, id];
    setAnswer("concerns", next);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 pt-1 md:pt-4 pb-3 scrollbar-none">
        <div className="max-w-4xl mx-auto w-full">
          <div className="flex items-end justify-between gap-2 mb-1">
            <h1 className="font-title text-[25px] sm:text-[28px] md:text-[32px] font-black text-text leading-[1.08]">
              Special <span className="font-brand font-extrabold text-primary">concerns</span>?
            </h1>
            <span className="font-num text-[11px] md:text-xs font-extrabold text-primary bg-primary-soft px-2.5 py-0.5 rounded-full shrink-0">
              {String(selectedConcerns.length).padStart(2, "0")} selected
            </span>
          </div>

          <p className="font-body text-[12.5px] md:text-sm text-text-muted leading-snug mb-3.5 md:mb-5">
            Optional — tap any practical needs for your {room}.
          </p>

          {/* Compact 2-column mobile / 3-column desktop grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 md:gap-3.5">
            {items.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedConcerns.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleConcern(item.id)}
                  className={`text-left p-3 md:p-4 rounded-[18px] min-h-[104px] md:min-h-[130px] flex flex-col justify-between relative transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-sm"
                  }`}
                >
                  {isSelected ? (
                    <span className="w-[18px] h-[18px] rounded-full bg-primary text-white flex items-center justify-center absolute top-2.5 right-2.5">
                      <Check size={11} strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="w-[18px] h-[18px] rounded-full border border-[#D5CCC0] bg-white absolute top-2.5 right-2.5" />
                  )}

                  <div
                    className={`w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center ${item.iconBg} ${item.iconColor}`}
                  >
                    <Icon size={16} strokeWidth={1.9} />
                  </div>

                  <div className="mt-2">
                    <div className="font-title text-[13px] md:text-[14.5px] font-extrabold text-text leading-tight">
                      {item.label}
                    </div>
                    <div className="font-body text-[10.5px] md:text-xs text-text-muted mt-0.5 leading-snug">
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="shrink-0 px-4 sm:px-6 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-6 bg-gradient-to-t from-bg via-bg/95 to-transparent">
        <div className="max-w-md mx-auto w-full">
          <Button to="/loading" icon={Sparkles} label="Generate My Palette" />
        </div>
      </div>
    </div>
  );
}
