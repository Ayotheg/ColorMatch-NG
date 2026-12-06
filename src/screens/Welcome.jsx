import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HelpCircle, Cloud, X, Sparkles, Palette, Bookmark } from "lucide-react";
import Button from "../components/Button";
import BottomDock from "../components/BottomDock";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { useAuth } from "../context/AuthContext";
import livingRoomImg from "../assets/nigerian-living-room.jpg";

export default function Welcome() {
  const { setNavbar } = useNavbar();
  const { resetQuiz } = useQuiz();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  useEffect(() => {
    setNavbar({
      left: (
        <div className="pl-1.5">
          <BrandLockup onClick={() => navigate("/")} />
        </div>
      ),
      center: null,
      right: <GlassAccountChip showLabelWhenGuest />,
    });
  }, [setNavbar, navigate, user]);

  const handleStartMatch = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-1.5 pb-4 md:py-8 scrollbar-none flex flex-col justify-between md:justify-center">
        <div className="w-full max-w-6xl mx-auto lg:grid lg:grid-cols-12 lg:items-center lg:gap-14 xl:gap-16">
          {/* Left Column: Copy & CTA */}
          <div className="lg:col-span-6 flex flex-col">
            <p className="font-button text-[9.5px] sm:text-[11px] lg:text-xs font-bold tracking-[0.1em] uppercase text-secondary mb-1.5 lg:mb-3">
              NIGERIAN PAINT ATELIER
            </p>

            <h1 className="font-title text-[33px] sm:text-[44px] lg:text-[62px] xl:text-[68px] font-black leading-[1.0] tracking-tight text-text mb-2.5 lg:mb-5">
              Pure <span className="font-brand font-extrabold text-primary">Tone.</span>
              <br />
              Mixed Right.
            </h1>

            <p className="font-body text-[13px] sm:text-[15px] lg:text-[17px] text-text-muted leading-[1.6] max-w-[360px] lg:max-w-[500px] mb-3.5 lg:mb-8">
              Answer 6 quick questions for verified Finecoat &amp; Prestige paint codes — tailored to Nigerian spaces and saved straight to your studio.
            </p>

            {/* Mobile-only Hero Photo (shown inline on mobile, moved to right column on lg+) */}
            <div
              onClick={handleStartMatch}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && handleStartMatch()}
              className="lg:hidden relative h-[205px] sm:h-[260px] rounded-[26px] overflow-hidden shadow-[0_16px_38px_rgba(26,20,14,0.14)] border-2 border-white/90 mb-3.5 cursor-pointer group"
            >
              <HeroArtwork />
            </div>

            {/* Primary CTA inside Liquid Glass Cradle */}
            <div className="mb-2.5 lg:mb-6 lg:max-w-[360px]">
              <Button label="Match My Color" onClick={handleStartMatch} glassCradle />
            </div>

            {/* Quick secondary links */}
            <div className="flex items-center justify-center lg:justify-start gap-5 lg:pl-1">
              <button
                type="button"
                onClick={() => setIsHelpOpen(true)}
                className="inline-flex items-center gap-2 font-heading text-xs lg:text-sm font-semibold text-text-muted hover:text-primary transition-colors cursor-pointer"
              >
                <HelpCircle size={15} className="text-primary" />
                <span>How it works</span>
              </button>
              <span className="w-1 h-1 rounded-full bg-text-soft/60" />
              <button
                type="button"
                onClick={() => navigate(user ? "/saved" : "/auth")}
                className="inline-flex items-center gap-2 font-heading text-xs lg:text-sm font-semibold text-text-muted hover:text-secondary transition-colors cursor-pointer"
              >
                <Cloud size={15} className="text-secondary" />
                <span>{user ? "Synced to Account" : "Guest or Account Sync"}</span>
              </button>
            </div>

            {/* Desktop Studio Feature Strip */}
            <div className="hidden lg:grid grid-cols-3 gap-3 mt-10 pt-6 border-t border-black/8 max-w-[500px]">
              <div>
                <div className="font-num text-xl font-extrabold text-text">70</div>
                <div className="font-body text-xs text-text-muted mt-0.5">
                  Nigerian paint codes
                </div>
              </div>
              <div>
                <div className="font-num text-xl font-extrabold text-primary">60s</div>
                <div className="font-body text-xs text-text-muted mt-0.5">
                  Guided room match
                </div>
              </div>
              <div>
                <div className="font-num text-xl font-extrabold text-secondary">PNG</div>
                <div className="font-body text-xs text-text-muted mt-0.5">
                  Shareable shop slip
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Desktop Only): Editorial Living Room Hero */}
          <div className="hidden lg:block lg:col-span-6">
            <div
              onClick={handleStartMatch}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && handleStartMatch()}
              className="relative h-[520px] xl:h-[560px] rounded-[36px] overflow-hidden shadow-[0_28px_68px_rgba(26,20,14,0.16)] border-2 border-white/95 cursor-pointer group"
            >
              <HeroArtwork large />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-only Floating Liquid Glass Bottom Dock */}
      <BottomDock />

      {/* How It Works Glass Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-3 sm:p-6">
          <div
            className="absolute inset-0 bg-[#141210]/45 backdrop-blur-md"
            onClick={() => setIsHelpOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[420px] rounded-[32px] bg-white/94 backdrop-blur-2xl border border-white p-6 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-2xl bg-primary-soft text-primary flex items-center justify-center">
                <Sparkles size={18} />
              </div>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                aria-label="Close help modal"
                className="w-9 h-9 rounded-full liquid-glass-orb flex items-center justify-center text-text-muted hover:text-text cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>

            <p className="font-button text-[9.5px] font-bold tracking-[0.09em] uppercase text-primary mb-1">
              3 SIMPLE STEPS
            </p>
            <h2 className="font-title text-[24px] font-black text-text leading-tight mb-4">
              Your palette in <span className="font-brand text-primary">seconds.</span>
            </h2>

            <div className="space-y-2.5 mb-5">
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-bg/90 border border-border/60">
                <span className="font-num text-xs font-extrabold text-primary bg-primary-soft w-7 h-7 rounded-xl flex items-center justify-center shrink-0">
                  01
                </span>
                <div>
                  <div className="font-title text-xs font-bold text-text">Describe your space</div>
                  <p className="font-body text-[11.5px] text-text-muted mt-0.5">
                    Room type, light levels, existing tiles/curtains, and finish preference.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-bg/90 border border-border/60">
                <span className="font-num text-xs font-extrabold text-secondary bg-secondary-light w-7 h-7 rounded-xl flex items-center justify-center shrink-0">
                  <Palette size={13} />
                </span>
                <div>
                  <div className="font-title text-xs font-bold text-text">Get verified paint codes</div>
                  <p className="font-body text-[11.5px] text-text-muted mt-0.5">
                    Matched directly to real Finecoat &amp; Prestige Nigerian paint charts.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-bg/90 border border-border/60">
                <span className="font-num text-xs font-extrabold text-primary bg-primary-soft w-7 h-7 rounded-xl flex items-center justify-center shrink-0">
                  <Bookmark size={13} />
                </span>
                <div>
                  <div className="font-title text-xs font-bold text-text">Save &amp; share as image</div>
                  <p className="font-body text-[11.5px] text-text-muted mt-0.5">
                    Keep every palette synced to your account and export a shopkeeper paint slip PNG.
                  </p>
                </div>
              </div>
            </div>

            <Button
              label="Start Matching Now"
              onClick={() => {
                setIsHelpOpen(false);
                handleStartMatch();
              }}
              glassCradle={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function HeroArtwork({ large = false }) {
  return (
    <>
      <img
        src={livingRoomImg}
        alt="Modern Nigerian living room in Sky Blue and Warm Cream"
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-black/70" />

      <div
        className={`absolute ${
          large ? "top-5 left-5 py-1.5 pl-1.5 pr-3.5" : "top-3 left-3 py-1 pl-1 pr-2.5"
        } inline-flex items-center gap-2 rounded-full bg-white/78 backdrop-blur-xl border border-white/90 shadow-md`}
      >
        <span
          className={`${
            large ? "w-6 h-6" : "w-5 h-5"
          } rounded-full bg-primary border-2 border-white shadow-inner`}
        />
        <div className="leading-tight">
          <div className="font-button text-[7.5px] font-extrabold tracking-[0.08em] uppercase text-text">
            RICH BROWN
          </div>
          <div className="font-num text-[9.5px] font-extrabold text-text-muted">
            Code 5018
          </div>
        </div>
      </div>

      <div
        className={`absolute ${
          large ? "top-5 right-5 py-1.5 pl-1.5 pr-3" : "top-3 right-3 py-1 pl-1 pr-2.5"
        } inline-flex items-center gap-1.5 rounded-full bg-[#141210]/55 backdrop-blur-xl border border-white/25 text-white`}
      >
        <span className="w-4 h-4 rounded-full bg-secondary border-[1.5px] border-white/85" />
        <span className="font-num text-[10px] font-bold">6041</span>
      </div>

      <div
        className={`absolute ${
          large ? "bottom-4 left-4 right-4 px-4 py-3" : "bottom-2.5 left-2.5 right-2.5 px-3 py-2"
        } rounded-[20px] bg-[#141210]/55 backdrop-blur-xl border border-white/20 flex items-center justify-between`}
      >
        <div>
          <div className="font-button text-[8px] font-bold tracking-[0.09em] uppercase text-white/75">
            CURATED ROOM MATCH
          </div>
          <div
            className={`font-title ${
              large ? "text-[17px]" : "text-[14.5px]"
            } font-extrabold text-white`}
          >
            Sky Blue &amp; Warm Cream
          </div>
        </div>
        <span className="font-num text-[11px] font-extrabold text-white bg-[#88C0E0]/35 border border-white/35 px-2.5 py-0.5 rounded-full">
          7082
        </span>
      </div>
    </>
  );
}
