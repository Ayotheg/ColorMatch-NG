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
  MessageCircle,
  SwatchBook,
  Blend,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import QuizActionBar from "../components/QuizActionBar";
import exteriorFacadeImg from "../assets/nigerian-exterior.jpg";

const CORE_ROOMS = [
  {
    id: "Bedroom",
    label: "Bedroom",
    sub: "Rest & retreat",
    desktopDesc: "Calming, low-glare tones tuned for evening light & sleep.",
    icon: BedDouble,
    iconBg: "bg-[#F9E8DB]",
    iconColor: "text-primary",
    swatchHex: "#D97C4A",
  },
  {
    id: "Living Room",
    label: "Living Room",
    sub: "Main social space",
    desktopDesc: "Airy, welcoming shades that handle daylight & daily hosting.",
    icon: Sofa,
    iconBg: "bg-[#E1EFE8]",
    iconColor: "text-secondary",
    swatchHex: "#1E4D3B",
  },
  {
    id: "Kitchen",
    label: "Kitchen",
    sub: "Bright & wipeable",
    desktopDesc: "Fresh, scrub-friendly finishes built for steam & cooking.",
    icon: CookingPot,
    iconBg: "bg-[#E3EFF5]",
    iconColor: "text-[#2B6A8E]",
    swatchHex: "#71B5B8",
  },
  {
    id: "Bathroom",
    label: "Bathroom / Toilet",
    sub: "Wall tiles & wet areas",
    desktopDesc: "Wall tiles & wet areas — one clean color matched to your tiles",
    icon: Bath,
    iconBg: "bg-[#F3EBF5]",
    iconColor: "text-[#6E4A7D]",
    swatchHex: "#7B5C8A",
  },
];

