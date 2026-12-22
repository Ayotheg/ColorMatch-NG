import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Cloud, LogOut, Download, ChevronRight, LogIn } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import { MaltSupportCard } from "../components/BuyMeAMalt";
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
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-1 md:pt-8 pb-8 scrollbar-none">
        <div className="max-w-6xl mx-auto w-full">
          <p className="font-button text-[9.5px] lg:text-[11px] font-bold tracking-[0.09em] uppercase text-text-soft mb-1">
            ACCOUNT SETTINGS
          </p>
          <h1 className="font-display text-[26px] md:text-[36px] lg:text-[42px] font-extrabold text-text leading-[1.12] tracking-[-0.03em] mb-4 md:mb-8">
            Your <span className="text-primary">Profile</span>
          </h1>

          <div className="md:grid md:grid-cols-12 md:gap-8 md:items-start">
            {/* Left Column: Identity Card */}
            <div className="md:col-span-5 mb-5 md:mb-0">
              <div className="atelier-card p-5 lg:p-8 rounded-[26px] lg:rounded-[30px] flex items-center md:flex-col md:text-center gap-4 lg:gap-5">
                <div className="w-14 h-14 md:w-22 md:h-22 rounded-[20px] lg:rounded-[24px] bg-gradient-to-br from-[#255E48] to-[#163B2D] text-white font-num text-xl md:text-3xl font-extrabold flex items-center justify-center shadow-md shrink-0">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-title text-[18px] md:text-2xl font-extrabold text-text truncate">
                    {user ? profile.full_name || "Studio Member" : "Walk-In Guest"}
                  </h2>
                  <p className="font-body text-xs md:text-sm text-text-muted truncate mt-1">
                    {user ? user.email : "Sign in to sync palettes across devices"}
                  </p>
                  {!user && (
                    <div className="inline-flex items-center gap-1.5 mt-3 bg-secondary-light text-secondary px-3.5 py-1.5 rounded-full font-heading text-[11px] lg:text-xs font-semibold">
                      <Cloud size={13} />
                      <span>Local Guest Mode</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Studio Preferences & Auth Action */}
            <div className="md:col-span-7">
              <p className="font-button text-[10px] lg:text-[11px] font-bold tracking-[0.09em] uppercase text-text-soft mb-2.5 pl-1">
                STUDIO PREFERENCES
              </p>
              <div className="atelier-card rounded-[24px] lg:rounded-[28px] overflow-hidden mb-6">

                <div className="px-4 lg:px-6 py-3.5 lg:py-5 flex items-center justify-between border-b border-black/5">
                  <div>
                    <div
                      id="auto-save-label"
                      className="font-heading text-[13.5px] lg:text-[15.5px] font-semibold text-text"
                    >
                      Auto-Save Results
                    </div>
                    <div
                      id="auto-save-desc"
                      className="font-body text-[11.5px] lg:text-[13px] text-text-muted mt-0.5"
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
                    className={`w-12 h-7 rounded-full p-0.5 transition-colors cursor-pointer flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/60 focus-visible:ring-offset-2 ${
                      profile.auto_save ? "bg-secondary justify-end" : "bg-border justify-start"
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-white shadow-sm" />
                  </button>
                </div>

                {user && (
                  <div className="px-4 lg:px-6 py-3.5 lg:py-5 flex items-center justify-between border-b border-black/5">
                    <div className="pr-3">
                      <div
                        id="email-announcements-label"
                        className="font-heading text-[13.5px] lg:text-[15.5px] font-semibold text-text"
                      >
                        Email Announcements
                      </div>
                      <div
                        id="email-announcements-desc"
                        className="font-body text-[11.5px] lg:text-[13px] text-text-muted mt-0.5"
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
                  className="w-full px-4 lg:px-6 py-3.5 lg:py-5 flex items-center justify-between hover:bg-black/[0.02] transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60"
                >
                  <div className="flex items-center gap-3">
                    <Download size={18} className="text-text-muted" />
                    <div>
                      <div className="font-heading text-[13.5px] lg:text-[15.5px] font-semibold text-text">
                        Export Saved Matches
                      </div>
                      <div className="font-body text-[11.5px] lg:text-[13px] text-text-muted mt-0.5">
                        Download all your paint codes as JSON
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-num text-xs lg:text-sm font-extrabold text-text bg-surface-alt px-2.5 py-1 rounded-full">
                      {String(savedCount).padStart(2, "0")}
                    </span>
                    <ChevronRight size={16} className="text-text-soft" />
                  </div>
                </button>
              </div>

              <p className="font-button text-[10px] lg:text-[11px] font-bold tracking-[0.09em] uppercase text-text-soft mb-2.5 pl-1">
                SUPPORT THE CREATOR
              </p>
              <div className="atelier-card rounded-[24px] lg:rounded-[28px] overflow-hidden mb-6">
                <MaltSupportCard />
              </div>

              {user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full lg:w-auto lg:px-8 h-12 lg:h-[52px] rounded-full bg-[#FFF7F6] border border-[#B4473A]/20 text-[#B4473A] font-heading text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#FEECE9] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4473A]/55 focus-visible:ring-offset-2"
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate("/auth")}
                  className="w-full lg:w-auto lg:px-10 h-12 lg:h-[52px] rounded-full btn-terracotta text-white font-button text-xs font-bold tracking-[0.07em] uppercase flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2"
                >
                  <LogIn size={16} />
                  <span>Sign In or Create Account</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <BottomDock />
    </div>
  );
}
