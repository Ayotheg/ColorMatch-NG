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
    label: "Need easy-to-clean walls",
    desc: "Low-texture wipeable surface",
    icon: Paintbrush,
    iconBg: "bg-[#F3EBF5]",
    iconColor: "text-[#6E4A7D]",
    group: "PRACTICAL",
  },
  {
    id: "Working with a tight budget",
    label: "Tight paint budget",
    desc: "Max visual impact with fewer colors",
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
      label: "Kids that may stain walls",
      desc: "Deeper tones hide marks better",
      icon: Users,
      iconBg: "bg-[#FCEBE8]",
      iconColor: "text-[#B4473A]",
      group: "PEOPLE & USAGE",
    },
    {
      id: "Master bedroom — needs a calm feel",
      label: "Master bedroom — calm retreat",
      desc: "Relaxing, sleep-friendly tones",
      icon: Heart,
      iconBg: "bg-[#E3EFF5]",
      iconColor: "text-[#2B6A8E]",
      group: "PEOPLE & USAGE",
    },
    {
      id: "Little light in the room",
      label: "Little natural light",
      desc: "Light-reflecting shades brighten room",
      icon: SunDim,
      iconBg: "bg-[#E1EFE8]",
      iconColor: "text-secondary",
      group: "LIGHT & SPACE",
    },
    {
      id: "Want a warm and cosy feel",
      label: "Warm & cosy feel",
      desc: "Earthy and amber tones work well",
      icon: Sun,
      iconBg: "bg-[#FBF1DC]",
      iconColor: "text-[#A66E14]",
      group: "LIGHT & SPACE",
    },
  ],
  "Living Room": [
    {
      id: "Kids that may stain walls",
      label: "Kids that may stain walls",
      desc: "Deeper tones hide marks better",
      icon: Users,
      iconBg: "bg-[#FCEBE8]",
      iconColor: "text-[#B4473A]",
      group: "PEOPLE & USAGE",
    },
    {
      id: "Frequent guests & entertaining",
      label: "Frequent guests & entertaining",
      desc: "Welcoming, refined tone",
      icon: Sparkles,
      iconBg: "bg-[#E3EFF5]",
      iconColor: "text-[#2B6A8E]",
      group: "PEOPLE & USAGE",
    },
    {
      id: "Little light in the room",
      label: "Little natural light",
      desc: "Light-reflecting shades brighten room",
      icon: SunDim,
      iconBg: "bg-[#E1EFE8]",
      iconColor: "text-secondary",
      group: "LIGHT & SPACE",
    },
    {
      id: "Open plan — connects to dining",
      label: "Open plan — connects to dining",
      desc: "Colors need to flow cleanly",
      icon: Layers,
      iconBg: "bg-[#FBF1DC]",
      iconColor: "text-[#A66E14]",
      group: "LIGHT & SPACE",
    },
  ],
  Kitchen: [
    {
      id: "Heavy cooking — heat & grease",
      label: "Heavy cooking — grease & steam",
      desc: "Satin & wipeable tones resist buildup",
      icon: Flame,
      iconBg: "bg-[#FCEBE8]",
      iconColor: "text-[#B4473A]",
      group: "ENVIRONMENT",
    },
    {
      id: "Little light in the room",
      label: "Little natural light",
      desc: "Bright creams and whites open up the kitchen",
      icon: SunDim,
      iconBg: "bg-[#E1EFE8]",
      iconColor: "text-secondary",
      group: "LIGHT & SPACE",
    },
  ],
  Bathroom: [
    {
      id: "High humidity & steam",
      label: "High humidity & dampness",
      desc: "Anti-fungal, moisture-resistant finish",
      icon: Droplets,
      iconBg: "bg-[#E3EFF5]",
      iconColor: "text-[#2B6A8E]",
      group: "ENVIRONMENT",
    },
    {
      id: "Small space — want it brighter",
      label: "Compact space — feel larger",
      desc: "Cool light tones add spaciousness",
      icon: Wind,
      iconBg: "bg-[#E1EFE8]",
      iconColor: "text-secondary",
      group: "LIGHT & SPACE",
    },
  ],
  Exterior: [
    {
      id: "Heavy rain & algae risk",
      label: "Heavy Nigerian rain & moss",
      desc: "Weatherproof Texcoat stops algae streaks",
      icon: CloudRain,
      iconBg: "bg-[#E3EFF5]",
      iconColor: "text-[#2B6A8E]",
      group: "WEATHER",
    },
    {
      id: "Harsh direct sunlight",
      label: "Harsh direct sunlight",
      desc: "UV-stable earthy shades resist fading",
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

  const grouped = items.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  const toggleConcern = (id) => {
    const next = selectedConcerns.includes(id)
      ? selectedConcerns.filter((c) => c !== id)
      : [...selectedConcerns, id];
    setAnswer("concerns", next);
  };

  return (
    <div className="flex-1 flex flex-col px-5 pt-1 pb-6">
      <div className="flex-1">
        <div className="flex items-end justify-between gap-2 mb-2">
          <h1 className="font-title text-[31px] font-black text-text leading-[1.07]">
            Any special
            <br />
            <span className="font-brand font-extrabold text-primary">concerns</span>?
          </h1>
          <span className="font-num text-[11.5px] font-extrabold text-primary bg-primary-soft px-3 py-1 rounded-full shrink-0">
            {String(selectedConcerns.length).padStart(2, "0")} selected
          </span>
        </div>

        <p className="font-body text-[14px] text-text-muted leading-relaxed mb-4">
          Optional — select any practical needs for your {room}.
        </p>

        <div className="space-y-4">
          {Object.entries(grouped).map(([groupName, groupItems]) => (
            <div key={groupName}>
              <p className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-text-soft mb-2 pl-0.5">
                {groupName}
              </p>
              <div className="space-y-2.5">
                {groupItems.map((item) => {
                  const Icon = item.icon;
                  const isSelected = selectedConcerns.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleConcern(item.id)}
                      className={`w-full text-left p-3.5 rounded-[20px] flex items-center gap-3 transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "atelier-card-selected"
                          : "atelier-card hover:shadow-md"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg} ${item.iconColor}`}
                      >
                        <Icon size={18} strokeWidth={1.85} />
                      </div>
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="font-title text-[14.5px] font-extrabold text-text leading-snug">
                          {item.label}
                        </div>
                        <div className="font-body text-[11.5px] text-text-muted mt-0.5 leading-snug">
                          {item.desc}
                        </div>
                      </div>
                      {isSelected ? (
                        <span className="w-[22px] h-[22px] rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                          <Check size={13} strokeWidth={3} />
                        </span>
                      ) : (
                        <span className="w-[22px] h-[22px] rounded-full border border-[#D5CCC0] bg-white shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="sticky bottom-0 pt-4 pb-1 mt-4 z-30">
        <Button
          to="/loading"
          icon={Sparkles}
          label={
            selectedConcerns.length === 0
              ? "Generate My Palette"
              : "Generate My Palette"
          }
        />
      </div>
    </div>
  );
}
