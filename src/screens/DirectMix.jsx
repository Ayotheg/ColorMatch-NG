import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  X,
  Check,
  ArrowLeftRight,
  ArrowRight,
  Bookmark,
  Share,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import RoomPreviewDiagram from "../components/RoomPreviewDiagram";
import {
  emulsionColors,
  texcoatColors,
  CATALOG_BY_ID,
} from "../data/colors.js";
import {
  describePairingRelationship,
  getRecommendedPairings,
  hydrateShade,
  scorePairingHarmony,
} from "../utils/colorEngine.js";
import { saveColorMatch } from "../utils/matchesService";
import { shareOrDownloadResultImage } from "../utils/generateResultCardImage";

const INTERIOR_FAMILIES = [
  { id: "all", label: "Popular" },
  { id: "white", label: "Whites" },
  { id: "cream", label: "Creams" },
  { id: "beige", label: "Beiges" },
  { id: "blue", label: "Blues" },
  { id: "green", label: "Greens" },
  { id: "orange", label: "Oranges" },
  { id: "brown", label: "Earthy" },
  { id: "yellow", label: "Yellows" },
  { id: "grey", label: "Greys" },
];

const EXTERIOR_FAMILIES = [
  { id: "all", label: "Popular" },
  { id: "white", label: "Whites" },
  { id: "cream", label: "Creams" },
  { id: "beige", label: "Sand & Beige" },
  { id: "orange", label: "Terracotta" },
  { id: "green", label: "Greens" },
  { id: "red", label: "Reds" },
  { id: "brown", label: "Browns" },
  { id: "grey", label: "Greys" },
];

const POPULAR_TAGS = ["popular", "versatile", "classic"];

function filterPool(pool, family, query) {
  const q = query.trim().toLowerCase();
  if (q) {
    return pool.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.finecoatCode?.toLowerCase().includes(q) ||
        c.prestigeCode?.toLowerCase().includes(q) ||
        c.family?.toLowerCase().includes(q)
    );
  }
  if (family === "all") {
    return pool.filter((c) => c.tags?.some((t) => POPULAR_TAGS.includes(t)));
  }
  if (family === "grey") {
    return pool.filter((c) => c.family === "grey" || c.family === "black");
  }
  return pool.filter((c) => c.family === family);
}

function getHarmonyBadge(score) {
  if (score >= 48) {
    return {
      label: "Great Match",
      tone: "bg-secondary-light text-secondary border-secondary/20",
      ok: true,
    };
  }
  if (score >= 18) {
    return {
      label: "Clean Contrast",
      tone: "bg-primary-soft text-primary border-primary/20",
      ok: true,
    };
  }
  return {
    label: "Low Contrast / Risky",
    tone: "bg-amber-50 text-amber-800 border-amber-200",
    ok: false,
  };
}

