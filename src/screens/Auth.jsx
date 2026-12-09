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
import slideArchway from "../assets/atelier-auth-backdrop.jpg";
import slideLivingLounge from "../assets/auth-slide-living-lounge.jpg";
import slideCourtyard from "../assets/auth-slide-courtyard-villa.jpg";
import slideStaircase from "../assets/auth-slide-staircase-gallery.jpg";
import slideCoastalLiving from "../assets/nigerian-living-room.jpg";
import slideExteriorFacade from "../assets/nigerian-exterior.jpg";

const ARCHITECTURAL_SLIDES = [
  {
    src: slideArchway,
    alt: "Lagos architectural terracotta plaster archway",
    location: "Victoria Island, Lagos",
    palette: "Warm Terracotta · Honed Travertine",
    swatches: ["#B24A03", "#D8C8B4", "#1E4D3B"],
  },
  {
    src: slideLivingLounge,
    alt: "Ikoyi luxury living lounge with cream limewash and deep forest green alcove",
    location: "Ikoyi, Lagos",
    palette: "Warm Cream · Deep Forest Alcove",
    swatches: ["#EFE5D4", "#1A3327", "#7A5236"],
  },
  {
    src: slideCourtyard,
    alt: "Abuja sunlit architectural courtyard with sand-beige Texcoat and iroko timber",
    location: "Maitama, Abuja",
    palette: "Sandstone Texcoat · Slatted Iroko",
    swatches: ["#D9C09D", "#9B5628", "#476246"],
  },
  {
    src: slideStaircase,
    alt: "Sculptural curved ochre plaster staircase atrium with brushed brass handrail",
    location: "Banana Island, Lagos",
    palette: "Ochre Clay Plaster · Brushed Brass",
    swatches: ["#C57D4E", "#8B4E2A", "#C4A366"],
  },
  {
    src: slideCoastalLiving,
    alt: "Lekki coastal double-height living room with sky blue feature wall",
    location: "Lekki Phase 1, Lagos",
    palette: "Coastal Sky Blue · Soft Ivory",
    swatches: ["#7499B2", "#F4EFE4", "#B89A78"],
  },
  {
    src: slideExteriorFacade,
    alt: "Contemporary Nigerian exterior residence in burnt terracotta and warm sand",
    location: "Guzape, Abuja",
    palette: "Burnt Sienna · Warm Sand Texcoat",
    swatches: ["#B56235", "#E8DEC8", "#5A5A56"],
  },
];

const SLIDE_INTERVAL_MS = 5500;
const STEP_TRANSITION_MS = 160;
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
    <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl bg-white/8 border border-white/14 mb-5">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#D96518] to-[#9A3E02] text-white font-num text-xs font-extrabold flex items-center justify-center shrink-0 border border-white/20">
          {initial}
        </span>
        <span className="font-body text-xs sm:text-[13px] text-white/90 truncate">
          {email}
        </span>
      </div>
      <button
        type="button"
        onClick={onChangeEmail}
        className="font-heading text-xs font-semibold text-[#F2A66B] hover:text-white px-2.5 py-1 rounded-lg hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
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
        className={`absolute inset-0 w-full h-full object-cover select-none transform-gpu will-change-[opacity] transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${
          isActive ? "opacity-100" : "opacity-0"
        }`}
      />
    );
  });
}

function MobileSlideshowBackdrop() {
  const [activeSlide] = useSlideshow(false);

  return (
    <div
      data-testid="mobile-slideshow-backdrop"
      className="lg:hidden absolute inset-0 overflow-hidden pointer-events-none isolate transform-gpu [contain:layout_paint]"
      aria-hidden="true"
    >
      <SlideshowImages activeSlide={activeSlide} />

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(16,13,11,0.50) 0%, rgba(16,13,11,0.32) 28%, rgba(16,13,11,0.58) 56%, rgba(14,11,9,0.90) 100%)",
        }}
      />
    </div>
  );
}

