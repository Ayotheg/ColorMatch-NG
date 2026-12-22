import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  X,
  Check,
  Download,
  Share,
  Bookmark,
  MapPin,
  Info,
  Paintbrush,
  CheckCircle2,
  Palette,
  Blend,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import BottomDock from "../components/BottomDock";
import RoomPreviewDiagram from "../components/RoomPreviewDiagram";
import {
  emulsionColors,
  texcoatColors,
  CATALOG_BY_ID,
} from "../data/colors.js";
import {
  getBrightnessLabel,
  getPainterTip,
  hydrateShade,
  isLightHex,
} from "../utils/colorEngine.js";
import { saveColorMatch, deleteColorMatch } from "../utils/matchesService";
import { shareOrDownloadResultImage } from "../utils/generateResultCardImage";

const INTERIOR_FAMILIES = [
  { id: "all", label: "All" },
  { id: "white", label: "Whites", dot: "#F5F2EA" },
  { id: "cream", label: "Creams", dot: "#EAD8A4" },
  { id: "beige", label: "Beiges", dot: "#D7C2A3" },
  { id: "blue", label: "Blues", dot: "#71B5B8" },
  { id: "green", label: "Greens", dot: "#5B8E6D" },
  { id: "orange", label: "Oranges", dot: "#D86924" },
  { id: "brown", label: "Earthy", dot: "#7C5E47" },
  { id: "yellow", label: "Yellows", dot: "#F2DA57" },
  { id: "pink", label: "Pinks", dot: "#E39B9B" },
  { id: "purple", label: "Purples", dot: "#B8A5C7" },
  { id: "red", label: "Reds", dot: "#A9382E" },
  { id: "grey", label: "Greys & Black", dot: "#4A4F55" },
];

const EXTERIOR_FAMILIES = [
  { id: "all", label: "All" },
  { id: "white", label: "Whites", dot: "#F5F2EA" },
  { id: "cream", label: "Creams", dot: "#DEC6AB" },
  { id: "beige", label: "Sand & Beige", dot: "#C7AE91" },
  { id: "orange", label: "Terracotta", dot: "#C66B3D" },
  { id: "green", label: "Greens", dot: "#3A6351" },
  { id: "red", label: "Reds", dot: "#8F392D" },
  { id: "brown", label: "Browns", dot: "#70533F" },
  { id: "grey", label: "Greys & Black", dot: "#5E6367" },
];

const INTERIOR_FINISHES = ["Emulsion", "Satin", "Gloss"];

function filterCatalogPool(pool, family, searchQuery) {
  const trimmed = searchQuery.trim().toLowerCase();
  if (trimmed) {
    return pool.filter(
      (c) =>
        c.name.toLowerCase().includes(trimmed) ||
        c.code.toLowerCase().includes(trimmed) ||
        c.finecoatCode?.toLowerCase().includes(trimmed) ||
        c.prestigeCode?.toLowerCase().includes(trimmed) ||
        c.family.toLowerCase().includes(trimmed) ||
        c.undertone?.toLowerCase().includes(trimmed) ||
        c.tags?.some((t) => t.toLowerCase().includes(trimmed))
    );
  }
  if (family === "all") return pool;
  if (family === "grey") return pool.filter((c) => c.family === "grey" || c.family === "black");
  return pool.filter((c) => c.family === family);
}