export default function DirectMix() {
  const { setNavbar } = useNavbar();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const initialShade = location.state?.primaryId
    ? CATALOG_BY_ID[location.state.primaryId] || null
    : null;
  const initialMode =
    location.state?.mode ||
    (initialShade?.id?.startsWith("tex-") ? "exterior" : "interior");

  const [mode, setMode] = useState(initialMode);
  const [finish, setFinish] = useState(initialMode === "exterior" ? "Texcoat" : "Emulsion");
  const [primaryId, setPrimaryId] = useState(
    initialShade?.id || (initialMode === "exterior" ? "tex-17-01" : "int-7082")
  );
  const [pairStyle, setPairStyle] = useState("balanced"); // 'balanced' | 'safe' | 'bold' | 'custom'
  const [customPairId, setCustomPairId] = useState(null);
  const [pickingSlot, setPickingSlot] = useState("primary"); // 'primary' | 'pair'
  const [family, setFamily] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [savedKey, setSavedKey] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const previewRef = useRef(null);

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

  const isExterior = mode === "exterior";
  const pool = isExterior ? texcoatColors : emulsionColors;
  const families = isExterior ? EXTERIOR_FAMILIES : INTERIOR_FAMILIES;
  const effectiveFinish = isExterior ? "Texcoat" : finish;

  const primaryRaw = useMemo(
    () => pool.find((c) => c.id === primaryId) || pool[0],
    [pool, primaryId]
  );

  const hydratedPrimary = useMemo(
    () =>
      hydrateShade(primaryRaw, {
        use: isExterior ? "Main Facade" : "Main walls",
      }),
    [primaryRaw, isExterior]
  );

  const recommendedList = useMemo(() => {
    const engineStyle = pairStyle === "custom" ? "balanced" : pairStyle;
    return getRecommendedPairings(hydratedPrimary, {
      isExterior,
      style: engineStyle,
      limit: 6,
    });
  }, [hydratedPrimary, isExterior, pairStyle]);

  const activePair = useMemo(() => {
    if (customPairId && customPairId !== primaryRaw.id) {
      const found = pool.find((c) => c.id === customPairId);
      if (found) {
        const hydrated = hydrateShade(found, {
          use: isExterior ? "Trim / Lower Band" : "Standout wall",
        });
        const rel = describePairingRelationship(hydratedPrimary, hydrated, { isExterior });
        const score = scorePairingHarmony(hydratedPrimary, hydrated, {
          isExterior,
          style: "balanced",
        });
        return { ...hydrated, ...rel, pairingScore: score };
      }
    }
    return recommendedList[0] || null;
  }, [customPairId, primaryRaw.id, pool, isExterior, hydratedPrimary, recommendedList]);

  const harmonyBadge = useMemo(
    () => (activePair ? getHarmonyBadge(activePair.pairingScore ?? 40) : null),
    [activePair]
  );

  const filteredColors = useMemo(
    () => filterPool(pool, family, searchQuery),
    [pool, family, searchQuery]
  );

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2400);
  };

  const handleModeSwitch = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setFamily("all");
    setSearchQuery("");
    setCustomPairId(null);
    setPickingSlot("primary");
    if (nextMode === "exterior") {
      setFinish("Texcoat");
      setPrimaryId("tex-17-01");
    } else {
      setFinish("Emulsion");
      setPrimaryId("int-7082");
    }
  };

  const handleSelectSwatch = (shade) => {
    if (pickingSlot === "pair") {
      if (shade.id === primaryRaw.id) return;
      setCustomPairId(shade.id);
      setPairStyle("custom");
      setPickingSlot("primary");
      return;
    }
    setPrimaryId(shade.id);
    if (customPairId === shade.id) {
      setCustomPairId(null);
    }
  };

  const handleSwapColors = () => {
    if (!activePair) return;
    const oldPrimary = primaryRaw.id;
    setPrimaryId(activePair.id);
    setCustomPairId(oldPrimary);
    setPairStyle("custom");
  };

  const buildResultPayload = () => {
    const pairings = [];
    if (!isExterior) {
      pairings.push(
        hydrateShade(CATALOG_BY_ID["int-bw"], { use: "Ceiling" }) || {
          id: "int-bw",
          name: "Brilliant White",
          code: "BW",
          hex: "#F8F8F5",
          use: "Ceiling",
        }
      );
    }
    if (activePair) {
      pairings.push(activePair);
    }
    return {
      primary: hydratedPrimary,
      pairings,
      reason: activePair
        ? `${hydratedPrimary.name} (${hydratedPrimary.code}) paired directly with ${activePair.name} (${activePair.code}) in ${effectiveFinish}.`
        : `${hydratedPrimary.name} (${hydratedPrimary.code}) in ${effectiveFinish}.`,
      pairingWhy: activePair?.harmonyExplanation || "",
      singleColor: !activePair,
    };
  };

  const handleOpenMixingSlip = () => {
    const result = buildResultPayload();
    navigate("/results", {
      state: {
        result,
        savedMatch: {
          room: isExterior ? "Exterior" : "Living Room",
          paintType: effectiveFinish,
          who: "Direct Mix",
          primary: result.primary,
          pairings: result.pairings,
          reason: result.reason,
        },
      },
    });
  };

  const currentComboKey = `${primaryRaw.id}:${activePair?.id || "none"}:${effectiveFinish}`;
  const isSaved = savedKey === currentComboKey;

  const handleSaveMix = async () => {
    if (saving || isSaved) return;
    setSaving(true);
    try {
      const result = buildResultPayload();
      await saveColorMatch({
        user,
        quizState: {
          room: isExterior ? "Exterior" : "Living Room",
          paintType: effectiveFinish,
          who: "Direct Mix",
          colorInMind: hydratedPrimary.name,
          matching: [],
          concerns: [],
        },
        result,
      });
      setSavedKey(currentComboKey);
      showToast(user ? "Mix saved to your account" : "Mix saved on this device");
    } catch {
      showToast("Could not save right now");
    } finally {
      setSaving(false);
    }
  };

  const handleShareMix = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const result = buildResultPayload();
      await shareOrDownloadResultImage({
        room: isExterior ? "Exterior Facade" : "Direct Mix",
        paintType: effectiveFinish,
        primary: result.primary,
        pairings: result.pairings,
        reason: result.reason,
        forceDownload: false,
      });
      showToast("Mixing slip image ready");
    } catch {
      showToast("Could not export image");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      data-testid="direct-mix-screen"
      className="flex-1 min-h-0 flex flex-col overflow-hidden bg-white relative"
    >
      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100]">
          <div className="bg-text text-white rounded-full shadow-xl py-2.5 px-5 flex items-center gap-2 whitespace-nowrap">
            <CheckCircle2 size={15} className="text-[#5EC79A]" />
            <span className="font-heading text-xs lg:text-sm font-semibold">{toastMsg}</span>
          </div>
        </div>
      )}

      {/* Mobile Slim Studio Header (~52px) */}
      <header className="md:hidden shrink-0 bg-white/95 backdrop-blur-md border-b border-black/[0.06] px-4 pt-[max(0.65rem,env(safe-area-inset-top))] pb-2.5 flex items-center justify-between gap-2 z-20">
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/saved"))}
          aria-label="Close Direct Mix"
          className="w-9 h-9 rounded-full bg-[#F6F5F2] hover:bg-[#ECEAE5] border border-black/[0.06] text-text flex items-center justify-center active:scale-92 transition-all cursor-pointer shrink-0"
        >
          <X size={16} strokeWidth={2.2} />
        </button>

        <button
          type="button"
          onClick={() => previewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className="flex items-center gap-2 min-w-0 px-2.5 py-1 rounded-full bg-[#F6F5F2] border border-black/[0.06] cursor-pointer"
        >
          <div className="flex items-center -space-x-1.5 shrink-0">
            <span
              className="w-4 h-4 rounded-full border-2 border-white shadow-xs"
              style={{ backgroundColor: hydratedPrimary.hex }}
            />
            {activePair && (
              <span
                className="w-4 h-4 rounded-full border-2 border-white shadow-xs"
                style={{ backgroundColor: activePair.hex }}
              />
            )}
          </div>
          <span className="font-display text-[12.5px] font-bold tracking-normal text-text truncate">
            {hydratedPrimary.name}
          </span>
        </button>

        <div className="inline-flex items-center p-0.5 rounded-full bg-[#F6F5F2] border border-black/[0.06] shrink-0">
          <button
            type="button"
            onClick={() => handleModeSwitch("interior")}
            className={`px-2.5 py-1 rounded-full font-heading text-[11px] font-semibold transition-colors cursor-pointer ${
              !isExterior ? "bg-text text-white" : "text-text-muted"
            }`}
          >
            Indoor
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch("exterior")}
            className={`px-2.5 py-1 rounded-full font-heading text-[11px] font-semibold transition-colors cursor-pointer ${
              isExterior ? "bg-text text-white" : "text-text-muted"
            }`}
          >
            Outdoor
          </button>
        </div>
      </header>

      {/* Main Scrollable Stage */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 pb-10 scrollbar-none">
        <div className="max-w-6xl mx-auto w-full">
          {/* Top Title & Mode Switch (Desktop) */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5 lg:mb-6">
            <div>
              <h1 className="font-display text-[26px] sm:text-[32px] lg:text-[40px] font-extrabold text-text leading-[1.12] tracking-[-0.03em]">
                Direct <span className="text-primary">Mix</span>
              </h1>
              <p className="font-body text-[13.5px] sm:text-[15px] text-text-muted mt-1 leading-relaxed">
                Pick one Nigerian paint shade and pair it instantly — no 6-step quiz needed.
              </p>
            </div>

            <div className="hidden md:flex items-center gap-2.5 shrink-0">
              <div className="inline-flex items-center p-1 rounded-full bg-[#F5F5F4] border border-border">
                <button
                  type="button"
                  onClick={() => handleModeSwitch("interior")}
                  className={`px-4 py-1.5 rounded-full font-heading text-xs font-semibold transition-all cursor-pointer ${
                    !isExterior ? "bg-text text-white shadow-xs" : "text-text-muted hover:text-text"
                  }`}
                >
                  Interior (Emulsion / Satin)
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch("exterior")}
                  className={`px-4 py-1.5 rounded-full font-heading text-xs font-semibold transition-all cursor-pointer ${
                    isExterior ? "bg-text text-white shadow-xs" : "text-text-muted hover:text-text"
                  }`}
                >
                  Exterior (Texcoat)
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate("/step1-room")}
                className="h-9 px-3.5 rounded-full bg-[#F5F5F4] hover:bg-primary-soft text-text-muted hover:text-primary border border-border font-heading text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <SlidersHorizontal size={13} />
                <span>Guided 6-Step</span>
              </button>
            </div>
          </div>

          {/* Mobile: Chart & Pairings FIRST, Live Preview BELOW | Desktop: 12-Col Split (Preview Left, Chart Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LIVE PREVIEW & MIXER (2nd on mobile, Sticky Left 5 Cols on desktop) */}
            <div
              ref={previewRef}
              className="order-2 lg:order-1 lg:col-span-5 space-y-4 lg:sticky lg:top-4 scroll-mt-4"
            >
              <div className="lg:hidden flex items-center justify-between pt-2 border-t border-black/[0.06]">
                <span className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-text-soft">
                  LIVE ROOM PREVIEW
                </span>
                <span className="font-num text-[11px] font-bold text-primary">
                  {hydratedPrimary.code}
                  {activePair ? ` + ${activePair.code}` : ""}
                </span>
              </div>
              {/* Active 2-Shade Mixer Strip */}
              <div className="rounded-[24px] bg-[#F9F8F6] border border-border p-3.5 sm:p-4">
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
                  {/* Primary Shade Slot */}
                  <button
                    type="button"
                    onClick={() => setPickingSlot("primary")}
                    className={`text-left p-2.5 rounded-2xl bg-white border transition-all cursor-pointer ${
                      pickingSlot === "primary"
                        ? "border-primary ring-2 ring-primary/15"
                        : "border-black/[0.08] hover:border-black/20"
                    }`}
                  >
                    <div
                      className="h-12 rounded-xl border border-black/10 mb-2"
                      style={{ backgroundColor: hydratedPrimary.hex }}
                    />
                    <div className="font-button text-[9px] font-bold tracking-[0.08em] uppercase text-primary">
                      MAIN WALL
                    </div>
                    <div className="font-display text-[13px] font-bold tracking-normal text-text truncate">
                      {hydratedPrimary.name}
                    </div>
                    <div className="font-num text-[11px] font-bold text-text-muted">
                      Code {hydratedPrimary.code}
                    </div>
                  </button>

                  {/* Swap Button */}
                  <button
                    type="button"
                    onClick={handleSwapColors}
                    aria-label="Swap main and paired colors"
                    title="Swap colors"
                    className="w-9 h-9 rounded-full bg-white hover:bg-primary hover:text-white border border-border text-text flex items-center justify-center shadow-xs active:scale-92 transition-all cursor-pointer shrink-0"
                  >
                    <ArrowLeftRight size={15} />
                  </button>

                  {/* Paired Shade Slot */}
                  <button
                    type="button"
                    onClick={() => setPickingSlot("pair")}
                    className={`text-left p-2.5 rounded-2xl bg-white border transition-all cursor-pointer ${
                      pickingSlot === "pair"
                        ? "border-primary ring-2 ring-primary/15"
                        : "border-black/[0.08] hover:border-black/20"
                    }`}
                  >
                    <div
                      className="h-12 rounded-xl border border-black/10 mb-2"
                      style={{ backgroundColor: activePair?.hex || "#EAD8A4" }}
                    />
                    <div className="font-button text-[9px] font-bold tracking-[0.08em] uppercase text-secondary">
                      {isExterior ? "TRIM / BAND" : "PAIR / ACCENT"}
                    </div>
                    <div className="font-display text-[13px] font-bold tracking-normal text-text truncate">
                      {activePair?.name || "Choose 2nd"}
                    </div>
                    <div className="font-num text-[11px] font-bold text-text-muted">
                      {activePair ? `Code ${activePair.code}` : "Tap to pick"}
                    </div>
                  </button>
                </div>

                {/* Live Harmony Verdict */}
                {activePair && harmonyBadge && (
                  <div className="mt-3 pt-3 border-t border-black/[0.06] flex items-start gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-heading text-[10.5px] font-semibold shrink-0 ${harmonyBadge.tone}`}
                    >
                      {harmonyBadge.ok ? (
                        <Sparkles size={11} />
                      ) : (
                        <AlertTriangle size={11} />
                      )}
                      <span>{harmonyBadge.label}</span>
                    </span>
                    <p className="font-body text-[12px] text-text-muted leading-snug">
                      {activePair.harmonyExplanation}
                    </p>
                  </div>
                )}
              </div>

              {/* Live Architectural Room Preview */}
              <RoomPreviewDiagram
                primary={hydratedPrimary}
                standout={activePair}
                isExterior={isExterior}
                paintType={effectiveFinish}
                showCeiling={!isExterior}
                singleColor={!activePair}
              />

              {/* Finish Toggle + Primary Actions */}
              <div className="space-y-2.5">
                {!isExterior && (
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-[#F9F8F6] border border-border">
                    <span className="font-button text-[9.5px] font-bold tracking-[0.09em] uppercase text-text-soft">
                      FINISH
                    </span>
                    <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-white border border-border">
                      {["Emulsion", "Satin"].map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setFinish(f)}
                          className={`px-3 py-1 rounded-full font-heading text-xs font-semibold transition-colors cursor-pointer ${
                            finish === f ? "bg-text text-white" : "text-text-muted hover:text-text"
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleOpenMixingSlip}
                    className="flex-1 h-12 rounded-xl bg-primary hover:bg-primary-hover text-white font-display text-sm font-semibold tracking-normal inline-flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <span>Open Mixing Slip</span>
                    <ArrowRight size={15} />
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveMix}
                    aria-label="Save this mix"
                    title="Save mix"
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer ${
                      isSaved
                        ? "bg-secondary-light text-secondary border-secondary/25"
                        : "bg-[#F6F5F2] hover:bg-white text-text border-border"
                    }`}
                  >
                    <Bookmark size={17} fill={isSaved ? "currentColor" : "none"} />
                  </button>

                  <button
                    type="button"
                    disabled={exporting}
                    onClick={handleShareMix}
                    aria-label="Share mixing slip image"
                    title="Share PNG"
                    className="w-12 h-12 rounded-xl bg-[#F6F5F2] hover:bg-white border border-border text-text flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer"
                  >
                    <Share size={17} />
                  </button>
                </div>
              </div>
            </div>

            {/* CHART PICKER & INSTANT PAIRINGS (1st on mobile, Right 7 Cols on desktop) */}
            <div className="order-1 lg:order-2 lg:col-span-7 flex flex-col gap-5 lg:gap-6">
              {/* Full Verified Chart Picker — FIRST on mobile so users pick their shade immediately */}
              <div className="order-1 lg:order-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-text-soft">
                      {pickingSlot === "pair"
                        ? "TAP ANY SHADE AS 2ND COLOR"
                        : "1. PICK YOUR MAIN SHADE"}
                    </span>
                    {pickingSlot === "pair" && (
                      <button
                        type="button"
                        onClick={() => setPickingSlot("primary")}
                        className="font-heading text-[11px] font-semibold text-primary underline cursor-pointer"
                      >
                        Done
                      </button>
                    )}
                  </div>

                  <label className="sm:w-[240px] flex items-center gap-2 bg-[#F5F5F4] border border-black/[0.08] focus-within:bg-white focus-within:border-primary rounded-full px-3.5 py-2 transition-all">
                    <Search size={14} className="text-text-soft shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search shade or code..."
                      className="w-full bg-transparent text-[16px] sm:text-xs font-body text-text placeholder:text-text-soft focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="text-text-soft hover:text-text cursor-pointer"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </label>
                </div>

                {/* Family Pills */}
                {!searchQuery && (
                  <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-2 mb-2.5 lg:flex-wrap">
                    {families.map((fam) => (
                      <button
                        key={fam.id}
                        type="button"
                        onClick={() => setFamily(fam.id)}
                        className={`shrink-0 font-heading text-[12px] font-semibold px-3 py-1 rounded-full transition-all cursor-pointer ${
                          family === fam.id
                            ? "bg-text text-white"
                            : "bg-[#F5F5F4] text-text-muted border border-black/[0.06] hover:text-text"
                        }`}
                      >
                        {fam.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Swatch Fan Grid — compact scrollable height on mobile so pairings & preview stay close */}
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-2.5 max-h-[250px] sm:max-h-[300px] lg:max-h-[380px] overflow-y-auto pr-0.5 scrollbar-none">
                  {filteredColors.map((item) => {
                    const isMain = item.id === primaryRaw.id;
                    const isSecond = activePair?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSwatch(item)}
                        className={`text-left rounded-[14px] overflow-hidden bg-white transition-all cursor-pointer ${
                          isMain
                            ? "ring-2 ring-primary ring-offset-1 shadow-md"
                            : isSecond
                            ? "ring-2 ring-secondary ring-offset-1 shadow-sm"
                            : "border border-black/[0.09] hover:border-black/25 hover:shadow-sm"
                        }`}
                      >
                        <div
                          className="h-12 sm:h-14 lg:aspect-[5/4] lg:h-auto w-full relative border-b border-black/[0.06]"
                          style={{ backgroundColor: item.hex }}
                        >
                          {(isMain || isSecond) && (
                            <span
                              className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full font-num text-[9px] font-extrabold text-white shadow ${
                                isMain ? "bg-primary" : "bg-secondary"
                              }`}
                            >
                              {isMain ? "1" : "2"}
                            </span>
                          )}
                        </div>
                        <div className="p-1.5 sm:p-2">
                          <div className="font-display text-[11px] sm:text-[11.5px] font-bold tracking-normal text-text truncate">
                            {item.name}
                          </div>
                          <div className="font-num text-[9.5px] sm:text-[10px] font-bold text-text-soft truncate">
                            {item.code}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Instant Color-Engine Pairings Strip — 2nd on mobile right below the chart */}
              <div className="order-2 lg:order-1">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <p className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-primary">
                    2. PAIR WITH {hydratedPrimary.name.toUpperCase()}
                  </p>

                  <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-[#F5F5F4] border border-border">
                    {[
                      { id: "balanced", label: "Best" },
                      { id: "safe", label: "Soft" },
                      { id: "bold", label: "Bold" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setPairStyle(st.id);
                          setCustomPairId(null);
                        }}
                        className={`px-3 py-1 rounded-full font-heading text-[11.5px] font-semibold transition-all cursor-pointer ${
                          pairStyle === st.id
                            ? "bg-text text-white"
                            : "text-text-muted hover:text-text"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2 sm:gap-2.5">
                  {recommendedList.map((pair) => {
                    const isActive = activePair?.id === pair.id;
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        onClick={() => {
                          setCustomPairId(pair.id);
                        }}
                        className={`text-left rounded-[14px] overflow-hidden bg-white transition-all cursor-pointer ${
                          isActive
                            ? "ring-2 ring-primary ring-offset-1 shadow-md"
                            : "border border-black/[0.09] hover:border-black/20 hover:shadow-sm"
                        }`}
                      >
                        <div
                          className="h-12 sm:h-14 w-full relative border-b border-black/[0.06]"
                          style={{ backgroundColor: pair.hex }}
                        >
                          {isActive && (
                            <span className="absolute inset-0 flex items-center justify-center">
                              <span className="w-5 h-5 rounded-full bg-white text-primary flex items-center justify-center shadow">
                                <Check size={12} strokeWidth={3} />
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="p-1.5 sm:p-2">
                          <div className="font-display text-[11px] sm:text-[12px] font-bold tracking-normal text-text truncate">
                            {pair.name}
                          </div>
                          <div className="font-num text-[9.5px] sm:text-[10px] font-bold text-text-soft truncate">
                            {pair.code}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
