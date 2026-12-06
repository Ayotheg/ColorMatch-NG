import { useLocation, useNavigate } from "react-router-dom";
import { Palette, MessageCircle, SwatchBook, Bookmark, User, Plus } from "lucide-react";
import { useQuiz } from "../context/QuizContext";

const DOCK_TABS = [
  { id: "studio", path: "/step1-room", label: "Studio", icon: Palette },
  { id: "chat", path: "/chat", label: "Matchi AI", icon: MessageCircle },
  { id: "catalog", path: "/catalog", label: "Catalog", icon: SwatchBook },
  { id: "saved", path: "/saved", label: "Saved", icon: Bookmark },
  { id: "profile", path: "/profile", label: "Profile", icon: User },
];

/**
 * Floating Liquid Glass Bottom Dock + Detached Terracotta Action Orb (iOS 26 inspired)
 */
export default function BottomDock() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { resetQuiz } = useQuiz();

  const handleNewMatch = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <div className="md:hidden shrink-0 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] z-40 bg-gradient-to-t from-bg via-bg/90 to-transparent">
      <div className="flex items-center justify-center gap-3 max-w-sm mx-auto">
        <nav
          aria-label="Primary Tabs"
          className="flex-1 flex items-center justify-between flex-nowrap gap-1 p-1.5 rounded-full liquid-glass-dock"
        >
          {DOCK_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.id === "studio"
                ? pathname.startsWith("/step") || pathname === "/exterior"
                : pathname.startsWith(tab.path);

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.path)}
                aria-label={tab.label}
                title={tab.label}
                aria-current={isActive ? "page" : undefined}
                className={`flex-1 h-12 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "liquid-glass-tab-active text-primary"
                    : "text-text-muted hover:text-text"
                }`}
              >
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.2 : 1.9}
                  fill={isActive && tab.id === "saved" ? "currentColor" : "none"}
                  className="shrink-0"
                />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleNewMatch}
          aria-label="Start new color match"
          title="New Match"
          className="w-[54px] h-[54px] rounded-full liquid-glass-fab text-white flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
        >
          <Plus size={22} strokeWidth={2.4} className="shrink-0" />
        </button>
      </div>
    </div>
  );
}
