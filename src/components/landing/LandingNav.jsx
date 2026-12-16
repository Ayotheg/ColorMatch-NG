import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { BrandLockup } from "../Navbar";
import { useAuth } from "../../context/AuthContext";
import { useQuiz } from "../../context/QuizContext";

const NAV_ITEMS = [
  { id: "catalog-demo", label: "Catalog", swatch: "#71B5B8" },
  { id: "ai-demo", label: "Matchi AI", swatch: "#1E4D3B" },
  { id: "features", label: "Features", swatch: "#E88D01" },
  { id: "faq", label: "FAQ", swatch: "#B24A03" },
];

export default function LandingNav({ onJumpTo }) {
  const navigate = useNavigate();
  const { user, initials } = useAuth();
  const { resetQuiz } = useQuiz();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleStartStudio = () => {
    setMenuOpen(false);
    resetQuiz();
    navigate("/step1-room");
  };

  const handleJump = (id) => {
    setMenuOpen(false);
    onJumpTo?.(id);
  };

  return (
    <header
      data-testid="landing-nav"
      className="sticky top-0 z-40 w-full bg-bg/95 backdrop-blur-md border-b border-border/80 pt-[env(safe-area-inset-top)]"
    >
      <nav
        aria-label="Landing Navigation"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4"
      >
        {/* Left: Brand Lockup + Desktop Teak-style paint-chip nav links */}
        <div className="flex items-center gap-7 lg:gap-9 min-w-0">
          <div className="-ml-1 shrink-0">
            <BrandLockup onClick={() => handleJump("landing-top")} />
          </div>

          <div className="hidden md:flex items-center gap-5 lg:gap-7">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                className="inline-flex items-center gap-2 py-1 font-display text-[14px] font-semibold tracking-normal text-text hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 rounded-sm"
              >
                <span
                  aria-hidden="true"
                  className="w-[7px] h-[7px] rounded-[2px] shrink-0"
                  style={{ backgroundColor: item.swatch }}
                />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Auth + Crisp Dark Pill CTA + Mobile menu toggle */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => navigate("/saved")}
              aria-label="Open saved palettes"
              className="hidden sm:inline-flex items-center gap-2 font-display text-[13.5px] font-semibold tracking-normal text-text hover:text-primary transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 rounded-md"
            >
              <span className="w-6 h-6 rounded-full bg-secondary text-white font-num font-bold text-[10px] flex items-center justify-center">
                {initials}
              </span>
              <span>My Studio</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/auth")}
              className="hidden sm:inline-flex font-display text-[13.5px] font-semibold tracking-normal text-text hover:text-primary transition-colors cursor-pointer whitespace-nowrap px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55 rounded-md"
            >
              Log in
            </button>
          )}

          <button
            type="button"
            onClick={handleStartStudio}
            className="h-9 sm:h-10 px-4 sm:px-5 rounded-full bg-text hover:bg-primary text-white font-display text-[12.5px] sm:text-[13.5px] font-semibold tracking-normal inline-flex items-center gap-1.5 transition-colors active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <span>Open Studio</span>
            <span aria-hidden="true" className="text-[11px] leading-none">
              &#9656;
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            data-testid="landing-mobile-menu-btn"
            className="md:hidden w-9 h-9 rounded-full border border-border bg-white text-text flex items-center justify-center hover:border-text/40 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
          >
            {menuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </nav>

      {/* Clean mobile dropdown sheet */}
      {menuOpen && (
        <div
          data-testid="landing-mobile-drawer"
          className="md:hidden border-t border-border bg-white px-4 py-3.5 shadow-lg"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                className="w-full px-3 py-2.5 rounded-xl text-left flex items-center gap-2.5 font-display text-[15px] font-semibold tracking-normal text-text hover:bg-bg transition-colors cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-[2px] shrink-0"
                  style={{ backgroundColor: item.swatch }}
                />
                <span>{item.label}</span>
              </button>
            ))}

            <div className="mt-2 pt-2.5 border-t border-border flex items-center justify-between gap-3 px-1">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate(user ? "/saved" : "/auth");
                }}
                className="font-display text-sm font-semibold tracking-normal text-text hover:text-primary py-2 px-2 cursor-pointer"
              >
                {user ? "Open My Studio" : "Log in / Sign up"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/catalog");
                }}
                className="font-display text-xs font-semibold tracking-normal text-secondary bg-secondary-light px-3 py-1.5 rounded-full cursor-pointer"
              >
                70 Shades
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
