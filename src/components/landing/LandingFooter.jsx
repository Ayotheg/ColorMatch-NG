import { Link, useNavigate } from "react-router-dom";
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
      className="mt-8 bg-text text-white px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-9"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-white/12">
          {/* Brand & origin */}
          <div className="col-span-2 md:col-span-4 flex flex-col gap-3">
            <div className="-ml-1">
              <BrandLockup light onClick={() => onJumpTo?.("landing-top")} />
            </div>
            <p className="font-body text-sm text-white/70 leading-relaxed max-w-[300px]">
              Verified Finecoat &amp; Prestige Nigerian paint codes, live wall
              previews, and Matchi AI guidance.
            </p>
          </div>

          {/* Studio links */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-num text-[10.5px] font-bold tracking-[0.12em] uppercase text-white/50 mb-4">
              Studio
            </h3>
            <ul className="space-y-2.5 font-display text-sm font-medium tracking-normal text-white/80">
              <li>
                <button
                  type="button"
                  onClick={handleStartStudio}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  6-Step Studio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/catalog")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  70-Shade Catalog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/chat")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Matchi AI
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/saved")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Saved Palettes
                </button>
              </li>
            </ul>
          </div>

          {/* Account & Page links */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-num text-[10.5px] font-bold tracking-[0.12em] uppercase text-white/50 mb-4">
              Account
            </h3>
            <ul className="space-y-2.5 font-display text-sm font-medium tracking-normal text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/auth")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Sign In / Sync
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Profile &amp; Settings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpTo?.("features")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Features
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpTo?.("faq")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Common Questions
                </button>
              </li>
            </ul>
          </div>

          {/* Buy Me a Malt Support Card */}
          <div className="col-span-2 md:col-span-4">
            <h3 className="font-num text-[10.5px] font-bold tracking-[0.12em] uppercase text-white/50 mb-4">
              Support the Creator
            </h3>
            <a
              href={BUY_ME_A_MALT_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="landing-support-link"
              className="rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/12 p-4 flex items-center justify-between gap-3 transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2A66B]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FBEBD9] to-[#F4D5B2] flex items-center justify-center shrink-0">
                  <MaltIcon
                    size={21}
                    className="transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold tracking-normal text-white">
                    Buy Me a Malt
                  </div>
                  <div className="font-body text-xs text-white/65 leading-snug mt-0.5">
                    Enjoying ColorMatch NG? Treat @ayotheg to a cold malt.
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F2A66B]/15 text-[#F2A66B] group-hover:bg-primary group-hover:text-white font-display text-xs font-semibold tracking-normal transition-colors shrink-0">
                <span>Support</span>
                <ArrowUpRight size={13} />
              </span>
            </a>
          </div>
        </div>

        {/* Bottom hairline */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/55 font-body">
          <div className="flex items-center gap-3 flex-wrap">
            <p>&copy; {year} ColorMatch NG</p>
            <span aria-hidden="true" className="text-white/25">·</span>
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-white/25">·</span>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
          <p>
            Independent shade reference for Finecoat/Shield &amp; Prestige
            charts.
          </p>
        </div>
      </div>
    </footer>
  );
}
