import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Download, ChevronRight, ArrowUpRight } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import { BUY_ME_A_MALT_URL, MaltIcon } from "../components/BuyMeAMalt";
import BottomDock from "../components/BottomDock";
import { fetchSavedMatches } from "../utils/matchesService";

export default function Profile() {
  const { setNavbar } = useNavbar();
  const { user, profile, initials, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [savedCount, setSavedCount] = useState(0);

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
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 lg:px-8 pt-2 md:pt-8 pb-10 scrollbar-none">
        <div className="max-w-lg mx-auto w-full">
          {/* Bold Top Header + Signed-In Sign Out Icon */}
          <div className="flex items-center justify-between gap-3 mb-6 md:mb-8">
            <h1 className="font-display text-[26px] md:text-[34px] font-extrabold text-text leading-[1.12] tracking-[-0.03em]">
              Your <span className="text-primary">Profile</span>
            </h1>

            {user && (
              <button
                type="button"
                data-testid="profile-signout-btn"
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="w-9 h-9 rounded-full flex items-center justify-center text-text-muted hover:text-[#B4473A] hover:bg-[#FEECE9]/80 border border-black/[0.08] bg-white/55 active:scale-95 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4473A]/55 focus-visible:ring-offset-2"
              >
                <LogOut size={16} strokeWidth={2.1} />
              </button>
            )}
          </div>

          {/* Centered Profile Photo & Identity (no card wrapper) */}
          <div className="flex flex-col items-center text-center pt-1 pb-7 md:pb-9">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-[#255E48] to-[#163B2D] text-white font-num text-2xl md:text-3xl font-extrabold flex items-center justify-center shadow-sm select-none">
              {initials}
            </div>
            <h2 className="font-title text-[20px] md:text-[22px] font-extrabold text-text mt-3.5 max-w-full truncate">
              {user ? profile.full_name || "Studio Member" : "Walk-In Guest"}
            </h2>
            <p className="font-body text-[13px] md:text-sm text-text-muted mt-0.5 max-w-full truncate">
              {user ? user.email : "Local Guest Mode"}
            </p>
          </div>

          {/* Flat Hairline Settings List (no cards) */}
          <div className="divide-y divide-black/[0.07] border-y border-black/[0.07]">
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div
                  id="auto-save-label"
                  className="font-heading text-[14px] md:text-[15px] font-semibold text-text"
                >
                  Auto-Save Results
                </div>
                <div
                  id="auto-save-desc"
                  className="font-body text-[12px] md:text-[13px] text-text-muted mt-0.5"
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
                className={`w-11 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 focus-visible:ring-offset-2 ${
                  profile.auto_save ? "bg-secondary justify-end" : "bg-border justify-start"
                }`}
              >
                <span className="w-5.5 h-5.5 rounded-full bg-white shadow-sm" />
              </button>
            </div>

            {user && (
              <div className="py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div
                    id="email-announcements-label"
                    className="font-heading text-[14px] md:text-[15px] font-semibold text-text"
                  >
                    Email Announcements
                  </div>
                  <div
                    id="email-announcements-desc"
                    className="font-body text-[12px] md:text-[13px] text-text-muted mt-0.5"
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
                  onClick={() => updateProfile({ marketing_opt_in: !profile.marketing_opt_in })}
                  className={`w-11 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 focus-visible:ring-offset-2 ${
                    profile.marketing_opt_in ? "bg-secondary justify-end" : "bg-border justify-start"
                  }`}
                >
                  <span className="w-5.5 h-5.5 rounded-full bg-white shadow-sm" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleExport}
              className="w-full py-4 flex items-center justify-between gap-3 hover:opacity-80 transition-opacity text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-lg"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Download size={17} className="text-text-muted shrink-0" />
                <div className="min-w-0">
                  <div className="font-heading text-[14px] md:text-[15px] font-semibold text-text">
                    Export Saved Matches
                  </div>
                  <div className="font-body text-[12px] md:text-[13px] text-text-muted mt-0.5">
                    Download all your paint codes as JSON
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-num text-xs font-bold text-text-muted tabular-nums">
                  {String(savedCount).padStart(2, "0")}
                </span>
                <ChevronRight size={15} className="text-text-soft" />
              </div>
            </button>
          </div>

          {/* Optional, Subtle Faded Buy Me a Malt Link */}
          <div className="mt-7 flex justify-center">
            <a
              href={BUY_ME_A_MALT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-3 py-2 rounded-full text-text-muted/65 hover:text-text-muted hover:bg-black/[0.03] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <MaltIcon
                size={16}
                className="grayscale opacity-65 group-hover:grayscale-0 group-hover:opacity-100 transition-all"
              />
              <span className="font-body text-[12.5px]">
                Buy Me a Malt <span className="text-text-soft/75">· optional</span>
              </span>
              <ArrowUpRight
                size={13}
                className="opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
              />
            </a>
          </div>
        </div>
      </div>

      <BottomDock />
    </div>
  );
}
