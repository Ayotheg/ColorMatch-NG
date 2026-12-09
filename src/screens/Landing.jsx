import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import LandingNav from "../components/landing/LandingNav";
import LandingHero from "../components/landing/LandingHero";
import CatalogDemo from "../components/landing/CatalogDemo";
import MatchiDemo from "../components/landing/MatchiDemo";
import FeatureGrid from "../components/landing/FeatureGrid";
import LandingFaq from "../components/landing/LandingFaq";
import LandingFooter from "../components/landing/LandingFooter";
import { useQuiz } from "../context/QuizContext";
import { useAuth } from "../context/AuthContext";

export default function Landing() {
  const scrollContainerRef = useRef(null);
  const navigate = useNavigate();
  const { resetQuiz } = useQuiz();
  const { user } = useAuth();

  const handleJumpTo = (elementId) => {
    const target = document.getElementById(elementId);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleStartStudio = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <div
      ref={scrollContainerRef}
      data-testid="landing-page"
      className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-smooth bg-bg relative"
    >
      {/* Subtle Earthen Digital Atelier ambient blooms */}
      <div className="ambient-bloom-warm" />
      <div className="ambient-bloom-sage" />

      <div className="relative z-10 flex flex-col min-h-full">
        <LandingNav onJumpTo={handleJumpTo} />

        <LandingHero onJumpTo={handleJumpTo} />

        <CatalogDemo />

        <MatchiDemo />

        <FeatureGrid />

        <LandingFaq />

        {/* Simple, high-contrast closing CTA band */}
        <section className="px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="max-w-6xl mx-auto rounded-[28px] sm:rounded-[34px] bg-gradient-to-br from-[#221F1D] to-[#141210] text-white p-7 sm:p-10 lg:p-12 border border-white/10 shadow-[0_24px_56px_rgba(20,18,16,0.20)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-[540px]">
              <p className="font-button text-[10px] font-bold tracking-[0.12em] uppercase text-[#F2A66B] mb-2">
                READY TO PAINT?
              </p>
              <h2 className="font-title text-[26px] sm:text-[34px] lg:text-[38px] font-black leading-[1.08] tracking-tight text-white mb-2.5">
                Get your verified paint slip in 60 seconds.
              </h2>
              <p className="font-body text-sm sm:text-[15px] text-white/75 leading-relaxed">
                Start as a guest right away — or sign in anytime to save
                palettes for every room in your home.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleStartStudio}
                className="btn-terracotta h-12 px-6 rounded-2xl text-white font-button text-xs font-bold tracking-[0.07em] uppercase flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Start Free Match</span>
                <ArrowRight size={15} strokeWidth={2.5} />
              </button>
              <button
                type="button"
                onClick={() => navigate(user ? "/saved" : "/auth")}
                className="h-12 px-5 rounded-2xl bg-white/10 hover:bg-white/16 border border-white/15 text-white font-heading text-sm font-semibold flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap"
              >
                {user ? "Open Saved Palettes" : "Sign In / Sync"}
              </button>
            </div>
          </div>
        </section>

        <LandingFooter onJumpTo={handleJumpTo} />
      </div>
    </div>
  );
}
