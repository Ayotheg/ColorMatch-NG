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
  Image as ImageIcon,
  RotateCcw,
  Info,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup } from "../components/Navbar";
import Button from "../components/Button";
import { saveColorMatch, deleteColorMatch } from "../utils/matchesService";
import { shareOrDownloadResultImage } from "../utils/generateResultCardImage";
import { isLightHex, resolveCatalogShade } from "../utils/colorEngine.js";

function getSmartUseLabel(use, index, paintType) {
  if (!use) return null;
  const u = use.toLowerCase();
  if (u.includes("ceiling")) return { label: "Ceiling", show: true };

  if (paintType === "Texcoat") {
    if (u.includes("gate") || u.includes("fence"))
      return { label: "Gate / Fence", show: true };
    if (u.includes("accent") || u.includes("border"))
      return { label: "Border / Accent", show: true };
    if (u.includes("second") || u.includes("lower"))
      return { label: "Lower Band", show: true };
    return { label: "Secondary Exterior", show: true };
  }

  if (paintType === "Gloss") {
    if (u.includes("base") || u.includes("lower") || index === 0)
      return { label: "Lower Half", show: true };
    if (u.includes("upper") || u.includes("top") || index === 1)
      return { label: "Upper Half", show: true };
    return { label: "Second Color", show: true };
  }

  if (u.includes("accent") || u.includes("feature"))
    return { label: "Accent Wall", show: true };

  return { label: "Pairing", show: true };
}

function getPairingsHeading(paintType) {
  switch (paintType) {
    case "Texcoat":
      return "Exterior Combinations";
    case "Gloss":
      return "Two-Color Combination";
    case "Satin":
      return "Ceiling & Accent Pairing";
    default:
      return "Room Pairings";
  }
}

