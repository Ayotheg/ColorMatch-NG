import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Cloud, LogOut, Download, ChevronRight, LogIn } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import BottomDock from "../components/BottomDock";
import { fetchSavedMatches } from "../utils/matchesService";

const BRAND_OPTIONS = ["Finecoat / Shield", "Prestige Paint", "Dulux Nigeria"];

export default function Profile() {
  const { setNavbar } = useNavbar();
  const { user, profile, initials, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [savedCount, setSavedCount] = useState(0);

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

  useEffect(() => {
    fetchSavedMatches(user).then((rows) => setSavedCount(rows.length));
  }, [user]);

  const cycleBrand = () => {
    const idx = BRAND_OPTIONS.indexOf(profile.preferred_brand);
    const next = BRAND_OPTIONS[(idx + 1) % BRAND_OPTIONS.length];
    updateProfile({ preferred_brand: next });
  };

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
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 pt-1 md:pt-6 pb-6 scrollbar-none">
        <div className="max-w-4xl mx-auto w-full">
          <p className="font-button text-[9.5px] font-bold tracking-[0.09em] uppercase text-text-soft mb-0.5">
            ACCOUNT SETTINGS
          </p>
          <h1 className="font-title text-[26px] md:text-[34px] font-black text-text mb-4 md:mb-6">
            Your <span className="font-brand font-extrabold text-primary">Profile</span>
          </h1>

          <div className="md:grid md:grid-cols-12 md:gap-6 md:items-start">
            {/* Left Column: Identity Card */}
            <div className="md:col-span-5 mb-5 md:mb-0">
              <div className="atelier-card p-5 rounded-[26px] flex items-center md:flex-col md:text-center gap-4">
                <div className="w-14 h-14 md:w-20 md:h-20 rounded-[20px] bg-gradient-to-br from-[#255E48] to-[#163B2D] text-white font-num text-xl md:text-2xl font-extrabold flex items-center justify-center shadow-md shrink-0">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-title text-[18px] md:text-xl font-extrabold text-text truncate">
                    {user ? profile.full_name || "Studio Member" : "Walk-In Guest"}
                  </h2>
                  <p className="font-body text-xs text-text-muted truncate mt-0.5">
                    {user ? user.email : "Sign in to sync palettes across devices"}
                  </p>
                  <div className="inline-flex items-center gap-1.5 mt-2.5 bg-secondary-light text-secondary px-3 py-1 rounded-full font-heading text-[10.5px] font-semibold">
                    <Cloud size={12} />
                    <span>{user ? "Synced with Supabase" : "Local Guest Mode"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Paint Preferences & Auth Action */}
            <div className="md:col-span-7">
              <p className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-text-soft mb-2 pl-1">
                PAINT PREFERENCES
              </p>
              <div className="atelier-card rounded-[24px] overflow-hidden mb-5">
                <button
                  type="button"
                  onClick={cycleBrand}
                  className="w-full px-4 py-3.5 flex items-center justify-between border-b border-black/5 hover:bg-black/[0.02] transition-colors text-left cursor-pointer"
                >
                  <div>
                    <div className="font-heading text-[13.5px] font-semibold text-text">
                      Preferred Paint Brand
                    </div>
                    <div className="font-body text-[11.5px] text-text-muted">
                      Tap to switch catalog preference
                    </div>
                  </div>
                  <span className="font-heading text-xs font-semibold text-primary">
                    {profile.preferred_brand}
                  </span>
                </button>

                <div className="px-4 py-3.5 flex items-center justify-between border-b border-black/5">
                  <div>
                    <div className="font-heading text-[13.5px] font-semibold text-text">
                      Auto-Save Results
                    </div>
                    <div className="font-body text-[11.5px] text-text-muted">
                      Store every match in your history
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={profile.auto_save}
                    onClick={() => updateProfile({ auto_save: !profile.auto_save })}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center ${
                      profile.auto_save ? "bg-secondary justify-end" : "bg-border justify-start"
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleExport}
                  className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-black/[0.02] transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <Download size={16} className="text-text-muted" />
                    <div>
                      <div className="font-heading text-[13.5px] font-semibold text-text">
                        Export Saved Matches
                      </div>
                      <div className="font-body text-[11.5px] text-text-muted">
                        Download all your paint codes as JSON
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-num text-xs font-extrabold text-text">
                      {String(savedCount).padStart(2, "0")}
                    </span>
                    <ChevronRight size={15} className="text-text-soft" />
                  </div>
                </button>
              </div>

              {user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full h-12 rounded-full bg-[#FFF7F6] border border-[#B4473A]/20 text-[#B4473A] font-heading text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#FEECE9] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate("/auth")}
                  className="w-full h-12 rounded-full btn-terracotta text-white font-button text-xs font-bold tracking-[0.07em] uppercase flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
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
