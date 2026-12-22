import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Share,
  Bookmark,
  X,
  CheckCircle2,
  MapPin,
  Palette,
  Cloud,
  Download,
  RotateCcw,
  Info,
  Sparkles,
  Paintbrush,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup } from "../components/Navbar";
import Button from "../components/Button";
import RoomPreviewDiagram from "../components/RoomPreviewDiagram";
import { saveColorMatch, deleteColorMatch } from "../utils/matchesService";
import { shareOrDownloadResultImage } from "../utils/generateResultCardImage";
import {
  describePairingRelationship,
  getBrightnessLabel,
  getPainterTip,
  getRecommendedPairings,
  getRoomRoleGuide,
  hydrateShade,
  isLightHex,
  resolveCatalogShade,
  shouldUseSingleColor,
} from "../utils/colorEngine.js";
import { CATALOG_BY_ID } from "../data/colors.js";

const DEFAULT_SAMPLE_RESULT = {
  primary: {
    id: "int-7082",
    name: "Sky Blue",
    code: "7082",
    hex: "#71B5B8",
    use: "Main walls",
  },
  pairings: [
    { id: "int-bw", name: "Brilliant White", code: "BW", hex: "#F8F8F5", use: "Ceiling" },
    { id: "int-3040", name: "Cream", code: "3040", hex: "#EAD8A4", use: "Standout wall" },
  ],
  reason:
    "Sky Blue keeps Nigerian living rooms cool, open, and airy in bright daylight while staying calm in the evening.",
  pairingWhy:
    "Warm Cream softens Sky Blue cleanly on 1 standout wall while standard Brilliant White overhead keeps the whole room bright.",
};

