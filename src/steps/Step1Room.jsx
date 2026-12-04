import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  BedDouble,
  Sofa,
  CookingPot,
  Bath,
  Building2,
  Trees,
  ChevronRight,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassBackButton, GlassAccountChip } from "../components/Navbar";
import Button from "../components/Button";
import exteriorFacadeImg from "../assets/nigerian-exterior.jpg";

const CORE_ROOMS = [
  {
    id: "Bedroom",
    label: "Bedroom",
    sub: "Rest & retreat",
    icon: BedDouble,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
  },
  {
    id: "Living Room",
    label: "Living Room",
    sub: "Main social space",
    icon: Sofa,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
  },
  {
    id: "Kitchen",
    label: "Kitchen",
    sub: "Bright & wipeable",
    icon: CookingPot,
    iconBg: "bg-[#E3EFF5]",
    iconColor: "text-[#2B6A8E]",
  },
  {
    id: "Bathroom",
    label: "Bathroom",
    sub: "Moisture resistant",
    icon: Bath,
    iconBg: "bg-[#F3EBF5]",
    iconColor: "text-[#6E4A7D]",
  },
];

export default function Step1Room() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedRoom = quizState.room;

  useEffect(() => {
    setNavbar({
      left: <GlassBackButton onClick={() => navigate("/")} />,
      center: <BrandLockup onClick={() => navigate("/")} />,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  const handleContinue = () => {
    if (selectedRoom === "Exterior") {
      setAnswer("who", "");
      navigate("/exterior");
    } else if (selectedRoom === "Bedroom" || selectedRoom === "Living Room") {
      navigate("/step2-who-is-it");
    } else {
      setAnswer("who", "");
      navigate("/step3-color-in-mind");
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-1 pb-3 scrollbar-none">
        <h1 className="font-title text-[25px] sm:text-[27px] font-black text-text leading-[1.08] mb-1">
          Which <span className="font-brand font-extrabold text-primary">room</span> are we painting?
        </h1>
        <p className="font-body text-[13px] text-text-muted leading-snug mb-3.5">
          Every space handles light and wear differently. Pick where we're starting.
        </p>

        {/* Compact 2x2 Room Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-2.5">
          {CORE_ROOMS.map((room) => {
            const Icon = room.icon;
            const isSelected = selectedRoom === room.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => setAnswer("room", room.id)}
                className={`text-left p-3 rounded-[20px] min-h-[96px] flex flex-col justify-between relative transition-all duration-200 cursor-pointer ${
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
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                    isSelected ? "bg-primary text-white" : `${room.iconBg} ${room.iconColor}`
                  }`}
                >
                  <Icon size={18} strokeWidth={1.9} />
                </div>
                <div className="mt-2">
                  <div className="font-title text-[14.5px] font-extrabold text-text leading-tight">
                    {room.label}
                  </div>
                  <div className="font-body text-[11px] text-text-muted mt-0.5">
                    {room.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Compact Office / School Row */}
        <button
          type="button"
          onClick={() => setAnswer("room", "Office/ School")}
          className={`w-full text-left py-2.5 px-3.5 rounded-[20px] flex items-center gap-3 mb-2.5 relative transition-all duration-200 cursor-pointer ${
            selectedRoom === "Office/ School"
              ? "atelier-card-selected"
              : "atelier-card hover:shadow-md"
          }`}
        >
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              selectedRoom === "Office/ School"
                ? "bg-primary text-white"
                : "bg-surface-alt text-text"
            }`}
          >
            <Building2 size={18} strokeWidth={1.9} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-title text-[14.5px] font-extrabold text-text leading-tight">
              Office / School
            </div>
            <div className="font-body text-[11px] text-text-muted">
              Workspaces, classrooms &amp; studios
            </div>
          </div>
          {selectedRoom === "Office/ School" ? (
            <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
              <Check size={12} strokeWidth={3} />
            </span>
          ) : (
            <ChevronRight size={15} className="text-text-soft shrink-0" />
          )}
        </button>

        {/* Compact Photographic Exterior Facade Card */}
        <button
          type="button"
          onClick={() => setAnswer("room", "Exterior")}
          className={`w-full text-left relative h-[96px] rounded-[20px] overflow-hidden shadow-md transition-all duration-200 cursor-pointer group ${
            selectedRoom === "Exterior"
              ? "ring-2 ring-primary ring-offset-2 ring-offset-bg"
              : "border border-white/85 hover:shadow-lg"
          }`}
        >
          <img
            src={exteriorFacadeImg}
            alt="Contemporary Nigerian home exterior facade"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(20,18,16,0.82) 0%, rgba(20,18,16,0.34) 65%, rgba(20,18,16,0.12) 100%)",
            }}
          />
          <div className="absolute inset-0 px-3.5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/22 backdrop-blur-md border border-white/30 text-white flex items-center justify-center shrink-0">
                <Trees size={18} strokeWidth={1.9} />
              </div>
              <div>
                <div className="font-title text-[15.5px] font-extrabold text-white leading-tight">
                  Exterior &amp; Facade
                </div>
                <div className="font-body text-[11px] text-white/85 mt-0.5">
                  Weatherproof Texcoat &amp; outdoor spaces
                </div>
              </div>
            </div>

            {selectedRoom === "Exterior" ? (
              <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shadow-lg shrink-0">
                <Check size={14} strokeWidth={3} />
              </span>
            ) : (
              <span className="font-button text-[8.5px] font-bold tracking-[0.09em] uppercase text-white bg-white/22 backdrop-blur-md border border-white/30 px-2.5 py-1 rounded-full shrink-0">
                OUTDOOR
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Always-visible pinned bottom CTA with generous breathing room */}
      <div className="shrink-0 px-4 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-bg via-bg/95 to-transparent">
        <Button onClick={handleContinue} label="Continue" disabled={!selectedRoom} />
      </div>
    </div>
  );
}