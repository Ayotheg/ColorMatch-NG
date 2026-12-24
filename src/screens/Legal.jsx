import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import { BrandLockup } from "../components/Navbar";

const SUPPORT_EMAIL = "hello@trycolormatch.vip";

const PRIVACY_SECTIONS = [
  {
    id: "overview",
    title: "1. What ColorMatch NG Collects",
    body: [
      "ColorMatch NG is built to help you pick verified Finecoat/Shield and Prestige Nigerian paint codes without collecting more data than necessary. You can browse the 70-shade catalog and run the 6-step studio in Guest Mode without creating an account.",
      "When you sign in with Google, we receive and store only your basic account identifiers: your name, email address, and unique account ID.",
    ],
  },
  {
    id: "usage-data",
    title: "2. Saved Palettes, Preferences & Browser Storage",
    body: [
      "If you are signed in, your saved paint matches, room notes, preferred paint brand, auto-save setting, and optional email-announcement preference are stored securely in our cloud database with strict per-user access controls so only your account can view or modify your records.",
      "If you use Guest Mode, your saved palettes and daily Matchi AI check counter are stored locally on your device in your browser storage. If you later sign in, locally saved guest palettes are synced to your account.",
    ],
  },
  {
    id: "room-photos",
    title: "3. Room Photos & Matchi AI Processing",
    body: [
      "When you upload a photo or capture a live camera frame in Matchi AI, your device resizes the image and extracts basic brightness and dominant surface colors before sending the frame for automated color-matching analysis.",
      "We do not permanently store your room photos in our database or sell them. Images are processed solely to generate your real-time paint recommendation and are discarded after the response is returned.",
    ],
  },
  {
    id: "emails",
    title: "4. Welcome Emails & Optional Announcements",
    body: [
      "If you opt in to email updates, we send occasional Nigerian paint chart updates, seasonal color guides, and studio tips. You can turn off Email Announcements at any time from your Profile settings.",
    ],
  },
  {
    id: "third-parties",
    title: "5. Service Providers & Data Sharing",
    body: [
      "We work with trusted third-party service providers solely to operate ColorMatch NG — including cloud hosting, authentication, database storage, AI color analysis, and email delivery. These providers process data only on our behalf under strict confidentiality obligations. We never sell, rent, or trade your personal data to advertisers or third parties.",
    ],
  },
  {
    id: "your-rights",
    title: "6. Your Rights & Account Deletion",
    body: [
      "In line with the Nigeria Data Protection Act (NDPA) and global privacy standards, you may export your saved palettes anytime from your Profile page, update your preferences, or request full deletion of your account and saved records.",
      `To request account deletion or ask a privacy question, email ${SUPPORT_EMAIL} from the address associated with your account.`,
    ],
  },
];

const TERMS_SECTIONS = [
  {
    id: "acceptance",
    title: "1. Using ColorMatch NG",
    body: [
      "By accessing or using ColorMatch NG, you agree to these Terms of Service. ColorMatch NG provides digital color-matching tools, a 6-step paint studio, a 70-shade catalog, and Matchi AI room analysis for informational and planning purposes.",
    ],
  },
  {
    id: "color-accuracy",
    title: "2. Screen Colors & Shade Card Disclaimer",
    body: [
      "Digital screens, phone brightness, camera white balance, and room lighting all shift how a paint color looks compared to wet or dried paint on a plastered Nigerian wall.",
      "Always confirm your chosen code against the physical Finecoat/Shield or Prestige shade card at the paint shop in natural daylight before buying buckets or painting an entire room or facade. ColorMatch NG is not responsible for color variations, mixing discrepancies, or painting costs.",
    ],
  },
  {
    id: "brand-independence",
    title: "3. Independent Shade Reference",
    body: [
      "ColorMatch NG is an independent paint-planning tool and is not officially affiliated with, endorsed by, or sponsored by Finecoat, Shield, Prestige, or any paint manufacturer. Brand names and chart codes are referenced strictly to help homeowners and painters identify walk-in shades at local paint shops.",
    ],
  },
  {
    id: "ai-limits",
    title: "4. Matchi AI & Fair Usage",
    body: [
      "Matchi AI recommendations are generated automatically and subject to daily fair-usage limits (such as 2 daily checks for guests and 3 daily checks for signed-in accounts). You agree not to abuse, scrape, or automate requests against our AI services, and not to upload unlawful or sensitive personal content.",
    ],
  },
  {
    id: "accounts",
    title: "5. Accounts & Availability",
    body: [
      "You are responsible for maintaining access to the Google account you use to sign in. While we work to keep your saved palettes accessible and backed up, ColorMatch NG is provided \"as is\" without warranties of uninterrupted availability. You can export a backup of your saved palettes at any time from your Profile page.",
    ],
  },
  {
    id: "changes",
    title: "6. Changes & Contact",
    body: [
      "We may update these Terms as new features (such as additional Nigerian paint brands or shop tools) are added. Continued use of ColorMatch NG after updates take effect means you accept the revised Terms.",
      `Questions about these Terms? Reach us at ${SUPPORT_EMAIL}.`,
    ],
  },
];