export default function Results() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const location = useLocation();
  const { quizState, resetQuiz } = useQuiz();
  const { user } = useAuth();

  const initialSaved = location.state?.savedMatch || null;
  const [savedRecord, setSavedRecord] = useState(initialSaved);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const paintType = initialSaved?.paintType || quizState.paintType || "Emulsion";
  const roomName = initialSaved?.room || quizState.room || "Living Room";
  const whoName = initialSaved?.who || quizState.who || "";
  const isExterior = paintType === "Texcoat" || roomName === "Exterior";
  const finishScope = isExterior ? "texcoat" : "interior";

  const { data, hydratedPrimary, hydratedPairings, nonCeilingPairings, brandBadge, showCeiling, combinedShopNote } =
    useMemo(() => {
      const rawResult = location.state?.result || {
        primary: {
          id: "int-7082",
          name: "Sky Blue",
          code: "7082",
          hex: "#71B5B8",
          use: "Main walls",
        },
        pairings: [
          { id: "int-bw", name: "Brilliant White", code: "BW", hex: "#F8F8F5", use: "Ceiling" },
          { id: "int-3040", name: "Cream", code: "3040", hex: "#EAD8A4", use: "Accent wall" },
        ],
        reason:
          "Sky Blue opens up warm Nigerian living rooms while keeping a calm, airy feel. Pairing it with Brilliant White overhead and a warm Cream feature wall balances daylight with softness.",
      };

      const hp =
        resolveCatalogShade(rawResult.primary, {
          finish: finishScope,
          use: rawResult.primary?.use || "Main walls",
          preferredBrandVariant: rawResult.primary?.preferredBrandVariant || "either",
        }) || rawResult.primary;

      const hps = (rawResult.pairings || []).map((p) => {
        const targetFinish =
          finishScope === "texcoat" && /gloss|gate|trim|door/i.test(p.use || "")
            ? "interior"
            : finishScope;
        return (
          resolveCatalogShade(p, {
            finish: targetFinish,
            use: p.use || "Pairing",
            preferredBrandVariant: p.preferredBrandVariant || "either",
          }) || p
        );
      });

      const mergedData = { ...rawResult, primary: hp, pairings: hps };
      const bb = hp?.brandLabel || "Finecoat & Prestige";
      const sc = paintType !== "Texcoat" && !hp?.id?.startsWith("tex-");

      const smart = hps
        .map((pairing, index) => {
          const s = getSmartUseLabel(pairing.use, index, paintType);
          return { ...pairing, smartLabel: s?.label, show: s?.show };
        })
        .filter((p) => p.show);

      const nonCeiling = smart.filter(
        (p) =>
          p.smartLabel !== "Ceiling" &&
          p.id !== "int-bw" &&
          !p.name?.toLowerCase().includes("brilliant white")
      );

      const notes = Array.from(
        new Set([hp?.shopNote, ...nonCeiling.map((p) => p.shopNote)].filter(Boolean))
      );

      return {
        data: mergedData,
        hydratedPrimary: hp,
        hydratedPairings: hps,
        nonCeilingPairings: nonCeiling,
        brandBadge: bb,
        showCeiling: sc,
        combinedShopNote: notes.join(" "),
      };
    }, [location.state?.result, finishScope, paintType]);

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
            pairings: hydratedPairings,
            reason: data.reason,
          },
        });
        setSavedRecord(rec);
        showToast(user ? "Saved to your cloud vault" : "Saved locally — sign in to sync");
      }
    } finally {
      setSaving(false);
    }
  }, [saving, savedRecord?.id, user, quizState, hydratedPrimary, hydratedPairings, data.reason]);

  const handleShareImage = useCallback(
    async (forceDownload = false) => {
      if (exporting) return;
      setExporting(true);
      try {
        const res = await shareOrDownloadResultImage({
          data,
          roomName,
          paintType,
          brand: brandBadge,
          nonCeilingPairings,
          showCeiling,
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
      data,
      roomName,
      paintType,
      brandBadge,
      nonCeilingPairings,
      showCeiling,
      combinedShopNote,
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

  const totalCodes = (showCeiling ? 2 : 1) + nonCeilingPairings.length;
  const heroLight = isLightHex(hydratedPrimary?.hex || "#71B5B8");

  const actionControls = (
    <div className="space-y-2 lg:space-y-0 lg:flex lg:items-center lg:gap-3">
      <div className="flex items-center gap-2 lg:flex-1">
        <button
          type="button"
          disabled={exporting}
          onClick={() => handleShareImage(false)}
          className="flex-1 h-12 lg:h-[52px] rounded-full bg-gradient-to-br from-[#255E48] to-[#194232] border border-white/20 shadow-md text-white font-button text-[11px] lg:text-xs font-bold tracking-[0.06em] uppercase flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
        >
          <ImageIcon size={16} />
          <span>{exporting ? "Creating PNG..." : "Share Palette Image"}</span>
        </button>

        <button
          type="button"
          disabled={exporting}
          onClick={() => handleShareImage(true)}
          aria-label="Download palette PNG"
          className="w-12 h-12 lg:w-[52px] lg:h-[52px] rounded-full liquid-glass-orb text-text flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Download size={18} />
        </button>
      </div>

      <div className="flex items-center gap-2 lg:flex-1">
        <button
          type="button"
          onClick={findStores}
          className="flex-1 h-11 lg:h-[52px] rounded-full btn-terracotta text-white font-button text-[11px] lg:text-xs font-bold tracking-[0.06em] uppercase flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
        >
          <MapPin size={15} />
          <span>Find Paint Shop</span>
        </button>
        <button
          type="button"
          onClick={() => {
            resetQuiz();
            navigate("/step1-room");
          }}
          className="h-11 lg:h-[52px] px-4 lg:px-5 rounded-full bg-white/85 border border-border text-text-muted font-heading text-xs lg:text-sm font-semibold flex items-center gap-1.5 hover:text-primary active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <RotateCcw size={14} />
          <span>New</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100]">
          <div className="bg-text text-white rounded-full shadow-xl py-2.5 px-5 flex items-center gap-2 whitespace-nowrap">
            <CheckCircle2 size={15} className="text-[#5EC79A]" />
            <span className="font-heading text-xs lg:text-sm font-semibold">{toastMsg}</span>
          </div>
        </div>
      )}

      {/* Scrollable Results Area */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-1 md:pt-6 pb-8 scrollbar-none">
        <div className="max-w-6xl mx-auto w-full">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5 lg:mb-6">
            <div className="flex flex-wrap items-center gap-3 lg:gap-4">
              <h1 className="font-title text-[25px] md:text-[34px] lg:text-[42px] font-black text-text leading-tight">
                Your <span className="font-brand font-extrabold text-primary">perfect</span> match
              </h1>
              <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
                <span className="font-button text-[9px] lg:text-[10.5px] font-bold tracking-[0.08em] uppercase text-primary bg-primary-soft px-2.5 lg:px-3.5 py-0.5 lg:py-1 rounded-full">
                  {paintType}
                </span>
                <span className="font-button text-[9px] lg:text-[10.5px] font-bold tracking-[0.08em] uppercase text-text-muted bg-white/85 border border-border px-2.5 lg:px-3.5 py-0.5 lg:py-1 rounded-full">
                  {roomName}
                </span>
                {whoName && (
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
            {/* Left Column (5 cols): Hero Swatch Card + AI Reasoning */}
            <div className="lg:col-span-5 space-y-3.5 lg:space-y-4 mb-4 lg:mb-0">
              <div
                data-testid="hero-swatch-card"
                data-hero-contrast={heroLight ? "dark-ink" : "light-ink"}
                className="rounded-[26px] lg:rounded-[30px] p-5 lg:p-7 min-h-[190px] lg:min-h-[340px] relative overflow-hidden flex flex-col justify-between shadow-[0_18px_42px_rgba(26,20,14,0.12)] border border-black/[0.06]"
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

                <div className="relative z-10 mt-6">
                  <p
                    className={`font-button text-[8.5px] lg:text-[10.5px] font-bold tracking-[0.09em] uppercase mb-1 ${
                      heroLight ? "text-text/70" : "text-white/85"
                    }`}
                  >
                    PRIMARY WALL COLOR
                  </p>
                  <h2
                    className={`font-title text-[30px] lg:text-[42px] font-black leading-[1.02] ${
                      heroLight ? "text-text" : "text-white"
                    }`}
                  >
                    {hydratedPrimary.name}
                  </h2>
                  <div className="flex items-center justify-between gap-2 mt-2.5">
                    <span
                      className={`font-num text-xs lg:text-sm font-bold ${
                        heroLight ? "text-text/85" : "text-white/95"
                      }`}
                    >
                      {hydratedPrimary.hex?.toUpperCase()}
                      {hydratedPrimary.lrv ? ` · LRV ${hydratedPrimary.lrv}` : ""}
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

              <div className="atelier-card p-4 lg:p-6 rounded-[20px] lg:rounded-[24px] bg-white/80">
                <p className="font-button text-[8.5px] lg:text-[10px] font-bold tracking-[0.08em] uppercase text-primary mb-1.5">
                  WHY THIS WORKS
                </p>
                <p className="font-body text-[12.5px] lg:text-[15px] text-text-muted leading-relaxed">
                  {data.reason}
                </p>
              </div>
            </div>

            {/* Right Column (7 cols): Room Pairings + Obsidian Shop Slip + Desktop Actions */}
            <div className="lg:col-span-7 space-y-4 lg:space-y-5">
              <div>
                <h3 className="font-title text-[15px] lg:text-[19px] font-extrabold text-text mb-2.5 lg:mb-3">
                  {getPairingsHeading(paintType)}
                </h3>

                <div
                  className={`grid gap-2.5 lg:gap-3.5 ${
                    (showCeiling ? 1 : 0) + nonCeilingPairings.length <= 1
                      ? "grid-cols-1"
                      : "grid-cols-2"
                  }`}
                >
                  {showCeiling && (
                    <div className="atelier-card p-3 lg:p-4 rounded-[18px] lg:rounded-[22px] flex items-center gap-3 lg:gap-4">
                      <div className="w-11 h-11 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl bg-[#F8F8F5] border border-black/10 shrink-0 shadow-inner" />
                      <div className="min-w-0">
                        <p className="font-button text-[8px] lg:text-[10px] font-bold tracking-[0.07em] uppercase text-text-soft">
                          CEILING
                        </p>
                        <h4 className="font-title text-[13.5px] lg:text-[17px] font-extrabold text-text truncate">
                          Brilliant White
                        </h4>
                        <p className="font-num text-[10.5px] lg:text-xs font-bold text-text-muted mt-0.5">
                          Code BW
                        </p>
                      </div>
                    </div>
                  )}

                  {nonCeilingPairings.map((pairing, idx) => (
                    <div
                      key={idx}
                      className="atelier-card p-3 lg:p-4 rounded-[18px] lg:rounded-[22px] flex items-center gap-3 lg:gap-4"
                    >
                      <div
                        className="w-11 h-11 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl border border-black/8 shrink-0 shadow-inner"
                        style={{ backgroundColor: pairing.hex || "#EAD8A4" }}
                      />
                      <div className="min-w-0">
                        <p className="font-button text-[8px] lg:text-[10px] font-bold tracking-[0.07em] uppercase text-text-soft truncate">
                          {pairing.smartLabel || "PAIRING"}
                        </p>
                        <h4 className="font-title text-[13.5px] lg:text-[17px] font-extrabold text-text truncate">
                          {pairing.name}
                        </h4>
                        <p className="font-num text-[10.5px] lg:text-xs font-bold text-text-muted mt-0.5">
                          Code {pairing.code}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Obsidian Shopkeeper Mixing Ticket */}
              <div
                data-testid="mixing-slip"
                className="rounded-[24px] lg:rounded-[28px] p-4.5 lg:p-6 bg-gradient-to-br from-[#221F1D] to-[#141210] text-[#F7F4EF] border border-white/10 shadow-lg"
              >
                <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-dashed border-white/20">
                  <span className="font-button text-[9.5px] lg:text-[11px] font-bold tracking-[0.09em] uppercase text-[#F2A66B]">
                    SHOW SHOP ASSISTANT · MIXING SLIP
                  </span>
                  <span className="font-num text-[10.5px] lg:text-xs font-bold text-white/60">
                    0{totalCodes} CODES
                  </span>
                </div>

                <div className="space-y-2.5 lg:space-y-3 text-[13px] lg:text-[15.5px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-body text-white/75">Main Walls ({paintType})</span>
                    <span className="font-num font-bold text-white text-right">
                      {hydratedPrimary.name} · {hydratedPrimary.code}
                    </span>
                  </div>
                  {showCeiling && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-body text-white/75">Ceiling</span>
                      <span className="font-num font-bold text-white">Brilliant White · BW</span>
                    </div>
                  )}
                  {nonCeilingPairings.map((p, i) => (
                    <div key={i} className="flex items-center justify-between gap-3">
                      <span className="font-body text-white/75">{p.smartLabel || "Accent"}</span>
                      <span className="font-num font-bold text-white text-right">
                        {p.name} · {p.code}
                      </span>
                    </div>
                  ))}
                </div>

                {combinedShopNote && (
                  <div
                    data-testid="mixing-shop-note"
                    className="mt-4 pt-3 border-t border-dashed border-white/15 flex items-start gap-2 text-[#F7DFC4]/90"
                  >
                    <Info size={14} className="shrink-0 mt-0.5 text-[#F2A66B]" />
                    <p className="font-body text-[11.5px] lg:text-[13px] leading-snug">
                      {combinedShopNote}
                    </p>
                  </div>
                )}
              </div>

              {/* Desktop inline actions (cleanly aligned inside right column) */}
              <div className="hidden lg:block pt-1">{actionControls}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-only Firmly Pinned Bottom Action Dock */}
      <div className="lg:hidden shrink-0 px-4 pt-2.5 pb-[max(0.85rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-bg via-bg/95 to-transparent">
        <div className="max-w-md mx-auto">{actionControls}</div>
      </div>
    </div>
  );
}