import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Palette, Bookmark, Plus, Camera } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useQuiz } from "../context/QuizContext";

export function BrandMark({ light = false }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="2"
        y="3"
        width="11"
        height="15"
        rx="3.5"
        fill={light ? "#E0732C" : "#B24A03"}
      />
      <rect
        x="8.5"
        y="6"
        width="11"
        height="15"
        rx="3.5"
        fill={light ? "#3B8C6E" : "#1E4D3B"}
        fillOpacity="0.95"
      />
      <circle cx="14" cy="17.5" r="1.5" fill={light ? "#FFFFFF" : "#F6F3EE"} />
    </svg>
  );
}

export function BrandLockup({ light = false, onClick }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className="flex items-center gap-1.5 px-1.5 cursor-pointer select-none"
    >
      <BrandMark light={light} />
      <span
        className={`font-brand font-extrabold text-[15.5px] lg:text-[17.5px] tracking-tight ${
          light ? "text-white" : "text-text"
        }`}
      >
        ColorMatch{" "}
        <span className={light ? "text-[#F29552]" : "text-primary"}>NG</span>
      </span>
    </Tag>
  );
}

export function GlassBackButton({ onClick, dark = false }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={onClick || (() => navigate(-1))}
      aria-label="Go back"
      className={`w-9 h-9 lg:w-10 lg:h-10 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
        dark
          ? "liquid-glass-orb-dark text-white hover:bg-white/20"
          : "liquid-glass-orb text-text hover:scale-[1.03]"
      }`}
    >
      <ArrowLeft size={17} strokeWidth={2.1} />
    </button>
  );
}

export function GlassAccountChip({ showLabelWhenGuest = false }) {
  const { user, initials } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return (
      <button
        type="button"
        onClick={() => navigate("/profile")}
        aria-label="Your profile"
        className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-gradient-to-br from-[#255E48] to-[#163B2D] text-white font-num font-extrabold text-xs lg:text-[13px] flex items-center justify-center border-[1.5px] border-white/95 shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
      >
        {initials}
      </button>
    );
  }

  if (showLabelWhenGuest) {
    return (
      <button
        type="button"
        onClick={() => navigate("/auth")}
        className="liquid-glass-orb h-9 lg:h-10 px-3.5 lg:px-4 rounded-full flex items-center gap-1.5 font-heading text-xs lg:text-[13.5px] font-semibold text-text hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
      >
        <User size={15} strokeWidth={2} />
        <span>Sign In</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => navigate("/auth")}
      aria-label="Sign in"
      className="liquid-glass-orb w-9 h-9 lg:w-10 lg:h-10 rounded-full flex items-center justify-center text-text hover:scale-105 active:scale-95 transition-all cursor-pointer"
    >
      <User size={16} strokeWidth={2} />
    </button>
  );
}

function DesktopNavLinks() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { resetQuiz } = useQuiz();

  const isQuizRoute =
    pathname.startsWith("/step") ||
    pathname === "/exterior" ||
    pathname === "/loading";

  const links = [
    { path: "/step1-room", label: "Studio", icon: Palette, activeMatch: isQuizRoute },
    { path: "/chat", label: "AI Room Chat", icon: Camera, activeMatch: pathname.startsWith("/chat") },
    { path: "/saved", label: "Saved", icon: Bookmark, activeMatch: pathname.startsWith("/saved") },
    { path: "/profile", label: "Profile", icon: User, activeMatch: pathname.startsWith("/profile") },
  ];

  return (
    <div className="hidden md:flex items-center gap-1 whitespace-nowrap">
      {links.map((item) => {
        const Icon = item.icon;
        const active = item.activeMatch;
        return (
          <button
            key={item.path}
            type="button"
            onClick={() => navigate(item.path)}
            className={`px-3.5 py-2 rounded-full flex items-center gap-1.5 font-heading text-[13px] lg:text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              active
                ? "liquid-glass-tab-active text-primary"
                : "text-text-muted hover:text-text hover:bg-white/50"
            }`}
          >
            <Icon size={15} strokeWidth={2} />
            <span>{item.label}</span>
          </button>
        );
      })}

      {!isQuizRoute && !pathname.startsWith("/chat") && (
        <button
          type="button"
          onClick={() => {
            resetQuiz();
            navigate("/step1-room");
          }}
          className="ml-1.5 px-4 py-2 rounded-full btn-terracotta text-white font-button text-[11px] font-bold tracking-[0.06em] uppercase flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-95 transition-all cursor-pointer"
        >
          <Plus size={14} strokeWidth={2.5} />
          <span>New Match</span>
        </button>
      )}
    </div>
  );
}

/**
 * Floating Liquid Glass Capsule Top Navbar (Responsive Mobile + Desktop)
 */
function NavBar({ left, center, right, hidden = false, dark = false }) {
  const navigate = useNavigate();
  if (hidden) return null;

  return (
    <header className="px-3.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-4 pb-1.5 sm:pb-2.5 relative z-30 shrink-0">
      <nav
        aria-label="Top Navigation"
        className={`max-w-6xl mx-auto flex items-center justify-between px-2 sm:px-3.5 py-1.5 lg:py-2 rounded-full relative transition-all duration-300 ${
          dark ? "liquid-glass-nav-dark" : "liquid-glass-nav"
        }`}
      >
        {/* Left slot: mobile shows page left prop; desktop keeps back button + brand lockup */}
        <div className="flex items-center gap-2.5 min-w-[36px] z-10">
          {left}
          {center && (
            <div className="hidden md:flex items-center">
              <BrandLockup light={dark} onClick={() => navigate("/saved")} />
            </div>
          )}
        </div>

        {/* Center slot: mobile shows page center prop; desktop shows unified Liquid Glass nav links */}
        {center && (
          <div className="md:hidden absolute left-1/2 -translate-x-1/2 flex items-center z-0">
            {center}
          </div>
        )}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center z-10">
          <DesktopNavLinks />
        </div>

        <div className="flex items-center justify-end min-w-[36px] z-10">
          {right}
        </div>
      </nav>
    </header>
  );
}

export default NavBar;