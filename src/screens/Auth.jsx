import { useEffect, useState } from "react";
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
} from "lucide-react";
import { BrandLockup } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useQuiz } from "../context/QuizContext";
import authBackdrop from "../assets/atelier-auth-backdrop.jpg";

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

function AppleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

export default function Auth() {
  const navigate = useNavigate();
  const { user, loading, signIn, signUp, signInWithMagicLink, signInWithProvider, isSupabaseConfigured } =
    useAuth();
  const { resetQuiz } = useQuiz();

  const [mode, setMode] = useState("signin"); // 'signin' | 'signup' | 'magic'
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (!loading && user) {
      navigate("/saved", { replace: true });
    }
  }, [user, loading, navigate]);

  const passwordStrength =
    password.length >= 10
      ? { label: "Strong", color: "text-[#5EC79A]" }
      : password.length >= 6
      ? { label: "Good", color: "text-[#F2A66B]" }
      : password.length > 0
      ? { label: "Short", color: "text-red-300" }
      : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      if (mode === "magic") {
        await signInWithMagicLink(email.trim());
        setSuccessMsg("Magic link sent! Check your email inbox to enter your studio.");
      } else if (mode === "signup") {
        const res = await signUp({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
        });
        if (res?.session) {
          navigate("/saved");
        } else {
          setSuccessMsg("Account created! Check your inbox to confirm your email.");
        }
      } else {
        await signIn({ email: email.trim(), password });
        navigate("/saved");
      }
    } catch (err) {
      setErrorMsg(err?.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuth = async (provider) => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await signInWithProvider(provider);
    } catch (err) {
      setErrorMsg(err?.message || `Could not start ${provider} sign-in.`);
    }
  };

  const handleContinueAsGuest = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <div className="relative h-full flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 lg:grid-rows-1 bg-[#14110F] overflow-hidden">
      {/* Mobile-only Full-bleed Backdrop (hidden on lg+ where image sits on the right side) */}
      <img
        src={authBackdrop}
        alt="Lagos architectural terracotta plaster archway"
        className="lg:hidden absolute inset-0 w-full h-full object-cover scale-[1.02] pointer-events-none"
      />
      <div
        className="lg:hidden absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(16,13,11,0.44) 0%, rgba(16,13,11,0.16) 26%, rgba(16,13,11,0.58) 54%, rgba(14,12,10,0.95) 100%)",
        }}
      />

      {/* LEFT COLUMN: Top Navbar + Auth Details & Form */}
      <div className="relative z-20 flex-1 h-full min-h-0 flex flex-col lg:col-span-6 xl:col-span-5 lg:bg-[#14110F] overflow-hidden">
        {/* Subtle warm atelier glow on desktop left side */}
        <div
          className="hidden lg:block absolute -top-24 -left-24 w-80 h-80 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(217,101,24,0.18) 0%, transparent 70%)",
          }}
        />

        {/* Firmly Pinned Smoked Liquid Glass Top Capsule */}
        <header className="relative z-30 shrink-0 px-3.5 sm:px-6 pt-2.5 sm:pt-4 pb-1.5">
          <nav className="max-w-md lg:max-w-none mx-auto flex items-center justify-between pl-3 pr-2 py-1.5 rounded-full liquid-glass-nav-dark">
            <BrandLockup light />
            <button
              type="button"
              onClick={handleContinueAsGuest}
              className="liquid-glass-orb-dark h-9 px-3.5 sm:px-4 rounded-full flex items-center gap-1.5 font-heading text-xs sm:text-[13px] font-semibold text-white hover:bg-white/20 transition-all cursor-pointer"
            >
              <span>Continue as Guest</span>
              <ArrowRight size={13} />
            </button>
          </nav>
        </header>

        {/* Scrollable Inner Auth Content */}
        <div className="relative z-20 flex-1 min-h-0 overflow-y-auto scrollbar-none flex flex-col justify-between lg:justify-center lg:px-10 xl:px-14 lg:py-6">
          <div className="w-full max-w-md lg:max-w-[460px] mx-auto flex-1 lg:flex-initial flex flex-col justify-between lg:justify-center">
            {/* Hero Copy */}
            <div className="px-5 lg:px-1 pt-2 pb-3 lg:pb-6">
              {mode !== "signup" && (
                <div className="lg:hidden inline-flex items-center gap-2 py-1 pl-1.5 pr-3 rounded-full bg-[#14110F]/50 backdrop-blur-xl border border-white/20 shadow-lg mb-4">
                  <div className="flex items-center">
                    <span className="w-4 h-4 rounded-full bg-[#88C0E0] border-[1.5px] border-white" />
                    <span className="w-4 h-4 rounded-full bg-[#F5E6C8] border-[1.5px] border-white -ml-1.5" />
                    <span className="w-4 h-4 rounded-full bg-secondary border-[1.5px] border-white -ml-1.5" />
                  </div>
                  <span className="font-num text-[10.5px] font-bold text-white/90">
                    Palettes synced · <span className="text-[#F2A66B]">Cloud Vault</span>
                  </span>
                </div>
              )}

              <p className="font-button text-[9.5px] lg:text-[11px] font-bold tracking-[0.09em] uppercase text-[#F2A66B] mb-1.5">
                {mode === "signup"
                  ? "FREE STUDIO ACCOUNT"
                  : mode === "magic"
                  ? "PASSWORDLESS ACCESS"
                  : "WELCOME BACK"}
              </p>
              <h1 className="font-title text-[30px] lg:text-[40px] font-black text-white leading-[1.03] tracking-tight">
                {mode === "signup" ? (
                  <>
                    Create your{" "}
                    <span className="font-brand text-[#F29B56]">Color Vault.</span>
                  </>
                ) : mode === "magic" ? (
                  <>
                    One tap into the{" "}
                    <span className="font-brand text-[#F29B56]">Atelier.</span>
                  </>
                ) : (
                  <>
                    Step inside the{" "}
                    <span className="font-brand text-[#F29B56]">Atelier.</span>
                  </>
                )}
              </h1>
              <p className="font-body text-xs lg:text-[14.5px] text-white/72 mt-2 leading-relaxed">
                Auto-save every AI paint recommendation, room breakdown &amp; shopkeeper ticket.
              </p>
            </div>

            {/* Smoked Liquid Glass Form Sheet */}
            <div className="relative z-20 mx-3 lg:mx-0 mb-3 lg:mb-0 p-4 sm:p-5 lg:p-6 rounded-[30px] smoked-glass-sheet">
              {/* Segmented Mode Switch */}
              <div className="grid grid-cols-2 p-1 rounded-full bg-white/8 border border-white/12 mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setErrorMsg("");
                    setSuccessMsg("");
                  }}
                  className={`py-2 rounded-full font-heading text-xs font-semibold transition-all cursor-pointer ${
                    mode === "signin" || mode === "magic"
                      ? "bg-white/95 text-[#171615] shadow-md"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setErrorMsg("");
                    setSuccessMsg("");
                  }}
                  className={`py-2 rounded-full font-heading text-xs font-semibold transition-all cursor-pointer ${
                    mode === "signup"
                      ? "bg-white/95 text-[#171615] shadow-md"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Social OAuth Buttons */}
              <div className="grid grid-cols-2 gap-2.5 mb-3.5">
                <button
                  type="button"
                  onClick={() => handleOAuth("google")}
                  className="h-11 rounded-[15px] bg-white/10 hover:bg-white/16 border border-white/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] text-white font-heading text-[13px] font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <GoogleIcon />
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOAuth("apple")}
                  className="h-11 rounded-[15px] bg-white/10 hover:bg-white/16 border border-white/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] text-white font-heading text-[13px] font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <AppleIcon />
                  <span>Apple</span>
                </button>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-2.5 mb-3.5">
                <div className="flex-1 h-px bg-white/12" />
                <span className="font-button text-[9px] font-bold tracking-[0.09em] uppercase text-white/45">
                  {mode === "signup" ? "OR WITH EMAIL" : "OR CONTINUE WITH EMAIL"}
                </span>
                <div className="flex-1 h-px bg-white/12" />
              </div>

              {/* Feedback Banners */}
              {!isSupabaseConfigured && (
                <div className="mb-3 px-3 py-2 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-100 text-[11px] font-body leading-snug flex items-start gap-2">
                  <AlertCircle size={14} className="shrink-0 mt-0.5 text-amber-300" />
                  <span>
                    Add <code className="font-num text-amber-200">VITE_SUPABASE_URL</code> &amp;{" "}
                    <code className="font-num text-amber-200">VITE_SUPABASE_ANON_KEY</code> to activate live accounts.
                  </span>
                </div>
              )}

              {errorMsg && (
                <div className="mb-3 px-3 py-2 rounded-2xl bg-red-500/20 border border-red-400/35 text-red-100 text-xs font-body flex items-start gap-2">
                  <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-300" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="mb-3 px-3 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-100 text-xs font-body flex items-start gap-2">
                  <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-300" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-2.5">
                {mode === "signup" && (
                  <label className="flex items-center gap-2.5 h-11 px-3.5 rounded-[15px] bg-white/8 border border-white/14 focus-within:border-[#E8843A] focus-within:bg-white/12 focus-within:ring-2 focus-within:ring-[#D4651A]/25 transition-all">
                    <User size={15} className="text-white/55 shrink-0" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full name (e.g. Ayodeji Ogunleye)"
                      className="w-full bg-transparent text-white text-[16px] sm:text-sm font-body placeholder:text-white/45 focus:outline-none"
                    />
                  </label>
                )}

                <label className="flex items-center gap-2.5 h-11 px-3.5 rounded-[15px] bg-white/8 border border-white/14 focus-within:border-[#E8843A] focus-within:bg-white/12 focus-within:ring-2 focus-within:ring-[#D4651A]/25 transition-all">
                  <Mail size={15} className="text-[#F29B56] shrink-0" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full bg-transparent text-white text-[16px] sm:text-sm font-body placeholder:text-white/45 focus:outline-none"
                  />
                </label>

                {mode !== "magic" && (
                  <label className="flex items-center justify-between gap-2.5 h-11 px-3.5 rounded-[15px] bg-white/8 border border-white/14 focus-within:border-[#E8843A] focus-within:bg-white/12 focus-within:ring-2 focus-within:ring-[#D4651A]/25 transition-all">
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <Lock size={15} className="text-white/55 shrink-0" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={mode === "signup" ? "Create password (6+ chars)" : "Password"}
                        className="w-full bg-transparent text-white text-[16px] sm:text-sm font-body placeholder:text-white/45 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {mode === "signup" && passwordStrength && (
                        <span className={`font-num text-[10px] font-bold ${passwordStrength.color}`}>
                          {passwordStrength.label}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label="Toggle password visibility"
                        className="text-white/55 hover:text-white transition-colors cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 mt-1 rounded-full bg-gradient-to-br from-[#D96518] to-[#A94100] border border-white/25 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.34),0_12px_28px_rgba(217,101,24,0.38)] text-white font-button text-xs font-bold tracking-[0.07em] uppercase flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
                >
                  <span>
                    {submitting
                      ? "Connecting..."
                      : mode === "magic"
                      ? "Send Magic Link"
                      : mode === "signup"
                      ? "Create Free Account"
                      : "Sign In to Studio"}
                  </span>
                  <ArrowRight size={15} />
                </button>
              </form>

              {/* Passwordless Magic Link Footer */}
              <div className="mt-3 text-center">
                {mode === "signin" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("magic");
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="inline-flex items-center gap-1.5 font-heading text-xs text-white/75 hover:text-white transition-colors cursor-pointer"
                  >
                    <KeyRound size={13} className="text-[#F29B56]" />
                    <span>
                      Sign in with <strong className="text-white">Magic Link</strong>
                    </span>
                  </button>
                ) : mode === "magic" ? (
                  <button
                    type="button"
                    onClick={() => setMode("signin")}
                    className="font-heading text-xs text-[#F29B56] hover:underline cursor-pointer"
                  >
                    Back to Email &amp; Password
                  </button>
                ) : (
                  <p className="font-body text-[11px] text-white/55">
                    Secured by Supabase Auth · Instant sync across devices
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN (DESKTOP ONLY): Framed Full-Height Architectural Showcase */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative h-full min-h-0 p-5 bg-[#14110F] overflow-hidden">
        <div className="relative w-full h-full min-h-0 rounded-[34px] overflow-hidden border border-white/14 shadow-2xl">
          <img
            src={authBackdrop}
            alt="Lagos architectural terracotta plaster archway"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(16,13,11,0.18) 0%, rgba(16,13,11,0.06) 45%, rgba(16,13,11,0.78) 100%)",
            }}
          />

          {/* Top Floating Cloud Vault Proof Pill */}
          <div className="absolute top-6 left-6 inline-flex items-center gap-2.5 py-2 pl-2.5 pr-4 rounded-full bg-[#14110F]/55 backdrop-blur-xl border border-white/22 shadow-xl">
            <div className="flex items-center">
              <span className="w-5 h-5 rounded-full bg-[#88C0E0] border-[1.5px] border-white" />
              <span className="w-5 h-5 rounded-full bg-[#F5E6C8] border-[1.5px] border-white -ml-1.5" />
              <span className="w-5 h-5 rounded-full bg-secondary border-[1.5px] border-white -ml-1.5" />
            </div>
            <span className="font-num text-xs font-bold text-white/95">
              Cloud Color Vault · <span className="text-[#F2A66B]">Finecoat &amp; Shield</span>
            </span>
          </div>

          {/* Bottom Editorial Architectural Quote Card */}
          <div className="absolute bottom-6 left-6 right-6 p-6 rounded-[26px] bg-[#14110F]/55 backdrop-blur-2xl border border-white/18">
            <p className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-[#F2A66B] mb-2">
              THE EARTHEN DIGITAL ATELIER
            </p>
            <h2 className="font-title text-2xl xl:text-3xl font-black text-white leading-tight mb-2">
              Walk into any Nigerian paint shop with exact mixing codes.
            </h2>
            <p className="font-body text-sm text-white/75 max-w-lg leading-relaxed">
              Every color recommendation, ceiling pairing, and shopkeeper slip is stored to your personal studio — ready to revisit or share as an image anytime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
