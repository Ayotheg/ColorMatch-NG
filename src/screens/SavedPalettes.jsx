import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Trash2, Cloud, Sparkles, Lock } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useAuth } from "../context/AuthContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import BottomDock from "../components/BottomDock";
import Button from "../components/Button";
import { fetchSavedMatches, deleteColorMatch } from "../utils/matchesService";

function formatShortDate(iso) {
  try {
    const d = new Date(iso);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    if (isToday) {
      return `Today · ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    }
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  } catch {
    return "Recent";
  }
}

function isLightHex(hex = "#88C0E0") {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

export default function SavedPalettes() {
  const { setNavbar } = useNavbar();
  const { user } = useAuth();
  const { resetQuiz } = useQuiz();
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeRoom, setActiveRoom] = useState("All");

  useEffect(() => {
    setNavbar({
      left: (
        <div className="pl-1.5">
          <BrandLockup onClick={() => navigate("/step1-room")} />
        </div>
      ),
      center: null,
      right: <GlassAccountChip showLabelWhenGuest />,
    });
  }, [setNavbar, navigate, user]);

  useEffect(() => {
    let active = true;
    fetchSavedMatches(user)
      .then((rows) => {
        if (active) setMatches(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const rooms = useMemo(() => {
    const unique = Array.from(new Set(matches.map((m) => m.room).filter(Boolean)));
    return ["All", ...unique];
  }, [matches]);

  const filtered = useMemo(() => {
    if (activeRoom === "All") return matches;
    return matches.filter((m) => m.room === activeRoom);
  }, [matches, activeRoom]);

  const totalCodes = useMemo(() => {
    return matches.reduce((sum, m) => sum + 1 + (m.pairings?.length || 0), 0);
  }, [matches]);

  const uniqueRoomCount = useMemo(() => {
    return new Set(matches.map((m) => m.room).filter(Boolean)).size;
  }, [matches]);

  const handleOpenMatch = (match) => {
    if (match?.who === "1-Color Catalog" && match?.primary?.id) {
      navigate("/catalog", {
        state: { selectedShadeId: match.primary.id },
      });
      return;
    }
    navigate("/results", {
      state: {
        result: {
          primary: match.primary,
          pairings: match.pairings,
          reason: match.reason,
        },
        savedMatch: match,
        fromSaved: true,
      },
    });
  };

  const handleDelete = async (e, matchId) => {
    e.stopPropagation();
    await deleteColorMatch({ user, matchId });
    setMatches((prev) => prev.filter((m) => m.id !== matchId));
  };

  const handleNewMatch = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-1 md:pt-6 pb-8 scrollbar-none">
        <div className="max-w-6xl mx-auto w-full">
          {/* Header + Manrope KPI Strip */}
          <div className="md:flex md:items-end md:justify-between md:gap-8 mb-4 md:mb-7">
            <div>
              <p className="font-button text-[9.5px] lg:text-[11px] font-bold tracking-[0.09em] uppercase text-text-soft mb-1">
                {user ? "CLOUD COLOR VAULT" : "LOCAL STUDIO VAULT"}
              </p>
              <h1 className="font-title text-[26px] md:text-[36px] lg:text-[42px] font-black text-text leading-tight mb-3 md:mb-0">
                Your <span className="font-brand font-extrabold text-primary">Palettes</span>
              </h1>
            </div>

            <div className="grid grid-cols-3 gap-2.5 lg:gap-3.5 md:w-[360px] lg:w-[400px]">
              <div className="atelier-card p-3 lg:p-4 rounded-[18px] lg:rounded-[20px]">
                <div className="font-num text-[20px] lg:text-[26px] font-extrabold text-text leading-tight">
                  {String(matches.length).padStart(2, "0")}
                </div>
                <div className="font-button text-[8.5px] lg:text-[10px] font-bold tracking-[0.08em] uppercase text-text-soft mt-0.5">
                  MATCHES
                </div>
              </div>
              <div className="atelier-card p-3 lg:p-4 rounded-[18px] lg:rounded-[20px]">
                <div className="font-num text-[20px] lg:text-[26px] font-extrabold text-primary leading-tight">
                  {String(uniqueRoomCount).padStart(2, "0")}
                </div>
                <div className="font-button text-[8.5px] lg:text-[10px] font-bold tracking-[0.08em] uppercase text-text-soft mt-0.5">
                  ROOMS
                </div>
              </div>
              <div className="atelier-card p-3 lg:p-4 rounded-[18px] lg:rounded-[20px]">
                <div className="font-num text-[20px] lg:text-[26px] font-extrabold text-secondary leading-tight">
                  {String(totalCodes).padStart(2, "0")}
                </div>
                <div className="font-button text-[8.5px] lg:text-[10px] font-bold tracking-[0.08em] uppercase text-text-soft mt-0.5">
                  CODES
                </div>
              </div>
            </div>
          </div>

          {/* Guest Sync Banner */}
          {!user && (
            <button
              type="button"
              onClick={() => navigate("/auth")}
              className="w-full mb-5 p-3.5 lg:p-4 rounded-[20px] lg:rounded-[22px] bg-secondary-light/75 border border-secondary/15 flex items-center gap-3.5 text-left hover:bg-secondary-light transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 lg:w-11 lg:h-11 rounded-xl bg-secondary text-white flex items-center justify-center shrink-0">
                <Cloud size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-heading text-xs lg:text-sm font-semibold text-text">
                  Sign in to sync palettes across devices
                </div>
                <p className="font-body text-[11px] lg:text-[13px] text-text-muted mt-0.5">
                  Guest matches stay on this browser until you link a free account.
                </p>
              </div>
              <ChevronRight size={18} className="text-secondary shrink-0" />
            </button>
          )}

          {/* Filter Pills */}
          {rooms.length > 1 && (
            <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1 mb-5">
              {rooms.map((rm) => (
                <button
                  key={rm}
                  type="button"
                  onClick={() => setActiveRoom(rm)}
                  className={`shrink-0 px-3.5 lg:px-5 py-1.5 lg:py-2 rounded-full font-heading text-xs lg:text-[13.5px] font-semibold transition-all cursor-pointer ${
                    activeRoom === rm
                      ? "bg-text text-white shadow-sm"
                      : "bg-white/85 text-text-muted border border-border/80 hover:text-text"
                  }`}
                >
                  {rm}
                </button>
              ))}
            </div>
          )}

          {/* Matches Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="atelier-card p-5 rounded-[26px] animate-pulse">
                  <div className="flex gap-3.5 items-center">
                    <div className="w-18 h-18 rounded-2xl bg-surface-alt" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-20 bg-surface-alt rounded" />
                      <div className="h-5 w-36 bg-surface-alt rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="atelier-card p-8 lg:p-10 rounded-[28px] text-center max-w-md mx-auto mt-6">
              <div className="w-14 h-14 rounded-2xl bg-primary-soft text-primary flex items-center justify-center mx-auto mb-4">
                {user ? <Sparkles size={24} /> : <Lock size={22} />}
              </div>
              <h2 className="font-title text-xl lg:text-2xl font-extrabold text-text mb-2">
                No saved palettes yet
              </h2>
              <p className="font-body text-xs lg:text-sm text-text-muted leading-relaxed max-w-[290px] mx-auto mb-6">
                Complete a 60-second color quiz and your AI paint recommendations will automatically appear here.
              </p>
              <Button label="Create First Match" onClick={handleNewMatch} glassCradle={false} />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
              {filtered.map((m) => {
                const primaryHex = m.primary?.hex || "#88C0E0";
                const textDark = isLightHex(primaryHex);
                return (
                  <div
                    key={m.id}
                    onClick={() => handleOpenMatch(m)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && handleOpenMatch(m)}
                    className="atelier-card p-4 lg:p-5 rounded-[24px] lg:rounded-[26px] hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer group flex flex-col"
                  >
                    <div className="flex items-start gap-3.5 lg:gap-4 mb-4">
                      <div
                        className="w-[62px] h-[62px] lg:w-[74px] lg:h-[74px] rounded-[16px] lg:rounded-[18px] border border-black/8 flex flex-col justify-end p-2 shrink-0 shadow-inner"
                        style={{ backgroundColor: primaryHex }}
                      >
                        <span
                          className={`font-num text-[10px] lg:text-[11px] font-extrabold ${
                            textDark ? "text-text/90" : "text-white/95"
                          }`}
                        >
                          {m.primary?.code || "—"}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 pt-0.5">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="font-button text-[9px] lg:text-[10px] font-bold tracking-[0.08em] uppercase text-primary truncate">
                            {m.room}
                          </span>
                          <span className="font-num text-[10px] lg:text-[11px] font-semibold text-text-soft shrink-0">
                            {formatShortDate(m.createdAt)}
                          </span>
                        </div>
                        <h3 className="font-title text-[17px] lg:text-[20px] font-extrabold text-text truncate leading-snug">
                          {m.primary?.name || "Custom Color"}
                        </h3>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="font-num text-[11px] lg:text-xs font-bold text-text-muted">
                            Code {m.primary?.code || "—"}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-text-soft" />
                          <span className="font-heading text-[10px] lg:text-[11px] font-semibold text-secondary bg-secondary-light px-2.5 py-0.5 rounded-full">
                            {m.paintType}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, m.id)}
                        aria-label="Delete saved match"
                        className="w-8 h-8 rounded-full flex items-center justify-center text-text-soft hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {/* Consistently aligned divider line right beneath every card header */}
                    <div className="pt-3 border-t border-black/6 flex flex-wrap gap-1.5">
                      <div className="inline-flex items-center gap-1.5 bg-bg border border-border/80 py-1 pl-1.5 pr-2.5 rounded-full">
                        <span className="w-3 h-3 rounded-full bg-white border border-black/15" />
                        <span className="font-num text-[10.5px] lg:text-[11.5px] font-bold text-text-muted">
                          BW Ceiling
                        </span>
                      </div>
                      {(m.pairings || [])
                        .filter((p) => !p.name?.toLowerCase().includes("brilliant white"))
                        .slice(0, 2)
                        .map((p, idx) => (
                          <div
                            key={idx}
                            className="inline-flex items-center gap-1.5 bg-bg border border-border/80 py-1 pl-1.5 pr-2.5 rounded-full"
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-black/15"
                              style={{ backgroundColor: p.hex || "#F5E6C8" }}
                            />
                            <span className="font-num text-[10.5px] lg:text-[11.5px] font-bold text-text-muted">
                              {p.code ? `${p.code} ` : ""}
                              {p.name}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <BottomDock />
    </div>
  );
}
