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

  const handleBack = () => {
    if (quizState.room === "Exterior") {
      navigate("/exterior");
    } else if (quizState.room === "Bedroom" || quizState.room === "Living Room") {
      navigate("/step2-who-is-it");
    } else {
      navigate("/step1-room");
    }
  };

  useEffect(() => {
    setNavbar({
      left: <GlassBackButton onClick={handleBack} />,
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
    <div className="flex-1 flex flex-col px-5 pt-1 pb-6">
      <div className="flex-1">
        <h1 className="font-title text-[31px] font-black text-text leading-[1.07] mb-2">
          Have a <span className="font-brand font-extrabold text-primary">color</span>
          <br />
          in mind?
        </h1>
        <p className="font-body text-[14px] text-text-muted leading-relaxed mb-4">
          Pick from the Nigerian Finecoat/Shield chart, describe a mood, or let AI decide.
        </p>

        {/* Always-visible Frosted Pill Search */}
        <label className="flex items-center gap-2.5 bg-white/85 backdrop-blur-md border border-white shadow-xs rounded-full px-4 py-2.5 mb-3 focus-within:border-primary transition-all">
          <Search size={15} className="text-text-soft shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name or code (e.g. Sky Blue, 7082)..."
            className="w-full bg-transparent text-[13px] font-body text-text placeholder:text-text-soft focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-text-soft hover:text-text cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </label>

        {/* Family Pills */}
        {!searchQuery && (
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1 mb-3.5">
            {FAMILIES.map((fam) => (
              <button
                key={fam.id}
                type="button"
                onClick={() => setActiveFamily(fam.id)}
                className={`shrink-0 font-heading text-[11.5px] font-semibold px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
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

        {/* 3x3 Swatch Grid */}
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
              </button>{" "}
              instead.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            {filteredColors.map((item) => {
              const isSelected = selectedColor === item.name && hasColorInMind === true;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => handleColorPick(item.name)}
                  className={`text-left p-2 rounded-[18px] transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "atelier-card-selected -translate-y-0.5"
                      : "atelier-card hover:shadow-md"
                  }`}
                >
                  <div
                    className="aspect-square rounded-[12px] w-full border border-black/6 relative mb-1.5 shadow-inner"
                    style={{ backgroundColor: item.hex }}
                  >
                    {isSelected && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-6 h-6 rounded-full bg-white text-primary flex items-center justify-center shadow-md">
                          <Check size={13} strokeWidth={3} />
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="font-title text-[11.5px] font-bold text-text truncate">
                    {item.name}
                  </div>
                  <div className="font-num text-[10.5px] font-bold text-text-soft">
                    {item.code}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* OR Separator */}
        <div className="separator-or my-4">OR CHOOSE ANOTHER WAY</div>

        {/* Describe your vibe */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleDescribeMode}
            className={`w-full text-left p-3.5 rounded-[20px] flex items-center gap-3 transition-all cursor-pointer ${
              describeMode ? "atelier-card-selected" : "atelier-card hover:shadow-md"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                describeMode ? "bg-primary text-white" : "bg-primary-soft text-primary"
              }`}
            >
              <PenLine size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-title text-[14.5px] font-extrabold text-text">
                Describe your color vibe
              </div>
              <div className="font-body text-[11.5px] text-text-muted truncate">
                "Dusty sage", "warm Lagos terracotta"...
              </div>
            </div>
            <ChevronRight
              size={16}
              className={describeMode ? "text-primary" : "text-text-soft"}
            />
          </button>

          {describeMode && (
            <div className="pt-0.5 pb-1">
              <textarea
                rows={3}
                value={describeText}
                onChange={(e) => setAnswer("colorDescription", e.target.value)}
                placeholder="Describe the mood or shade you're picturing..."
                className="w-full bg-white border-2 border-primary/35 focus:border-primary rounded-[18px] px-4 py-3 text-sm font-body text-text placeholder:text-text-soft resize-none focus:outline-none shadow-xs"
              />
            </div>
          )}

          {/* Let AI decide */}
          <button
            type="button"
            onClick={handleNoPreference}
            className={`w-full text-left p-3.5 rounded-[20px] flex items-center gap-3 transition-all cursor-pointer ${
              hasColorInMind === false
                ? "atelier-card-selected"
                : "atelier-card hover:shadow-md"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                hasColorInMind === false
                  ? "bg-primary text-white"
                  : "bg-secondary-light text-secondary"
              }`}
            >
              <Sparkles size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-title text-[14.5px] font-extrabold text-text">
                No preference — let AI decide
              </div>
              <div className="font-body text-[11.5px] text-text-muted">
                Curated from your room &amp; lighting context
              </div>
            </div>
            <ChevronRight
              size={16}
              className={hasColorInMind === false ? "text-primary" : "text-text-soft"}
            />
          </button>
        </div>
      </div>

      <div className="sticky bottom-0 pt-4 pb-1 mt-4 z-30">
        <Button to="/step4-matching" label={ctaLabel} disabled={!canContinue} />
      </div>
    </div>
  );
}