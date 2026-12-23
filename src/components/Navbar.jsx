import { useLocation, useNavigate } from "react-router-dom";
import { Palette, Bookmark, MessageCircle, SwatchBook, Blend } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function BrandMark({ light = false }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="2"
        y="3"
        width="11"
        height="15"
        rx="3.5"
        fill={light ? "#F2673D" : "#E04F26"}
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
      className={`flex items-center gap-1.5 select-none whitespace-nowrap shrink-0 ${
        onClick
          ? "cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
          : ""
      }`}
    >
      <BrandMark light={light} />
      <span
        className={`font-brand font-extrabold text-[15px] lg:text-[16.5px] tracking-tight whitespace-nowrap ${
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
  const { pathname } = useLocation();
  const avatarUrl =
    user?.user_metadata?.avatar_url || user?.user_metadata?.picture || "";
  const isProfile = pathname.startsWith("/profile");

  if (user) {
    return (
      <button
        type="button"
        onClick={() => navigate("/profile")}
        aria-label="Your profile"
        className={`w-8 h-8 lg:w-9 lg:h-9 rounded-full overflow-hidden flex items-center justify-center shrink-0 transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 ${
          isProfile
            ? "ring-2 ring-primary ring-offset-2 ring-offset-white"
            : "border border-black/10 hover:ring-2 hover:ring-black/10"
        }`}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Your profile"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="w-full h-full bg-gradient-to-br from-[#255E48] to-[#163B2D] text-white font-num font-extrabold text-xs flex items-center justify-center">
            {initials}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => navigate("/auth")}
      className="h-8 px-3.5 rounded-lg bg-text hover:bg-primary text-white font-display text-xs font-semibold tracking-normal transition-colors cursor-pointer whitespace-nowrap"
    >
      Sign in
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
      path: "/mix",
      label: "Direct Mix",
      shortLabel: "Mix",
      icon: Blend,
      activeMatch: pathname.startsWith("/mix"),
    },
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
      label: "Saved",
      shortLabel: "Saved",
      icon: Bookmark,
      activeMatch: pathname.startsWith("/saved"),
    },
  ];

  return (
    <div className="flex items-center justify-center flex-nowrap gap-1 lg:gap-1.5 whitespace-nowrap">
      {links.map((item) => {
        const Icon = item.icon;
        const active = item.activeMatch;
        return (
          <button
            key={item.path}
            type="button"
            onClick={() => navigate(item.path)}
            aria-current={active ? "page" : undefined}
            className={`px-3 lg:px-3.5 py-1.5 rounded-lg flex items-center justify-center flex-nowrap gap-1.5 font-display text-[13px] font-semibold tracking-normal whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 ${
              active
                ? "bg-primary-soft text-primary"
                : "text-text-muted hover:text-text hover:bg-[#F5F5F4]"
            }`}
          >
            <Icon size={14} strokeWidth={active ? 2.2 : 1.9} className="shrink-0" />
            <span className="flex lg:hidden items-center whitespace-nowrap leading-none">
              {item.shortLabel}
            </span>
            <span className="hidden lg:flex items-center whitespace-nowrap leading-none">
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Consistent Flat Studio Top Bar — identical across all app screens (Mobile + Desktop)
 */
function NavBar({ hidden = false }) {
  const navigate = useNavigate();
  if (hidden) return null;

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-black/[0.06] pt-[env(safe-area-inset-top)] relative z-30 shrink-0">
      <nav
        aria-label="Top Navigation"
        className="max-w-6xl mx-auto h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3"
      >
        <div className="flex items-center shrink-0">
          <BrandLockup onClick={() => navigate("/start")} />
        </div>

        <div className="hidden md:flex flex-1 items-center justify-center shrink-0">
          <DesktopNavLinks />
        </div>

        <div className="flex items-center justify-end shrink-0">
          <GlassAccountChip showLabelWhenGuest />
        </div>
      </nav>
    </header>
  );
}

export default NavBar;
