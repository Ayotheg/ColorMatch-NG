import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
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
    { id: "catalog-demo", label: "Catalog" },
    { id: "ai-demo", label: "Matchi AI" },
    { id: "features", label: "Features" },
    { id: "faq", label: "FAQ" },
  ];

  return (
    <header
      data-testid="landing-nav"
      className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-border shadow-[0_2px_14px_rgba(23,22,21,0.05)] pt-[env(safe-area-inset-top)]"
    >
      <nav
        aria-label="Landing Navigation"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-15 sm:h-[70px] flex items-center justify-between gap-4"
      >
        {/* Left: Brand Lockup */}
        <div className="-ml-1 shrink-0">
          <BrandLockup onClick={() => onJumpTo?.("landing-top")} />
        </div>

        {/* Center: Crisp high-contrast ink navigation links */}
        <div className="hidden md:flex items-center gap-7 lg:gap-9">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onJumpTo?.(item.id)}
              className="relative py-1 font-heading text-[13.5px] font-semibold text-text hover:text-primary transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-primary hover:after:w-full after:transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 rounded-sm"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right: High-contrast Sign in + Primary CTA */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => navigate("/saved")}
              aria-label="Open saved palettes"
              className="inline-flex items-center gap-2 font-heading text-xs sm:text-[13.5px] font-semibold text-text hover:text-primary transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 rounded-md"
            >
              <span className="w-6 h-6 rounded-lg bg-secondary text-white font-num font-bold text-[10px] flex items-center justify-center">
                {initials}
              </span>
              <span className="hidden sm:inline">My Studio</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/auth")}
              className="font-heading text-xs sm:text-[13.5px] font-semibold text-text hover:text-primary transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 rounded-md px-1.5 py-1"
            >
              Sign in
            </button>
          )}

          <button
            type="button"
            onClick={handleStartStudio}
            className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl btn-terracotta text-white font-heading text-xs sm:text-[13px] font-semibold flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <span>Open Studio</span>
            <ArrowRight size={14} strokeWidth={2.25} className="shrink-0" />
          </button>
        </div>
      </nav>
    </header>
  );
}
