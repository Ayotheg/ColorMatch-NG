import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Check, X, Sparkles, PenLine, ChevronRight } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassAccountChip } from "../components/Navbar";
import QuizActionBar from "../components/QuizActionBar";
import {
  emulsionColors,
  satinColors,
  glossColors,
  texcoatColors,
  CORE_SATIN_IDS,
  PRIORITY_GLOSS_IDS,
} from "../data/colors";
import { isStep3Skipped } from "../utils/quizFlow";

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
  { id: "pink", label: "Pinks" },
  { id: "purple", label: "Purples" },
  { id: "red", label: "Reds" },
  { id: "grey", label: "Greys & Black" },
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
  { id: "grey", label: "Greys & Black" },
];

const POPULAR_TAGS = ["popular", "versatile", "classic"];

function sortFirst(pool, ids) {
  const rank = (c) => {
    const i = ids.indexOf(c.id);
    return i === -1 ? ids.length : i;
  };
  return [...pool].sort((a, b) => rank(a) - rank(b));
}

function getFilteredColors(pool, family, searchQuery, priorityIds = null) {
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    return pool.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.finecoatCode?.toLowerCase().includes(q) ||
        c.prestigeCode?.toLowerCase().includes(q) ||
        c.family.toLowerCase().includes(q) ||
        c.undertone?.toLowerCase().includes(q) ||
        c.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }

  if (family === "all") {
    if (priorityIds && priorityIds.length > 0) {
      const set = new Set(priorityIds);
      return pool.filter((c) => set.has(c.id));
    }
    return pool.filter((c) => c.tags?.some((t) => POPULAR_TAGS.includes(t)));
  }

  return family === "grey"
    ? pool.filter((c) => c.family === "grey" || c.family === "black")
    : pool.filter((c) => c.family === family);
}

