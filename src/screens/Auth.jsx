import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, AlertCircle } from "lucide-react";
import { BrandLockup } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useQuiz } from "../context/QuizContext";
import slideCoastalLiving from "../assets/nigerian-living-room.jpg";
import slideLivingLounge from "../assets/auth-slide-living-lounge.jpg";
import slideCourtyard from "../assets/auth-slide-courtyard-villa.jpg";
import slideExteriorFacade from "../assets/nigerian-exterior.jpg";

const ARCHITECTURAL_SLIDES = [
  {
    src: slideCoastalLiving,
    alt: "Sunlit Lekki living room with Sky Blue feature wall and Warm White walls",
    location: "Lekki Phase 1, Lagos",
    collection: "COASTAL INTERIOR PALETTE",
    swatches: [
      { name: "Sky Blue", code: "7082", hex: "#71B5B8" },
      { name: "Warm White", code: "3033", hex: "#F5EED2" },
      { name: "Forest", code: "0010", hex: "#1E4D3B" },
    ],
  },
  {
    src: slideLivingLounge,
    alt: "Ikoyi living lounge with Warm Cream limewash and deep forest green alcove",
    location: "Ikoyi, Lagos",
    collection: "BOTANICAL LOUNGE PALETTE",
    swatches: [
      { name: "National Green", code: "0010", hex: "#1E4D3B" },
      { name: "Cream", code: "3040", hex: "#EAD8A4" },
      { name: "Dove Grey", code: "9095", hex: "#727D86" },
    ],
  },
  {
    src: slideCourtyard,
    alt: "Sunlit Abuja courtyard with Magnolia Texcoat and natural timber",
    location: "Maitama, Abuja",
    collection: "COURTYARD TEXCOAT PALETTE",
    swatches: [
      { name: "Magnolia", code: "17-01", hex: "#DEC6AB" },
      { name: "Abuja Brown", code: "17-16", hex: "#BAA48D" },
      { name: "Casuarina", code: "17-15", hex: "#6E7865" },
    ],
  },
  {
    src: slideExteriorFacade,
    alt: "Contemporary Nigerian exterior residence in Off-White and Sand Texcoat",
    location: "Guzape, Abuja",
    collection: "MODERN FACADE PALETTE",
    swatches: [
      { name: "Off-White", code: "17-04", hex: "#F6E5B6" },
      { name: "Sand", code: "17-03", hex: "#BC7A58" },
      { name: "Harmattan", code: "17-08", hex: "#71787B" },
    ],
  },
];

const SLIDE_INTERVAL_MS = 6000;

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function useSlideshow(isDesktopTarget) {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const mq =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(min-width: 1024px)")
        : null;

    let timer = null;
    const syncTimer = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      const isTargetViewport = mq ? mq.matches === isDesktopTarget : true;
      if (isTargetViewport) {
        timer = setInterval(() => {
          setActiveSlide((prev) => (prev + 1) % ARCHITECTURAL_SLIDES.length);
        }, SLIDE_INTERVAL_MS);
      }
    };

    syncTimer();
    mq?.addEventListener?.("change", syncTimer);
    return () => {
      if (timer) clearInterval(timer);
      mq?.removeEventListener?.("change", syncTimer);
    };
  }, [isDesktopTarget]);

  return [activeSlide, setActiveSlide];
}

function SlideshowImages({ activeSlide }) {
  return ARCHITECTURAL_SLIDES.map((slide, idx) => {
    const isActive = idx === activeSlide;
    return (
      <img
        key={slide.location}
        src={slide.src}
        alt={slide.alt}
        loading="eager"
        decoding="async"
        draggable={false}
        data-slide-active={isActive ? "true" : "false"}
        className={`absolute inset-0 w-full h-full object-cover select-none transform-gpu will-change-[opacity] transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${
          isActive ? "opacity-100" : "opacity-0"
        }`}
      />
    );
  });
}

