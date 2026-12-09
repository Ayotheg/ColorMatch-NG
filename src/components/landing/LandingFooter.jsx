import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { BrandLockup } from "../Navbar";
import { BUY_ME_A_MALT_URL, MaltIcon } from "../BuyMeAMalt";
import { useQuiz } from "../../context/QuizContext";

export default function LandingFooter({ onJumpTo }) {
  const navigate = useNavigate();
  const { resetQuiz } = useQuiz();
  const year = new Date().getFullYear();

  const handleStartStudio = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <footer
      data-testid="landing-footer"
      className="border-t border-border bg-white/75 px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
    >
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-border/80">
          {/* Left: Brand + single clear line */}
          <div className="flex flex-col gap-2">
            <div className="-ml-1">
              <BrandLockup onClick={() => onJumpTo?.("landing-top")} />
            </div>
            <p className="font-body text-sm text-text-muted max-w-[340px]">
              Verified Finecoat &amp; Prestige paint codes for Nigerian spaces.
            </p>
          </div>

          {/* Right: Clean horizontal nav + subtle Buy Me a Malt link */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 font-heading text-sm font-medium text-text"
            >
              <button
                type="button"
                onClick={handleStartStudio}
                className="hover:text-primary transition-colors cursor-pointer"
              >
                Studio
              </button>
              <button
                type="button"
                onClick={() => navigate("/catalog")}
                className="hover:text-primary transition-colors cursor-pointer"
              >
                Catalog
              </button>
              <button
                type="button"
                onClick={() => navigate("/chat")}
                className="hover:text-primary transition-colors cursor-pointer"
              >
                Matchi AI
              </button>
              <button
                type="button"
                onClick={() => navigate("/saved")}
                className="hover:text-primary transition-colors cursor-pointer"
              >
                Saved
              </button>
              <button
                type="button"
                onClick={() => navigate("/auth")}
                className="hover:text-primary transition-colors cursor-pointer"
              >
                Sign in
              </button>
            </nav>

            <a
              href={BUY_ME_A_MALT_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="landing-support-link"
              className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-xl border border-border bg-bg hover:border-primary/45 hover:bg-primary-soft/50 text-text font-heading text-xs font-semibold transition-all group whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <MaltIcon
                size={16}
                className="transition-transform duration-200 group-hover:-rotate-6"
              />
              <span>Buy Me a Malt</span>
              <ArrowUpRight size={13} className="text-primary" />
            </a>
          </div>
        </div>

        {/* Quiet hairline bottom bar */}
        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-text-muted font-body">
          <p>&copy; {year} ColorMatch NG · Built in Lagos, Nigeria</p>
          <p className="text-text-soft">
            Finecoat/Shield &amp; Prestige shade reference
          </p>
        </div>
      </div>
    </footer>
  );
}