export default function Step4ColorInMind() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const isGloss = quizState.paintType === "Gloss";
  const isSatin = quizState.paintType === "Satin";
  const isBathroom = quizState.room === "Bathroom";
  const isExterior = quizState.paintType === "Texcoat" || (quizState.room === "Exterior" && !isGloss);
  const priorityIds = isGloss ? PRIORITY_GLOSS_IDS : isSatin ? CORE_SATIN_IDS : null;
  const chartPool = isGloss
    ? sortFirst(glossColors, PRIORITY_GLOSS_IDS)
    : isSatin
    ? sortFirst(satinColors, CORE_SATIN_IDS)
    : isExterior
    ? texcoatColors
    : emulsionColors;
  const families = isExterior ? EXTERIOR_FAMILIES : INTERIOR_FAMILIES;

  const selectedColor = quizState.colorInMind;
  const hasColorInMind = quizState.hasColorInMind;
  const describeText = quizState.colorDescription || "";

  const [activeFamily, setActiveFamily] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [describeMode, setDescribeMode] = useState(hasColorInMind === "describe");

  const effectiveFamily = families.some((f) => f.id === activeFamily) ? activeFamily : "all";

  const goBack = () => {
    navigate(isStep3Skipped(quizState) ? "/step2-paint-type" : "/step3-who-is-it");
  };

  useEffect(() => {
    setNavbar({
      left: (
        <div className="pl-1.5">
          <BrandLockup onClick={() => navigate("/saved")} />
        </div>
      ),
      center: null,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  const filteredColors = getFilteredColors(chartPool, effectiveFamily, searchQuery, priorityIds);
  const selectedColorObj =
    hasColorInMind === true && selectedColor
      ? chartPool.find((c) => c.name === selectedColor) ||
        emulsionColors.find((c) => c.name === selectedColor) ||
        texcoatColors.find((c) => c.name === selectedColor)
      : null;

  const canContinue =
    hasColorInMind === false ||
    (hasColorInMind === true && !!selectedColor) ||
    (hasColorInMind === "describe" && describeText.trim().length > 2);

  const handleColorPick = (colorName) => {
    setDescribeMode(false);
    setAnswer("hasColorInMind", true);
    setAnswer("colorInMind", colorName);
    setAnswer("colorDescription", "");
  };

  const handleNoPreference = () => {
    setDescribeMode(false);
    setAnswer("hasColorInMind", false);
    setAnswer("colorInMind", "No preference");
    setAnswer("colorDescription", "");
  };

  const handleDescribeMode = () => {
    setDescribeMode(true);
    setAnswer("hasColorInMind", "describe");
    setAnswer("colorInMind", "");
  };

  const ctaLabel =
    hasColorInMind === true && selectedColor
      ? `Continue with ${selectedColor}`
      : hasColorInMind === false
      ? "Let AI Decide"
      : "Continue";

  const hintText =
    hasColorInMind === true && selectedColorObj
      ? `Selected shade: ${selectedColorObj.name} (Code ${selectedColorObj.code})`
      : hasColorInMind === false
      ? "AI will curate the ideal shade for your space"
      : describeMode && describeText.trim()
      ? "Custom mood description ready"
      : "Pick a paint chart swatch, describe a mood, or let AI decide";

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 lg:px-8 pt-4 pb-28 md:py-5 scrollbar-none flex flex-col">
        <div className="max-w-6xl mx-auto w-full lg:my-auto">
          {/* Header + Search Bar */}
          <div className="lg:flex lg:items-end lg:justify-between lg:gap-8 mb-4 lg:mb-5">
            <div>
              <h1 className="font-title text-[27px] sm:text-[32px] lg:text-[40px] font-black text-text leading-[1.12] tracking-tight mb-2">
                Have a <span className="font-brand font-extrabold text-primary">color</span> in mind?
              </h1>
              <p className="font-body text-[14px] md:text-[15px] lg:text-base text-text-muted leading-relaxed">
                {isGloss
                  ? "Pick the color for your doors, window frames or gate."
                  : isBathroom
                  ? "Pick a chart shade, or let us match one clean color to your tiles."
                  : "Pick from the Nigerian paint chart, describe a mood, or let AI decide."}
              </p>
            </div>

            <label className="mt-4 lg:mt-0 lg:w-[360px] shrink-0 flex items-center gap-2.5 bg-[#F6F5F2] border border-black/[0.08] rounded-full px-4 py-2.5 lg:h-12 focus-within:bg-white focus-within:border-primary transition-all">
              <Search size={16} className="text-text-soft shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isExterior
                    ? "Search Texcoat name or code (e.g. Magnolia, 17-16)..."
                    : "Search name or code (e.g. Sky Blue, 7082)..."
                }
                className="w-full bg-transparent text-[16px] sm:text-sm font-body text-text placeholder:text-text-soft focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-text-soft hover:text-text cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}
            </label>
          </div>

          {/* Desktop 12-Col Studio Split: Left 8 Cols Chart | Right 4 Cols Custom & AI Sidebar */}
          <div className="lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
            {/* Left 8 Cols: Nigerian Paint Chart */}
            <div className="lg:col-span-8">
              {/* Mobile Live Selected Pigment Bar */}
              {selectedColorObj && (
                <div className="lg:hidden mb-3.5 p-2.5 rounded-2xl bg-[#F8F7F5] border border-primary/30 flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl border border-black/10 shadow-inner shrink-0"
                    style={{ backgroundColor: selectedColorObj.hex }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-title text-[13.5px] font-extrabold text-text truncate">
                      {selectedColorObj.name}
                    </div>
                    <div className="font-num text-[11px] font-bold text-text-muted">
                      Code {selectedColorObj.code} · {selectedColorObj.hex.toUpperCase()}
                    </div>
                  </div>
                </div>
              )}

              {/* Family Pills */}
              {!searchQuery && (
                <div className="flex gap-2 overflow-x-auto scrollbar-none pb-2 mb-3.5 lg:mb-4 lg:flex-wrap">
                  {families.map((fam) => (
                    <button
                      key={fam.id}
                      type="button"
                      onClick={() => setActiveFamily(fam.id)}
                      className={`shrink-0 font-heading text-[12.5px] lg:text-[13px] font-semibold px-3.5 lg:px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                        effectiveFamily === fam.id
                          ? "bg-text text-white shadow-xs"
                          : "bg-[#F6F5F2] text-text-muted border border-black/[0.06] hover:text-text"
                      }`}
                    >
                      {fam.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Swatch Grid: breathable 3-col mobile, 4-col sm, spacious 5-col desktop */}
              {filteredColors.length === 0 ? (
                <div className="atelier-card p-6 rounded-[22px] text-center mb-4">
                  <p className="font-body text-sm text-text-muted">
                    No chart colors matched —{" "}
                    <button
                      type="button"
                      onClick={handleDescribeMode}
                      className="text-primary font-semibold underline cursor-pointer"
                    >
                      describe your color vibe
                    </button>
                    .
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 lg:gap-3.5 mb-5 lg:mb-0 lg:max-h-[420px] lg:overflow-y-auto lg:pr-1 scrollbar-none">
                  {filteredColors.map((item) => {
                    const isSelected = selectedColor === item.name && hasColorInMind === true;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleColorPick(item.name)}
                        className={`text-left rounded-[16px] lg:rounded-[18px] overflow-hidden transition-all duration-200 cursor-pointer bg-white ${
                          isSelected
                            ? "ring-2 ring-primary ring-offset-2 ring-offset-white shadow-md"
                            : "border border-black/[0.09] hover:border-black/20 hover:shadow-md"
                        }`}
                      >
                        <div
                          className="aspect-[5/4] w-full relative border-b border-black/[0.06]"
                          style={{ backgroundColor: item.hex }}
                        >
                          {isSelected && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="w-6 h-6 lg:w-7 lg:h-7 rounded-full bg-white text-primary flex items-center justify-center shadow-md">
                                <Check size={14} strokeWidth={3} />
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="p-2 lg:p-2.5">
                          <div className="font-title text-[12px] lg:text-[13px] font-bold text-text truncate leading-snug">
                            {item.name}
                          </div>
                          <div className="font-num text-[10.5px] lg:text-[11px] font-bold text-text-soft mt-0.5 truncate">
                            {item.code}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right 4 Cols: Desktop Studio Sidebar (Mobile spacious stacked/2-col row below grid) */}
            <div className="lg:col-span-4 lg:space-y-4">
              {/* Desktop Live Swatch Preview when a chart color is active */}
              {selectedColorObj && (
                <div className="hidden lg:flex items-center gap-4 p-4 rounded-[22px] atelier-card border-primary/30 bg-[#FFFDF9]">
                  <div
                    className="w-16 h-16 rounded-2xl border border-black/10 shadow-inner shrink-0"
                    style={{ backgroundColor: selectedColorObj.hex }}
                  />
                  <div className="min-w-0">
                    <p className="font-button text-[9.5px] font-bold tracking-[0.09em] uppercase text-primary">
                      SELECTED SHADE
                    </p>
                    <div className="font-title text-lg font-extrabold text-text truncate">
                      {selectedColorObj.name}
                    </div>
                    <div className="font-num text-xs font-bold text-text-muted">
                      Code {selectedColorObj.code} · {selectedColorObj.hex.toUpperCase()}
                    </div>
                    {selectedColorObj.shopNote && (
                      <p className="font-body text-[11px] text-text-soft mt-1 leading-snug line-clamp-2">
                        {selectedColorObj.shopNote}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <p className="font-button text-[10.5px] font-bold tracking-[0.09em] uppercase text-text-soft pl-1 mb-2.5 lg:mb-0">
                OR EXPLORE FREELY
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-3.5">
                <button
                  type="button"
                  onClick={handleDescribeMode}
                  className={`text-left p-4 lg:p-5 rounded-[20px] lg:rounded-[22px] flex items-center gap-3.5 lg:gap-4 transition-all cursor-pointer ${
                    describeMode ? "atelier-card-selected" : "atelier-card hover:shadow-md"
                  }`}
                >
                  <div
                    className={`w-10 h-10 lg:w-11 lg:h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      describeMode ? "bg-primary text-white" : "bg-primary-soft text-primary"
                    }`}
                  >
                    <PenLine size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-title text-[15px] lg:text-[16px] font-extrabold text-text leading-snug">
                      Describe a vibe
                    </div>
                    <div className="font-body text-[12.5px] lg:text-[13px] text-text-muted mt-0.5 leading-snug">
                      Type any mood, inspiration, or shade name
                    </div>
                  </div>
                </button>

                {describeMode && (
                  <div className="sm:col-span-2 lg:col-span-1">
                    <textarea
                      rows={3}
                      value={describeText}
                      onChange={(e) => setAnswer("colorDescription", e.target.value)}
                      placeholder="e.g. Dusty sage, warm Lagos terracotta, soft coastal cream..."
                      className="w-full bg-white border-2 border-primary/40 focus:border-primary rounded-[18px] px-4 py-3 text-[16px] sm:text-sm font-body text-text placeholder:text-text-soft resize-none focus:outline-none shadow-xs"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleNoPreference}
                  className={`text-left p-4 lg:p-5 rounded-[20px] lg:rounded-[22px] flex items-center gap-3.5 lg:gap-4 transition-all cursor-pointer ${
                    hasColorInMind === false
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-md"
                  }`}
                >
                  <div
                    className={`w-10 h-10 lg:w-11 lg:h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      hasColorInMind === false
                        ? "bg-primary text-white"
                        : "bg-secondary-light text-secondary"
                    }`}
                  >
                    <Sparkles size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-title text-[15px] lg:text-[16px] font-extrabold text-text leading-snug">
                      {isBathroom ? "No color in mind — match my tiles" : "Let AI decide"}
                    </div>
                    <div className="font-body text-[12.5px] lg:text-[13px] text-text-muted mt-0.5 leading-snug">
                      {isBathroom
                        ? "We'll pick one clean shade that suits your tiles"
                        : "Auto-match the best shade for your space"}
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <QuizActionBar
        onBack={goBack}
        to="/step5-matching"
        label={ctaLabel}
        disabled={!canContinue}
        hint={hintText}
      />
    </div>
  );
}