function MobileHeaderBanner() {
  const [activeSlide] = useSlideshow(false);
  const currentSlide = ARCHITECTURAL_SLIDES[activeSlide];

  return (
    <div
      data-testid="mobile-auth-banner"
      className="lg:hidden mx-5 flex-1 min-h-[180px] rounded-2xl overflow-hidden relative border border-border/80 bg-secondary-light isolate"
    >
      <SlideshowImages activeSlide={activeSlide} />

      <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-white/92 backdrop-blur-md border border-white shadow-sm">
        {currentSlide.swatches.map((swatch) => (
          <div key={swatch.code} className="flex flex-col items-center">
            <span
              className="w-6 h-5 rounded-md border border-black/10"
              style={{ backgroundColor: swatch.hex }}
            />
            <span className="font-num text-[8.5px] font-bold text-text mt-0.5 leading-none">
              {swatch.code}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DesktopShowcasePanel() {
  const [activeSlide, setActiveSlide] = useSlideshow(true);
  const currentSlide = ARCHITECTURAL_SLIDES[activeSlide];

  return (
    <div
      data-testid="desktop-slideshow-panel"
      className="hidden lg:flex lg:col-span-7 h-full min-h-0 p-3.5 xl:p-4 bg-white"
    >
      <div className="relative w-full h-full rounded-[26px] overflow-hidden border border-border/70 bg-secondary-light isolate">
        <SlideshowImages activeSlide={activeSlide} />

        <div
          data-testid="desktop-palette-card"
          className="absolute bottom-6 left-6 max-w-[330px] rounded-2xl bg-white/92 backdrop-blur-xl border border-white/90 p-4 shadow-[0_14px_38px_rgba(23,22,21,0.14)]"
        >
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="font-num text-[9.5px] font-bold tracking-[0.1em] uppercase text-text-muted">
              {currentSlide.collection}
            </span>
            <div
              className="flex items-center gap-1.5"
              role="tablist"
              aria-label="Room palette showcase"
            >
              {ARCHITECTURAL_SLIDES.map((slide, idx) => (
                <button
                  key={slide.location}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeSlide}
                  aria-label={`Show ${slide.location}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-300 cursor-pointer ${
                    idx === activeSlide
                      ? "w-5 bg-text"
                      : "w-1.5 bg-text/25 hover:bg-text/50"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {currentSlide.swatches.map((swatch) => (
              <div
                key={swatch.code}
                className="rounded-xl bg-white p-1.5 border border-border/80"
              >
                <div
                  className="h-12 rounded-lg border border-black/[0.08]"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="pt-1.5 px-0.5">
                  <div className="font-display text-[11px] font-bold tracking-normal text-text truncate">
                    {swatch.name}
                  </div>
                  <div className="font-num text-[10px] font-semibold text-text-muted">
                    {swatch.code}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Auth() {
  const navigate = useNavigate();
  const { user, loading, signInWithProvider } = useAuth();
  const { resetQuiz } = useQuiz();

  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!loading && user) {
      navigate("/saved", { replace: true });
    }
  }, [user, loading, navigate]);

  const handleGoogleOAuth = async () => {
    setErrorMsg("");
    setSubmitting(true);
    try {
      await signInWithProvider("google", marketingOptIn ? { marketingOptIn: true } : {});
    } catch (err) {
      setErrorMsg(err?.message || "Could not start Google sign-in. Please try again.");
      setSubmitting(false);
    }
  };

  const handleContinueAsGuest = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <div
      data-testid="auth-screen"
      className="h-full flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 bg-white overflow-hidden"
    >
      {/* LEFT / MOBILE COLUMN: Crisp Minimal White Auth Stage */}
      <div className="flex-1 min-h-0 flex flex-col lg:col-span-5 bg-white overflow-y-auto scrollbar-none">
        {/* Top Row: BrandLockup + Mobile Skip Pill */}
        <header
          data-testid="auth-brand-anchor"
          className="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-8 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-7 pb-3 lg:pb-0"
        >
          <div className="-ml-1">
            <BrandLockup onClick={() => navigate("/")} />
          </div>

          <button
            type="button"
            onClick={handleContinueAsGuest}
            className="lg:hidden inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-border bg-white hover:bg-bg font-display text-xs font-semibold tracking-normal text-text transition-colors cursor-pointer"
          >
            <span>Skip</span>
            <ArrowRight size={13} />
          </button>
        </header>

        {/* Mobile-Only Clean Unobstructed Daylight Room Banner */}
        <MobileHeaderBanner />

        {/* Form Container — anchored firmly at bottom on mobile, vertically centered on desktop */}
        <div className="shrink-0 lg:flex-1 flex flex-col justify-end lg:justify-center px-5 sm:px-8 lg:px-12 xl:px-16 pt-6 sm:pt-7 lg:py-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div data-testid="auth-sheet" className="w-full max-w-[390px] mx-auto">
            <div data-testid="auth-hero-header" className="mb-6">
              <h1 className="font-display text-[26px] sm:text-[30px] font-extrabold text-text leading-[1.12] tracking-[-0.03em]">
                Sign in to ColorMatch
              </h1>
              <p className="font-body text-[14px] sm:text-[14.5px] text-text-muted mt-1.5 leading-relaxed">
                Save your Nigerian paint codes and walk-in mixing slips across devices.
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-body flex items-start gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Primary Google Sign-In CTA */}
            <button
              type="button"
              onClick={handleGoogleOAuth}
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-text hover:bg-primary text-white font-display text-[14px] font-semibold tracking-normal flex items-center justify-center gap-2.5 transition-colors active:scale-[0.99] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2 shadow-sm"
            >
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                <GoogleIcon />
              </span>
              <span>{submitting ? "Redirecting to Google..." : "Continue with Google"}</span>
            </button>

            <label className="mt-4 flex items-start gap-2.5 cursor-pointer select-none">
              <input
                data-testid="auth-announcements-checkbox"
                type="checkbox"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-border bg-white accent-primary cursor-pointer shrink-0"
              />
              <span className="font-body text-xs text-text-muted leading-snug">
                Email me new Nigerian paint charts &amp; studio tips (optional)
              </span>
            </label>

            {/* Secondary Guest & Catalog Links */}
            <div className="mt-6 pt-4 border-t border-border/80 flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={handleContinueAsGuest}
                className="inline-flex items-center gap-1 font-display text-xs font-semibold tracking-normal text-text-muted hover:text-text transition-colors cursor-pointer"
              >
                <span>Continue as guest</span>
                <ArrowRight size={12} />
              </button>
              <span className="text-border text-xs" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => navigate("/catalog")}
                className="font-display text-xs font-semibold tracking-normal text-primary hover:text-primary-hover transition-colors cursor-pointer"
              >
                Browse 70-shade chart
              </button>
            </div>

            {/* Terms & Privacy */}
            <div className="mt-4 text-center">
              <p className="font-body text-[11.5px] text-text-muted leading-relaxed">
                By continuing, you agree to our{" "}
                <Link
                  to="/terms"
                  className="text-text hover:text-primary underline underline-offset-2 transition-colors"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  to="/privacy"
                  className="text-text hover:text-primary underline underline-offset-2 transition-colors"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN (DESKTOP ONLY): Crisp Inset Bright Multi-Hue Showcase + Frosted Palette Card */}
      <DesktopShowcasePanel />
    </div>
  );
}