export default function Step1Room() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedRoom = quizState.room;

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

  const handleSelectRoom = (nextRoom) => {
    const crossingBoundary =
      Boolean(quizState.room) && (quizState.room === "Exterior") !== (nextRoom === "Exterior");
    setAnswer("room", nextRoom);
    if (crossingBoundary) {
      setAnswer("paintType", "");
      if (quizState.hasColorInMind === true) {
        setAnswer("colorInMind", "");
        setAnswer("hasColorInMind", null);
      }
    }
  };

  const handleContinue = () => {
    if (selectedRoom === "Exterior") {
      setAnswer("who", "");
      navigate("/exterior");
    } else {
      if (selectedRoom !== "Bedroom" && selectedRoom !== "Living Room") {
        setAnswer("who", "");
      }
      navigate("/step2-paint-type");
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 lg:px-8 pt-4 pb-28 md:py-6 scrollbar-none flex flex-col">
        <div className="max-w-6xl mx-auto w-full lg:my-auto">
          <div className="mb-5 md:mb-6 lg:mb-7 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3.5 lg:gap-6">
            <div>
              <h1 className="font-display text-[26px] sm:text-[32px] lg:text-[42px] font-extrabold text-text leading-[1.12] tracking-[-0.03em] mb-2">
                Which <span className="text-primary">room</span> are we painting?
              </h1>
              <p className="font-body text-[14px] md:text-[15px] lg:text-base text-text-muted leading-relaxed max-w-xl">
                Every space handles light and wear differently. Pick where we're starting.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate("/mix")}
                className="group w-fit shrink-0 py-1.5 px-3 lg:py-2 lg:px-3.5 rounded-full bg-primary-soft hover:bg-primary text-primary hover:text-white border border-primary/20 transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Blend size={14} strokeWidth={2} className="shrink-0" />
                <span className="font-heading font-semibold text-[12.5px] lg:text-[13px] leading-none">
                  Direct Mix
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate("/chat")}
                className="group w-fit shrink-0 py-1.5 px-3 lg:py-2 lg:px-3.5 rounded-full bg-[#F6F5F2] hover:bg-primary-soft/60 border border-black/[0.06] hover:border-primary/25 text-text-muted hover:text-text transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                <MessageCircle size={14} strokeWidth={1.8} className="text-primary shrink-0" />
                <span className="font-body text-[12.5px] lg:text-[13px] leading-none">
                  Prefer to skip?{" "}
                  <span className="font-heading font-semibold text-text/90 group-hover:text-primary underline underline-offset-3 decoration-black/20 group-hover:decoration-primary/45 transition-colors">
                    Ask Matchi AI
                  </span>
                </span>
                <ChevronRight size={13} strokeWidth={2} className="text-text-soft group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => navigate("/catalog")}
                className="group w-fit shrink-0 py-1.5 px-3 lg:py-2 lg:px-3.5 rounded-full bg-[#F6F5F2] hover:bg-secondary-light/70 border border-black/[0.06] hover:border-secondary/25 text-text-muted hover:text-text transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                <SwatchBook size={14} strokeWidth={1.8} className="text-secondary shrink-0" />
                <span className="font-heading font-semibold text-text/90 group-hover:text-secondary text-[12.5px] lg:text-[13px] leading-none transition-colors">
                  Browse Paint Chart
                </span>
              </button>
            </div>
          </div>

          {/* Mobile: airy 2x2 + stacked rows | Desktop (lg+): Editorial 12-col Bento Grid */}
          <div className="lg:grid lg:grid-cols-12 lg:gap-5 lg:items-stretch">
            {/* Left 7 cols: Spacious 2x2 Core Rooms */}
            <div className="lg:col-span-7 grid grid-cols-2 gap-3.5 md:gap-4 lg:gap-5 mb-3.5 lg:mb-0">
              {CORE_ROOMS.map((room) => {
                const Icon = room.icon;
                const isSelected = selectedRoom === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => handleSelectRoom(room.id)}
                    className={`text-left p-4 md:p-5 lg:p-6 rounded-[22px] lg:rounded-[26px] min-h-[124px] md:min-h-[146px] lg:min-h-[178px] flex flex-col justify-between relative overflow-hidden transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "atelier-card-selected"
                        : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[4px]"
                      style={{ backgroundColor: isSelected ? "#E04F26" : room.swatchHex }}
                    />
                    {isSelected ? (
                      <span className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-primary text-white flex items-center justify-center absolute top-4 right-4 lg:top-5 lg:right-5 shadow-sm">
                        <Check size={13} strokeWidth={3} />
                      </span>
                    ) : (
                      <span className="hidden lg:block w-5 h-5 rounded-full border border-[#D5CCC0] bg-white/80 absolute top-5 right-5" />
                    )}

                    <div
                      className={`w-10 h-10 md:w-11 md:h-11 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl flex items-center justify-center transition-colors ${
                        isSelected ? "bg-primary text-white" : `${room.iconBg} ${room.iconColor}`
                      }`}
                    >
                      <Icon size={21} strokeWidth={1.9} />
                    </div>

                    <div className="mt-3.5 lg:mt-4">
                      <div className="font-title text-[16px] md:text-[17px] lg:text-[20px] font-extrabold text-text leading-snug">
                        {room.label}
                      </div>
                      <div className="font-body text-[12.5px] md:text-[13px] text-text-muted mt-1 leading-snug lg:hidden">
                        {room.sub}
                      </div>
                      <div className="hidden lg:block font-body text-[13.5px] text-text-muted mt-1.5 leading-snug">
                        {room.desktopDesc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right 5 cols: Tall Photographic Exterior Showcase + Spacious Office Card */}
            <div className="lg:col-span-5 flex flex-col gap-3.5 md:gap-4 lg:gap-5">
              {/* Exterior Facade Card (moved on top on desktop for editorial hierarchy) */}
              <button
                type="button"
                onClick={() => handleSelectRoom("Exterior")}
                className={`order-2 lg:order-1 w-full text-left relative h-[112px] md:h-[140px] lg:h-auto lg:flex-1 lg:min-h-[224px] rounded-[22px] lg:rounded-[26px] overflow-hidden shadow-md transition-all duration-200 cursor-pointer group ${
                  selectedRoom === "Exterior"
                    ? "ring-2 ring-primary ring-offset-2 ring-offset-bg"
                    : "border border-white/85 hover:shadow-lg"
                }`}
              >
                <img
                  src={exteriorFacadeImg}
                  alt="Contemporary Nigerian home exterior facade"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(20,18,16,0.22) 0%, rgba(20,18,16,0.38) 45%, rgba(20,18,16,0.86) 100%)",
                  }}
                />
                <div className="relative z-10 h-full px-4 md:px-5 lg:p-6 py-4 flex lg:flex-col items-center lg:items-start justify-between">
                  <div className="flex lg:w-full items-center justify-between gap-3.5">
                    <div className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl lg:rounded-2xl bg-white/22 backdrop-blur-md border border-white/30 text-white flex items-center justify-center shrink-0">
                      <Trees size={20} strokeWidth={1.9} />
                    </div>
                    <div className="lg:hidden">
                      <div className="font-title text-[16.5px] font-extrabold text-white leading-snug">
                        Exterior &amp; Facade
                      </div>
                      <div className="font-body text-[12.5px] text-white/85 mt-0.5 leading-snug">
                        Weatherproof Texcoat &amp; outdoor spaces
                      </div>
                    </div>

                    {selectedRoom === "Exterior" ? (
                      <span className="hidden lg:flex w-7 h-7 rounded-full bg-primary text-white items-center justify-center shadow-lg shrink-0">
                        <Check size={15} strokeWidth={3} />
                      </span>
                    ) : (
                      <span className="hidden lg:inline-block font-button text-[10px] font-bold tracking-[0.09em] uppercase text-white bg-white/20 backdrop-blur-md border border-white/30 px-3 py-1 rounded-full shrink-0">
                        OUTDOOR · TEXCOAT
                      </span>
                    )}
                  </div>

                  {/* Desktop bottom caption inside tall card */}
                  <div className="hidden lg:block mt-auto">
                    <div className="font-title text-[22px] font-black text-white leading-tight">
                      Exterior &amp; Facade
                    </div>
                    <div className="font-body text-sm text-white/85 mt-1 leading-snug max-w-xs">
                      Sun-stable, rain-resistant Texcoat &amp; Gloss palettes for outdoor walls.
                    </div>
                  </div>

                  {/* Mobile right badge */}
                  <div className="lg:hidden shrink-0 self-start">
                    {selectedRoom === "Exterior" ? (
                      <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shadow-lg">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    ) : (
                      <span className="font-button text-[9px] font-bold tracking-[0.09em] uppercase text-white bg-white/22 backdrop-blur-md border border-white/30 px-2.5 py-1 rounded-full">
                        OUTDOOR
                      </span>
                    )}
                  </div>
                </div>
              </button>

              {/* Office / School Card */}
              <button
                type="button"
                onClick={() => handleSelectRoom("Office/ School")}
                className={`order-1 lg:order-2 w-full text-left p-4 md:p-5 lg:p-6 lg:min-h-[126px] rounded-[22px] lg:rounded-[26px] flex items-center gap-3.5 lg:gap-4 relative transition-all duration-200 cursor-pointer ${
                  selectedRoom === "Office/ School"
                    ? "atelier-card-selected"
                    : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                }`}
              >
                <div
                  className={`w-10 h-10 md:w-11 md:h-11 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                    selectedRoom === "Office/ School"
                      ? "bg-primary text-white"
                      : "bg-surface-alt text-text"
                  }`}
                >
                  <Building2 size={21} strokeWidth={1.9} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-title text-[16px] md:text-[17px] lg:text-[19px] font-extrabold text-text leading-snug">
                    Office / School
                  </div>
                  <div className="font-body text-[12.5px] md:text-[13px] lg:text-[13.5px] text-text-muted mt-0.5 lg:mt-1 leading-snug">
                    Workspaces, classrooms &amp; studios
                  </div>
                </div>
                {selectedRoom === "Office/ School" ? (
                  <span className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                    <Check size={13} strokeWidth={3} />
                  </span>
                ) : (
                  <ChevronRight size={18} className="text-text-soft shrink-0" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <QuizActionBar
        onContinue={handleContinue}
        label="Continue"
        disabled={!selectedRoom}
        hint={
          selectedRoom
            ? `Selected space: ${selectedRoom}`
            : "Choose a room or exterior area to begin"
        }
      />
    </div>
  );
}