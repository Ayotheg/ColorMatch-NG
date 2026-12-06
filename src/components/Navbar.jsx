import { useLocation, useNavigate } from "react-router-dom";
import { User, Palette, Bookmark, Plus, MessageCircle, SwatchBook } from "lucide-react";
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
      className={`flex items-center gap-1.5 px-1 lg:px-1.5 select-none whitespace-nowrap shrink-0 ${
        onClick
          ? "cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
          : ""
      }`}
    >
      <BrandMark light={light} />
      <span
        className={`font-brand font-extrabold text-[14.5px] lg:text-[15.5px] xl:text-[17.5px] tracking-tight whitespace-nowrap ${
          light ? "text-white" : "text-text"
        }`}
      >
        ColorMatch{" "}
        <span className={light ? "text-[#F29552]" : "text-primary"}>NG</span>
      </span>
    </Tag>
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
        className="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-gradient-to-br from-[#255E48] to-[#163B2D] text-white font-num font-extrabold text-xs lg:text-[13px] flex items-center justify-center shrink-0 border-[1.5px] border-white/95 shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 focus-visible:ring-offset-2"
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
        aria-label="Sign in"
        className="liquid-glass-orb h-9 lg:h-10 px-2.5 md:w-9 md:px-0 lg:w-auto lg:px-3 xl:px-4 rounded-full flex items-center justify-center gap-1.5 font-heading text-xs xl:text-[13.5px] font-semibold text-text whitespace-nowrap shrink-0 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
      >
        <User size={15} strokeWidth={2} className="shrink-0" />
        <span className="inline md:hidden lg:inline whitespace-nowrap leading-none">Sign In</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => navigate("/auth")}
      aria-label="Sign in"
      className="liquid-glass-orb w-9 h-9 lg:w-10 lg:h-10 rounded-full flex items-center justify-center shrink-0 text-text hover:scale-105 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
    >
      <User size={16} strokeWidth={2} />
    </button>
  );
}

function DesktopNavLinks() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const isQuizRoute =
    pathname.startsWith("/step") ||
    pathname === "/exterior" ||
    pathname === "/loading";

  const links = [
    {
      path: "/step1-room",
      label: "Studio",
      shortLabel: "Studio",
      icon: Palette,
      activeMatch: isQuizRoute,
    },
    {
      path: "/chat",
      label: "Matchi AI",
      shortLabel: "Matchi",
      icon: MessageCircle,
      activeMatch: pathname.startsWith("/chat"),
    },
    {
      path: "/catalog",
      label: "Catalog",
      shortLabel: "Catalog",
      icon: SwatchBook,
      activeMatch: pathname.startsWith("/catalog"),
    },
    {
      path: "/saved",
      label: "Saved Palettes",
      shortLabel: "Saved",
      icon: Bookmark,
      activeMatch: pathname.startsWith("/saved"),
    },
    {
      path: "/profile",
      label: "Profile",
      shortLabel: "Profile",
      icon: User,
      activeMatch: pathname.startsWith("/profile"),
    },
  ];

  return (
    <div className="flex items-center justify-center flex-nowrap gap-0.5 lg:gap-1 xl:gap-1.5 whitespace-nowrap">
      {links.map((item) => {
        const Icon = item.icon;
        const active = item.activeMatch;
        return (
          <button
            key={item.path}
            type="button"
            onClick={() => navigate(item.path)}
            aria-current={active ? "page" : undefined}
            className={`px-2 lg:px-2.5 xl:px-3.5 py-2 rounded-full flex items-center justify-center flex-nowrap gap-1 lg:gap-1.5 font-heading text-[11.5px] lg:text-xs xl:text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 ${
              active
                ? "liquid-glass-tab-active text-primary"
                : "text-text-muted hover:text-text hover:bg-white/50"
            }`}
          >
            <Icon size={14} strokeWidth={2} className="hidden lg:block shrink-0 xl:w-[15px] xl:h-[15px]" />
            <span className="flex lg:hidden items-center whitespace-nowrap leading-none shrink-0">
              {item.shortLabel}
            </span>
            <span className="hidden lg:flex items-center whitespace-nowrap leading-none shrink-0">
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function DesktopNewMatchButton() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { resetQuiz } = useQuiz();

  const isQuizRoute =
    pathname.startsWith("/step") ||
    pathname === "/exterior" ||
    pathname === "/loading";

  if (isQuizRoute || pathname.startsWith("/chat")) return null;

  return (
    <button
      type="button"
      onClick={() => {
        resetQuiz();
        navigate("/step1-room");
      }}
      className="hidden md:flex items-center justify-center flex-nowrap gap-1 lg:gap-1.5 px-2.5 lg:px-3 xl:px-4 py-2 rounded-full btn-terracotta text-white font-button text-[10px] lg:text-[10.5px] xl:text-[11px] font-bold tracking-[0.05em] lg:tracking-[0.06em] uppercase whitespace-nowrap shrink-0 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2"
    >
      <Plus size={13} strokeWidth={2.5} className="shrink-0 lg:w-[14px] lg:h-[14px]" />
      <span className="whitespace-nowrap leading-none">New Match</span>
    </button>
  );
}

/**
 * Floating Liquid Glass Capsule Top Navbar (Responsive Mobile + Pure Flex Desktop)
 */
function NavBar({ left, right, hidden = false, dark = false }) {
  const navigate = useNavigate();
  if (hidden) return null;

  return (
    <header className="px-3.5 sm:px-6 lg:px-8 pt-[max(0.625rem,env(safe-area-inset-top))] sm:pt-4 pb-1.5 sm:pb-2.5 relative z-30 shrink-0">
      <nav
        aria-label="Top Navigation"
        className={`max-w-6xl mx-auto flex items-center justify-between gap-1.5 lg:gap-2 xl:gap-4 px-2 sm:px-3 lg:px-3.5 py-1.5 lg:py-2 rounded-full relative transition-all duration-300 ${
          dark ? "liquid-glass-nav-dark" : "liquid-glass-nav"
        }`}
      >
        {/* Left slot: consistent BrandLockup hierarchy on mobile and desktop */}
        <div className="flex items-center gap-1.5 lg:gap-2.5 min-w-[36px] shrink-0 z-10">
          {left || (
            <div className="pl-1.5">
              <BrandLockup light={dark} onClick={() => navigate("/saved")} />
            </div>
          )}
        </div>

        {/* Center slot: pure flex desktop navigation links */}
        <div className="hidden md:flex flex-1 items-center justify-center shrink-0 z-10">
          <DesktopNavLinks />
        </div>

        {/* Right slot: desktop groups + New Match with the account chip */}
        <div className="flex items-center justify-end gap-1.5 lg:gap-2 min-w-[36px] shrink-0 z-10">
          <DesktopNewMatchButton />
          {right}
        </div>
      </nav>
    </header>
  );
}

export default NavBar;