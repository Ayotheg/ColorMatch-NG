import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Check, X, Sparkles, PenLine, ChevronRight } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassBackButton, GlassAccountChip } from "../components/Navbar";
import Button from "../components/Button";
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

  useEffect(() => {
    const goBack = () => {
      if (quizState.room === "Exterior") navigate("/exterior");
      else if (quizState.room === "Bedroom" || quizState.room === "Living Room")
        navigate("/step2-who-is-it");
      else navigate("/step1-room");
    };

    setNavbar({
      left: <GlassBackButton onClick={goBack} />,
      center: <BrandLockup onClick={() => navigate("/")} />,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate, quizState.room]);

  const filteredColors = getFilteredColors(activeFamily, searchQuery);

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

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 pt-1 md:pt-4 pb-3 scrollbar-none">
        <div className="max-w-4xl mx-auto w-full">
          <div className="md:flex md:items-end md:justify-between md:gap-6 mb-3 md:mb-4">
            <div>
              <h1 className="font-title text-[25px] sm:text-[28px] md:text-[32px] font-black text-text leading-[1.08] mb-1">
                Have a <span className="font-brand font-extrabold text-primary">color</span> in mind?
              </h1>
              <p className="font-body text-[12.5px] md:text-sm text-text-muted leading-snug">
                Pick from the Nigerian paint chart, describe a mood, or let AI decide.
              </p>
            </div>

            {/* Compact Search */}
            <label className="mt-3 md:mt-0 md:w-80 shrink-0 flex items-center gap-2 bg-white/85 backdrop-blur-md border border-white shadow-xs rounded-full px-3.5 py-2 focus-within:border-primary transition-all">
              <Search size={14} className="text-text-soft shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or code (e.g. Sky Blue, 7082)..."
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
            <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1 mb-2.5 md:mb-3.5 md:flex-wrap">
              {FAMILIES.map((fam) => (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => setActiveFamily(fam.id)}
                  className={`shrink-0 font-heading text-[11px] md:text-xs font-semibold px-3 py-1 rounded-full transition-all cursor-pointer ${
                    activeFamily === fam.id
                      ? "bg-primary text-white shadow-sm"
                      : "bg-white/80 text-text-muted border border-border/80 hover:text-text"
                  }`}
                >
                  {fam.label}
                </button>
              ))}
            </div>
          )}

          {/* Responsive Swatch Grid */}
          {filteredColors.length === 0 ? (
            <div className="atelier-card p-5 rounded-[18px] text-center mb-3">
              <p className="font-body text-xs md:text-sm text-text-muted">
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
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2 md:gap-2.5 mb-3 md:mb-4">
              {filteredColors.map((item) => {
                const isSelected = selectedColor === item.name && hasColorInMind === true;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleColorPick(item.name)}
                    className={`text-left p-1.5 rounded-[14px] transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "atelier-card-selected"
                        : "atelier-card hover:shadow-sm"
                    }`}
                  >
                    <div
                      className="aspect-square rounded-[9px] w-full border border-black/6 relative mb-1 shadow-inner"
                      style={{ backgroundColor: item.hex }}
                    >
                      {isSelected && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="w-5 h-5 rounded-full bg-white text-primary flex items-center justify-center shadow-md">
                            <Check size={11} strokeWidth={3} />
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="font-title text-[10.5px] font-bold text-text truncate leading-tight">
                      {item.name}
                    </div>
                    <div className="font-num text-[9.5px] font-bold text-text-soft">
                      {item.code}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact Quick Alternatives */}
          <div className="grid grid-cols-2 gap-2 md:gap-3 md:max-w-xl">
            <button
              type="button"
              onClick={handleDescribeMode}
              className={`text-left p-2.5 md:p-3 rounded-[16px] flex items-center gap-2.5 transition-all cursor-pointer ${
                describeMode ? "atelier-card-selected" : "atelier-card hover:shadow-sm"
              }`}
            >
              <div
                className={`w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  describeMode ? "bg-primary text-white" : "bg-primary-soft text-primary"
                }`}
              >
                <PenLine size={15} />
              </div>
              <div className="min-w-0">
                <div className="font-title text-[12px] md:text-[13px] font-extrabold text-text leading-tight">
                  Describe vibe
                </div>
                <div className="font-body text-[10px] md:text-[11px] text-text-muted truncate">
                  Type mood or shade
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={handleNoPreference}
              className={`text-left p-2.5 md:p-3 rounded-[16px] flex items-center gap-2.5 transition-all cursor-pointer ${
                hasColorInMind === false
                  ? "atelier-card-selected"
                  : "atelier-card hover:shadow-sm"
              }`}
            >
              <div
                className={`w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  hasColorInMind === false
                    ? "bg-primary text-white"
                    : "bg-secondary-light text-secondary"
                }`}
              >
                <Sparkles size={15} />
              </div>
              <div className="min-w-0">
                <div className="font-title text-[12px] md:text-[13px] font-extrabold text-text leading-tight">
                  Let AI decide
                </div>
                <div className="font-body text-[10px] md:text-[11px] text-text-muted truncate">
                  Auto-match studio pick
                </div>
              </div>
            </button>
          </div>

          {describeMode && (
            <div className="mt-2.5 md:max-w-xl">
              <textarea
                rows={2}
                value={describeText}
                onChange={(e) => setAnswer("colorDescription", e.target.value)}
                placeholder="e.g. Dusty sage, warm Lagos terracotta, soft coastal cream..."
                className="w-full bg-white border-2 border-primary/35 focus:border-primary rounded-[16px] px-3.5 py-2.5 text-[16px] sm:text-xs font-body text-text placeholder:text-text-soft resize-none focus:outline-none shadow-xs"
              />
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 px-4 sm:px-6 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-6 bg-gradient-to-t from-bg via-bg/95 to-transparent">
        <div className="max-w-md mx-auto w-full">
          <Button to="/step4-matching" label={ctaLabel} disabled={!canContinue} />
        </div>
      </div>
    </div>
  );
}