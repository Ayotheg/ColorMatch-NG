import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Blend,
  Palette,
  Camera,
  SwatchBook,
  Bookmark,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useQuiz } from "../context/QuizContext";
import { fetchSavedMatches } from "../utils/matchesService";

export default function StartHub() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { resetQuiz } = useQuiz();
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    fetchSavedMatches(user).then((rows) => setSavedCount(rows.length));
  }, [user]);

  const firstName = user
    ? (profile.full_name || user.email?.split("@")[0] || "").split(/\s+/)[0]
    : "";

  const handleGuidedStudio = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <div
      data-testid="start-hub-screen"
      className="flex-1 min-h-0 overflow-y-auto bg-white px-5 sm:px-6 lg:px-8 pt-6 md:pt-12 pb-10 scrollbar-none flex flex-col"
    >
      <div className="max-w-4xl mx-auto w-full my-auto">
        {/* Clean Welcome Header */}
        <div className="mb-7 md:mb-9">
          <h1 className="font-display text-[28px] sm:text-[36px] lg:text-[44px] font-extrabold text-text leading-[1.1] tracking-[-0.035em]">
            {firstName ? (
              <>
                Hi {firstName}, how do you want to{" "}
                <span className="text-primary">start?</span>
              </>
            ) : (
              <>
                How do you want to{" "}
                <span className="text-primary">mix today?</span>
              </>
            )}
          </h1>
          <p className="font-body text-[14.5px] sm:text-[16px] text-text-muted mt-2 max-w-xl leading-relaxed">
            Pick the fastest way to get your verified Finecoat &amp; Prestige paint codes.
          </p>
        </div>

        {/* 3 Coordinated Primary Paths */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">
          {/* 1. Direct Mix (Featured Fast Path) */}
          <button
            type="button"
            onClick={() => navigate("/mix")}
            data-testid="hub-direct-mix"
            className="group text-left p-5 lg:p-6 rounded-[24px] bg-[#F9F8F6] hover:bg-white border-2 border-primary/25 hover:border-primary shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[175px] md:min-h-[240px] relative overflow-hidden cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[4px] bg-primary"
            />
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-2xl bg-primary text-white flex items-center justify-center shrink-0 shadow-xs">
                <Blend size={21} strokeWidth={2} />
              </div>
              <span className="font-num text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-primary bg-primary-soft px-2.5 py-1 rounded-full">
                Fastest
              </span>
            </div>

            <div className="mt-5">
              <div className="font-display text-[19px] lg:text-[21px] font-extrabold text-text tracking-[-0.02em] leading-snug flex items-center justify-between gap-2">
                <span>Direct Mix</span>
                <ArrowRight
                  size={17}
                  className="text-primary transition-transform group-hover:translate-x-1 shrink-0"
                />
              </div>
              <p className="font-body text-[13.5px] text-text-muted mt-1.5 leading-relaxed">
                Already have a color in mind? Pick one shade and pair it live in seconds.
              </p>
            </div>
          </button>

          {/* 2. Guided 6-Step Studio */}
          <button
            type="button"
            onClick={handleGuidedStudio}
            data-testid="hub-guided-studio"
            className="group text-left p-5 lg:p-6 rounded-[24px] bg-[#F9F8F6] hover:bg-white border border-border hover:border-secondary/60 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[175px] md:min-h-[240px] relative overflow-hidden cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[4px] bg-secondary"
            />
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-2xl bg-secondary-light text-secondary group-hover:bg-secondary group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <Palette size={21} strokeWidth={2} />
              </div>
              <span className="font-num text-[10.5px] font-bold uppercase tracking-[0.08em] text-text-muted bg-white border border-border px-2.5 py-1 rounded-full">
                6 Steps
              </span>
            </div>

            <div className="mt-5">
              <div className="font-display text-[19px] lg:text-[21px] font-extrabold text-text tracking-[-0.02em] leading-snug flex items-center justify-between gap-2">
                <span>Guided Studio</span>
                <ArrowRight
                  size={17}
                  className="text-text-soft group-hover:text-secondary transition-all group-hover:translate-x-1 shrink-0"
                />
              </div>
              <p className="font-body text-[13.5px] text-text-muted mt-1.5 leading-relaxed">
                Not sure yet? Tell us your room, tiles, finish, and light for a custom match.
              </p>
            </div>
          </button>

          {/* 3. Matchi AI Room Vision */}
          <button
            type="button"
            onClick={() => navigate("/chat")}
            data-testid="hub-matchi-ai"
            className="group text-left p-5 lg:p-6 rounded-[24px] bg-[#F9F8F6] hover:bg-white border border-border hover:border-[#71B5B8] shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[175px] md:min-h-[240px] relative overflow-hidden cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[4px] bg-[#71B5B8]"
            />
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E3EFF5] text-[#2B6A8E] group-hover:bg-[#2B6A8E] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <Camera size={21} strokeWidth={2} />
              </div>
              <span className="font-num text-[10.5px] font-bold uppercase tracking-[0.08em] text-text-muted bg-white border border-border px-2.5 py-1 rounded-full">
                Photo AI
              </span>
            </div>

            <div className="mt-5">
              <div className="font-display text-[19px] lg:text-[21px] font-extrabold text-text tracking-[-0.02em] leading-snug flex items-center justify-between gap-2">
                <span>Matchi AI</span>
                <ArrowRight
                  size={17}
                  className="text-text-soft group-hover:text-[#2B6A8E] transition-all group-hover:translate-x-1 shrink-0"
                />
              </div>
              <p className="font-body text-[13.5px] text-text-muted mt-1.5 leading-relaxed">
                Snap or upload a photo of your room and let AI match your tiles &amp; light.
              </p>
            </div>
          </button>
        </div>

        {/* Clean Secondary Row: Browse Catalog & Saved Palettes */}
        <div className="mt-6 pt-5 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/catalog")}
            className="inline-flex items-center gap-2 font-display text-xs sm:text-[13px] font-semibold tracking-normal text-text-muted hover:text-text transition-colors cursor-pointer"
          >
            <SwatchBook size={15} className="text-secondary" />
            <span>Browse 70-shade Nigerian paint chart</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/saved")}
            className="inline-flex items-center gap-2 font-display text-xs sm:text-[13px] font-semibold tracking-normal text-text-muted hover:text-primary transition-colors cursor-pointer"
          >
            <Bookmark size={15} className="text-primary" />
            <span>
              Your Saved Palettes
              {savedCount > 0 ? ` (${savedCount})` : ""}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
