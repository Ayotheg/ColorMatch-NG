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
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import QuizActionBar from "../components/QuizActionBar";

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
      left: (
        <div className="pl-1.5">
          <BrandLockup onClick={() => navigate("/saved")} />
        </div>
      ),
      center: null,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  const items = [
    ...(ROOM_CONCERNS[room] || ROOM_CONCERNS["Living Room"]),
    ...SHARED_CONCERNS,
  ];

  const hasNoConcerns = selectedConcerns.includes("None");
  const activeConcernsCount = selectedConcerns.filter((c) => c !== "None").length;
  const hasMadeChoice = selectedConcerns.length > 0;

  const toggleConcern = (id) => {
    if (id === "None") {
      setAnswer("concerns", ["None"]);
      return;
    }
    const base = selectedConcerns.filter((c) => c !== "None");
    const next = base.includes(id) ? base.filter((c) => c !== id) : [...base, id];
    setAnswer("concerns", next);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 lg:px-8 pt-2.5 pb-24 md:py-6 scrollbar-none flex flex-col">
        <div className="max-w-6xl mx-auto w-full lg:my-auto">
          <div className="flex items-end justify-between gap-3 mb-2">
            <h1 className="font-title text-[27px] sm:text-[32px] lg:text-[42px] font-black text-text leading-[1.12] tracking-tight">
              Special <span className="font-brand font-extrabold text-primary">concerns</span>?
            </h1>
            <span className="font-num text-[11.5px] lg:text-[13px] font-extrabold text-primary bg-primary-soft px-3 lg:px-4 py-1 lg:py-1.5 rounded-full shrink-0">
              {String(activeConcernsCount).padStart(2, "0")} selected
            </span>
          </div>

          <p className="font-body text-[14px] md:text-[15px] lg:text-base text-text-muted leading-relaxed mb-5 md:mb-6 lg:mb-7 max-w-2xl">
            Tap any practical needs for your {room}, or choose no special concerns.
          </p>

          {/* Airy 2-col mobile / Spacious 3-col desktop Bento grid */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 md:gap-4 lg:gap-5 mb-3.5 lg:mb-4">
            {items.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedConcerns.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleConcern(item.id)}
                  className={`text-left p-4 md:p-5 lg:p-6 rounded-[22px] lg:rounded-[24px] min-h-[126px] md:min-h-[144px] lg:min-h-[164px] flex flex-col justify-between relative transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  {isSelected ? (
                    <span className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-primary text-white flex items-center justify-center absolute top-3.5 right-3.5 lg:top-5 lg:right-5 shadow-sm">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="w-5 h-5 rounded-full border border-[#D5CCC0] bg-white absolute top-3.5 right-3.5 lg:top-5 lg:right-5" />
                  )}

                  <div
                    className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl flex items-center justify-center transition-colors ${
                      isSelected ? "bg-primary text-white" : `${item.iconBg} ${item.iconColor}`
                    }`}
                  >
                    <Icon size={21} strokeWidth={1.9} />
                  </div>

                  <div className="mt-3.5 lg:mt-4">
                    <span className="hidden lg:inline-block font-button text-[9.5px] font-bold tracking-[0.08em] uppercase text-text-soft mb-1">
                      {item.group}
                    </span>
                    <div className="font-title text-[15px] md:text-[16px] lg:text-[18px] font-extrabold text-text leading-snug">
                      {item.label}
                    </div>
                    <div className="font-body text-[12px] md:text-[13px] lg:text-[14px] text-text-muted mt-1 leading-snug">
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Explicit No Special Concerns option — matches Step 5's clean choice UX */}
          <button
            type="button"
            onClick={() => toggleConcern("None")}
            className={`w-full text-left py-3.5 px-4 lg:p-4 rounded-[18px] lg:rounded-[20px] flex items-center justify-between transition-all cursor-pointer ${
              hasNoConcerns
                ? "atelier-card-selected"
                : "bg-surface-alt/90 border border-border/80 hover:bg-white"
            }`}
          >
            <span
              className={`font-heading text-[13.5px] lg:text-sm font-semibold ${
                hasNoConcerns ? "text-text" : "text-text-muted"
              }`}
            >
              No special concerns — ready to generate
            </span>
            {hasNoConcerns && (
              <span className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                <Check size={12} strokeWidth={3} />
              </span>
            )}
          </button>
        </div>
      </div>

      <QuizActionBar
        onBack={() => navigate("/step5-matching")}
        to="/loading"
        icon={Sparkles}
        label="Generate My Palette"
        disabled={!hasMadeChoice}
        hint={
          hasNoConcerns
            ? `No extra concerns — ready to mix your ${room} palette`
            : activeConcernsCount > 0
            ? `${activeConcernsCount} practical ${
                activeConcernsCount === 1 ? "note" : "notes"
              } added for your ${room}`
            : `Select a practical need or tap "No special concerns" to continue`
        }
      />
    </div>
  );
}
