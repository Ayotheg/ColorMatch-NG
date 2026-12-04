import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Blinds,
  Grid2x2,
  Armchair,
  BrickWall,
  Ban,
  Pipette,
  Check,
  DoorOpen,
  Fence,
  FlameKindling,
  PaintBucket,
} from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { BrandLockup, GlassBackButton, GlassAccountChip } from "../components/Navbar";
import Button from "../components/Button";
import { emulsionColors } from "../data/colors";

const MATCHING_OPTIONS = {
  default: [
    { id: "Curtains", icon: Blinds, label: "Curtains" },
    { id: "Furniture", icon: Armchair, label: "Furniture" },
    { id: "Tiles", icon: Grid2x2, label: "Floor Tiles" },
    { id: "Wallpaper", icon: BrickWall, label: "Wallpaper" },
  ],
  Kitchen: [
    { id: "Tiles", icon: Grid2x2, label: "Floor Tiles" },
    { id: "Cabinets", icon: DoorOpen, label: "Cabinets" },
    { id: "Furniture", icon: Armchair, label: "Dining Set" },
  ],
  Bathroom: [
    { id: "Tiles", icon: Grid2x2, label: "Wall Tiles" },
    { id: "Fixtures", icon: PaintBucket, label: "Fixtures" },
  ],
  "Office/ School": [
    { id: "Furniture", icon: Armchair, label: "Desks & Chairs" },
    { id: "Doors", icon: DoorOpen, label: "Doors" },
    { id: "Tiles", icon: Grid2x2, label: "Floor Tiles" },
  ],
  Exterior: [
    { id: "Gate/Fence", icon: Fence, label: "Gate / Fence" },
    { id: "Roof", icon: FlameKindling, label: "Roof" },
    { id: "Doors", icon: DoorOpen, label: "Doors" },
  ],
};

const CHART_FAMILIES = [
  { id: "all", label: "Popular" },
  { id: "white", label: "Whites" },
  { id: "cream", label: "Creams" },
  { id: "beige", label: "Beiges" },
  { id: "brown", label: "Browns" },
  { id: "grey", label: "Greys" },
  { id: "blue", label: "Blues" },
  { id: "green", label: "Greens" },
  { id: "red", label: "Reds" },
];

const POPULAR_TAGS = ["popular", "versatile", "classic", "earthy"];

