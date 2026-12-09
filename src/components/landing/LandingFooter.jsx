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
      className="mt-8 border-t border-border bg-surface-alt/75 px-4 sm:px-6 lg:px-8 pt-12 pb-10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-border/90">
          {/* Brand column */}
          <div className="md:col-span-4 flex flex-col gap-3">
            <div className="-ml-1">
              <BrandLockup onClick={() => onJumpTo?.("landing-top")} />
            </div>
            <p className="font-body text-sm text-text-muted leading-relaxed max-w-[300px]">
              Verified Finecoat &amp; Prestige Nigerian paint codes, live wall
              previews, and Matchi AI color guidance — free for everyone.
            </p>
            <p className="font-button text-[10px] font-bold tracking-[0.1em] uppercase text-secondary">
              Pure Tone. Mixed Right.
            </p>
          </div>

          {/* Product links */}
          <div className="md:col-span-2">
            <h3 className="font-button text-[10px] font-bold tracking-[0.11em] uppercase text-text-soft mb-3.5">
              Product
            </h3>
            <ul className="space-y-2.5 font-heading text-sm font-medium text-text-muted">
              <li>
                <button
                  type="button"
                  onClick={handleStartStudio}
                  className="hover:text-primary transition-colors cursor-pointer"
                >
                  6-Step Studio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/catalog")}
                  className="hover:text-primary transition-colors cursor-pointer"
                >
                  Color Catalog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/chat")}
                  className="hover:text-primary transition-colors cursor-pointer"
                >
                  Matchi AI
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/saved")}
                  className="hover:text-primary transition-colors cursor-pointer"
                >
                  Saved Palettes
                </button>
              </li>
            </ul>
          </div>

          {/* Account links */}
          <div className="md:col-span-2">
            <h3 className="font-button text-[10px] font-bold tracking-[0.11em] uppercase text-text-soft mb-3.5">
              Account
            </h3>
            <ul className="space-y-2.5 font-heading text-sm font-medium text-text-muted">
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/auth")}
                  className="hover:text-primary transition-colors cursor-pointer"
                >
                  Sign In / Join
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="hover:text-primary transition-colors cursor-pointer"
                >
                  Profile &amp; Settings
                </button>
              </li>
            </ul>
          </div>

          {/* Support / Buy Me a Malt column */}
          <div className="md:col-span-4">
            <h3 className="font-button text-[10px] font-bold tracking-[0.11em] uppercase text-text-soft mb-3.5">
              Support the Creator
            </h3>
            <a
              href={BUY_ME_A_MALT_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="landing-support-link"
              className="atelier-card rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-primary/40 transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FBEBD9] to-[#F4D5B2] border border-[#D96518]/20 flex items-center justify-center shrink-0">
                  <MaltIcon
                    size={21}
                    className="transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-heading text-sm font-semibold text-text">
                    Buy Me a Malt
                  </div>
                  <div className="font-body text-xs text-text-muted leading-snug">
                    Enjoying ColorMatch NG? Treat @ayotheg to a cold malt.
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary-soft text-primary group-hover:bg-primary group-hover:text-white font-heading text-xs font-semibold transition-colors shrink-0">
                <span>Support</span>
                <ArrowUpRight size={13} />
              </span>
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted font-body">
          <p>&copy; {year} ColorMatch NG. Built in Nigeria.</p>
          <p className="text-text-soft">
            Shade reference for Finecoat/Shield &amp; Prestige paint charts.
          </p>
        </div>
      </div>
    </footer>
  );
}
