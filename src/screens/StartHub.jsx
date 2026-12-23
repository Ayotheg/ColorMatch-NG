import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Blend, Palette, Camera, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useQuiz } from "../context/QuizContext";

const HUB_PATHS = [
  {
    id: "mix",
    badge: "Fastest",
    title: "Direct Mix",
    desc: "Pick one shade and pair it live.",
    icon: Blend,
    accent: "#E04F26",
    iconClass: "bg-primary text-white",
    badgeClass: "bg-primary-soft text-primary",
    route: "/mix",
  },
  {
    id: "studio",
    badge: "6 Steps",
    title: "Guided Studio",
    desc: "Match your room, finish & light.",
    icon: Palette,
    accent: "#1E4D3B",
    iconClass: "bg-secondary-light text-secondary",
    badgeClass: "bg-secondary-light text-secondary",
    route: "/step1-room",
  },
  {
    id: "chat",
    badge: "Photo AI",
    title: "Matchi AI",
    desc: "Snap your room to match tiles & light.",
    icon: Camera,
    accent: "#2B6A8E",
    iconClass: "bg-[#E3EFF5] text-[#2B6A8E]",
    badgeClass: "bg-[#E3EFF5] text-[#2B6A8E]",
    route: "/chat",
  },
];

export default function StartHub() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { resetQuiz } = useQuiz();
  const [activeIdx, setActiveIdx] = useState(0);
  const railRef = useRef(null);

  const firstName = user
    ? (profile.full_name || user.email?.split("@")[0] || "").split(/\s+/)[0]
    : "";

  const handleOpen = (item) => {
    if (item.id === "studio") resetQuiz();
    navigate(item.route);
  };

  const handleScroll = () => {
    const el = railRef.current;
    if (!el) return;
    const cardWidth = el.firstElementChild?.clientWidth || 260;
    const idx = Math.round(el.scrollLeft / (cardWidth + 14));
    setActiveIdx(Math.max(0, Math.min(HUB_PATHS.length - 1, idx)));
  };

  const scrollToCard = (idx) => {
    const el = railRef.current;
    const child = el?.children?.[idx];
    if (child) {
      child.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setActiveIdx(idx);
    }
  };

  return (
    <div
      data-testid="start-hub-screen"
      className="flex-1 min-h-0 overflow-y-auto bg-white px-5 sm:px-6 lg:px-8 pt-4 md:pt-10 pb-4 scrollbar-none flex flex-col"
    >
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col lg:flex-none lg:my-auto">
        <div className="mb-5 md:mb-9">
          <h1 className="font-display text-[26px] sm:text-[34px] lg:text-[42px] font-extrabold text-text leading-[1.1] tracking-[-0.035em]">
            {firstName ? (
              <>
                Hi {firstName}, how do you want to{" "}
                <span className="text-primary">start?</span>
              </>
            ) : (
              <>
                How do you want to{" "}
                <span className="text-primary">mix today?</span>
              </>
            )}
          </h1>
          <p className="font-body text-[14px] sm:text-[15.5px] text-text-muted mt-1.5 leading-relaxed">
            Swipe or pick how you want to find your paint code.
          </p>
        </div>

        {/* Mobile: Balanced Swipeable Card Deck | Desktop: Clean 3-Col Grid */}
        <div className="flex-1 flex flex-col justify-center md:block">
          <div
            ref={railRef}
            onScroll={handleScroll}
            className="flex md:grid md:grid-cols-3 gap-3.5 lg:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-5 px-6 md:mx-0 md:px-0 py-3 scrollbar-none"
          >
            {HUB_PATHS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpen(item)}
                  data-testid={`hub-${item.id}`}
                  className={`group text-left w-[76vw] max-w-[276px] md:w-auto md:max-w-none shrink-0 snap-center p-5 rounded-[24px] bg-[#F9F8F6] hover:bg-white border transition-all duration-300 flex flex-col justify-between min-h-[210px] md:min-h-[220px] relative overflow-hidden cursor-pointer ${
                    isActive
                      ? "border-black/15 shadow-[0_14px_32px_rgba(23,22,21,0.09)] scale-100 md:scale-100"
                      : "border-border scale-[0.95] opacity-85 md:scale-100 md:opacity-100 hover:shadow-md"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[5px]"
                    style={{ backgroundColor: item.accent }}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${item.iconClass}`}
                    >
                      <Icon size={21} strokeWidth={2} />
                    </div>
                    <span
                      className={`font-num text-[10.5px] font-extrabold uppercase tracking-[0.07em] px-2.5 py-0.5 rounded-md ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <div className="mt-6">
                    <div className="font-display text-[20px] lg:text-[21px] font-extrabold text-text tracking-[-0.02em] flex items-center justify-between gap-2">
                      <span>{item.title}</span>
                      <ArrowRight
                        size={17}
                        className="text-text-soft group-hover:text-primary transition-transform group-hover:translate-x-1 shrink-0"
                      />
                    </div>
                    <p className="font-body text-[13.5px] text-text-muted mt-1.5 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mobile Swipe Dots */}
          <div className="flex md:hidden items-center justify-center gap-1.5 mt-4">
            {HUB_PATHS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`View ${item.title}`}
                onClick={() => scrollToCard(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeIdx ? "w-5 bg-primary" : "w-1.5 bg-black/15"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
