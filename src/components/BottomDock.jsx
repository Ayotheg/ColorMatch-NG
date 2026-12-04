import { useLocation, useNavigate } from "react-router-dom";
import { Palette, Camera, Bookmark, User, Plus } from "lucide-react";
import { useQuiz } from "../context/QuizContext";

const DOCK_TABS = [
  { id: "studio", path: "/step1-room", label: "Studio", icon: Palette },
  { id: "chat", path: "/chat", label: "AI Chat", icon: Camera },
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
      <div className="flex items-center gap-2.5 max-w-md mx-auto">
        <nav
          aria-label="Primary Tabs"
          className="flex-1 flex items-center justify-between p-1.5 rounded-full liquid-glass-dock"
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
                className={`flex-1 h-11 rounded-full flex items-center justify-center gap-1.5 font-heading text-xs font-semibold transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "liquid-glass-tab-active text-primary"
                    : "text-text-muted hover:text-text"
                }`}
              >
                <Icon
                  size={17}
                  strokeWidth={isActive ? 2.2 : 1.9}
                  fill={isActive && tab.id === "saved" ? "currentColor" : "none"}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleNewMatch}
          aria-label="Start new color match"
          className="w-14 h-14 rounded-full liquid-glass-fab text-white flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
        >
          <Plus size={22} strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}
