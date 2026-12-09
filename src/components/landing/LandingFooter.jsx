import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { BrandLockup } from "../Navbar";
import { BUY_ME_A_MALT_URL, MaltIcon } from "../BuyMeAMalt";
import { useQuiz } from "../../context/QuizContext";

const FOOTER_SWATCH_STRIPE = [
  "#B24A03",
  "#E3A556",
  "#F5EED2",
  "#71B5B8",
  "#1E4D3B",
];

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
      className="mt-6 bg-gradient-to-b from-[#1C1917] to-[#12100E] text-white relative overflow-hidden"
    >
      {/* Signature 5-shade Nigerian paint accent stripe along top edge */}
      <div className="grid grid-cols-5 h-1.5 w-full" aria-hidden="true">
        {FOOTER_SWATCH_STRIPE.map((hex) => (
          <div key={hex} style={{ backgroundColor: hex }} />
        ))}
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-9">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-9 lg:gap-10 pb-10 border-b border-white/10">
          {/* Brand & editorial statement */}
          <div className="md:col-span-4 flex flex-col gap-3.5">
            <div className="-ml-1">
              <BrandLockup light onClick={() => onJumpTo?.("landing-top")} />
            </div>
            <p className="font-title text-xl font-extrabold leading-snug text-white">
              Pure Tone.{" "}
              <span className="font-brand text-[#F2A66B]">Mixed Right.</span>
            </p>
            <p className="font-body text-sm text-white/65 leading-relaxed max-w-[310px]">
              Verified Finecoat &amp; Prestige Nigerian paint codes, live wall
              previews, and Matchi AI guidance — built for calmer home painting.
            </p>
          </div>

          {/* Product links */}
          <div className="md:col-span-2">
            <h3 className="font-button text-[10px] font-bold tracking-[0.12em] uppercase text-[#F2A66B] mb-4">
              Studio
            </h3>
            <ul className="space-y-2.5 font-heading text-sm font-medium text-white/75">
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
                  Color Catalog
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

          {/* Account & Navigation links */}
          <div className="md:col-span-2">
            <h3 className="font-button text-[10px] font-bold tracking-[0.12em] uppercase text-[#F2A66B] mb-4">
              Account
            </h3>
            <ul className="space-y-2.5 font-heading text-sm font-medium text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/auth")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Sign In / Join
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
                  onClick={() => onJumpTo?.("faq")}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Common Questions
                </button>
              </li>
            </ul>
          </div>

          {/* Support / Buy Me a Malt card */}
          <div className="md:col-span-4">
            <h3 className="font-button text-[10px] font-bold tracking-[0.12em] uppercase text-[#F2A66B] mb-4">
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
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#FBEBD9] to-[#F4D5B2] flex items-center justify-center shrink-0 shadow-sm">
                  <MaltIcon
                    size={22}
                    className="transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-heading text-sm font-semibold text-white">
                    Buy Me a Malt
                  </div>
                  <div className="font-body text-xs text-white/65 leading-snug mt-0.5">
                    Enjoying ColorMatch NG? Treat @ayotheg to a cold malt.
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F2A66B]/15 text-[#F2A66B] group-hover:bg-primary group-hover:text-white font-heading text-xs font-semibold transition-colors shrink-0">
                <span>Support</span>
                <ArrowUpRight size={13} />
              </span>
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55 font-body">
          <p>&copy; {year} ColorMatch NG. Built in Nigeria.</p>
          <p>
            Verified shade reference for Finecoat/Shield &amp; Prestige paint
            charts.
          </p>
        </div>
      </div>
    </footer>
  );
}
