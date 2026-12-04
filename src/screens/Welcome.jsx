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
    <div className="flex-1 flex flex-col relative">
      <div className="flex-1 flex flex-col px-5 pt-2.5 pb-4">
        <p className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-secondary mb-2">
          NIGERIAN PAINT ATELIER
        </p>

        <h1 className="font-title text-[39px] font-black leading-[1.02] text-text mb-3">
          Pure <span className="font-brand font-extrabold text-primary">Tone.</span>
          <br />
          Mixed Right.
        </h1>

        <p className="font-body text-[14px] text-text-muted leading-[1.5] max-w-[300px] mb-5">
          Answer 6 quick questions for verified Finecoat &amp; Shield paint codes — saved straight to your studio.
        </p>

        {/* Architectural Room Hero + Floating Liquid Glass Paint Chips */}
        <div
          onClick={handleStartMatch}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && handleStartMatch()}
          className="relative h-[264px] rounded-[30px] overflow-hidden shadow-[0_18px_42px_rgba(26,20,14,0.14)] border-2 border-white/90 mb-5 cursor-pointer group"
        >
          <img
            src={livingRoomImg}
            alt="Modern Nigerian living room in Sky Blue and Warm Cream"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-black/70" />

          {/* Floating Top-Left Frosted Swatch Pill */}
          <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 py-1.5 pl-1.5 pr-3 rounded-full bg-white/75 backdrop-blur-xl border border-white/90 shadow-lg">
            <span className="w-6 h-6 rounded-full bg-primary border-2 border-white shadow-inner" />
            <div className="leading-tight">
              <div className="font-button text-[8px] font-extrabold tracking-[0.08em] uppercase text-text">
                RICH BROWN
              </div>
              <div className="font-num text-[10px] font-extrabold text-text-muted">
                Code 5018
              </div>
            </div>
          </div>

          {/* Floating Top-Right Smoked Swatch Chip */}
          <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 py-1.5 pl-1.5 pr-2.5 rounded-full bg-[#141210]/55 backdrop-blur-xl border border-white/25 text-white">
            <span className="w-[18px] h-[18px] rounded-full bg-secondary border-[1.5px] border-white/85" />
            <span className="font-num text-[10.5px] font-bold">6041</span>
          </div>

          {/* Bottom Frosted Caption Bar */}
          <div className="absolute bottom-3 left-3 right-3 px-3.5 py-2.5 rounded-[20px] bg-[#141210]/55 backdrop-blur-xl border border-white/20 flex items-center justify-between">
            <div>
              <div className="font-button text-[8.5px] font-bold tracking-[0.09em] uppercase text-white/75">
                CURATED ROOM MATCH
              </div>
              <div className="font-title text-[15.5px] font-extrabold text-white mt-0.5">
                Sky Blue &amp; Warm Cream
              </div>
            </div>
            <span className="font-num text-[11.5px] font-extrabold text-white bg-[#88C0E0]/35 border border-white/35 px-2.5 py-1 rounded-full">
              7082
            </span>
          </div>
        </div>

        {/* Primary CTA inside Liquid Glass Cradle */}
        <div className="mb-3">
          <Button label="Match My Color" onClick={handleStartMatch} glassCradle />
        </div>

        {/* Quick secondary links */}
        <div className="flex items-center justify-center gap-4 pt-0.5">
          <button
            type="button"
            onClick={() => setIsHelpOpen(true)}
            className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold text-text-muted hover:text-primary transition-colors cursor-pointer"
          >
            <HelpCircle size={14} className="text-primary" />
            <span>How it works</span>
          </button>
          <span className="w-1 h-1 rounded-full bg-text-soft/60" />
          <button
            type="button"
            onClick={() => navigate(user ? "/saved" : "/auth")}
            className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold text-text-muted hover:text-secondary transition-colors cursor-pointer"
          >
            <Cloud size={14} className="text-secondary" />
            <span>{user ? "Synced to Account" : "Guest or Account Sync"}</span>
          </button>
        </div>
      </div>

      {/* Floating Liquid Glass Bottom Dock */}
      <BottomDock />

      {/* How It Works Glass Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-3 sm:p-6">
          <div
            className="absolute inset-0 bg-[#141210]/45 backdrop-blur-md"
            onClick={() => setIsHelpOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[390px] rounded-[34px] bg-white/92 backdrop-blur-2xl border border-white p-7 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between mb-5">
              <div className="w-11 h-11 rounded-2xl bg-primary-soft text-primary flex items-center justify-center">
                <Sparkles size={20} />
              </div>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                aria-label="Close help modal"
                className="w-9 h-9 rounded-full liquid-glass-orb flex items-center justify-center text-text-muted hover:text-text cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-primary mb-1.5">
              3 SIMPLE STEPS
            </p>
            <h2 className="font-title text-[26px] font-black text-text leading-tight mb-4">
              Your palette in <span className="font-brand text-primary">seconds.</span>
            </h2>

            <div className="space-y-3 mb-6">
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-bg/90 border border-border/60">
                <span className="font-num text-xs font-extrabold text-primary bg-primary-soft w-7 h-7 rounded-xl flex items-center justify-center shrink-0">
                  01
                </span>
                <div>
                  <div className="font-title text-sm font-bold text-text">Describe your space</div>
                  <p className="font-body text-xs text-text-muted mt-0.5">
                    Room type, light levels, existing tiles/curtains, and finish preference.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-bg/90 border border-border/60">
                <span className="font-num text-xs font-extrabold text-secondary bg-secondary-light w-7 h-7 rounded-xl flex items-center justify-center shrink-0">
                  <Palette size={14} />
                </span>
                <div>
                  <div className="font-title text-sm font-bold text-text">Get verified paint codes</div>
                  <p className="font-body text-xs text-text-muted mt-0.5">
                    Matched directly to real Finecoat / Shield Nigerian paint charts.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-bg/90 border border-border/60">
                <span className="font-num text-xs font-extrabold text-primary bg-primary-soft w-7 h-7 rounded-xl flex items-center justify-center shrink-0">
                  <Bookmark size={14} />
                </span>
                <div>
                  <div className="font-title text-sm font-bold text-text">Save &amp; show the shopkeeper</div>
                  <p className="font-body text-xs text-text-muted mt-0.5">
                    Create a free account to keep every palette synced, or share straight to WhatsApp.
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