export default function Step4Matching() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const [activeFamily, setActiveFamily] = useState("all");

  const selectedMatching = quizState.matching || [];
  const selectedColor = quizState.matchingColor || "#F5E6C8";
  const room = quizState.room || "";
  const selectionTypes = MATCHING_OPTIONS[room] || MATCHING_OPTIONS.default;

  const isNothing = selectedMatching.includes("Nothing");
  const hasRealElements = selectedMatching.some((id) => id !== "Nothing");

  useEffect(() => {
    setNavbar({
      left: <GlassBackButton onClick={() => navigate("/step3-color-in-mind")} />,
      center: <BrandLockup onClick={() => navigate("/")} />,
      right: <GlassAccountChip />,
    });
  }, [setNavbar, navigate]);

  const toggleSelection = (id) => {
    if (id === "Nothing") {
      setAnswer("matching", ["Nothing"]);
      setAnswer("matchingColor", "");
      return;
    }

    let next = selectedMatching.filter((item) => item !== "Nothing");
    if (next.includes(id)) {
      next = next.filter((item) => item !== id);
    } else {
      next.push(id);
    }

    if (next.length === 0) {
      setAnswer("matching", ["Nothing"]);
      setAnswer("matchingColor", "");
    } else {
      setAnswer("matching", next);
      if (!quizState.matchingColor) {
        setAnswer("matchingColor", "#F5E6C8");
      }
    }
  };

  const chartColors =
    activeFamily === "all"
      ? emulsionColors.filter((c) => c.tags?.some((t) => POPULAR_TAGS.includes(t)))
      : emulsionColors.filter((c) => c.family === activeFamily);

  const matchedChartItem = emulsionColors.find(
    (c) => c.hex.toLowerCase() === selectedColor.toLowerCase()
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 pt-1 md:pt-4 pb-3 scrollbar-none">
        <div className="max-w-4xl mx-auto w-full">
          <h1 className="font-title text-[25px] sm:text-[28px] md:text-[32px] font-black text-text leading-[1.08] mb-1">
            Matching <span className="font-brand font-extrabold text-primary">existing</span> elements?
          </h1>
          <p className="font-body text-[12.5px] md:text-sm text-text-muted leading-snug mb-3 md:mb-5">
            Select items already in your space and pick their closest shade from our paint chart.
          </p>

          <div
            className={
              hasRealElements
                ? "md:grid md:grid-cols-12 md:gap-5 md:items-start"
                : "max-w-3xl"
            }
          >
            {/* Left Column (or Full Width when no element picked yet): Elements + Nothing */}
            <div className={hasRealElements ? "md:col-span-5" : ""}>
              <div
                className={`grid grid-cols-2 gap-2.5 md:gap-3 mb-2.5 md:mb-3 ${
                  hasRealElements ? "md:grid-cols-2" : "md:grid-cols-4"
                }`}
              >
                {selectionTypes.map((item) => {
                  const Icon = item.icon;
                  const isSelected = selectedMatching.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleSelection(item.id)}
                      className={`text-left py-3 px-3 md:p-3.5 rounded-[18px] flex items-center gap-2.5 relative transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "atelier-card-selected"
                          : "atelier-card hover:shadow-sm"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "bg-primary text-white"
                            : "bg-surface-alt text-text-muted"
                        }`}
                      >
                        <Icon size={17} strokeWidth={1.9} />
                      </div>

                      <div className="font-title text-[13.5px] font-extrabold text-text pr-4 truncate">
                        {item.label}
                      </div>

                      {isSelected && (
                        <span className="w-[18px] h-[18px] rounded-full bg-primary text-white flex items-center justify-center absolute top-2.5 right-2.5">
                          <Check size={11} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Nothing to match */}
              <button
                type="button"
                onClick={() => toggleSelection("Nothing")}
                className={`w-full text-left py-2.5 px-3.5 md:py-3 rounded-[16px] flex items-center justify-between transition-all cursor-pointer mb-2.5 md:mb-0 ${
                  isNothing
                    ? "atelier-card-selected"
                    : "bg-surface-alt/90 border border-border/80 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Ban size={15} className={isNothing ? "text-primary" : "text-text-muted"} />
                  <span
                    className={`font-heading text-xs font-semibold ${
                      isNothing ? "text-text" : "text-text-muted"
                    }`}
                  >
                    Nothing to match — blank canvas
                  </span>
                </div>
                {isNothing && (
                  <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center">
                    <Check size={11} strokeWidth={3} />
                  </span>
                )}
              </button>
            </div>

            {/* Right Column: Default Nigerian Paint Color Chart Picker for Existing Elements */}
            {hasRealElements && (
              <div className="md:col-span-7 atelier-card p-3 md:p-4 rounded-[20px] border-primary/25 bg-[#FFFDF9]">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="min-w-0">
                    <p className="font-button text-[8.5px] font-bold tracking-[0.08em] uppercase text-primary">
                      ELEMENT COLOR (DEFAULT CHART)
                    </p>
                    <div className="font-title text-[13.5px] md:text-[15px] font-extrabold text-text truncate">
                      {matchedChartItem
                        ? `${matchedChartItem.name} (${matchedChartItem.code})`
                        : "Custom Element Shade"}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="inline-flex items-center gap-1 bg-surface-alt px-2.5 py-1 rounded-full font-num text-[10.5px] font-bold text-text">
                      <Pipette size={11} className="text-primary" />
                      <span>{selectedColor.toUpperCase()}</span>
                    </div>
                    <label
                      aria-label="Pick custom element shade"
                      className="w-6 h-6 rounded-lg border border-white shadow-sm cursor-pointer overflow-hidden relative shrink-0"
                      style={{
                        background:
                          "conic-gradient(#e66465, #f6b73c, #4d9f0c, #3f87a6, #9198e5, #e66465)",
                      }}
                    >
                      <input
                        type="color"
                        value={selectedColor}
                        onChange={(e) => setAnswer("matchingColor", e.target.value)}
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                {/* Family Filter Strip */}
                <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1.5 mb-2 md:flex-wrap">
                  {CHART_FAMILIES.map((fam) => (
                    <button
                      key={fam.id}
                      type="button"
                      onClick={() => setActiveFamily(fam.id)}
                      className={`shrink-0 font-heading text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${
                        activeFamily === fam.id
                          ? "bg-primary text-white"
                          : "bg-surface-alt text-text-muted hover:text-text"
                      }`}
                    >
                      {fam.label}
                    </button>
                  ))}
                </div>

                {/* Default Paint Chart Swatches */}
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5 md:gap-2 max-h-[146px] md:max-h-[260px] overflow-y-auto scrollbar-none pr-0.5">
                  {chartColors.map((c) => {
                    const isActive = c.hex.toLowerCase() === selectedColor.toLowerCase();
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setAnswer("matchingColor", c.hex)}
                        className={`text-left p-1 rounded-[11px] border transition-all cursor-pointer ${
                          isActive
                            ? "border-primary bg-primary-soft/40"
                            : "border-black/5 bg-white hover:border-primary/30"
                        }`}
                      >
                        <div
                          className="h-7 md:h-9 rounded-[7px] w-full border border-black/8 relative mb-0.5"
                          style={{ backgroundColor: c.hex }}
                        >
                          {isActive && (
                            <span className="absolute inset-0 flex items-center justify-center">
                              <span className="w-4 h-4 rounded-full bg-white text-primary flex items-center justify-center shadow">
                                <Check size={10} strokeWidth={3} />
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="font-title text-[9.5px] md:text-[10px] font-bold text-text truncate leading-tight">
                          {c.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="shrink-0 px-4 sm:px-6 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-6 bg-gradient-to-t from-bg via-bg/95 to-transparent">
        <div className="max-w-md mx-auto w-full">
          <Button
            to="/step5-paint-type"
            label="Continue"
            disabled={selectedMatching.length === 0}
          />
        </div>
      </div>
    </div>
  );
}