import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import posthog from "posthog-js";
import { LogOut, Download, ChevronRight, ArrowUpRight } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import { BUY_ME_A_MALT_URL, MaltIcon } from "../components/BuyMeAMalt";
import { fetchSavedMatches } from "../utils/matchesService";

export default function Profile() {
  const { setNavbar } = useNavbar();
  const { user, profile, initials, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [savedCount, setSavedCount] = useState(0);

  const avatarUrl =
    user?.user_metadata?.avatar_url || user?.user_metadata?.picture || "";

  useEffect(() => {
    setNavbar({
      left: (
        <div className="pl-1.5">
          <BrandLockup onClick={() => navigate("/saved")} />
        </div>
      ),
      center: null,
      right: <GlassAccountChip showLabelWhenGuest />,
    });
  }, [setNavbar, navigate, user]);

  useEffect(() => {
    fetchSavedMatches(user).then((rows) => setSavedCount(rows.length));
  }, [user]);

  const handleExport = async () => {
    const rows = await fetchSavedMatches(user);
    const blob = new Blob([JSON.stringify(rows, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "colormatch-ng-palettes.json";
    a.click();
    URL.revokeObjectURL(url);
    posthog.capture("palettes_exported", { palette_count: rows.length });
  };

  const handleSignOut = async () => {
    // Captured before signOut so it lands on the user before PostHog resets
    posthog.capture("user_signed_out");
    await signOut();
    navigate("/auth", { replace: true });
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-white">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 lg:px-8 pt-3 md:pt-8 pb-10 scrollbar-none">
        <div className="max-w-xl mx-auto w-full">
          {/* Bold Top Header + Top-Right Sign Out Icon (signed-in only) */}
          <div className="flex items-center justify-between gap-3 mb-7 md:mb-9">
            <h1 className="font-display text-[26px] md:text-[34px] font-extrabold text-text leading-[1.12] tracking-[-0.03em]">
              Your <span className="text-primary">Profile</span>
            </h1>

            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="w-10 h-10 rounded-full bg-[#F6F5F2] hover:bg-[#FEECE9] border border-black/[0.06] hover:border-[#B4473A]/25 text-text-muted hover:text-[#B4473A] flex items-center justify-center active:scale-92 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4473A]/50"
              >
                <LogOut size={17} strokeWidth={2} />
              </button>
            )}
          </div>

          {/* Centered Profile Photo & Identity (no card wrapper) */}
          <div className="flex flex-col items-center text-center mb-8 md:mb-10">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={profile.full_name || "Profile photo"}
                referrerPolicy="no-referrer"
                className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-2 border-black/[0.08] shadow-sm"
              />
            ) : (
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-[#255E48] to-[#163B2D] text-white font-num text-2xl md:text-3xl font-extrabold flex items-center justify-center shadow-sm">
                {initials}
              </div>
            )}

            <h2 className="font-display text-[20px] md:text-[23px] font-extrabold text-text tracking-[-0.02em] mt-3.5">
              {user ? profile.full_name || "Studio Member" : "Walk-In Guest"}
            </h2>
            <p className="font-body text-xs md:text-sm text-text-muted mt-0.5">
              {user ? user.email : "Guest Mode · Saved locally on this device"}
            </p>
          </div>

          {/* Flat, Cardless Settings List with Clean Hairline Dividers */}
          <div className="border-t border-b border-black/[0.07] divide-y divide-black/[0.07]">
            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <div
                  id="auto-save-label"
                  className="font-heading text-[14px] md:text-[15px] font-semibold text-text"
                >
                  Auto-Save Results
                </div>
                <div
                  id="auto-save-desc"
                  className="font-body text-xs md:text-[13px] text-text-muted mt-0.5"
                >
                  Store every match in your history
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.auto_save}
                aria-labelledby="auto-save-label"
                aria-describedby="auto-save-desc"
                onClick={() => updateProfile({ auto_save: !profile.auto_save })}
                className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 focus-visible:ring-offset-2 ${
                  profile.auto_save ? "bg-secondary justify-end" : "bg-border justify-start"
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-white shadow-sm" />
              </button>
            </div>

            {user && (
              <div className="py-4 flex items-center justify-between gap-4">
                <div>
                  <div
                    id="email-announcements-label"
                    className="font-heading text-[14px] md:text-[15px] font-semibold text-text"
                  >
                    Email Announcements
                  </div>
                  <div
                    id="email-announcements-desc"
                    className="font-body text-xs md:text-[13px] text-text-muted mt-0.5"
                  >
                    Receive ColorMatch NG updates, new charts &amp; paint tips
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="profile-announcements-switch"
                  role="switch"
                  aria-checked={Boolean(profile.marketing_opt_in)}
                  aria-labelledby="email-announcements-label"
                  aria-describedby="email-announcements-desc"
                  onClick={() => {
                    const optedIn = !profile.marketing_opt_in;
                    posthog.capture("marketing_opt_in_changed", {
                      opted_in: optedIn,
                      $set: { marketing_opt_in: optedIn },
                    });
                    updateProfile({ marketing_opt_in: optedIn });
                  }}
                  className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 focus-visible:ring-offset-2 ${
                    profile.marketing_opt_in ? "bg-secondary justify-end" : "bg-border justify-start"
                  }`}
                >
                  <span className="w-6 h-6 rounded-full bg-white shadow-sm" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleExport}
              className="w-full py-4 flex items-center justify-between gap-4 text-left hover:opacity-80 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <Download size={18} className="text-text-muted shrink-0" />
                <div>
                  <div className="font-heading text-[14px] md:text-[15px] font-semibold text-text">
                    Export Saved Matches
                  </div>
                  <div className="font-body text-xs md:text-[13px] text-text-muted mt-0.5">
                    Download all your paint codes as JSON
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-num text-xs font-extrabold text-text-muted bg-[#F5F5F4] px-2.5 py-1 rounded-full">
                  {String(savedCount).padStart(2, "0")}
                </span>
                <ChevronRight size={16} className="text-text-soft" />
              </div>
            </button>
          </div>

          {/* Light, unforced side-note tip link */}
          <div className="mt-8 flex items-center justify-center gap-2 text-center">
            <MaltIcon size={17} />
            <p className="font-body text-xs md:text-[13px] text-text-muted">
              Enjoying ColorMatch NG?{" "}
              <a
                href={BUY_ME_A_MALT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-display font-semibold tracking-normal text-primary hover:text-primary-hover underline underline-offset-3 decoration-primary/35 hover:decoration-primary transition-colors"
              >
                <span>Buy me a malt</span>
                <ArrowUpRight size={13} className="shrink-0" />
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
