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
    <div className="flex-1 flex flex-col px-5 pt-1 pb-6">
      <div className="flex-1">
        <h1 className="font-title text-[31px] font-black text-text leading-[1.07] mb-2">
          Which <span className="font-brand font-extrabold text-primary">room</span> are
          <br />
          we painting?
        </h1>
        <p className="font-body text-[14px] text-text-muted leading-relaxed mb-5">
          Every space handles light and wear differently. Pick where we're starting.
        </p>

        {/* 2x2 Room Grid */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          {CORE_ROOMS.map((room) => {
            const Icon = room.icon;
            const isSelected = selectedRoom === room.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => setAnswer("room", room.id)}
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
                    isSelected ? "bg-primary text-white" : `${room.iconBg} ${room.iconColor}`
                  }`}
                >
                  <Icon size={20} strokeWidth={1.85} />
                </div>
                <div className="mt-3.5">
                  <div className="font-title text-[15.5px] font-extrabold text-text">
                    {room.label}
                  </div>
                  <div className="font-body text-[11.5px] text-text-muted mt-0.5">
                    {room.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Full-Width Office / School */}
        <button
          type="button"
          onClick={() => setAnswer("room", "Office/ School")}
          className={`w-full text-left p-3.5 px-4 rounded-[24px] flex items-center gap-3.5 mb-3 relative transition-all duration-300 cursor-pointer ${
            selectedRoom === "Office/ School"
              ? "atelier-card-selected"
              : "atelier-card hover:shadow-md"
          }`}
        >
          <div
            className={`w-[42px] h-[42px] rounded-[14px] flex items-center justify-center shrink-0 transition-colors ${
              selectedRoom === "Office/ School"
                ? "bg-primary text-white"
                : "bg-surface-alt text-text"
            }`}
          >
            <Building2 size={20} strokeWidth={1.85} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-title text-[15.5px] font-extrabold text-text">
              Office / School
            </div>
            <div className="font-body text-xs text-text-muted mt-0.5">
              Workspaces, classrooms &amp; studios
            </div>
          </div>
          {selectedRoom === "Office/ School" ? (
            <span className="w-[22px] h-[22px] rounded-full bg-primary text-white flex items-center justify-center shrink-0">
              <Check size={13} strokeWidth={3} />
            </span>
          ) : (
            <ChevronRight size={16} className="text-text-soft shrink-0" />
          )}
        </button>

        {/* Full-Width Photographic Exterior Facade Card */}
        <button
          type="button"
          onClick={() => setAnswer("room", "Exterior")}
          className={`w-full text-left relative h-[126px] rounded-[24px] overflow-hidden shadow-md transition-all duration-300 cursor-pointer group ${
            selectedRoom === "Exterior"
              ? "ring-2 ring-primary ring-offset-2 ring-offset-bg scale-[1.01]"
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
                "linear-gradient(90deg, rgba(20,18,16,0.80) 0%, rgba(20,18,16,0.32) 65%, rgba(20,18,16,0.12) 100%)",
            }}
          />
          <div className="absolute inset-0 p-4 flex items-center justify-between">
            <div>
              <div className="w-9 h-9 rounded-xl bg-white/22 backdrop-blur-md border border-white/30 text-white flex items-center justify-center mb-2.5">
                <Trees size={19} strokeWidth={1.85} />
              </div>
              <div className="font-title text-[17.5px] font-extrabold text-white leading-tight">
                Exterior &amp; Facade
              </div>
              <div className="font-body text-[11.5px] text-white/85 mt-0.5">
                Weatherproof Texcoat &amp; outdoor spaces
              </div>
            </div>

            {selectedRoom === "Exterior" ? (
              <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shadow-lg">
                <Check size={15} strokeWidth={3} />
              </span>
            ) : (
              <span className="font-button text-[8.5px] font-bold tracking-[0.09em] uppercase text-white bg-white/22 backdrop-blur-md border border-white/30 px-2.5 py-1 rounded-full">
                OUTDOOR
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Sticky Glass CTA Dock */}
      <div className="sticky bottom-0 pt-4 pb-1 mt-4 z-30">
        <Button onClick={handleContinue} label="Continue" disabled={!selectedRoom} />
      </div>
    </div>
  );
}