function LegalDocument({ mode }) {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const isPrivacy = mode === "privacy";

  const title = isPrivacy ? "Privacy Policy" : "Terms of Service";
  const subtitle = isPrivacy
    ? "How ColorMatch NG handles your Google account, saved paint slips, and room photos."
    : "Simple, plain-English terms for using ColorMatch NG and our Nigerian paint reference tools.";
  const summary = isPrivacy
    ? "Short version: We only store your name, email, and saved paint palettes so they sync across devices. Room photos are analyzed in real time and never sold or kept."
    : "Short version: ColorMatch NG is an independent Nigerian paint-matching guide. Always confirm your chosen code on the physical shade card at the paint shop in natural daylight before buying buckets.";
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [mode]);

  const handleJump = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      ref={scrollRef}
      data-testid={isPrivacy ? "privacy-page" : "terms-page"}
      className="flex-1 min-h-0 overflow-y-auto bg-bg text-text"
    >
      {/* Sticky Minimal Top Header */}
      <header className="sticky top-0 z-30 bg-bg/90 backdrop-blur-xl border-b border-border/80">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/auth"))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-surface-alt border border-border font-display text-xs font-semibold tracking-normal text-text transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </button>
            <div className="hidden sm:block">
              <BrandLockup onClick={() => navigate("/")} />
            </div>
          </div>

          <nav
            aria-label="Legal documents"
            className="inline-flex items-center p-1 rounded-full bg-white border border-border"
          >
            <Link
              to="/privacy"
              className={`px-3.5 py-1.5 rounded-full font-display text-xs font-semibold tracking-normal transition-colors ${
                isPrivacy
                  ? "bg-text text-white"
                  : "text-text-muted hover:text-text"
              }`}
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className={`px-3.5 py-1.5 rounded-full font-display text-xs font-semibold tracking-normal transition-colors ${
                !isPrivacy
                  ? "bg-text text-white"
                  : "text-text-muted hover:text-text"
              }`}
            >
              Terms
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Editorial Content */}
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-14 pb-20">
        {/* Hero Header */}
        <div className="max-w-2xl mb-8 sm:mb-10">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-text tracking-[-0.03em] leading-[1.1]">
            {title}
          </h1>
          <p className="font-body text-sm sm:text-base text-text-muted mt-3 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Summary Callout */}
        <div className="mb-10 p-5 sm:p-6 rounded-2xl bg-white border border-border shadow-[0_8px_28px_rgba(23,22,21,0.04)]">
          <p className="font-body text-sm sm:text-[15px] text-text leading-relaxed">
            {summary}
          </p>
        </div>

        {/* Desktop 2-Column TOC + Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="p-5 rounded-2xl bg-white border border-border">
              <p className="font-num text-[10.5px] font-bold tracking-[0.12em] uppercase text-text-soft mb-3.5">
                On this page
              </p>
              <ul className="space-y-2">
                {sections.map((section) => (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => handleJump(section.id)}
                      className="text-left font-body text-[13px] text-text-muted hover:text-primary transition-colors leading-snug cursor-pointer"
                    >
                      {section.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <article className="lg:col-span-8 space-y-5">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 p-6 sm:p-7 rounded-2xl bg-white border border-border"
              >
                <h2 className="font-display text-lg sm:text-[19px] font-bold text-text tracking-[-0.015em] mb-3">
                  {section.title}
                </h2>
                <div className="space-y-3">
                  {section.body.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="font-body text-sm sm:text-[15px] text-text-muted leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}

            {/* Contact Card */}
            <div className="p-6 rounded-2xl bg-text text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-bold tracking-normal">
                  Have a question about your data or these terms?
                </h2>
                <p className="font-body text-xs sm:text-sm text-white/70 mt-1">
                  We respond directly to account, privacy, and palette inquiries.
                </p>
              </div>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-primary-soft text-text font-display text-xs font-semibold tracking-normal transition-colors shrink-0"
              >
                <Mail size={14} />
                <span>{SUPPORT_EMAIL}</span>
              </a>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}

export function Privacy() {
  return <LegalDocument mode="privacy" />;
}

export function Terms() {
  return <LegalDocument mode="terms" />;
}
