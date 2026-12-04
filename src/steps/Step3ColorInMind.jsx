import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Check, X, Sparkles, PenLine, ChevronRight } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassBackButton, GlassAccountChip } from "../components/Navbar";
import QuizActionBar from "../components/QuizActionBar";
import { emulsionColors } from "../data/colors";

const FAMILIES = [
  { id: "all", label: "Popular" },
  { id: "white", label: "Whites" },
  { id: "cream", label: "Creams" },
  { id: "beige", label: "Beiges" },
  { id: "blue", label: "Blues" },
  { id: "green", label: "Greens" },
  { id: "brown", label: "Earthy" },
  { id: "yellow", label: "Yellows" },
  { id: "pink", label: "Pinks" },
  { id: "purple", label: "Purples" },
  { id: "red", label: "Reds" },
  { id: "grey", label: "Greys" },
];

const POPULAR_TAGS = ["popular", "versatile", "classic"];

function getFilteredColors(family, searchQuery) {
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    return emulsionColors.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.family.toLowerCase().includes(q) ||
        c.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }

  return family === "all"
    ? emulsionColors.filter((c) => c.tags?.some((t) => POPULAR_TAGS.includes(t)))
    : emulsionColors.filter((c) => c.family === family);
}

export default function Step3ColorInMind() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedColor = quizState.colorInMind;
  const hasColorInMind = quizState.hasColorInMind;
  const describeText = quizState.colorDescription || "";

  const [activeFamily, setActiveFamily] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [describeMode, setDescribeMode] = useState(hasColorInMind === "describe");

  const goBack = () => {
    if (quizState.room === "Exterior") navigate("/exterior");
    else if (quizState.room === "Bedroom" || quizState.room === "Living Room")
      navigate("/step2-who-is-it");
    else navigate("/step1-room");
  };

  useEffect(() => {
    setNavbar({
      left: <GlassBackButton onClick={goBack} />,
      center: <BrandLockup onClick={() => navigate("/saved")} />,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate, quizState.room]);

  const filteredColors = getFilteredColors(activeFamily, searchQuery);
  const selectedColorObj =
    hasColorInMind === true && selectedColor
      ? emulsionColors.find((c) => c.name === selectedColor)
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
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-1 pb-4 md:py-5 scrollbar-none flex flex-col">
        <div className="max-w-6xl mx-auto w-full lg:my-auto">
          {/* Header + Search Bar */}
          <div className="lg:flex lg:items-end lg:justify-between lg:gap-8 mb-3 lg:mb-5">
            <div>
              <h1 className="font-title text-[25px] sm:text-[30px] lg:text-[40px] font-black text-text leading-[1.06] tracking-tight mb-1">
                Have a <span className="font-brand font-extrabold text-primary">color</span> in mind?
              </h1>
              <p className="font-body text-[12.5px] md:text-[15px] lg:text-base text-text-muted leading-snug">
                Pick from the Nigerian paint chart, describe a mood, or let AI decide.
              </p>
            </div>

            <label className="mt-3 lg:mt-0 lg:w-[360px] shrink-0 flex items-center gap-2.5 bg-white/90 backdrop-blur-md border border-white shadow-xs rounded-full px-4 py-2 lg:h-12 focus-within:border-primary transition-all">
              <Search size={16} className="text-text-soft shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or code (e.g. Sky Blue, 7082)..."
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
              {/* Family Pills */}
              {!searchQuery && (
                <div className="flex gap-1.5 lg:gap-2 overflow-x-auto scrollbar-none pb-1.5 mb-2.5 lg:mb-4 lg:flex-wrap">
                  {FAMILIES.map((fam) => (
                    <button
                      key={fam.id}
                      type="button"
                      onClick={() => setActiveFamily(fam.id)}
                      className={`shrink-0 font-heading text-[11px] lg:text-[13px] font-semibold px-3 lg:px-4 py-1 lg:py-1.5 rounded-full transition-all cursor-pointer ${
                        activeFamily === fam.id
                          ? "bg-primary text-white shadow-sm"
                          : "bg-white/85 text-text-muted border border-border/80 hover:text-text"
                      }`}
                    >
                      {fam.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Swatch Grid: 4-col mobile, spacious 5-col desktop */}
              {filteredColors.length === 0 ? (
                <div className="atelier-card p-6 rounded-[22px] text-center mb-3">
                  <p className="font-body text-xs lg:text-sm text-text-muted">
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
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 lg:gap-3.5 mb-3 lg:mb-0 lg:max-h-[420px] lg:overflow-y-auto lg:pr-1 scrollbar-none">
                  {filteredColors.map((item) => {
                    const isSelected = selectedColor === item.name && hasColorInMind === true;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => handleColorPick(item.name)}
                        className={`text-left p-1.5 lg:p-2.5 rounded-[14px] lg:rounded-[18px] transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? "atelier-card-selected"
                            : "atelier-card hover:shadow-md"
                        }`}
                      >
                        <div
                          className="aspect-square rounded-[9px] lg:rounded-[12px] w-full border border-black/8 relative mb-1 lg:mb-2 shadow-inner"
                          style={{ backgroundColor: item.hex }}
                        >
                          {isSelected && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="w-5 h-5 lg:w-7 lg:h-7 rounded-full bg-white text-primary flex items-center justify-center shadow-md">
                                <Check size={13} strokeWidth={3} />
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="font-title text-[10.5px] lg:text-[13.5px] font-bold text-text truncate leading-tight">
                          {item.name}
                        </div>
                        <div className="font-num text-[9.5px] lg:text-[11.5px] font-bold text-text-soft mt-0.5">
                          {item.code}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right 4 Cols: Desktop Studio Sidebar (Mobile compact 2-col row below grid) */}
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
                  </div>
                </div>
              )}

              <p className="hidden lg:block font-button text-[10.5px] font-bold tracking-[0.09em] uppercase text-text-soft pl-1">
                OR EXPLORE FREELY
              </p>

              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 lg:gap-3.5">
                <button
                  type="button"
                  onClick={handleDescribeMode}
                  className={`text-left p-2.5 lg:p-5 rounded-[16px] lg:rounded-[22px] flex items-center gap-2.5 lg:gap-4 transition-all cursor-pointer ${
                    describeMode ? "atelier-card-selected" : "atelier-card hover:shadow-md"
                  }`}
                >
                  <div
                    className={`w-8 h-8 lg:w-11 lg:h-11 rounded-lg lg:rounded-xl flex items-center justify-center shrink-0 ${
                      describeMode ? "bg-primary text-white" : "bg-primary-soft text-primary"
                    }`}
                  >
                    <PenLine size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-title text-[12px] lg:text-[16px] font-extrabold text-text leading-tight">
                      Describe a vibe
                    </div>
                    <div className="font-body text-[10px] lg:text-[13px] text-text-muted truncate lg:whitespace-normal mt-0.5">
                      Type any mood, inspiration, or shade name
                    </div>
                  </div>
                </button>

                {describeMode && (
                  <div className="col-span-2 lg:col-span-1">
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
                  className={`text-left p-2.5 lg:p-5 rounded-[16px] lg:rounded-[22px] flex items-center gap-2.5 lg:gap-4 transition-all cursor-pointer ${
                    hasColorInMind === false
                      ? "atelier-card-selected"
                      : "atelier-card hover:shadow-md"
                  }`}
                >
                  <div
                    className={`w-8 h-8 lg:w-11 lg:h-11 rounded-lg lg:rounded-xl flex items-center justify-center shrink-0 ${
                      hasColorInMind === false
                        ? "bg-primary text-white"
                        : "bg-secondary-light text-secondary"
                    }`}
                  >
                    <Sparkles size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-title text-[12px] lg:text-[16px] font-extrabold text-text leading-tight">
                      Let AI decide
                    </div>
                    <div className="font-body text-[10px] lg:text-[13px] text-text-muted truncate lg:whitespace-normal mt-0.5">
                      Auto-match the best shade for your space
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
        to="/step4-matching"
        label={ctaLabel}
        disabled={!canContinue}
        hint={hintText}
      />
    </div>
  );
}