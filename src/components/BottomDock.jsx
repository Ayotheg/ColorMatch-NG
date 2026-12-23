import { useLocation, useNavigate } from "react-router-dom";
import { Blend, Palette, MessageCircle, SwatchBook, Bookmark } from "lucide-react";

const DOCK_TABS = [
  { id: "mix", path: "/mix", label: "Mix", icon: Blend },
  { id: "studio", path: "/step1-room", label: "Studio", icon: Palette },
  { id: "chat", path: "/chat", label: "Matchi", icon: MessageCircle },
  { id: "catalog", path: "/catalog", label: "Catalog", icon: SwatchBook },
  { id: "saved", path: "/saved", label: "Saved", icon: Bookmark },
];

/**
 * Consistent Mobile Bottom Tab Bar — clean, flat, docked with clear icon + label
 */
export default function BottomDock() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <div className="md:hidden shrink-0 bg-white border-t border-black/[0.07] pb-[env(safe-area-inset-bottom)] z-40">
      <nav
        aria-label="Primary Tabs"
        className="max-w-md mx-auto flex items-stretch justify-between px-1"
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
              aria-current={isActive ? "page" : undefined}
              className={`relative flex-1 py-2.5 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive ? "text-primary" : "text-text-muted hover:text-text"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-b-full bg-primary"
                />
              )}
              <Icon
                size={19}
                strokeWidth={isActive ? 2.3 : 1.85}
                fill={isActive && tab.id === "saved" ? "currentColor" : "none"}
                className="shrink-0"
              />
              <span
                className={`font-display text-[10.5px] leading-none tracking-normal ${
                  isActive ? "font-bold" : "font-medium"
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
