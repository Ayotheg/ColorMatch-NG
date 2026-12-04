import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Share,
  Bookmark,
  ChevronRight,
  X,
  CheckCircle2,
  MapPin,
  Palette,
  Cloud,
  MessageCircle,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { useAuth } from "../context/AuthContext";
import { BrandLockup, GlassBackButton } from "../components/Navbar";
import Button from "../components/Button";
import { saveColorMatch, deleteColorMatch } from "../utils/matchesService";

function getSmartUseLabel(use, index, paintType) {
  if (!use) return null;
  const u = use.toLowerCase();
  if (u.includes("ceiling")) return { label: "Ceiling", show: true };

  if (paintType === "Texcoat") {
    if (u.includes("gate") || u.includes("fence"))
      return { label: "Gate / Fence", show: true };
    if (u.includes("accent") || u.includes("border"))
      return { label: "Border / Accent Band", show: true };
    if (u.includes("second") || u.includes("lower"))
      return { label: "Lower Band", show: true };
    return { label: null, show: false };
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

  return { label: null, show: false };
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
  const { user, profile } = useAuth();

  const initialSaved = location.state?.savedMatch || null;
  const [savedRecord, setSavedRecord] = useState(initialSaved);
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const paintType = initialSaved?.paintType || quizState.paintType || "Emulsion";
  const roomName = initialSaved?.room || quizState.room || "Living Room";
  const whoName = initialSaved?.who || quizState.who || "";

  const data = location.state?.result || {
    primary: {
      name: "Sky Blue",
      code: "7082",
      hex: "#88C0E0",
      use: "Main walls",
    },
    pairings: [
      { name: "Brilliant White", code: "BW", hex: "#FFFFFF", use: "Ceiling" },
      { name: "Cream", code: "3040", hex: "#F5E6C8", use: "Accent wall" },
    ],
    reason:
      "Sky Blue opens up low-light Nigerian living rooms while keeping a calm, airy feel. Pairing it with Brilliant White overhead and a warm Cream feature wall balances daylight with warmth.",
  };

  const smartPairings = (data.pairings || [])
    .map((pairing, index) => {
      const smart = getSmartUseLabel(pairing.use, index, paintType);
      return { ...pairing, smartLabel: smart?.label, show: smart?.show };
    })
    .filter((p) => p.show);

  const nonCeilingPairings = smartPairings.filter((p) => p.smartLabel !== "Ceiling");

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2800);
  };

  const handleToggleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      if (savedRecord?.id) {
        await deleteColorMatch({ user, matchId: savedRecord.id });
        setSavedRecord(null);
        showToast("Removed from saved palettes");
      } else {
        const rec = await saveColorMatch({ user, quizState, result: data });
        setSavedRecord(rec);
        showToast(user ? "Saved to your cloud vault" : "Saved locally — sign in to sync");
      }
    } finally {
      setSaving(false);
    }
  };

  const buildShopSlipText = () => {
    const lines = [
      `🎨 *ColorMatch NG — Paint Mixing Slip*`,
      `Room: ${roomName} (${paintType})`,
      `• Main Walls: *${data.primary.name}* (Code: ${data.primary.code})`,
      `• Ceiling: *Brilliant White* (Code: BW)`,
      ...nonCeilingPairings.map(
        (p) => `• ${p.smartLabel || "Pairing"}: *${p.name}* (Code: ${p.code})`
      ),
      `Brand Chart: ${profile.preferred_brand || "Finecoat / Shield"}`,
    ];
    return lines.join("\n");
  };

  const handleShare = () => {
    const text = buildShopSlipText();
    if (navigator.share) {
      navigator.share({ title: "My ColorMatch NG Palette", text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => showToast("Paint codes copied to clipboard!"));
    } else {
      showToast("Screenshot this slip to show the shopkeeper!");
    }
  };

  const handleWhatsAppShare = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(buildShopSlipText())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const findStores = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      "paint shop building materials near me"
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  useEffect(() => {
    if (location.state?.error) {
      setNavbar({
        left: <GlassBackButton onClick={() => navigate("/step6-concerns")} />,
        center: <BrandLockup onClick={() => navigate("/")} />,
        right: null,
      });
      return;
    }

    setNavbar({
      left: (
        <GlassBackButton
          onClick={() => navigate(location.state?.fromSaved ? "/saved" : "/step6-concerns")}
        />
      ),
      center: <BrandLockup onClick={() => navigate("/")} />,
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
            <Bookmark size={16} fill={savedRecord ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share palette"
            className="w-9 h-9 rounded-full liquid-glass-orb text-text flex items-center justify-center active:scale-95 transition-all cursor-pointer"
          >
            <Share size={15} />
          </button>
        </div>
      ),
    });
  }, [setNavbar, navigate, savedRecord, location.state?.error, location.state?.fromSaved]);

  if (location.state?.error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-5 border border-red-100">
          <X size={28} />
        </div>
        <h1 className="font-title text-2xl font-black text-text mb-2">
          Couldn't generate match
        </h1>
        <p className="font-body text-sm text-text-muted mb-7 max-w-[290px] leading-relaxed">
          {location.state.error}
        </p>
        <div className="w-full max-w-xs space-y-2.5">
          <Button label="Try Again" onClick={() => navigate("/step6-concerns")} />
          <button
            type="button"
            onClick={() => navigate("/results", { replace: true })}
            className="w-full py-3 font-heading text-xs font-semibold text-text-muted hover:text-primary cursor-pointer"
          >
            Preview Sample Palette
          </button>
        </div>
      </div>
    );
  }

  const totalCodes = 2 + nonCeilingPairings.length;

  return (
    <div className="flex-1 flex flex-col px-5 pt-1.5 pb-6 relative">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100]">
          <div className="bg-text text-white rounded-full shadow-xl py-2.5 px-4 flex items-center gap-2">
            <CheckCircle2 size={15} className="text-[#5EC79A]" />
            <span className="font-heading text-xs font-semibold">{toastMsg}</span>
          </div>
        </div>
      )}

      {/* Cloud Sync Pill */}
      <button
        type="button"
        onClick={() => (!user ? navigate("/auth") : navigate("/saved"))}
        className="inline-flex items-center gap-1.5 bg-secondary-light/90 border border-secondary/15 text-secondary px-3 py-1 rounded-full w-max mb-2.5 cursor-pointer hover:bg-secondary-light transition-colors"
      >
        <Cloud size={13} />
        <span className="font-heading text-[11px] font-semibold">
          {savedRecord
            ? user
              ? "Saved to your account"
              : "Saved locally · Tap to sync"
            : "Tap bookmark to save"}
        </span>
      </button>

      <h1 className="font-title text-[31px] font-black text-text leading-[1.06] mb-2.5">
        Your <span className="font-brand font-extrabold text-primary">perfect</span>
        <br />
        paint match
      </h1>

      {/* Context Pills */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        <span className="font-button text-[9.5px] font-bold tracking-[0.08em] uppercase text-primary bg-primary-soft px-2.5 py-1 rounded-full">
          {paintType}
        </span>
        <span className="font-button text-[9.5px] font-bold tracking-[0.08em] uppercase text-text-muted bg-white/80 border border-border px-2.5 py-1 rounded-full">
          {roomName}
        </span>
        {whoName && (
          <span className="font-button text-[9.5px] font-bold tracking-[0.08em] uppercase text-text-muted bg-white/80 border border-border px-2.5 py-1 rounded-full">
            {whoName}
          </span>
        )}
      </div>

      {/* Hero Primary Paint Swatch Card */}
      <div
        className="rounded-[30px] p-5 min-h-[260px] relative overflow-hidden flex flex-col justify-between shadow-[0_18px_38px_rgba(45,105,145,0.22)] mb-4"
        style={{ backgroundColor: data.primary.hex || "#88C0E0" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(155deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 48%, rgba(16,44,64,0.20) 100%)",
          }}
        />

        <div className="flex items-center justify-between relative z-10">
          <div className="w-10 h-10 rounded-[14px] bg-white/25 backdrop-blur-md border border-white/40 text-white flex items-center justify-center">
            <Palette size={18} />
          </div>
          <div className="bg-white/25 backdrop-blur-md border border-white/40 px-3 py-1.5 rounded-full">
            <span className="font-num text-xs font-extrabold text-white">
              CODE {data.primary.code}
            </span>
          </div>
        </div>

        <div className="relative z-10">
          <p className="font-button text-[9.5px] font-bold tracking-[0.09em] uppercase text-white/85 mb-1">
            PRIMARY WALL COLOR
          </p>
          <h2 className="font-title text-[35px] font-black text-white leading-[1.04]">
            {data.primary.name}
          </h2>
          <div className="flex items-center justify-between mt-2">
            <span className="font-num text-[13.5px] font-bold text-white/90">
              {data.primary.hex?.toUpperCase()}
            </span>
            <span className="font-heading text-[11px] font-semibold text-white bg-black/15 backdrop-blur-md px-2.5 py-1 rounded-full">
              {profile.preferred_brand || "Finecoat / Shield"}
            </span>
          </div>
        </div>
      </div>

      {/* Editorial AI Reasoning */}
      <div className="atelier-card p-4 rounded-[22px] bg-white/75 mb-4">
        <p className="font-button text-[9.5px] font-bold tracking-[0.08em] uppercase text-primary mb-1.5">
          WHY THIS WORKS
        </p>
        <p className="font-body text-[13px] text-text-muted leading-[1.55]">
          {data.reason}
        </p>
      </div>

      {/* Ceiling & Accent Breakdown */}
      <h3 className="font-title text-[17px] font-extrabold text-text mb-2.5">
        {getPairingsHeading(paintType)}
      </h3>

      <div className="space-y-2.5 mb-4">
        <div className="atelier-card p-3 rounded-[20px] flex items-center gap-3.5">
          <div className="w-[50px] h-[50px] rounded-[14px] bg-white border border-black/10 shrink-0 shadow-inner" />
          <div className="flex-1 min-w-0">
            <p className="font-button text-[9px] font-bold tracking-[0.08em] uppercase text-text-soft">
              CEILING · STANDARD
            </p>
            <h4 className="font-title text-base font-extrabold text-text">
              Brilliant White
            </h4>
            <p className="font-num text-[11.5px] font-bold text-text-muted">
              Code BW · #FFFFFF
            </p>
          </div>
          <span className="font-button text-[8.5px] font-bold tracking-[0.08em] uppercase text-secondary bg-secondary-light px-2.5 py-1 rounded-full">
            STANDARD
          </span>
        </div>

        {nonCeilingPairings.map((pairing, idx) => (
          <div
            key={idx}
            className="atelier-card p-3 rounded-[20px] flex items-center gap-3.5"
          >
            <div
              className="w-[50px] h-[50px] rounded-[14px] border border-black/8 shrink-0 shadow-inner"
              style={{ backgroundColor: pairing.hex || "#F5E6C8" }}
            />
            <div className="flex-1 min-w-0">
              <p className="font-button text-[9px] font-bold tracking-[0.08em] uppercase text-text-soft">
                {pairing.smartLabel || "PAIRING"}
              </p>
              <h4 className="font-title text-base font-extrabold text-text truncate">
                {pairing.name}
              </h4>
              <p className="font-num text-[11.5px] font-bold text-text-muted">
                Code {pairing.code} {pairing.hex ? `· ${pairing.hex.toUpperCase()}` : ""}
              </p>
            </div>
            <ChevronRight size={16} className="text-text-soft shrink-0" />
          </div>
        ))}
      </div>

      {/* Obsidian Shopkeeper Mixing Ticket */}
      <div className="rounded-[26px] p-4.5 bg-gradient-to-br from-[#221F1D] to-[#141210] text-[#F7F4EF] border border-white/10 shadow-[0_16px_36px_rgba(20,16,14,0.18)] mb-5">
        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-dashed border-white/20">
          <span className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-[#F2A66B]">
            SHOW SHOP ASSISTANT
          </span>
          <span className="font-num text-[11px] font-bold text-white/60">
            0{totalCodes} CODES
          </span>
        </div>

        <div className="space-y-2.5 text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-white/70">Main Walls ({paintType})</span>
            <span className="font-num font-bold text-white text-right">
              {data.primary.name} · {data.primary.code}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-white/70">Ceiling</span>
            <span className="font-num font-bold text-white">Brilliant White · BW</span>
          </div>
          {nonCeilingPairings.map((p, i) => (
            <div key={i} className="flex items-center justify-between gap-2">
              <span className="font-body text-white/70">{p.smartLabel || "Accent"}</span>
              <span className="font-num font-bold text-white text-right">
                {p.name} · {p.code}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="space-y-2.5 mt-auto">
        <button
          type="button"
          onClick={handleWhatsAppShare}
          className="w-full h-[50px] rounded-full bg-gradient-to-br from-[#255E48] to-[#194232] border border-white/20 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.2),0_10px_22px_rgba(25,66,50,0.24)] text-white font-heading text-[13.5px] font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
        >
          <MessageCircle size={17} />
          <span>Share Slip to WhatsApp</span>
        </button>

        <Button label="Find Nearest Paint Shop" icon={MapPin} onClick={findStores} />

        <button
          type="button"
          onClick={() => {
            resetQuiz();
            navigate("/");
          }}
          className="w-full py-2.5 font-heading text-xs font-semibold text-text-muted hover:text-primary transition-colors cursor-pointer"
        >
          Start Another Match
        </button>
      </div>
    </div>
  );
}