function DesktopSlideshowPanel() {
  const [activeSlide, setActiveSlide] = useSlideshow(true);
  const currentSlide = ARCHITECTURAL_SLIDES[activeSlide];

  return (
    <div
      data-testid="desktop-slideshow-panel"
      className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative h-full min-h-0 bg-[#14110F] border-l border-white/10 overflow-hidden isolate"
    >
      {/* 6-Scene pure-opacity crossfade filling the entire right side straight */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none transform-gpu [contain:layout_paint]"
        aria-hidden="true"
      >
        <SlideshowImages activeSlide={activeSlide} />

        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(16,13,11,0.18) 0%, rgba(16,13,11,0.06) 45%, rgba(16,13,11,0.8) 100%)",
          }}
        />
      </div>

      {/* Top Floating Location + Swatch Proof Pill (strictly single-line fixed height) */}
      <div
        data-testid="desktop-slide-pill"
        className="absolute top-8 left-8 max-w-[calc(100%-4rem)] h-9 inline-flex items-center gap-2.5 pl-2.5 pr-4 rounded-full bg-[#14110F]/55 backdrop-blur-xl border border-white/22 shadow-xl transform-gpu"
      >
        <div className="flex items-center shrink-0">
          {currentSlide.swatches.map((hex, i) => (
            <span
              key={hex}
              className={`w-5 h-5 rounded-full border-[1.5px] border-white ${
                i > 0 ? "-ml-1.5" : ""
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
        <span className="font-num text-xs font-bold text-white/95 whitespace-nowrap truncate">
          {currentSlide.location} · <span className="text-[#F2A66B]">{currentSlide.palette}</span>
        </span>
      </div>

      {/* Bottom Editorial Quote Card + Interactive Slide Indicators */}
      <div className="absolute bottom-8 left-8 right-8 p-6 rounded-[24px] bg-[#14110F]/55 backdrop-blur-2xl border border-white/18 transform-gpu">
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-[#F2A66B]">
            THE EARTHEN DIGITAL ATELIER
          </p>
          <div className="flex items-center gap-2">
            <span className="font-num text-[11px] font-bold text-white/65">
              0{activeSlide + 1} / 0{ARCHITECTURAL_SLIDES.length}
            </span>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Architectural showcase scenes">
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
                      ? "w-6 bg-[#F29B56]"
                      : "w-1.5 bg-white/35 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
        <h2 className="font-title text-2xl xl:text-3xl font-black text-white leading-tight mb-2">
          Walk into any Nigerian paint shop with exact mixing codes.
        </h2>
        <p className="font-body text-sm text-white/75 max-w-lg leading-relaxed">
          Every color recommendation, ceiling pairing, and shopkeeper slip is stored to your personal studio — ready to revisit or share as an image anytime.
        </p>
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
        setErrorMsg(err?.message || "Unable to sign in right now. Please try again.");
        return;
      }

      // Backend returned invalid_credentials — disambiguate via auth_email_status RPC
      const status = await checkEmailStatus(email);

      if (status === "none") {
        // Unregistered email → advance to create step keeping typed email & password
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
        // RPC unavailable/failed → offer Forgot password? + fallback link to create account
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
        setStatusMsg(`We sent a code to ${email}. Enter it below to set a new password.`);
      });
    } catch (err) {
      setErrorMsg(err?.message || "Could not send a reset code right now. Please try again.");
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
      setErrorMsg(err?.message || "Could not create your account. Please try again.");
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
      // Only verify the single-use OTP if recovery session isn't already open
      if (!recoveryOpenRef.current) {
        await verifyRecoveryCode({ email, token: otpCode.trim() });
        recoveryOpenRef.current = true;
        setOtpVerified(true);
      }

      await updatePassword(newPassword);

      // Immediately close temporary recovery session so user signs in cleanly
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
      setErrorMsg(err?.message || "Could not update password. Please check your details and try again.");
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
      ? { label: "Strong", color: "text-[#5EC79A]" }
      : password.length >= 6
      ? { label: "Good", color: "text-[#F2A66B]" }
      : password.length > 0
      ? { label: "Short", color: "text-red-300" }
      : null;

  const stepMeta = {
    email: {
      eyebrow: "",
      titleBefore: "Step inside the",
      titleAccent: "Atelier.",
      subtitle:
        "Auto-save every AI paint recommendation, room breakdown & shopkeeper slip.",
    },
    password: {
      eyebrow: "SIGN IN",
      titleBefore: "Enter your",
      titleAccent: "password.",
      subtitle: "Sign in to unlock your saved palettes & studio mixing slips.",
    },
    create: {
      eyebrow: "FREE STUDIO ACCOUNT",
      titleBefore: "Create your",
      titleAccent: "Color Vault.",
      subtitle: "Finish setting up your personal ColorMatch NG studio.",
    },
    reset: {
      eyebrow: "PASSWORD RECOVERY",
      titleBefore: "Reset your",
      titleAccent: "password.",
      subtitle:
        "Enter the one-time code from your inbox and choose a new password.",
    },
    help: {
      eyebrow: "ACCOUNT RECOVERY",
      titleBefore: "Can’t access your",
      titleAccent: "email?",
      subtitle: "Here’s how to get back into your ColorMatch NG studio.",
    },
  }[step];

  const supportMailto = `mailto:support@colormatch.ng?subject=${encodeURIComponent(
    "ColorMatch NG — Account Recovery Help"
  )}&body=${encodeURIComponent(
    `Hi ColorMatch NG Support,\n\nI can no longer access the email address on my account (${email}). Please help me recover access.\n`
  )}`;

  return (
    <div className="relative isolate h-full flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 lg:grid-rows-1 bg-[#14110F] overflow-hidden">
      {/* MOBILE-ONLY FULL-BLEED 6-SCENE ARCHITECTURAL SLIDESHOW BACKDROP */}
      <MobileSlideshowBackdrop />

      {/* LEFT COLUMN: Spacious Progressive Email-First Auth (Zero Navbar) */}
      <div className="relative z-20 isolate transform-gpu flex-1 h-full min-h-0 flex flex-col lg:col-span-6 xl:col-span-5 lg:bg-[#14110F] overflow-hidden">
        {/* Subtle warm atelier glow on desktop left side */}
        <div
          className="hidden lg:block absolute -top-28 -left-28 w-96 h-96 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(217,101,24,0.16) 0%, transparent 70%)",
          }}
        />

        {/* Top-Left Corner Brand Mark (separate from the centered login block) */}
        <div
          data-testid="auth-brand-anchor"
          className="relative z-30 shrink-0 transform-gpu px-5 sm:px-8 lg:px-8 pt-5 sm:pt-7 lg:pt-8"
        >
          <BrandLockup light />
        </div>

        <div className="relative z-20 flex-1 min-h-0 overflow-y-auto scrollbar-none flex flex-col lg:justify-center px-0 lg:px-14 xl:px-18 pt-4 lg:py-8">
          <div className="w-full lg:max-w-[440px] lg:mx-auto flex-1 lg:flex-initial flex flex-col justify-between lg:justify-center">
            {/* Editorial Welcome Header — sits over the open slideshow hero on mobile */}
            <div
              data-testid="auth-hero-header"
              className="px-6 sm:px-8 lg:px-1 pt-4 sm:pt-6 lg:pt-0 pb-7 lg:pb-8 shrink-0 transform-gpu"
            >
              <div
                className={`transition-[opacity,transform] duration-150 motion-reduce:transition-none ${
                  fading ? "opacity-0 translate-y-1" : "opacity-100 translate-y-0"
                }`}
              >
                {stepMeta.eyebrow && (
                  <p className="font-button text-[10px] lg:text-[11px] font-bold tracking-[0.12em] uppercase text-[#F2A66B] mb-2.5">
                    {stepMeta.eyebrow}
                  </p>
                )}
                <h1 className="font-title text-[32px] sm:text-[36px] lg:text-[38px] font-black text-white leading-[1.06] tracking-tight [text-shadow:0_2px_16px_rgba(0,0,0,0.45)] lg:[text-shadow:none]">
                  {stepMeta.titleBefore}{" "}
                  <span className="font-brand text-[#F29B56]">{stepMeta.titleAccent}</span>
                </h1>
                <p className="font-body text-[13.5px] lg:text-[14.5px] text-white/85 lg:text-white/70 mt-3 leading-relaxed max-w-sm [text-shadow:0_1px_10px_rgba(0,0,0,0.4)] lg:[text-shadow:none]">
                  {stepMeta.subtitle}
                </p>
              </div>
            </div>

            {/* Mobile: Full-width curved-top bottom sheet (rounded-t-[36px]) | Desktop: Centered smoked glass card */}
            <div
              data-testid="auth-sheet"
              className="relative z-20 transform-gpu w-full flex-1 lg:flex-initial px-6 sm:px-8 pt-7 pb-[max(2rem,env(safe-area-inset-bottom))] lg:p-8 rounded-t-[36px] rounded-b-none lg:rounded-[30px] bg-gradient-to-b from-[#1B1613]/95 to-[#120F0D] lg:from-[#1C1713]/75 lg:to-[#100E0C]/90 border-t border-white/22 lg:border lg:border-white/18 shadow-[0_-18px_50px_rgba(0,0,0,0.52)] lg:shadow-[inset_0_1.5px_0_rgba(255,255,255,0.24),0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
            >
              <div
                className={`max-w-md mx-auto lg:max-w-none transition-[opacity,transform] duration-150 motion-reduce:transition-none ${
                  fading ? "opacity-0 translate-y-1" : "opacity-100 translate-y-0"
                }`}
              >
                {/* STEP 1: EMAIL */}
                {step === "email" && (
                  <div>
                    <p className="font-body text-[13px] text-white/65 mb-5 leading-relaxed">
                      Sign in or create an account with your email.
                    </p>

                    <button
                      type="button"
                      onClick={handleGoogleOAuth}
                      className="w-full h-12 rounded-[16px] bg-white/10 hover:bg-white/16 border border-white/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] text-white font-heading text-[14px] font-semibold flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] cursor-pointer"
                    >
                      <GoogleIcon />
                      <span>Continue with Google</span>
                    </button>

                    <label className="mt-3.5 flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        data-testid="auth-announcements-checkbox"
                        type="checkbox"
                        checked={marketingOptIn}
                        onChange={(e) => setMarketingOptIn(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-white/25 bg-white/10 accent-[#D96518] cursor-pointer shrink-0"
                      />
                      <span className="font-body text-xs text-white/65 leading-snug">
                        Send me ColorMatch NG announcements, new paint charts &amp; tips (optional)
                      </span>
                    </label>

                    <div className="flex items-center gap-3.5 my-5">
                      <div className="flex-1 h-px bg-white/14" />
                      <span className="font-button text-[10px] font-bold tracking-[0.12em] uppercase text-white/45">
                        or
                      </span>
                      <div className="flex-1 h-px bg-white/14" />
                    </div>

                    {errorMsg && (
                      <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-red-500/20 border border-red-400/35 text-red-100 text-xs font-body flex items-start gap-2">
                        <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-300" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <form onSubmit={handleEmailSubmit} noValidate className="space-y-4">
                      <div>
                        <label
                          htmlFor="auth-email-input"
                          className="block font-heading text-xs font-semibold text-white/75 mb-2 pl-1"
                        >
                          Email address
                        </label>
                        <div className="flex items-center gap-3 h-12 px-4 rounded-[16px] bg-white/8 border border-white/14 focus-within:border-[#E8843A] focus-within:bg-white/12 focus-within:ring-2 focus-within:ring-[#D4651A]/25 transition-all">
                          <Mail size={16} className="text-[#F29B56] shrink-0" />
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
                            className="w-full bg-transparent text-white text-[16px] sm:text-sm font-body placeholder:text-white/45 focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full h-12 rounded-full bg-gradient-to-br from-[#D96518] to-[#A94100] border border-white/25 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.34),0_12px_28px_rgba(217,101,24,0.38)] text-white font-button text-xs font-bold tracking-[0.08em] uppercase flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        <span>Continue</span>
                        <ArrowRight size={15} />
                      </button>
                    </form>

                    <div className="mt-5 pt-4 border-t border-white/12 flex items-center justify-center gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={handleContinueAsGuest}
                        className="inline-flex items-center gap-1.5 font-body text-xs text-white/60 hover:text-white transition-colors cursor-pointer"
                      >
                        <span>Continue as Guest</span>
                        <ArrowRight size={12} />
                      </button>
                      <span className="text-white/25 text-xs" aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => navigate("/catalog")}
                        className="inline-flex items-center gap-1 font-body text-xs text-[#F2A66B]/90 hover:text-[#F2A66B] transition-colors cursor-pointer"
                      >
                        <span>Browse Paint Chart</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: PASSWORD */}
                {step === "password" && (
                  <div>
                    <EmailChip email={email} onChangeEmail={handleChangeEmail} />

                    {statusMsg && (
                      <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-emerald-500/18 border border-emerald-400/35 text-emerald-100 text-xs font-body flex items-start gap-2">
                        <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-300" />
                        <span>{statusMsg}</span>
                      </div>
                    )}

                    {errorMsg && (
                      <div className="mb-4 px-3.5 py-3 rounded-2xl bg-red-500/20 border border-red-400/35 text-red-100 text-xs font-body space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2">
                            <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-300" />
                            <span>{errorMsg}</span>
                          </div>
                          {wrongPassword && (
                            <button
                              type="button"
                              onClick={handleStartReset}
                              disabled={submitting}
                              className="font-heading font-semibold text-[#F2A66B] hover:text-white underline underline-offset-2 shrink-0 cursor-pointer disabled:opacity-50"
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
                              className="font-heading text-[11.5px] font-semibold text-white/90 hover:text-[#F2A66B] underline underline-offset-2 cursor-pointer"
                            >
                              New here? Create an account
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <form onSubmit={handlePasswordSubmit} className="space-y-4">
                      {/* Visually hidden username field for browser password managers */}
                      <HiddenUsernameField email={email} />

                      {!oauthOnly && (
                        <div>
                          <label
                            htmlFor="auth-current-password"
                            className="block font-heading text-xs font-semibold text-white/75 mb-2 pl-1"
                          >
                            Password
                          </label>
                          <div className="flex items-center justify-between gap-3 h-12 px-4 rounded-[16px] bg-white/8 border border-white/14 focus-within:border-[#E8843A] focus-within:bg-white/12 focus-within:ring-2 focus-within:ring-[#D4651A]/25 transition-all">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <Lock size={16} className="text-white/55 shrink-0" />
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
                                className="w-full bg-transparent text-white text-[16px] sm:text-sm font-body placeholder:text-white/45 focus:outline-none"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowPassword((s) => !s)}
                              aria-label={showPassword ? "Hide password" : "Show password"}
                              className="text-white/55 hover:text-white transition-colors cursor-pointer shrink-0"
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
                          className="w-full h-12 rounded-full bg-white text-[#171615] font-heading text-sm font-bold flex items-center justify-center gap-2.5 shadow-lg hover:bg-white/95 active:scale-[0.98] transition-all cursor-pointer"
                        >
                          <GoogleIcon />
                          <span>Continue with Google</span>
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full h-12 rounded-full bg-gradient-to-br from-[#D96518] to-[#A94100] border border-white/25 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.34),0_12px_28px_rgba(217,101,24,0.38)] text-white font-button text-xs font-bold tracking-[0.08em] uppercase flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
                        >
                          <span>{submitting ? "Checking..." : "Continue"}</span>
                          <ArrowRight size={15} />
                        </button>
                      )}
                    </form>

                    <div className="mt-5 pt-4 border-t border-white/12 flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          transitionTo("help", () => {
                            resetFeedback();
                          })
                        }
                        className="font-body text-xs text-white/60 hover:text-white transition-colors cursor-pointer"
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
                      <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-100 text-xs font-body flex items-start gap-2">
                        <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-300" />
                        <span>{statusMsg}</span>
                      </div>
                    )}

                    {errorMsg && (
                      <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-red-500/20 border border-red-400/35 text-red-100 text-xs font-body flex items-start gap-2">
                        <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-300" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <form onSubmit={handleCreateSubmit} className="space-y-4">
                      {/* Visually hidden username field for browser password managers */}
                      <HiddenUsernameField email={email} />

                      <div>
                        <label
                          htmlFor="auth-full-name"
                          className="block font-heading text-xs font-semibold text-white/75 mb-2 pl-1"
                        >
                          Full name
                        </label>
                        <div className="flex items-center gap-3 h-12 px-4 rounded-[16px] bg-white/8 border border-white/14 focus-within:border-[#E8843A] focus-within:bg-white/12 focus-within:ring-2 focus-within:ring-[#D4651A]/25 transition-all">
                          <User size={16} className="text-white/55 shrink-0" />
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
                            className="w-full bg-transparent text-white text-[16px] sm:text-sm font-body placeholder:text-white/45 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="auth-new-password"
                          className="block font-heading text-xs font-semibold text-white/75 mb-2 pl-1"
                        >
                          Password
                        </label>
                        <div className="flex items-center justify-between gap-3 h-12 px-4 rounded-[16px] bg-white/8 border border-white/14 focus-within:border-[#E8843A] focus-within:bg-white/12 focus-within:ring-2 focus-within:ring-[#D4651A]/25 transition-all">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <Lock size={16} className="text-white/55 shrink-0" />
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
                              className="w-full bg-transparent text-white text-[16px] sm:text-sm font-body placeholder:text-white/45 focus:outline-none"
                            />
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {passwordStrength && (
                              <span className={`font-num text-[10px] font-bold ${passwordStrength.color}`}>
                                {passwordStrength.label}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => setShowPassword((s) => !s)}
                              aria-label={showPassword ? "Hide password" : "Show password"}
                              className="text-white/55 hover:text-white transition-colors cursor-pointer"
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
                          className="mt-0.5 w-4 h-4 rounded border-white/25 bg-white/10 accent-[#D96518] cursor-pointer shrink-0"
                        />
                        <span className="font-body text-xs text-white/65 leading-snug">
                          Send me seasonal Nigerian paint trends &amp; studio tips (optional)
                        </span>
                      </label>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full h-12 rounded-full bg-gradient-to-br from-[#D96518] to-[#A94100] border border-white/25 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.34),0_12px_28px_rgba(217,101,24,0.38)] text-white font-button text-xs font-bold tracking-[0.08em] uppercase flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
                      >
                        <span>{submitting ? "Creating account..." : "Create account"}</span>
                        <ArrowRight size={15} />
                      </button>
                    </form>

                    <div className="mt-4 pt-3 border-t border-white/12 text-center space-y-2.5">
                      <p className="font-body text-[11.5px] text-white/50 leading-relaxed">
                        By creating an account, you agree to our{" "}
                        <button
                          type="button"
                          onClick={() =>
                            setLegalNote(legalNote === "terms" ? "" : "terms")
                          }
                          className="text-white/75 hover:text-white underline underline-offset-2 cursor-pointer"
                        >
                          Terms
                        </button>{" "}
                        and{" "}
                        <button
                          type="button"
                          onClick={() =>
                            setLegalNote(legalNote === "privacy" ? "" : "privacy")
                          }
                          className="text-white/75 hover:text-white underline underline-offset-2 cursor-pointer"
                        >
                          Privacy Policy
                        </button>
                        .
                      </p>
                      {legalNote && (
                        <p className="font-body text-[11.5px] text-white/70 bg-white/8 border border-white/12 rounded-xl px-3.5 py-2.5 text-left leading-relaxed">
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
                      <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-emerald-500/18 border border-emerald-400/35 text-emerald-100 text-xs font-body flex items-start gap-2">
                        <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-300" />
                        <span>{statusMsg}</span>
                      </div>
                    )}

                    {errorMsg && (
                      <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-red-500/20 border border-red-400/35 text-red-100 text-xs font-body flex items-start gap-2">
                        <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-300" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <form onSubmit={handleResetSubmit} className="space-y-4">
                      {/* Visually hidden username field for browser password managers */}
                      <HiddenUsernameField email={email} />

                      <div>
                        <div className="flex items-center justify-between mb-2 px-1">
                          <label
                            htmlFor="auth-otp-code"
                            className="font-heading text-xs font-semibold text-white/75"
                          >
                            Code from your email
                          </label>
                          {otpVerified && (
                            <span className="font-num text-[10px] font-bold text-emerald-300">
                              Code verified
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 h-12 px-4 rounded-[16px] bg-white/8 border border-white/14 focus-within:border-[#E8843A] focus-within:bg-white/12 focus-within:ring-2 focus-within:ring-[#D4651A]/25 transition-all">
                          <KeyRound size={16} className="text-[#F29B56] shrink-0" />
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
                            className="w-full bg-transparent text-white text-[16px] sm:text-sm font-num tracking-[0.18em] placeholder:tracking-normal placeholder:font-body placeholder:text-white/45 focus:outline-none disabled:opacity-60"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="auth-reset-new-password"
                          className="block font-heading text-xs font-semibold text-white/75 mb-2 pl-1"
                        >
                          New password
                        </label>
                        <div className="flex items-center justify-between gap-3 h-12 px-4 rounded-[16px] bg-white/8 border border-white/14 focus-within:border-[#E8843A] focus-within:bg-white/12 focus-within:ring-2 focus-within:ring-[#D4651A]/25 transition-all">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <Lock size={16} className="text-white/55 shrink-0" />
                            <input
                              id="auth-reset-new-password"
                              type={showNewPassword ? "text" : "password"}
                              autoComplete="new-password"
                              required
                              minLength={6}
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="New password (min. 6 characters)"
                              className="w-full bg-transparent text-white text-[16px] sm:text-sm font-body placeholder:text-white/45 focus:outline-none"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowNewPassword((s) => !s)}
                            aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                            className="text-white/55 hover:text-white transition-colors cursor-pointer shrink-0"
                          >
                            {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="auth-reset-confirm-password"
                          className="block font-heading text-xs font-semibold text-white/75 mb-2 pl-1"
                        >
                          Confirm new password
                        </label>
                        <div className="flex items-center justify-between gap-3 h-12 px-4 rounded-[16px] bg-white/8 border border-white/14 focus-within:border-[#E8843A] focus-within:bg-white/12 focus-within:ring-2 focus-within:ring-[#D4651A]/25 transition-all">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <Lock size={16} className="text-white/55 shrink-0" />
                            <input
                              id="auth-reset-confirm-password"
                              type={showConfirmPassword ? "text" : "password"}
                              autoComplete="new-password"
                              required
                              minLength={6}
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              placeholder="Re-enter new password"
                              className="w-full bg-transparent text-white text-[16px] sm:text-sm font-body placeholder:text-white/45 focus:outline-none"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword((s) => !s)}
                            aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                            className="text-white/55 hover:text-white transition-colors cursor-pointer shrink-0"
                          >
                            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full h-12 rounded-full bg-gradient-to-br from-[#D96518] to-[#A94100] border border-white/25 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.34),0_12px_28px_rgba(217,101,24,0.38)] text-white font-button text-xs font-bold tracking-[0.08em] uppercase flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
                      >
                        <span>{submitting ? "Saving..." : "Save password"}</span>
                        <ArrowRight size={15} />
                      </button>
                    </form>

                    <div className="mt-5 pt-4 border-t border-white/12 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleResendCode}
                        disabled={resendingCode}
                        className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold text-[#F2A66B] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw size={12} className={resendingCode ? "animate-spin" : ""} />
                        <span>{resendingCode ? "Sending..." : "Resend code"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBackToPassword}
                        className="font-heading text-xs text-white/70 hover:text-white transition-colors cursor-pointer"
                      >
                        Back to sign in
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 5: HELP */}
                {step === "help" && (
                  <div className="space-y-4">
                    <EmailChip email={email} onChangeEmail={handleChangeEmail} />

                    {/* Path 1: Still know your password? */}
                    <div className="p-4 rounded-2xl bg-white/7 border border-white/12 space-y-3">
                      <div className="flex items-start gap-3">
                        <Lock size={15} className="text-[#F2A66B] shrink-0 mt-0.5" />
                        <div>
                          <h2 className="font-heading text-[14px] font-bold text-white leading-snug">
                            Still know your password?
                          </h2>
                          <p className="font-body text-xs text-white/70 mt-1 leading-relaxed">
                            You can still sign in with your current password, then update your email address from your Profile settings.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleBackToPassword}
                        className="w-full h-11 rounded-full bg-white/12 hover:bg-white/20 border border-white/16 text-white font-heading text-xs font-semibold transition-all cursor-pointer"
                      >
                        Back to sign in
                      </button>
                    </div>

                    {/* Path 2: Forgot your password too? */}
                    <div className="p-4 rounded-2xl bg-white/7 border border-white/12 space-y-3">
                      <div className="flex items-start gap-3">
                        <LifeBuoy size={15} className="text-[#F2A66B] shrink-0 mt-0.5" />
                        <div>
                          <h2 className="font-heading text-[14px] font-bold text-white leading-snug">
                            Forgot your password too?
                          </h2>
                          <p className="font-body text-xs text-white/70 mt-1 leading-relaxed">
                            Reach out to our team and we’ll verify your account manually so you don’t lose your saved paint palettes.
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <a
                          href={supportMailto}
                          className="h-11 rounded-full bg-gradient-to-br from-[#D96518] to-[#A94100] border border-white/20 text-white font-heading text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:brightness-105 transition-all"
                        >
                          <Mail size={13} />
                          <span>Email support</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => navigate("/chat")}
                          className="h-11 rounded-full bg-white/10 hover:bg-white/18 border border-white/16 text-white font-heading text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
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
        </div>
      </div>

      {/* RIGHT COLUMN (DESKTOP ONLY): Straight Full-Height Edge-to-Edge Architectural Slideshow */}
      <DesktopSlideshowPanel />
    </div>
  );
}
