import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Mail,
  Lock,
  User,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  LifeBuoy,
  RefreshCw,
} from "lucide-react";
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
const STEP_TRANSITION_MS = 150;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isInvalidCredentialsError(err) {
  const code = String(err?.code || "").toLowerCase();
  const msg = String(err?.message || "").toLowerCase();
  return (
    code === "invalid_credentials" ||
    msg.includes("invalid login credentials") ||
    msg.includes("invalid_credentials")
  );
}

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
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

function EmailChip({ email, onChangeEmail }) {
  const initial = (email.trim()[0] || "?").toUpperCase();
  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-bg border border-border mb-4">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-7 h-7 rounded-full bg-secondary text-white font-num text-xs font-bold flex items-center justify-center shrink-0">
          {initial}
        </span>
        <span className="font-body text-xs sm:text-[13px] text-text font-medium truncate">
          {email}
        </span>
      </div>
      <button
        type="button"
        onClick={onChangeEmail}
        className="font-display text-xs font-semibold tracking-normal text-primary hover:text-primary-hover px-2 py-1 rounded-lg hover:bg-primary-soft/60 transition-colors shrink-0 cursor-pointer"
      >
        Change
      </button>
    </div>
  );
}

function HiddenUsernameField({ email }) {
  return (
    <input
      type="email"
      name="username"
      autoComplete="username"
      value={email}
      readOnly
      tabIndex={-1}
      aria-hidden="true"
      className="sr-only"
    />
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
      className="lg:hidden mx-5 h-[138px] sm:h-[164px] rounded-2xl overflow-hidden relative border border-border/80 bg-secondary-light shrink-0 isolate"
    >
      <SlideshowImages activeSlide={activeSlide} />

      {/* Tiny crisp frosted-white 3-chip badge in corner — zero text over image */}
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

        {/* Subtle bottom-left frosted white Palette Card (no heavy dark gradient wash) */}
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
  const {
    user,
    loading,
    signIn,
    signUp,
    checkEmailStatus,
    sendRecoveryCode,
    verifyRecoveryCode,
    updatePassword,
    signInWithProvider,
    signOut,
  } = useAuth();
  const { resetQuiz } = useQuiz();

  // State machine: 'email' | 'password' | 'create' | 'reset' | 'help'
  const [step, setStep] = useState("email");
  const [fading, setFading] = useState(false);

  // Shared & per-step form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Feedback & branching states
  const [submitting, setSubmitting] = useState(false);
  const [resendingCode, setResendingCode] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [oauthOnly, setOauthOnly] = useState(false);
  const [wrongPassword, setWrongPassword] = useState(false);
  const [showCreateFallback, setShowCreateFallback] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [legalNote, setLegalNote] = useState("");

  // Track temporary recovery session opened by verifyOtp so we clean it up safely
  const recoveryOpenRef = useRef(false);
  const transitionTimerRef = useRef(null);

  const closeRecoverySessionIfOpen = () => {
    if (recoveryOpenRef.current) {
      recoveryOpenRef.current = false;
      setOtpVerified(false);
      signOut().catch(() => {});
    }
  };

  // Redirect already-authenticated users unless a temporary recovery session is active
  useEffect(() => {
    if (!loading && user && !recoveryOpenRef.current && step !== "reset") {
      navigate("/saved", { replace: true });
    }
  }, [user, loading, navigate, step]);

  // Ensure temporary recovery session is signed out if user leaves/unmounts before saving
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
      if (recoveryOpenRef.current) {
        recoveryOpenRef.current = false;
        signOut().catch(() => {});
      }
    };
  }, [signOut]);

  const transitionTo = (nextStep, beforeSwap) => {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (reducedMotion) {
      if (beforeSwap) beforeSwap();
      setStep(nextStep);
      setFading(false);
      return;
    }

    setFading(true);
    transitionTimerRef.current = setTimeout(() => {
      if (beforeSwap) beforeSwap();
      setStep(nextStep);
      requestAnimationFrame(() => setFading(false));
    }, STEP_TRANSITION_MS);
  };

  const resetFeedback = () => {
    setErrorMsg("");
    setStatusMsg("");
    setOauthOnly(false);
    setWrongPassword(false);
    setShowCreateFallback(false);
    setLegalNote("");
  };

  const handleChangeEmail = () => {
    closeRecoverySessionIfOpen();
    transitionTo("email", () => {
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setOtpCode("");
      setShowPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      resetFeedback();
    });
  };

  const handleGoogleOAuth = async () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      await signInWithProvider("google", { marketingOptIn });
    } catch (err) {
      setErrorMsg(err?.message || "Could not start Google sign-in.");
    }
  };

  // STEP 1: Email submit (client-side validation only — no backend call yet)
  const handleEmailSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    setEmail(trimmed);
    transitionTo("password", () => {
      resetFeedback();
      setPassword("");
      setShowPassword(false);
    });
  };

  // STEP 2: Password submit (core branching logic)
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (oauthOnly) {
      await handleGoogleOAuth();
      return;
    }

    setErrorMsg("");
    setStatusMsg("");
    setWrongPassword(false);
    setShowCreateFallback(false);

    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      await signIn({ email, password });
      navigate("/saved", { replace: true });
    } catch (err) {
      if (!isInvalidCredentialsError(err)) {
        setErrorMsg(
          err?.message || "Unable to sign in right now. Please try again."
        );
        return;
      }

      // Backend returned invalid_credentials — disambiguate via auth_email_status RPC
      const status = await checkEmailStatus(email);

      if (status === "none") {
        transitionTo("create", () => {
          resetFeedback();
          setFullName("");
        });
      } else if (status === "oauth") {
        setOauthOnly(true);
        setStatusMsg("This email signs in with Google.");
      } else if (status === "password") {
        setWrongPassword(true);
        setErrorMsg("Wrong password.");
      } else {
        setWrongPassword(true);
        setShowCreateFallback(true);
        setErrorMsg("Wrong password.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Triggered from "Forgot password?" on password step
  const handleStartReset = async () => {
    setErrorMsg("");
    setStatusMsg("");
    setSubmitting(true);
    try {
      await sendRecoveryCode(email);
      transitionTo("reset", () => {
        resetFeedback();
        setPassword("");
        setOtpCode("");
        setNewPassword("");
        setConfirmPassword("");
        setOtpVerified(false);
        setStatusMsg(
          `We sent a code to ${email}. Enter it below to set a new password.`
        );
      });
    } catch (err) {
      setErrorMsg(
        err?.message || "Could not send a reset code right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // STEP 3: Create account submit
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");

    if (!fullName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await signUp({
        email,
        password,
        fullName: fullName.trim(),
        marketingOptIn,
      });
      if (res?.session) {
        navigate("/saved", { replace: true });
      } else {
        setStatusMsg(`Check ${email} for a link to confirm your account.`);
      }
    } catch (err) {
      setErrorMsg(
        err?.message || "Could not create your account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // STEP 4: OTP Password Reset submit with recoveryOpenRef session safety
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!recoveryOpenRef.current && !otpCode.trim()) {
      setErrorMsg("Enter the verification code sent to your email.");
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      if (!recoveryOpenRef.current) {
        await verifyRecoveryCode({ email, token: otpCode.trim() });
        recoveryOpenRef.current = true;
        setOtpVerified(true);
      }

      await updatePassword(newPassword);

      recoveryOpenRef.current = false;
      setOtpVerified(false);
      await signOut();

      transitionTo("password", () => {
        resetFeedback();
        setPassword("");
        setOtpCode("");
        setNewPassword("");
        setConfirmPassword("");
        setStatusMsg("Password changed. Sign in with your new password.");
      });
    } catch (err) {
      setErrorMsg(
        err?.message ||
          "Could not update password. Please check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    setErrorMsg("");
    setResendingCode(true);
    try {
      closeRecoverySessionIfOpen();
      await sendRecoveryCode(email);
      setOtpCode("");
      setStatusMsg(`We sent a fresh code to ${email}.`);
    } catch (err) {
      setErrorMsg(err?.message || "Could not resend code. Please try again.");
    } finally {
      setResendingCode(false);
    }
  };

  const handleBackToPassword = () => {
    closeRecoverySessionIfOpen();
    transitionTo("password", () => {
      resetFeedback();
      setOtpCode("");
      setNewPassword("");
      setConfirmPassword("");
    });
  };

  const handleContinueAsGuest = () => {
    closeRecoverySessionIfOpen();
    resetQuiz();
    navigate("/step1-room");
  };

  const passwordStrength =
    password.length >= 10
      ? { label: "Strong", color: "text-secondary" }
      : password.length >= 6
      ? { label: "Good", color: "text-primary" }
      : password.length > 0
      ? { label: "Short", color: "text-red-600" }
      : null;

  const stepMeta = {
    email: {
      title: "Sign in to ColorMatch",
      subtitle: "Sync your room palettes and walk-in paint slips across devices.",
    },
    password: {
      title: "Enter your password",
      subtitle: "Sign in to open your saved palettes and paint slips.",
    },
    create: {
      title: "Create your account",
      subtitle: "Save every match and room preview to your personal studio.",
    },
    reset: {
      title: "Reset your password",
      subtitle: "Enter the code from your inbox and choose a new password.",
    },
    help: {
      title: "Can’t access your email?",
      subtitle: "Here’s how to get back into your ColorMatch NG studio.",
    },
  }[step];

  const supportMailto = `mailto:support@colormatch.ng?subject=${encodeURIComponent(
    "ColorMatch NG — Account Recovery Help"
  )}&body=${encodeURIComponent(
    `Hi ColorMatch NG Support,\n\nI can no longer access the email address on my account (${email}). Please help me recover access.\n`
  )}`;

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

        {/* Form Container — natural height on mobile (no huge empty void), vertically centered on desktop */}
        <div className="flex-1 flex flex-col justify-start lg:justify-center px-5 sm:px-8 lg:px-12 xl:px-16 pt-5 sm:pt-7 lg:py-8 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
          <div
            data-testid="auth-sheet"
            className={`w-full max-w-[390px] mx-auto transition-[opacity,transform] duration-150 motion-reduce:transition-none ${
              fading ? "opacity-0 translate-y-1" : "opacity-100 translate-y-0"
            }`}
          >
            {/* Clean Title & 1-Line Subtitle */}
            <div data-testid="auth-hero-header" className="mb-5 sm:mb-6">
              <h1 className="font-display text-[26px] sm:text-[30px] font-extrabold text-text leading-[1.12] tracking-[-0.03em]">
                {stepMeta.title}
              </h1>
              <p className="font-body text-[14px] sm:text-[14.5px] text-text-muted mt-1.5 leading-relaxed">
                {stepMeta.subtitle}
              </p>
            </div>

            {/* STEP 1: EMAIL */}
            {step === "email" && (
              <div>
                <button
                  type="button"
                  onClick={handleGoogleOAuth}
                  className="w-full h-11 sm:h-12 rounded-xl bg-white hover:bg-bg border border-border text-text font-display text-[14px] font-semibold tracking-normal flex items-center justify-center gap-2.5 transition-colors active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/55"
                >
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </button>

                <div className="flex items-center gap-3 my-4 sm:my-5">
                  <div className="flex-1 h-px bg-border" />
                  <span className="font-body text-xs text-text-soft">or</span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                {errorMsg && (
                  <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-body flex items-start gap-2">
                    <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-500" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleEmailSubmit} noValidate className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="auth-email-input"
                      className="block font-display text-xs font-semibold tracking-normal text-text mb-1.5"
                    >
                      Email address
                    </label>
                    <div className="flex items-center gap-2.5 h-11 sm:h-12 px-3.5 rounded-xl bg-bg border border-border focus-within:border-text focus-within:bg-white focus-within:ring-2 focus-within:ring-text/10 transition-all">
                      <Mail size={16} className="text-text-muted shrink-0" />
                      <input
                        id="auth-email-input"
                        type="email"
                        name="email"
                        autoComplete="email"
                        autoFocus
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMsg) setErrorMsg("");
                        }}
                        placeholder="you@example.com"
                        className="w-full bg-transparent text-text text-[16px] sm:text-sm font-body placeholder:text-text-soft focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-11 sm:h-12 rounded-xl bg-text hover:bg-primary text-white font-display text-[14px] font-semibold tracking-normal flex items-center justify-center gap-2 active:scale-[0.99] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2"
                  >
                    <span>Continue</span>
                    <ArrowRight size={15} />
                  </button>
                </form>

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
              </div>
            )}

            {/* STEP 2: PASSWORD */}
            {step === "password" && (
              <div>
                <EmailChip email={email} onChangeEmail={handleChangeEmail} />

                {statusMsg && (
                  <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-secondary-light border border-secondary/20 text-secondary text-xs font-body flex items-start gap-2">
                    <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-secondary" />
                    <span>{statusMsg}</span>
                  </div>
                )}

                {errorMsg && (
                  <div className="mb-4 px-3.5 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-body space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-500" />
                        <span>{errorMsg}</span>
                      </div>
                      {wrongPassword && (
                        <button
                          type="button"
                          onClick={handleStartReset}
                          disabled={submitting}
                          className="font-display font-semibold tracking-normal text-primary hover:text-primary-hover underline underline-offset-2 shrink-0 cursor-pointer disabled:opacity-50"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    {showCreateFallback && (
                      <div className="pl-5 pt-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            transitionTo("create", () => {
                              resetFeedback();
                              setFullName("");
                            })
                          }
                          className="font-display text-[11.5px] font-semibold tracking-normal text-text hover:text-primary underline underline-offset-2 cursor-pointer"
                        >
                          New here? Create an account
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <HiddenUsernameField email={email} />

                  {!oauthOnly && (
                    <div>
                      <label
                        htmlFor="auth-current-password"
                        className="block font-display text-xs font-semibold tracking-normal text-text mb-1.5"
                      >
                        Password
                      </label>
                      <div className="flex items-center justify-between gap-3 h-11 sm:h-12 px-3.5 rounded-xl bg-bg border border-border focus-within:border-text focus-within:bg-white focus-within:ring-2 focus-within:ring-text/10 transition-all">
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <Lock size={16} className="text-text-muted shrink-0" />
                          <input
                            id="auth-current-password"
                            type={showPassword ? "text" : "password"}
                            name="password"
                            autoComplete="current-password"
                            autoFocus
                            required
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (errorMsg) setErrorMsg("");
                              if (wrongPassword) setWrongPassword(false);
                              if (showCreateFallback) setShowCreateFallback(false);
                            }}
                            placeholder="Enter your password"
                            className="w-full bg-transparent text-text text-[16px] sm:text-sm font-body placeholder:text-text-soft focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="text-text-muted hover:text-text transition-colors cursor-pointer shrink-0"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  )}

                  {oauthOnly ? (
                    <button
                      type="button"
                      onClick={handleGoogleOAuth}
                      className="w-full h-11 sm:h-12 rounded-xl bg-white hover:bg-bg border border-border text-text font-display text-sm font-semibold tracking-normal flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <GoogleIcon />
                      <span>Continue with Google</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-11 sm:h-12 rounded-xl bg-text hover:bg-primary text-white font-display text-sm font-semibold tracking-normal flex items-center justify-center gap-2 active:scale-[0.99] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <span>{submitting ? "Checking..." : "Continue"}</span>
                      <ArrowRight size={15} />
                    </button>
                  )}
                </form>

                <div className="mt-5 pt-4 border-t border-border/80 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() =>
                      transitionTo("help", () => {
                        resetFeedback();
                      })
                    }
                    className="font-body text-xs text-text-muted hover:text-text transition-colors cursor-pointer"
                  >
                    Can’t access this email?
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: CREATE ACCOUNT */}
            {step === "create" && (
              <div>
                <EmailChip email={email} onChangeEmail={handleChangeEmail} />

                {statusMsg && (
                  <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-secondary-light border border-secondary/20 text-secondary text-xs font-body flex items-start gap-2">
                    <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-secondary" />
                    <span>{statusMsg}</span>
                  </div>
                )}

                {errorMsg && (
                  <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-body flex items-start gap-2">
                    <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-500" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleCreateSubmit} className="space-y-3.5">
                  <HiddenUsernameField email={email} />

                  <div>
                    <label
                      htmlFor="auth-full-name"
                      className="block font-display text-xs font-semibold tracking-normal text-text mb-1.5"
                    >
                      Full name
                    </label>
                    <div className="flex items-center gap-2.5 h-11 sm:h-12 px-3.5 rounded-xl bg-bg border border-border focus-within:border-text focus-within:bg-white focus-within:ring-2 focus-within:ring-text/10 transition-all">
                      <User size={16} className="text-text-muted shrink-0" />
                      <input
                        id="auth-full-name"
                        type="text"
                        name="name"
                        autoComplete="name"
                        autoFocus
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Ayodeji Ogunleye"
                        className="w-full bg-transparent text-text text-[16px] sm:text-sm font-body placeholder:text-text-soft focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-new-password"
                      className="block font-display text-xs font-semibold tracking-normal text-text mb-1.5"
                    >
                      Password
                    </label>
                    <div className="flex items-center justify-between gap-3 h-11 sm:h-12 px-3.5 rounded-xl bg-bg border border-border focus-within:border-text focus-within:bg-white focus-within:ring-2 focus-within:ring-text/10 transition-all">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <Lock size={16} className="text-text-muted shrink-0" />
                        <input
                          id="auth-new-password"
                          type={showPassword ? "text" : "password"}
                          name="new-password"
                          autoComplete="new-password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Create password (min. 6 characters)"
                          className="w-full bg-transparent text-text text-[16px] sm:text-sm font-body placeholder:text-text-soft focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {passwordStrength && (
                          <span
                            className={`font-num text-[10px] font-bold ${passwordStrength.color}`}
                          >
                            {passwordStrength.label}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          className="text-text-muted hover:text-text transition-colors cursor-pointer"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 pt-0.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={marketingOptIn}
                      onChange={(e) => setMarketingOptIn(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-border bg-white accent-primary cursor-pointer shrink-0"
                    />
                    <span className="font-body text-xs text-text-muted leading-snug">
                      Email me seasonal Nigerian paint trends &amp; studio tips (optional)
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-11 sm:h-12 rounded-xl bg-text hover:bg-primary text-white font-display text-sm font-semibold tracking-normal flex items-center justify-center gap-2 active:scale-[0.99] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <span>{submitting ? "Creating account..." : "Create account"}</span>
                    <ArrowRight size={15} />
                  </button>
                </form>

                <div className="mt-4 pt-3.5 border-t border-border/80 text-center space-y-2">
                  <p className="font-body text-[11.5px] text-text-muted leading-relaxed">
                    By creating an account, you agree to our{" "}
                    <button
                      type="button"
                      onClick={() =>
                        setLegalNote(legalNote === "terms" ? "" : "terms")
                      }
                      className="text-text hover:text-primary underline underline-offset-2 cursor-pointer"
                    >
                      Terms
                    </button>{" "}
                    and{" "}
                    <button
                      type="button"
                      onClick={() =>
                        setLegalNote(legalNote === "privacy" ? "" : "privacy")
                      }
                      className="text-text hover:text-primary underline underline-offset-2 cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                    .
                  </p>
                  {legalNote && (
                    <p className="font-body text-[11.5px] text-text-muted bg-bg border border-border rounded-xl px-3.5 py-2.5 text-left leading-relaxed">
                      {legalNote === "terms"
                        ? "ColorMatch NG provides AI-assisted Nigerian paint shade guidance. Always test a sample pot in your room’s natural light before full-wall application."
                        : "We store only your profile name, email, and saved paint palettes securely to sync across your devices. We never sell your data."}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* STEP 4: RESET PASSWORD (OTP Code) */}
            {step === "reset" && (
              <div>
                <EmailChip email={email} onChangeEmail={handleChangeEmail} />

                {statusMsg && (
                  <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-secondary-light border border-secondary/20 text-secondary text-xs font-body flex items-start gap-2">
                    <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-secondary" />
                    <span>{statusMsg}</span>
                  </div>
                )}

                {errorMsg && (
                  <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-body flex items-start gap-2">
                    <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-500" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleResetSubmit} className="space-y-3.5">
                  <HiddenUsernameField email={email} />

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="auth-otp-code"
                        className="font-display text-xs font-semibold tracking-normal text-text"
                      >
                        Code from your email
                      </label>
                      {otpVerified && (
                        <span className="font-num text-[10px] font-bold text-secondary">
                          Code verified
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5 h-11 sm:h-12 px-3.5 rounded-xl bg-bg border border-border focus-within:border-text focus-within:bg-white focus-within:ring-2 focus-within:ring-text/10 transition-all">
                      <KeyRound size={16} className="text-primary shrink-0" />
                      <input
                        id="auth-otp-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        autoFocus
                        required
                        disabled={otpVerified}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\s+/g, ""))}
                        placeholder="6-digit code"
                        className="w-full bg-transparent text-text text-[16px] sm:text-sm font-num tracking-[0.18em] placeholder:tracking-normal placeholder:font-body placeholder:text-text-soft focus:outline-none disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-reset-new-password"
                      className="block font-display text-xs font-semibold tracking-normal text-text mb-1.5"
                    >
                      New password
                    </label>
                    <div className="flex items-center justify-between gap-3 h-11 sm:h-12 px-3.5 rounded-xl bg-bg border border-border focus-within:border-text focus-within:bg-white focus-within:ring-2 focus-within:ring-text/10 transition-all">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <Lock size={16} className="text-text-muted shrink-0" />
                        <input
                          id="auth-reset-new-password"
                          type={showNewPassword ? "text" : "password"}
                          autoComplete="new-password"
                          required
                          minLength={6}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="New password (min. 6 characters)"
                          className="w-full bg-transparent text-text text-[16px] sm:text-sm font-body placeholder:text-text-soft focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((s) => !s)}
                        aria-label={
                          showNewPassword ? "Hide new password" : "Show new password"
                        }
                        className="text-text-muted hover:text-text transition-colors cursor-pointer shrink-0"
                      >
                        {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-reset-confirm-password"
                      className="block font-display text-xs font-semibold tracking-normal text-text mb-1.5"
                    >
                      Confirm new password
                    </label>
                    <div className="flex items-center justify-between gap-3 h-11 sm:h-12 px-3.5 rounded-xl bg-bg border border-border focus-within:border-text focus-within:bg-white focus-within:ring-2 focus-within:ring-text/10 transition-all">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <Lock size={16} className="text-text-muted shrink-0" />
                        <input
                          id="auth-reset-confirm-password"
                          type={showConfirmPassword ? "text" : "password"}
                          autoComplete="new-password"
                          required
                          minLength={6}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter new password"
                          className="w-full bg-transparent text-text text-[16px] sm:text-sm font-body placeholder:text-text-soft focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((s) => !s)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        className="text-text-muted hover:text-text transition-colors cursor-pointer shrink-0"
                      >
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-11 sm:h-12 rounded-xl bg-text hover:bg-primary text-white font-display text-sm font-semibold tracking-normal flex items-center justify-center gap-2 active:scale-[0.99] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <span>{submitting ? "Saving..." : "Save password"}</span>
                    <ArrowRight size={15} />
                  </button>
                </form>

                <div className="mt-5 pt-4 border-t border-border/80 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resendingCode}
                    className="inline-flex items-center gap-1.5 font-display text-xs font-semibold tracking-normal text-primary hover:text-primary-hover transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      size={12}
                      className={resendingCode ? "animate-spin" : ""}
                    />
                    <span>{resendingCode ? "Sending..." : "Resend code"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBackToPassword}
                    className="font-display text-xs font-semibold tracking-normal text-text-muted hover:text-text transition-colors cursor-pointer"
                  >
                    Back to sign in
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: HELP */}
            {step === "help" && (
              <div className="space-y-3.5">
                <EmailChip email={email} onChangeEmail={handleChangeEmail} />

                <div className="p-4 rounded-2xl bg-bg border border-border space-y-3">
                  <div className="flex items-start gap-3">
                    <Lock size={15} className="text-secondary shrink-0 mt-0.5" />
                    <div>
                      <h2 className="font-display text-sm font-bold tracking-normal text-text leading-snug">
                        Still know your password?
                      </h2>
                      <p className="font-body text-xs text-text-muted mt-1 leading-relaxed">
                        You can still sign in with your current password, then
                        update your email address from your Profile settings.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleBackToPassword}
                    className="w-full h-10 rounded-xl bg-white hover:bg-surface-alt border border-border text-text font-display text-xs font-semibold tracking-normal transition-colors cursor-pointer"
                  >
                    Back to sign in
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-bg border border-border space-y-3">
                  <div className="flex items-start gap-3">
                    <LifeBuoy size={15} className="text-primary shrink-0 mt-0.5" />
                    <div>
                      <h2 className="font-display text-sm font-bold tracking-normal text-text leading-snug">
                        Forgot your password too?
                      </h2>
                      <p className="font-body text-xs text-text-muted mt-1 leading-relaxed">
                        Reach out to our team and we’ll verify your account
                        manually so you don’t lose your saved palettes.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={supportMailto}
                      className="h-10 rounded-xl bg-text hover:bg-primary text-white font-display text-xs font-semibold tracking-normal inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Mail size={13} />
                      <span>Email support</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => navigate("/chat")}
                      className="h-10 rounded-xl bg-white hover:bg-surface-alt border border-border text-text font-display text-xs font-semibold tracking-normal inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <MessageCircle size={13} />
                      <span>Live chat</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN (DESKTOP ONLY): Crisp Inset Bright Multi-Hue Showcase + Frosted Palette Card */}
      <DesktopShowcasePanel />
    </div>
  );
}