export default function Catalog() {
  const { setNavbar } = useNavbar();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const initialRouteShade = location.state?.selectedShadeId
    ? CATALOG_BY_ID[location.state.selectedShadeId] || null
    : null;

  const [mode, setMode] = useState(
    initialRouteShade?.id?.startsWith("tex-") ? "exterior" : "interior"
  );
  const [family, setFamily] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState(initialRouteShade?.id || "int-3033");
  const [finish, setFinish] = useState("Satin");
  const [brandVariant, setBrandVariant] = useState("either");
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : true
  );
  const [mobileSheetOpen, setMobileSheetOpen] = useState(
    () =>
      Boolean(initialRouteShade) &&
      !(typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : true)
  );
  const [savedByKey, setSavedByKey] = useState({});
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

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
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => {
      setIsDesktop(e.matches);
      if (e.matches) setMobileSheetOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (location.state?.selectedShadeId) {
      navigate("/catalog", { replace: true, state: null });
    }
  }, [location.state?.selectedShadeId, navigate]);

  useEffect(() => {
    if (!mobileSheetOpen || isDesktop) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileSheetOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileSheetOpen, isDesktop]);

  const isExterior = mode === "exterior";
  const pool = isExterior ? texcoatColors : emulsionColors;
  const families = isExterior ? EXTERIOR_FAMILIES : INTERIOR_FAMILIES;

  const filteredColors = useMemo(
    () => filterCatalogPool(pool, family, searchQuery),
    [pool, family, searchQuery]
  );

  const selectedShade = useMemo(() => {
    const found = CATALOG_BY_ID[selectedId];
    if (found && found.id.startsWith("tex-") === isExterior) {
      return found;
    }
    return isExterior ? texcoatColors[0] : CATALOG_BY_ID["int-3033"] || emulsionColors[0];
  }, [selectedId, isExterior]);

  const hasBrandVariant = Boolean(
    selectedShade?.finecoatHex &&
      selectedShade?.prestigeHex &&
      selectedShade.finecoatHex !== selectedShade.prestigeHex
  );

  const effectiveFinish = isExterior ? "Texcoat" : finish;
  const isGloss = !isExterior && effectiveFinish === "Gloss";
  const effectiveVariant = hasBrandVariant ? brandVariant : "either";

  const hydratedShade = useMemo(
    () =>
      hydrateShade(selectedShade, {
        use: isExterior
          ? "Main Facade"
          : isGloss
          ? "Doors, Window Frames & Edges"
          : "All 4 Walls",
        preferredBrandVariant: effectiveVariant,
      }),
    [selectedShade, isExterior, isGloss, effectiveVariant]
  );

  const heroLight = isLightHex(hydratedShade?.hex || "#F5EED2");
  const brightnessInfo = getBrightnessLabel(hydratedShade?.lrv);
  const saveKey = `${hydratedShade?.id}-${effectiveFinish}-${effectiveVariant}`;
  const savedRecord = savedByKey[saveKey] || null;

  const singleColorPairings = useMemo(() => {
    if (isExterior || isGloss || !CATALOG_BY_ID["int-bw"]) return [];
    return [hydrateShade(CATALOG_BY_ID["int-bw"], { use: "Ceiling" })];
  }, [isExterior, isGloss]);

  const singleColorReason = isExterior
    ? `${hydratedShade?.name} (${hydratedShade?.code}) across your full exterior facade keeps walls unified and weather-ready with zero interior ceiling coat needed.`
    : isGloss
    ? `${hydratedShade?.name} (${hydratedShade?.code}) in Gloss gives a tough, wipe-clean sheen on wooden/metal doors, window frames, burglar-proof bars, gates, and skirting edges — never full room walls.`
    : `${hydratedShade?.name} (${hydratedShade?.code}) on all 4 walls gives a clean, unified ${brightnessInfo.tag.toLowerCase()} feel balanced by standard Brilliant White (BW) overhead.`;

  const painterTip = getPainterTip({
    paintType: effectiveFinish,
    isExterior,
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2800);
  };

  const handleSwitchMode = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setFamily("all");
    setSearchQuery("");
    setBrandVariant("either");
    const nextDefault = nextMode === "exterior" ? texcoatColors[0]?.id : "int-3033";
    if (nextDefault) setSelectedId(nextDefault);
  };

  const handleSelectColor = (shade) => {
    setSelectedId(shade.id);
    setBrandVariant("either");
    if (!isDesktop) {
      setMobileSheetOpen(true);
    }
  };

  const handleToggleSave = async () => {
    if (saving || !hydratedShade) return;
    setSaving(true);
    try {
      if (savedRecord?.id) {
        await deleteColorMatch({ user, matchId: savedRecord.id });
        setSavedByKey((prev) => {
          const next = { ...prev };
          delete next[saveKey];
          return next;
        });
        showToast("Removed from saved palettes");
      } else {
        const rec = await saveColorMatch({
          user,
          quizState: {
            room: isExterior ? "Exterior" : isGloss ? "Doors & Windows" : "1-Color Pick",
            paintType: effectiveFinish,
            who: "1-Color Catalog",
            colorInMind: hydratedShade.name,
          },
          result: {
            primary: hydratedShade,
            pairings: singleColorPairings,
            reason: singleColorReason,
            painterTip,
            singleColor: true,
            showCeiling: !isExterior && !isGloss,
          },
        });
        setSavedByKey((prev) => ({ ...prev, [saveKey]: rec }));
        showToast(user ? "Saved to your account" : "Saved locally");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleShareCard = async (forceDownload = false) => {
    if (exporting || !hydratedShade) return;
    setExporting(true);
    try {
      const res = await shareOrDownloadResultImage({
        data: {
          primary: hydratedShade,
          pairings: singleColorPairings,
          reason: singleColorReason,
          pairingWhy: "",
        },
        roomName: isExterior ? "Exterior" : isGloss ? "Doors & Windows" : "All 4 Walls",
        paintType: effectiveFinish,
        brand: hydratedShade.brandLabel || "Finecoat & Prestige",
        nonCeilingPairings: [],
        showCeiling: !isExterior && !isGloss,
        singleColor: true,
        shopNote: hydratedShade.shopNote || "",
        forceDownload,
      });
      if (res.method === "shared") showToast("1-Color shop card shared!");
      else if (res.method === "downloaded") showToast("1-Color shop card PNG downloaded!");
    } catch {
      showToast("Could not create shop card PNG — try again");
    } finally {
      setExporting(false);
    }
  };

  const handleFindShop = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      "paint shop building materials near me"
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const previewContent = hydratedShade ? (
    <div className="space-y-3.5">
      {/* Selected Color Hero Swatch */}
      <div
        data-testid="catalog-preview-hero"
        data-hero-contrast={heroLight ? "dark-ink" : "light-ink"}
        className="rounded-[24px] p-5 relative overflow-hidden border border-black/[0.08] shadow-md"
        style={{ backgroundColor: hydratedShade.hex }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: heroLight
              ? "linear-gradient(155deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 55%, rgba(26,22,18,0.08) 100%)"
              : "linear-gradient(155deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 48%, rgba(16,44,64,0.24) 100%)",
          }}
        />
        <div className="flex items-center justify-between gap-2 relative z-10 mb-4">
          <div
            className={`w-8 h-8 rounded-xl backdrop-blur-md border flex items-center justify-center ${
              heroLight
                ? "bg-black/[0.06] border-black/10 text-text"
                : "bg-white/25 border-white/40 text-white"
            }`}
          >
            <Palette size={16} />
          </div>
          <span
            className={`font-num text-[11px] font-extrabold px-3 py-1 rounded-full border ${
              heroLight
                ? "bg-black/[0.07] border-black/12 text-text"
                : "bg-white/25 border-white/40 text-white"
            }`}
          >
            CODE {hydratedShade.code}
          </span>
        </div>

        <div className="relative z-10">
          <p
            className={`font-button text-[9px] font-bold tracking-[0.09em] uppercase mb-1 ${
              heroLight ? "text-text/70" : "text-white/85"
            }`}
          >
            {isExterior
              ? "FULL EXTERIOR · 1-COLOR PICK"
              : isGloss
              ? "DOORS, WINDOWS & EDGES · GLOSS 4L"
              : "ALL 4 WALLS · 1-COLOR PICK"}
          </p>
          <h2
            className={`font-title text-[26px] lg:text-[30px] font-black leading-[1.06] ${
              heroLight ? "text-text" : "text-white"
            }`}
          >
            {hydratedShade.name}
          </h2>
          <div className="flex items-center justify-between gap-2 mt-2.5 flex-wrap">
            <span
              className={`font-num text-xs font-bold ${
                heroLight ? "text-text/85" : "text-white/95"
              }`}
            >
              {hydratedShade.hex} · {brightnessInfo.tag}
            </span>
            <span
              className={`font-heading text-[10px] font-semibold px-2.5 py-1 rounded-full ${
                heroLight
                  ? "text-text bg-black/[0.07] border border-black/10"
                  : "text-white bg-black/20"
              }`}
            >
              {hydratedShade.brandLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Brand Tone Comparison Toggle when Finecoat & Prestige differ */}
      {hasBrandVariant && (
        <div
          data-testid="catalog-variant-switcher"
          className="atelier-card p-2.5 rounded-[18px] bg-white/85 flex items-center justify-between gap-2 flex-wrap"
        >
          <span className="font-button text-[9.5px] font-bold tracking-[0.08em] uppercase text-text-soft pl-1.5">
            BRAND TONE VIEW
          </span>
          <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-bg border border-border/70">
            {[
              { id: "either", label: "Standard" },
              { id: "Finecoat", label: "Finecoat" },
              { id: "Prestige", label: "Prestige" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={brandVariant === opt.id}
                onClick={() => setBrandVariant(opt.id)}
                className={`px-2.5 py-1 rounded-full font-heading text-[11px] font-semibold transition-all cursor-pointer ${
                  brandVariant === opt.id ? "bg-text text-white" : "text-text-muted hover:text-text"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Single-Color Architectural Room / Door & Window Preview */}
      <RoomPreviewDiagram
        primary={hydratedShade}
        standout={null}
        isExterior={isExterior}
        paintType={effectiveFinish}
        showCeiling={!isExterior && !isGloss}
        singleColor
      />

      {/* Quick Finish Selector */}
      <div className="atelier-card p-3 rounded-[18px] bg-white/85 flex items-center justify-between gap-2 flex-wrap">
        <span className="font-button text-[9.5px] font-bold tracking-[0.08em] uppercase text-text-soft pl-1">
          PAINT FINISH
        </span>
        {isExterior ? (
          <span className="px-3 py-1 rounded-full bg-primary-soft text-primary font-heading text-xs font-semibold">
            Texcoat (Exterior Weather Coat)
          </span>
        ) : (
          <div
            data-testid="catalog-finish-switcher"
            className="inline-flex items-center gap-1 p-0.5 rounded-full bg-bg border border-border/70"
          >
            {INTERIOR_FINISHES.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={finish === f}
                onClick={() => setFinish(f)}
                className={`px-3 py-1 rounded-full font-heading text-xs font-semibold transition-all cursor-pointer ${
                  finish === f ? "bg-text text-white" : "text-text-muted hover:text-text"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Obsidian 1-Color Paint Shop List */}
      <div
        data-testid="catalog-shop-list"
        className="rounded-[22px] p-4 lg:p-5 bg-gradient-to-br from-[#221F1D] to-[#141210] text-[#F7F4EF] border border-white/10 shadow-lg"
      >
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-dashed border-white/20">
          <span className="font-button text-[9.5px] font-bold tracking-[0.09em] uppercase text-[#F2A66B]">
            SHOW PAINT SELLER · 1-COLOR SHOP LIST
          </span>
          <span className="font-num text-[10.5px] font-bold text-white/60">
            {isExterior || isGloss ? "01 CODE" : "02 CODES"}
          </span>
        </div>

        <div className="space-y-2 text-[13px] lg:text-[14px]">
          <div className="flex items-center justify-between gap-3">
            <span className="font-body text-white/75">
              {isExterior
                ? "Full Facade (Texcoat)"
                : isGloss
                ? "Doors, Windows & Edges (Gloss 4L)"
                : `All 4 Walls (${effectiveFinish})`}
            </span>
            <span className="font-num font-bold text-white text-right">
              {hydratedShade.name} · {hydratedShade.code}
            </span>
          </div>
          {!isExterior && !isGloss && (
            <div className="flex items-center justify-between gap-3">
              <span className="font-body text-white/75">Ceiling (Standard White)</span>
              <span className="font-num font-bold text-white">Brilliant White · BW</span>
            </div>
          )}
        </div>

        {hydratedShade.shopNote && (
          <div
            data-testid="catalog-shop-note"
            className="mt-3 pt-2.5 border-t border-dashed border-white/15 flex items-start gap-2 text-[#F7DFC4]/90"
          >
            <Info size={14} className="shrink-0 mt-0.5 text-[#F2A66B]" />
            <p className="font-body text-[11.5px] leading-snug">{hydratedShade.shopNote}</p>
          </div>
        )}
      </div>

      {/* Finish & Prep Tip */}
      <div className="rounded-2xl bg-[#FAF6EF] border border-primary/15 px-3.5 py-2.5 flex items-start gap-2.5">
        <Paintbrush size={14} className="text-primary shrink-0 mt-0.5" />
        <p className="font-body text-[11.5px] text-text-muted leading-snug">{painterTip}</p>
      </div>

      {/* Compact Single-Row Action Bar */}
      <div
        data-testid="catalog-action-bar"
        className="flex items-center justify-between gap-1.5 rounded-full bg-white/85 backdrop-blur-md border border-black/[0.08] shadow-sm px-2 py-1.5"
      >
        <button
          type="button"
          disabled={exporting}
          onClick={() => handleShareCard(false)}
          aria-label="Share 1-color card"
          title="Share 1-color card"
          className="h-9 px-3.5 rounded-full bg-gradient-to-br from-[#255E48] to-[#194232] text-white font-button text-[10.5px] font-bold tracking-[0.06em] uppercase flex items-center justify-center gap-1.5 hover:brightness-105 active:scale-[0.97] transition-all disabled:opacity-60 cursor-pointer shrink-0"
        >
          <Share size={14} />
          <span>{exporting ? "Creating..." : "Share"}</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={exporting}
            onClick={() => handleShareCard(true)}
            aria-label="Download 1-color card PNG"
            title="Download PNG"
            className="w-9 h-9 rounded-full hover:bg-black/[0.05] text-text-muted hover:text-text flex items-center justify-center shrink-0 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Download size={16} />
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleToggleSave}
            aria-label={savedRecord ? "Saved Color" : "Save Color"}
            aria-pressed={Boolean(savedRecord)}
            title={savedRecord ? "Saved Color" : "Save Color"}
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer ${
              savedRecord
                ? "bg-secondary-light text-secondary"
                : "hover:bg-black/[0.05] text-text-muted hover:text-text"
            }`}
          >
            <Bookmark size={16} fill={savedRecord ? "currentColor" : "none"} />
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/mix", {
                state: { primaryId: hydratedShade.id, mode },
              })
            }
            aria-label="Pair or mix this shade"
            title="Pair this shade in Direct Mix"
            className="h-9 px-3 rounded-full bg-secondary-light text-secondary hover:bg-secondary hover:text-white font-heading text-[11.5px] font-semibold flex items-center justify-center gap-1.5 shrink-0 active:scale-95 transition-all cursor-pointer"
          >
            <Blend size={14} />
            <span>Pair</span>
          </button>

          <button
            type="button"
            onClick={handleFindShop}
            aria-label="Find Paint Shop"
            title="Find Paint Shop"
            className="h-9 px-3 rounded-full bg-primary-soft text-primary hover:bg-primary hover:text-white font-heading text-[11.5px] font-semibold flex items-center justify-center gap-1.5 shrink-0 active:scale-95 transition-all cursor-pointer"
          >
            <MapPin size={14} />
            <span>Shops</span>
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[120]">
          <div className="bg-text text-white rounded-full shadow-xl py-2.5 px-5 flex items-center gap-2 whitespace-nowrap">
            <CheckCircle2 size={15} className="text-[#5EC79A]" />
            <span className="font-heading text-xs lg:text-sm font-semibold">{toastMsg}</span>
          </div>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden px-4 sm:px-6 lg:px-8 pt-2 md:pt-4 pb-8 lg:pb-0 scrollbar-none lg:flex lg:flex-col">
        <div className="max-w-6xl mx-auto w-full lg:flex-1 lg:min-h-0 lg:flex lg:flex-col">
          <h1 className="sr-only">Paint Catalog</h1>

          {/* Top Bar: Search FIRST + Interior / Exterior Switch */}
          <div className="space-y-2.5 mb-4 lg:shrink-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <label
                data-testid="catalog-search-bar"
                className="flex-1 flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-border/85 focus-within:border-primary rounded-full px-4 py-2.5 shadow-xs transition-all"
              >
                <Search size={16} className="text-text-soft shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search paint catalog by name or code"
                  placeholder={
                    isExterior
                      ? "Search Texcoat shade or code (e.g. Magnolia, 17-16)..."
                      : "Search shade or code (e.g. Warm White, 3033, BB)..."
                  }
                  className="w-full bg-transparent text-[16px] sm:text-sm font-body text-text placeholder:text-text-soft focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="text-text-soft hover:text-text cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                )}
              </label>

              <div
                data-testid="catalog-mode-toggle"
                className="inline-flex items-center p-1 rounded-full bg-white/90 border border-border/80 shadow-xs w-fit shrink-0"
              >
                <button
                  type="button"
                  aria-pressed={mode === "interior"}
                  onClick={() => handleSwitchMode("interior")}
                  className={`px-3.5 py-1.5 rounded-full font-heading text-xs lg:text-[13px] font-semibold transition-all cursor-pointer ${
                    mode === "interior" ? "bg-text text-white shadow-xs" : "text-text-muted hover:text-text"
                  }`}
                >
                  Interior ({emulsionColors.length})
                </button>
                <button
                  type="button"
                  aria-pressed={mode === "exterior"}
                  onClick={() => handleSwitchMode("exterior")}
                  className={`px-3.5 py-1.5 rounded-full font-heading text-xs lg:text-[13px] font-semibold transition-all cursor-pointer ${
                    mode === "exterior" ? "bg-text text-white shadow-xs" : "text-text-muted hover:text-text"
                  }`}
                >
                  Exterior Texcoat ({texcoatColors.length})
                </button>
              </div>
            </div>

            {/* Single-row horizontal scrollable color family strip */}
            <div
              data-testid="catalog-family-strip"
              className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 -mx-1 px-1"
            >
              {families.map((fam) => {
                const active = !searchQuery.trim() && family === fam.id;
                return (
                  <button
                    key={fam.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSearchQuery("");
                      setFamily(fam.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-heading text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      active
                        ? "bg-primary text-white shadow-xs"
                        : "bg-white/85 border border-border/75 text-text-muted hover:text-text hover:bg-white"
                    }`}
                  >
                    {fam.dot && (
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 border ${
                          active ? "border-white/55" : "border-black/15"
                        }`}
                        style={{ backgroundColor: fam.dot }}
                      />
                    )}
                    <span>{fam.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop 2-Column Split: Independent-Scroll Swatch Grid (7 cols) & 1-Color Preview (5 cols) */}
          <div className="lg:flex-1 lg:min-h-0 lg:grid lg:grid-cols-12 lg:gap-7">
            <div
              data-testid="catalog-grid-pane"
              className="lg:col-span-7 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pb-8 lg:pr-1 overscroll-contain scrollbar-none"
            >
              {filteredColors.length === 0 ? (
                <div className="atelier-card rounded-[24px] p-8 text-center">
                  <p className="font-title text-lg font-extrabold text-text mb-1">
                    No matching chart shade
                  </p>
                  <p className="font-body text-sm text-text-muted mb-4">
                    Try clearing your search or switching between Interior and Exterior Texcoat.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setFamily("all");
                    }}
                    className="px-4 py-2 rounded-full bg-primary text-white font-button text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Reset Filter
                  </button>
                </div>
              ) : (
                <div
                  data-testid="catalog-grid"
                  className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3"
                >
                  {filteredColors.map((shade) => {
                    const isSelected = selectedShade?.id === shade.id;
                    const tileLight = isLightHex(shade.hex);
                    return (
                      <button
                        key={shade.id}
                        type="button"
                        data-shade-id={shade.id}
                        onClick={() => handleSelectColor(shade)}
                        className={`text-left p-2.5 rounded-[20px] transition-all duration-150 cursor-pointer relative ${
                          isSelected
                            ? "atelier-card-selected ring-2 ring-primary/35"
                            : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                        }`}
                      >
                        <div
                          className="h-24 sm:h-28 w-full rounded-[14px] border border-black/10 relative overflow-hidden p-2 flex items-end justify-between"
                          style={{ backgroundColor: shade.hex }}
                        >
                          {isSelected && (
                            <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shadow-sm">
                              <Check size={13} strokeWidth={3} />
                            </span>
                          )}
                          {shade.brands?.length === 1 && (
                            <span
                              className={`font-button text-[8.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                tileLight
                                  ? "bg-black/10 text-text"
                                  : "bg-black/30 text-white"
                              }`}
                            >
                              {shade.brands[0]}
                            </span>
                          )}
                        </div>

                        <div className="pt-2.5 px-1 pb-0.5">
                          <div className="font-title text-[14px] font-extrabold text-text truncate">
                            {shade.name}
                          </div>
                          <div className="font-num text-[11px] font-bold text-text-muted mt-0.5 truncate">
                            {shade.code}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Desktop Independent-Scroll 1-Color Preview & Shop List */}
            {isDesktop && (
              <div
                data-testid="catalog-preview-pane"
                className="lg:col-span-5 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pb-8 lg:pr-1 overscroll-contain scrollbar-none"
              >
                {previewContent}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Slide-Up 1-Color Preview Drawer */}
      {!isDesktop && mobileSheetOpen && hydratedShade && (
        <div
          data-testid="catalog-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={`${hydratedShade.name} 1-color preview`}
          className="fixed inset-0 z-[150] bg-black/50 backdrop-blur-[2px] flex items-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full max-h-[88dvh] bg-bg rounded-t-[28px] border-t border-white/70 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-4 pb-3 border-b border-black/[0.06] flex items-center justify-between gap-3 shrink-0 bg-bg/95">
              <div className="min-w-0">
                <p className="font-button text-[9px] font-bold tracking-[0.09em] uppercase text-primary">
                  1-COLOR WALK-IN PREVIEW
                </p>
                <div className="font-title text-base font-extrabold text-text truncate">
                  {hydratedShade.name} · {hydratedShade.code}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close shade preview"
                className="w-9 h-9 rounded-full bg-white border border-border flex items-center justify-center text-text-muted hover:text-text cursor-pointer shrink-0"
              >
                <X size={17} />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] scrollbar-none">
              {previewContent}
            </div>
          </div>
        </div>
      )}

      <BottomDock />
    </div>
  );
}
