import { useNavigate } from "react-router-dom";
import { ArrowRight, User } from "lucide-react";
import { BrandLockup } from "../Navbar";
import { useAuth } from "../../context/AuthContext";
import { useQuiz } from "../../context/QuizContext";

export default function LandingNav({ onJumpTo }) {
  const navigate = useNavigate();
  const { user, initials } = useAuth();
  const { resetQuiz } = useQuiz();

  const handleStartStudio = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  const navItems = [
    { id: "catalog-demo", label: "Catalog Demo" },
    { id: "ai-demo", label: "Matchi AI" },
    { id: "features", label: "Features" },
  ];

  return (
    <header className="sticky top-0 z-40 px-3.5 sm:px-6 lg:px-8 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-4 pb-2">
      <nav
        aria-label="Landing Navigation"
        className="max-w-6xl mx-auto liquid-glass-nav rounded-full px-2.5 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between gap-2"
      >
        <div className="pl-1">
          <BrandLockup onClick={() => onJumpTo?.("landing-top")} />
        </div>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onJumpTo?.(item.id)}
              className="px-3.5 py-2 rounded-full font-heading text-xs lg:text-[13.5px] font-semibold text-text-muted hover:text-text hover:bg-white/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {user ? (
            <button
              type="button"
              onClick={() => navigate("/saved")}
              aria-label="Open saved palettes"
              className="h-9 px-3 rounded-full liquid-glass-orb flex items-center gap-2 font-heading text-xs font-semibold text-text hover:scale-[1.02] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#255E48] to-[#163B2D] text-white font-num font-extrabold text-[10px] flex items-center justify-center">
                {initials}
              </span>
              <span className="hidden sm:inline">My Studio</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/auth")}
              className="h-9 px-2.5 sm:px-3.5 rounded-full liquid-glass-orb flex items-center gap-1.5 font-heading text-xs font-semibold text-text hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 whitespace-nowrap shrink-0"
            >
              <User size={14} strokeWidth={2} className="shrink-0" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleStartStudio}
            className="h-9 px-3 sm:px-4 rounded-full btn-terracotta text-white font-button text-[10px] sm:text-[11px] font-bold tracking-[0.06em] uppercase flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <span>Start Free</span>
            <ArrowRight size={13} strokeWidth={2.5} className="shrink-0" />
          </button>
        </div>
      </nav>
    </header>
  );
}