export default function Results() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const location = useLocation();
  const { quizState, resetQuiz } = useQuiz();
  const { user } = useAuth();

  const initialSaved = location.state?.savedMatch || null;
  const rawResult = location.state?.result || DEFAULT_SAMPLE_RESULT;

  const [savedRecord, setSavedRecord] = useState(initialSaved);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [styleChoice, setStyleChoice] = useState({ source: rawResult, mode: "ai" });

  const pairingStyle = styleChoice.source === rawResult ? styleChoice.mode : "ai";
  const setPairingStyle = (mode) => setStyleChoice({ source: rawResult, mode });

  const paintType = initialSaved?.paintType || quizState.paintType || "Emulsion";
  const roomName = initialSaved?.room || quizState.room || "Living Room";
  const whoName = initialSaved?.who || quizState.who || "";
  const isGloss = paintType === "Gloss";
  const isExterior = paintType === "Texcoat" || (roomName === "Exterior" && !isGloss);
  const finishScope = isExterior ? "texcoat" : "interior";
  const isSingleColor =
    Boolean(rawResult.singleColor) ||
    shouldUseSingleColor({ room: roomName, paintType, colorCountMode: quizState.colorCountMode });
  const matchCheck = rawResult.matchCheck || null;

  const {
    baseData,
    hydratedPrimary,
    aiNonCeilingPairings,
    safeOption,
    boldOption,
    brandBadge,
    showCeiling,
    isExteriorResult,
  } = useMemo(() => {
    const hp =
      resolveCatalogShade(rawResult.primary, {
        finish: finishScope,
        use: rawResult.primary?.use || "Main walls",
        preferredBrandVariant: rawResult.primary?.preferredBrandVariant || "either",
      }) || rawResult.primary;

    const primaryIsTex = Boolean(hp?.id?.startsWith("tex-")) || finishScope === "texcoat";

    const hps = (rawResult.pairings || []).map((p) => {
      const targetFinish =
        primaryIsTex && /gloss|gate|trim|door/i.test(p.use || "")
          ? "interior"
          : primaryIsTex
          ? "texcoat"
          : "interior";
      return (
        resolveCatalogShade(p, {
          finish: targetFinish,
          use: p.use || (primaryIsTex ? "Trim / Lower Band" : "Standout wall"),
          preferredBrandVariant: p.preferredBrandVariant || "either",
        }) || p
      );
    });

    const bb = hp?.brandLabel || "Finecoat & Prestige";
    const exteriorResult = paintType === "Texcoat" || Boolean(hp?.id?.startsWith("tex-"));
    const sc = !exteriorResult && paintType !== "Gloss";

    const aiNonCeiling = (isSingleColor ? [] : hps)
      .filter(
        (p) =>
          p &&
          p.id !== "int-bw" &&
          !/ceiling/i.test(p.use || "") &&
          !p.name?.toLowerCase().includes("brilliant white")
      )
      .map((p) => ({
        ...p,
        ...describePairingRelationship(hp, p, { isExterior: primaryIsTex }),
      }));

    const aiPrimaryId = aiNonCeiling[0]?.id;
    const safeList = getRecommendedPairings(hp, {
      isExterior: primaryIsTex,
      style: "safe",
      limit: 4,
    });
    const safePick = safeList[0] || aiNonCeiling[0] || null;

    const boldList = getRecommendedPairings(hp, {
      isExterior: primaryIsTex,
      style: "bold",
      limit: 6,
    });
    const boldPick =
      boldList.find((c) => c.id !== safePick?.id && c.id !== aiPrimaryId) ||
      boldList.find((c) => c.id !== safePick?.id) ||
      boldList[0] ||
      null;

    return {
      baseData: { ...rawResult, primary: hp, pairings: hps },
      hydratedPrimary: hp,
      aiNonCeilingPairings: aiNonCeiling,
      safeOption: safePick,
      boldOption: boldPick,
      brandBadge: bb,
      showCeiling: sc,
      isExteriorResult: exteriorResult,
    };
  }, [rawResult, finishScope, paintType, isSingleColor]);

  const activeNonCeilingPairings = useMemo(() => {
    if (pairingStyle === "safe" && safeOption) {
      const rest = aiNonCeilingPairings.slice(1).filter((p) => p.id !== safeOption.id);
      return [safeOption, ...rest];
    }
    if (pairingStyle === "bold" && boldOption) {
      const rest = aiNonCeilingPairings.slice(1).filter((p) => p.id !== boldOption.id);
      return [boldOption, ...rest];
    }
    return aiNonCeilingPairings;
  }, [pairingStyle, safeOption, boldOption, aiNonCeilingPairings]);

  const effectiveSingle = isSingleColor && activeNonCeilingPairings.length === 0;

  const activePairings = useMemo(() => {
    const ceilingEntry =
      showCeiling && CATALOG_BY_ID["int-bw"]
        ? [hydrateShade(CATALOG_BY_ID["int-bw"], { use: "Ceiling" })]
        : [];
    return [...ceilingEntry, ...activeNonCeilingPairings];
  }, [showCeiling, activeNonCeilingPairings]);

  const roleGuide = useMemo(
    () =>
      getRoomRoleGuide({
        roomName,
        paintType,
        isExterior: isExteriorResult,
        primary: hydratedPrimary,
        nonCeilingPairings: activeNonCeilingPairings,
        showCeiling,
        singleColor: isSingleColor && activeNonCeilingPairings.length === 0,
      }),
    [roomName, paintType, showCeiling, isExteriorResult, isSingleColor, hydratedPrimary, activeNonCeilingPairings]
  );

  const combinedShopNote = useMemo(() => {
    const notes = Array.from(
      new Set(
        [hydratedPrimary?.shopNote, ...activeNonCeilingPairings.map((p) => p.shopNote)].filter(
          Boolean
        )
      )
    );
    return notes.join(" ");
  }, [hydratedPrimary, activeNonCeilingPairings]);

  const activePairingWhy = useMemo(() => {
    if (pairingStyle === "ai" && baseData.pairingWhy) {
      return baseData.pairingWhy;
    }
    return (
      roleGuide.pairingRoles[0]?.harmonyExplanation ||
      activeNonCeilingPairings[0]?.harmonyExplanation ||
      ""
    );
  }, [pairingStyle, baseData.pairingWhy, roleGuide.pairingRoles, activeNonCeilingPairings]);

  const activePainterTip = useMemo(() => {
    if (pairingStyle === "ai" && baseData.painterTip) {
      return baseData.painterTip;
    }
    return getPainterTip({
      paintType,
      isExterior: isExteriorResult,
      primary: hydratedPrimary,
      standout: activeNonCeilingPairings[0],
    });
  }, [pairingStyle, baseData.painterTip, paintType, isExteriorResult, hydratedPrimary, activeNonCeilingPairings]);

  const brightnessInfo = getBrightnessLabel(hydratedPrimary?.lrv);
  const heroLight = isLightHex(hydratedPrimary?.hex || "#71B5B8");

  const activeReason = useMemo(() => {
    if (pairingStyle === "ai" && baseData.reason) {
      return baseData.reason;
    }
    const modeLabel = pairingStyle === "safe" ? "Safer & Softer" : "Bolder Contrast";
    return `${hydratedPrimary?.name || "This shade"} (${brightnessInfo.tag}) sets a clean foundation for your ${roomName.toLowerCase()} — updated with our ${modeLabel} pairing below.`;
  }, [pairingStyle, baseData.reason, hydratedPrimary?.name, brightnessInfo.tag, roomName]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3000);
  };

  const handleToggleSave = useCallback(async () => {
    if (saving) return;
    setSaving(true);
    try {
      if (savedRecord?.id) {
        await deleteColorMatch({ user, matchId: savedRecord.id });
        setSavedRecord(null);
        showToast("Removed from saved palettes");
      } else {
        const rec = await saveColorMatch({
          user,
          quizState,
          result: {
            primary: hydratedPrimary,
            pairings: activePairings,
            reason: activeReason,
            pairingWhy: activePairingWhy,
            painterTip: activePainterTip,
            singleColor: effectiveSingle,
            matchCheck,
          },
        });
        setSavedRecord(rec);
        showToast(user ? "Saved to your account" : "Saved locally — sign in to sync");
      }
    } finally {
      setSaving(false);
    }
  }, [
    saving,
    savedRecord?.id,
    user,
    quizState,
    hydratedPrimary,
    activePairings,
    activeReason,
    activePairingWhy,
    activePainterTip,
    effectiveSingle,
    matchCheck,
  ]);

  const handleShareImage = useCallback(
    async (forceDownload = false) => {
      if (exporting) return;
      setExporting(true);
      try {
        const res = await shareOrDownloadResultImage({
          data: {
            ...baseData,
            reason: activeReason,
            pairings: activePairings,
            pairingWhy: activePairingWhy,
            painterTip: activePainterTip,
          },
          roomName,
          paintType,
          brand: brandBadge,
          nonCeilingPairings: activeNonCeilingPairings,
          roleGuide,
          showCeiling,
          singleColor: effectiveSingle,
          shopNote: combinedShopNote,
          forceDownload,
        });
        if (res.method === "shared") {
          showToast("Palette image shared!");
        } else if (res.method === "downloaded") {
          showToast("Palette card PNG downloaded!");
        }
      } catch {
        showToast("Could not create palette image — try again");
      } finally {
        setExporting(false);
      }
    },
    [
      exporting,
      baseData,
      activeReason,
      activePairings,
      activePairingWhy,
      activePainterTip,
      roomName,
      paintType,
      brandBadge,
      activeNonCeilingPairings,
      roleGuide,
      showCeiling,
      combinedShopNote,
      effectiveSingle,
    ]
  );

  const findStores = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      "paint shop building materials near me"
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  useEffect(() => {
    if (location.state?.error) {
      setNavbar({
        left: (
          <div className="pl-1.5">
            <BrandLockup onClick={() => navigate("/saved")} />
          </div>
        ),
        center: null,
        right: null,
      });
      return;
    }

    setNavbar({
      left: (
        <div className="pl-1.5">
          <BrandLockup onClick={() => navigate("/saved")} />
        </div>
      ),
      center: null,
      right: (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleSave}
            aria-label={savedRecord ? "Saved" : "Save palette"}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
              savedRecord
                ? "bg-secondary-light text-secondary border border-secondary/20"
                : "liquid-glass-orb text-text"
            }`}
          >
            <Bookmark size={15} fill={savedRecord ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            onClick={() => handleShareImage(false)}
            aria-label="Share palette image"
            className="w-9 h-9 rounded-full liquid-glass-orb text-text flex items-center justify-center active:scale-95 transition-all cursor-pointer"
          >
            <Share size={15} />
          </button>
        </div>
      ),
    });
  }, [setNavbar, navigate, savedRecord, location.state?.error, handleToggleSave, handleShareImage]);

  if (location.state?.error) {
    return (
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-14 h-14 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-4 border border-red-100">
          <X size={24} />
        </div>
        <h1 className="font-title text-xl font-black text-text mb-1.5">
          Couldn't generate match
        </h1>
        <p className="font-body text-xs text-text-muted mb-6 max-w-[320px] leading-relaxed">
          {location.state.error}
        </p>
        <div className="w-full max-w-xs space-y-2.5">
          <Button label="Try Again" onClick={() => navigate("/step6-concerns")} />
          <button
            type="button"
            onClick={() => navigate("/results", { replace: true })}
            className="w-full py-2.5 font-heading text-xs font-semibold text-text-muted hover:text-primary cursor-pointer"
          >
            Preview Sample Palette
          </button>
        </div>
      </div>
    );
  }

  const totalCodes = (showCeiling ? 2 : 1) + activeNonCeilingPairings.length;
  const showSwitcher =
    isSingleColor && !isGloss && !isExteriorResult && roomName !== "Bathroom";
  const chosenPickName = matchCheck?.chosenId ? CATALOG_BY_ID[matchCheck.chosenId]?.name : "";
  const standoutPrimary = activeNonCeilingPairings[0] || null;
  const secondaryTrim = activeNonCeilingPairings[1] || null;
  const standoutShortLabel = roleGuide.pairingRoles[0]?.shortLabel || "1 Standout Wall";

  const styleOptions = isSingleColor
    ? showSwitcher
      ? [
          { id: "ai", label: "1 Color (Recommended)" },
          ...(safeOption ? [{ id: "safe", label: "+ Soft 2nd Wall" }] : []),
          ...(boldOption ? [{ id: "bold", label: "+ Bold 2nd Wall" }] : []),
        ]
      : []
    : [
        { id: "ai", label: "AI Pick" },
        ...(safeOption ? [{ id: "safe", label: "Safer & Softer" }] : []),
        ...(boldOption ? [{ id: "bold", label: "Bolder Contrast" }] : []),
      ];

  const actionControls = (
    <div
      data-testid="results-action-bar"
      className="inline-flex lg:flex items-center justify-between gap-1.5 lg:gap-2 rounded-full bg-white/92 lg:bg-white/80 backdrop-blur-xl border border-black/[0.08] shadow-[0_10px_28px_rgba(23,22,21,0.12)] lg:shadow-sm px-2 py-1.5"
    >
      <button
        type="button"
        disabled={exporting}
        onClick={() => handleShareImage(false)}
        aria-label="Share palette image"
        title="Share palette card"
        className="h-9 lg:h-10 px-3.5 lg:px-4 rounded-full bg-gradient-to-br from-[#255E48] to-[#194232] text-white font-button text-[10.5px] lg:text-[11px] font-bold tracking-[0.06em] uppercase flex items-center justify-center gap-1.5 hover:brightness-105 active:scale-[0.97] transition-all disabled:opacity-60 cursor-pointer shrink-0"
      >
        <Share size={14} />
        <span>{exporting ? "Creating..." : "Share"}</span>
      </button>

      <div className="flex items-center gap-1 lg:gap-1.5">
        <button
          type="button"
          disabled={exporting}
          onClick={() => handleShareImage(true)}
          aria-label="Download palette PNG"
          title="Download PNG"
          className="w-9 h-9 lg:w-10 lg:h-10 rounded-full hover:bg-black/[0.05] text-text-muted hover:text-text flex items-center justify-center shrink-0 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
        >
          <Download size={16} />
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={handleToggleSave}
          aria-label={savedRecord ? "Remove saved palette" : "Save palette"}
          aria-pressed={Boolean(savedRecord)}
          title={savedRecord ? "Saved" : "Save palette"}
          className={`w-9 h-9 lg:w-10 lg:h-10 rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer ${
            savedRecord
              ? "bg-secondary-light text-secondary"
              : "hover:bg-black/[0.05] text-text-muted hover:text-text"
          }`}
        >
          <Bookmark size={16} fill={savedRecord ? "currentColor" : "none"} />
        </button>

        <button
          type="button"
          onClick={findStores}
          aria-label="Find Paint Shop"
          title="Find Paint Shop"
          className="h-9 lg:h-10 px-3 lg:px-3.5 rounded-full bg-primary-soft text-primary hover:bg-primary hover:text-white font-heading text-[11.5px] lg:text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 active:scale-95 transition-all cursor-pointer"
        >
          <MapPin size={14} />
          <span>Shops</span>
        </button>

        <button
          type="button"
          onClick={() => {
            resetQuiz();
            navigate("/step1-room");
          }}
          aria-label="Start new match"
          title="New match"
          className="w-9 h-9 lg:w-10 lg:h-10 rounded-full hover:bg-black/[0.05] text-text-muted hover:text-primary flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer"
        >
          <RotateCcw size={15} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative bg-white">
      {/* Mobile-Only Slim Studio Header (~52px) — replaces floating NavBar */}
      <header className="md:hidden shrink-0 bg-white/95 backdrop-blur-md border-b border-black/[0.06] px-4 pt-[max(0.65rem,env(safe-area-inset-top))] pb-2.5 flex items-center justify-between gap-3 z-20">
        <button
          type="button"
          onClick={() => navigate("/saved")}
          aria-label="Close results"
          title="Back to Saved"
          className="w-9 h-9 rounded-full bg-[#F6F5F2] hover:bg-[#ECEAE5] border border-black/[0.06] text-text flex items-center justify-center active:scale-92 transition-all cursor-pointer shrink-0"
        >
          <X size={16} strokeWidth={2.2} />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
            style={{ backgroundColor: hydratedPrimary.hex || "#71B5B8" }}
          />
          <span className="font-display text-[13.5px] font-bold tracking-normal text-text truncate">
            {hydratedPrimary.name}
          </span>
          <span className="font-num text-[11px] font-bold text-text-muted shrink-0">
            {hydratedPrimary.code}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={handleToggleSave}
            aria-label={savedRecord ? "Remove saved palette" : "Save palette"}
            className={`w-9 h-9 rounded-full border flex items-center justify-center active:scale-92 transition-all cursor-pointer ${
              savedRecord
                ? "bg-secondary-light text-secondary border-secondary/20"
                : "bg-[#F6F5F2] text-text border-black/[0.06]"
            }`}
          >
            <Bookmark size={15} fill={savedRecord ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={() => handleShareImage(false)}
            aria-label="Share palette image"
            className="w-9 h-9 rounded-full bg-[#F6F5F2] border border-black/[0.06] text-text flex items-center justify-center active:scale-92 transition-all cursor-pointer"
          >
            <Share size={15} />
          </button>
        </div>
      </header>

      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100]">
          <div className="bg-text text-white rounded-full shadow-xl py-2.5 px-5 flex items-center gap-2 whitespace-nowrap">
            <CheckCircle2 size={15} className="text-[#5EC79A]" />
            <span className="font-heading text-xs lg:text-sm font-semibold">{toastMsg}</span>
          </div>
        </div>
      )}

      {/* Scrollable Results Area */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-6 pb-24 lg:pb-8 scrollbar-none">
        <div className="max-w-6xl mx-auto w-full">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5 lg:mb-6">
            <div className="flex flex-wrap items-center gap-3 lg:gap-4">
              <h1 className="font-display text-[26px] md:text-[34px] lg:text-[42px] font-extrabold text-text leading-[1.12] tracking-[-0.03em]">
                Your <span className="text-primary">perfect</span> match
              </h1>
              <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
                <span className="font-button text-[9px] lg:text-[10.5px] font-bold tracking-[0.08em] uppercase text-primary bg-primary-soft px-2.5 lg:px-3.5 py-0.5 lg:py-1 rounded-full">
                  {paintType}
                </span>
                <span className="font-button text-[9px] lg:text-[10.5px] font-bold tracking-[0.08em] uppercase text-text-muted bg-white/85 border border-border px-2.5 lg:px-3.5 py-0.5 lg:py-1 rounded-full">
                  {roomName === "Bathroom" ? "Bathroom / Toilet" : roomName}
                </span>
                {whoName &&
                  whoName.toLowerCase() !== roomName.toLowerCase() &&
                  !(roomName === "Bathroom" && whoName === "Bathroom / Toilet") && (
                    <span className="font-button text-[9px] lg:text-[10.5px] font-bold tracking-[0.08em] uppercase text-text-muted bg-white/85 border border-border px-2.5 lg:px-3.5 py-0.5 lg:py-1 rounded-full">
                      {whoName}
                    </span>
                  )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => (!user ? navigate("/auth") : navigate("/saved"))}
              className="inline-flex items-center gap-1.5 bg-secondary-light/90 border border-secondary/15 text-secondary px-3 lg:px-4 py-1 lg:py-1.5 rounded-full shrink-0 hover:bg-secondary-light transition-colors cursor-pointer"
            >
              <Cloud size={14} />
              <span className="font-heading text-[10.5px] lg:text-xs font-semibold">
                {savedRecord ? (user ? "Synced to Account" : "Saved Locally") : "Save Palette"}
              </span>
            </button>
          </div>

          {/* Responsive 2-Column Desktop Grid */}
          <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
            {/* Left Column (5 cols): Hero Swatch Card + Live Architectural Preview */}
            <div className="lg:col-span-5 space-y-3.5 lg:space-y-4 mb-4 lg:mb-0">
              <div
                data-testid="hero-swatch-card"
                data-hero-contrast={heroLight ? "dark-ink" : "light-ink"}
                className="rounded-[26px] lg:rounded-[30px] p-5 lg:p-6 min-h-[185px] lg:min-h-[260px] relative overflow-hidden flex flex-col justify-between shadow-[0_18px_42px_rgba(26,20,14,0.12)] border border-black/[0.06]"
                style={{ backgroundColor: hydratedPrimary.hex || "#71B5B8" }}
              >
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: heroLight
                      ? "linear-gradient(155deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 52%, rgba(26,22,18,0.08) 100%)"
                      : "linear-gradient(155deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 48%, rgba(16,44,64,0.24) 100%)",
                  }}
                />

                <div className="flex items-center justify-between relative z-10">
                  <div
                    className={`w-9 h-9 lg:w-11 lg:h-11 rounded-xl backdrop-blur-md border flex items-center justify-center ${
                      heroLight
                        ? "bg-black/[0.06] border-black/10 text-text"
                        : "bg-white/25 border-white/40 text-white"
                    }`}
                  >
                    <Palette size={18} />
                  </div>
                  <div
                    className={`backdrop-blur-md border px-3 lg:px-3.5 py-1 lg:py-1.5 rounded-full ${
                      heroLight
                        ? "bg-black/[0.07] border-black/12 text-text"
                        : "bg-white/25 border-white/40 text-white"
                    }`}
                  >
                    <span className="font-num text-[11px] lg:text-[13px] font-extrabold">
                      CODE {hydratedPrimary.code}
                    </span>
                  </div>
                </div>

                <div className="relative z-10 mt-5">
                  <p
                    className={`font-button text-[8.5px] lg:text-[10.5px] font-bold tracking-[0.09em] uppercase mb-1 ${
                      heroLight ? "text-text/70" : "text-white/85"
                    }`}
                  >
                    {roleGuide.mainRole.label.toUpperCase()} · {roleGuide.mainRole.proportion}
                  </p>
                  <h2
                    className={`font-title text-[28px] lg:text-[38px] font-black leading-[1.04] ${
                      heroLight ? "text-text" : "text-white"
                    }`}
                  >
                    {hydratedPrimary.name}
                  </h2>
                  <p
                    className={`font-body text-[11.5px] lg:text-[13px] mt-1 leading-snug ${
                      heroLight ? "text-text/75" : "text-white/85"
                    }`}
                  >
                    {roleGuide.mainRole.placement}
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-3 flex-wrap">
                    <span
                      className={`font-num text-xs lg:text-[13px] font-bold ${
                        heroLight ? "text-text/85" : "text-white/95"
                      }`}
                    >
                      {hydratedPrimary.hex?.toUpperCase()} · {brightnessInfo.tag}
                    </span>
                    <span
                      className={`font-heading text-[10px] lg:text-xs font-semibold backdrop-blur-md px-3 py-1 rounded-full ${
                        heroLight
                          ? "text-text bg-black/[0.07] border border-black/10"
                          : "text-white bg-black/18"
                      }`}
                    >
                      {brandBadge}
                    </span>
                  </div>
                </div>
              </div>

              {/* Visual Room / Exterior Preview SVG + Proportion Bar */}
              <RoomPreviewDiagram
                primary={hydratedPrimary}
                standout={standoutPrimary}
                secondaryTrim={secondaryTrim}
                isExterior={isExteriorResult}
                roomName={roomName}
                paintType={paintType}
                showCeiling={showCeiling}
                singleColor={effectiveSingle}
                mainShortLabel={roleGuide.mainRole.shortLabel}
                standoutShortLabel={standoutShortLabel}
              />
            </div>

            {/* Right Column (7 cols): Plain-English Placement, Pairing Switcher, Why + Painter Tip, Shop List */}
            <div className="lg:col-span-7 space-y-4 lg:space-y-4">
              {/* Where Each Color Goes + Pairing Style Switcher */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5 lg:mb-3">
                  <h3 className="font-title text-[16px] lg:text-[20px] font-extrabold text-text">
                    Where Each Color Goes
                  </h3>

                  {styleOptions.length > 1 && (
                    <div
                      data-testid="pairing-style-switcher"
                      role="group"
                      aria-label="Choose contrast vibe"
                      className="inline-flex items-center gap-1 p-1 rounded-full bg-white/85 border border-border/80 shadow-xs"
                    >
                      {styleOptions.map((opt) => {
                        const active = pairingStyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setPairingStyle(opt.id)}
                            className={`px-2.5 lg:px-3 py-1 rounded-full font-heading text-[11px] lg:text-xs font-semibold transition-all cursor-pointer ${
                              active
                                ? "bg-text text-white shadow-xs"
                                : "text-text-muted hover:text-text"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 lg:space-y-3">
                  {showCeiling && roleGuide.ceilingRole && (
                    <div className="atelier-card p-3.5 lg:p-4 rounded-[18px] lg:rounded-[22px] flex items-start gap-3.5">
                      <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl bg-[#F8F8F5] border border-black/12 shrink-0 shadow-inner" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <p className="font-button text-[9px] lg:text-[10px] font-bold tracking-[0.08em] uppercase text-text-soft">
                            {roleGuide.ceilingRole.label} · {roleGuide.ceilingRole.proportion}
                          </p>
                          <span className="font-heading text-[10px] font-semibold text-secondary bg-secondary-light px-2 py-0.5 rounded-full">
                            Standard White
                          </span>
                        </div>
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 mt-0.5">
                          <h4 className="font-title text-[15px] lg:text-[17px] font-extrabold text-text">
                            Brilliant White
                          </h4>
                          <span className="font-num text-[11px] lg:text-xs font-bold text-text-muted">
                            Code BW
                          </span>
                        </div>
                        <p className="font-body text-[11.5px] lg:text-[12.5px] text-text-muted mt-1 leading-snug">
                          {roleGuide.ceilingRole.placement}
                        </p>
                      </div>
                    </div>
                  )}

                  {activeNonCeilingPairings.map((pairing, idx) => {
                    const role = roleGuide.pairingRoles[idx] || {
                      label: "1 Standout Wall",
                      proportion: "~10%",
                      placement: "Paint just 1 wall to create natural focus without darkening the space.",
                      harmonyTag: "Balanced Contrast",
                    };
                    return (
                      <div
                        key={`${pairing.id}-${idx}`}
                        className="atelier-card p-3.5 lg:p-4 rounded-[18px] lg:rounded-[22px] flex items-start gap-3.5 border-primary/15"
                      >
                        <div
                          className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl border border-black/10 shrink-0 shadow-inner"
                          style={{ backgroundColor: pairing.hex || "#EAD8A4" }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <p className="font-button text-[9px] lg:text-[10px] font-bold tracking-[0.08em] uppercase text-primary">
                              {role.label} · {role.proportion}
                            </p>
                            {role.harmonyTag && (
                              <span className="font-heading text-[10px] font-semibold text-text-muted bg-surface-alt px-2 py-0.5 rounded-full">
                                {role.harmonyTag}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 mt-0.5">
                            <h4 className="font-title text-[15px] lg:text-[17px] font-extrabold text-text">
                              {pairing.name}
                            </h4>
                            <span className="font-num text-[11px] lg:text-xs font-bold text-text-muted">
                              Code {pairing.code}
                            </span>
                          </div>
                          <p className="font-body text-[11.5px] lg:text-[12.5px] text-text-muted mt-1 leading-snug">
                            {role.placement}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Plain-English Pairing Breakdown & Painter Buying Tip */}
              <div
                data-testid="pairing-explanation-card"
                className="atelier-card p-4 lg:p-5 rounded-[22px] lg:rounded-[24px] bg-white/85 space-y-3"
              >
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <Sparkles size={13} className="text-primary shrink-0" />
                    <p className="font-button text-[9px] lg:text-[10px] font-bold tracking-[0.08em] uppercase text-primary">
                      {effectiveSingle ? "WHY THIS COLOR WORKS" : "WHY THESE COLORS WORK TOGETHER"}
                    </p>
                  </div>
                  {matchCheck?.verdict && (
                    <p
                      data-testid="match-check-note"
                      className="font-heading text-[11px] lg:text-xs font-semibold text-secondary bg-secondary-light inline-block px-2.5 py-0.5 rounded-full mb-1.5"
                    >
                      {matchCheck.verdict === "swapped"
                        ? `Adjusted from your pick (${chosenPickName || "your choice"}) to suit your tiles`
                        : "✓ Your pick works with your tiles"}
                    </p>
                  )}
                  <p className="font-body text-[12.5px] lg:text-[14px] text-text leading-relaxed">
                    {activeReason}
                  </p>
                  {activePairingWhy && (
                    <p className="font-body text-[12px] lg:text-[13.5px] text-text-muted leading-relaxed mt-1.5">
                      {activePairingWhy}
                    </p>
                  )}
                </div>

                {activePainterTip && (
                  <div
                    data-testid="painter-tip"
                    className="rounded-2xl bg-[#FAF6EF] border border-primary/15 px-3.5 py-2.5 flex items-start gap-2.5"
                  >
                    <Paintbrush size={14} className="text-primary shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="font-button text-[8.5px] lg:text-[9.5px] font-bold tracking-[0.08em] uppercase text-primary mb-0.5">
                        APPLICATION &amp; PAINTER TIP
                      </p>
                      <p className="font-body text-[11.5px] lg:text-[12.5px] text-text-muted leading-snug">
                        {activePainterTip}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Obsidian Paint Shop List */}
              <div
                data-testid="mixing-slip"
                className="rounded-[24px] lg:rounded-[28px] p-4.5 lg:p-5.5 bg-gradient-to-br from-[#221F1D] to-[#141210] text-[#F7F4EF] border border-white/10 shadow-lg"
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-dashed border-white/20">
                  <span className="font-button text-[9.5px] lg:text-[11px] font-bold tracking-[0.09em] uppercase text-[#F2A66B]">
                    SHOW PAINT SELLER · PAINT SHOP LIST
                  </span>
                  <span className="font-num text-[10.5px] lg:text-xs font-bold text-white/60">
                    0{totalCodes} {totalCodes === 1 ? "CODE" : "CODES"}
                  </span>
                </div>

                <div className="space-y-2.5 text-[12.5px] lg:text-[14.5px]">
                  {isGloss ? (
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-num font-bold text-white">
                        Doors, Windows &amp; Edges — {hydratedPrimary.name} ({hydratedPrimary.code}) · Gloss 4L
                      </span>
                    </div>
                  ) : effectiveSingle && showCeiling ? (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-num font-bold text-white">
                          All Walls — {hydratedPrimary.name} ({hydratedPrimary.code}) · {paintType}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-num font-bold text-white">Ceiling — BW · Emulsion</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-body text-white/75">
                          {roleGuide.mainRole.shortLabel} ({paintType})
                        </span>
                        <span className="font-num font-bold text-white text-right">
                          {hydratedPrimary.name} · {hydratedPrimary.code}
                        </span>
                      </div>
                      {showCeiling && (
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-body text-white/75">Ceiling (Standard White)</span>
                          <span className="font-num font-bold text-white">Brilliant White · BW</span>
                        </div>
                      )}
                    </>
                  )}
                  {activeNonCeilingPairings.map((p, i) => (
                    <div key={i} className="flex items-center justify-between gap-3">
                      <span className="font-body text-white/75">
                        {roleGuide.pairingRoles[i]?.label || p.use || "1 Standout Wall"}
                      </span>
                      <span className="font-num font-bold text-white text-right">
                        {p.name} · {p.code}
                      </span>
                    </div>
                  ))}
                </div>

                {combinedShopNote && (
                  <div
                    data-testid="mixing-shop-note"
                    className="mt-3.5 pt-3 border-t border-dashed border-white/15 flex items-start gap-2 text-[#F7DFC4]/90"
                  >
                    <Info size={14} className="shrink-0 mt-0.5 text-[#F2A66B]" />
                    <p className="font-body text-[11.5px] lg:text-[12.5px] leading-snug">
                      {combinedShopNote}
                    </p>
                  </div>
                )}
              </div>

              {/* Desktop inline actions */}
              <div className="hidden lg:block pt-1">{actionControls}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-only Compact Floating Action Capsule */}
      <div className="lg:hidden pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto">{actionControls}</div>
      </div>
    </div>
  );
}