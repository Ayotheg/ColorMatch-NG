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
import QuizActionBar from "../components/QuizActionBar";
import { emulsionColors } from "../data/colors";

const MATCHING_OPTIONS = {
  default: [
    { id: "Curtains", icon: Blinds, label: "Curtains", sub: "Drapes & blinds" },
    { id: "Furniture", icon: Armchair, label: "Furniture", sub: "Sofas, wood & beds" },
    { id: "Tiles", icon: Grid2x2, label: "Floor Tiles", sub: "Ceramic or marble" },
    { id: "Wallpaper", icon: BrickWall, label: "Wallpaper", sub: "Accent panels" },
  ],
  Kitchen: [
    { id: "Tiles", icon: Grid2x2, label: "Floor Tiles", sub: "Backsplash & floor" },
    { id: "Cabinets", icon: DoorOpen, label: "Cabinets", sub: "Wood or gloss doors" },
    { id: "Furniture", icon: Armchair, label: "Dining Set", sub: "Table & chairs" },
  ],
  Bathroom: [
    { id: "Tiles", icon: Grid2x2, label: "Wall Tiles", sub: "Wet zone tiles" },
    { id: "Fixtures", icon: PaintBucket, label: "Fixtures", sub: "Vanity & fittings" },
  ],
  "Office/ School": [
    { id: "Furniture", icon: Armchair, label: "Desks & Chairs", sub: "Workstations" },
    { id: "Doors", icon: DoorOpen, label: "Doors", sub: "Frames & trims" },
    { id: "Tiles", icon: Grid2x2, label: "Floor Tiles", sub: "Flooring shade" },
  ],
  Exterior: [
    { id: "Gate/Fence", icon: Fence, label: "Gate / Fence", sub: "Metal or blockwork" },
    { id: "Roof", icon: FlameKindling, label: "Roof", sub: "Sheets or tiles" },
    { id: "Doors", icon: DoorOpen, label: "Doors", sub: "Entrance & pillars" },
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
      center: <BrandLockup onClick={() => navigate("/saved")} />,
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

  const hintText = isNothing
    ? "Blank canvas — no existing elements to match"
    : hasRealElements
    ? `Matching ${selectedMatching.join(", ")} · ${
        matchedChartItem ? `${matchedChartItem.name} (${matchedChartItem.code})` : selectedColor.toUpperCase()
      }`
    : "Select existing items or choose blank canvas";

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-1 pb-4 md:py-5 scrollbar-none flex flex-col">
        <div className="max-w-6xl mx-auto w-full lg:my-auto">
          <div className="mb-3.5 md:mb-6">
            <h1 className="font-title text-[25px] sm:text-[30px] lg:text-[40px] font-black text-text leading-[1.06] tracking-tight mb-1.5">
              Matching <span className="font-brand font-extrabold text-primary">existing</span> elements?
            </h1>
            <p className="font-body text-[12.5px] md:text-[15px] lg:text-base text-text-muted leading-snug max-w-2xl">
              Select items already in your space and pick their closest shade from our default Nigerian paint chart.
            </p>
          </div>

          <div className="lg:grid lg:grid-cols-12 lg:gap-7 lg:items-start">
            {/* Left 5 Cols: Elements + Blank Canvas */}
            <div className="lg:col-span-5">
              <div className="grid grid-cols-2 gap-2.5 lg:gap-3.5 mb-2.5 lg:mb-4">
                {selectionTypes.map((item) => {
                  const Icon = item.icon;
                  const isSelected = selectedMatching.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleSelection(item.id)}
                      className={`text-left py-3 px-3 lg:p-5 rounded-[18px] lg:rounded-[22px] flex lg:flex-col items-center lg:items-start gap-2.5 lg:gap-3.5 lg:min-h-[128px] relative transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "atelier-card-selected"
                          : "atelier-card hover:shadow-md hover:-translate-y-0.5"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 lg:w-11 lg:h-11 rounded-xl lg:rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "bg-primary text-white"
                            : "bg-surface-alt text-text-muted"
                        }`}
                      >
                        <Icon size={19} strokeWidth={1.9} />
                      </div>

                      <div className="min-w-0 pr-4 lg:pr-0">
                        <div className="font-title text-[13.5px] lg:text-[17px] font-extrabold text-text truncate leading-tight">
                          {item.label}
                        </div>
                        <div className="hidden lg:block font-body text-xs text-text-muted mt-0.5">
                          {item.sub}
                        </div>
                      </div>

                      {isSelected && (
                        <span className="w-[18px] h-[18px] lg:w-6 lg:h-6 rounded-full bg-primary text-white flex items-center justify-center absolute top-2.5 right-2.5 lg:top-4 lg:right-4 shadow-sm">
                          <Check size={12} strokeWidth={3} />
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
                className={`w-full text-left py-2.5 px-3.5 lg:p-4 rounded-[16px] lg:rounded-[20px] flex items-center justify-between transition-all cursor-pointer mb-2.5 lg:mb-0 ${
                  isNothing
                    ? "atelier-card-selected"
                    : "bg-surface-alt/90 border border-border/80 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Ban size={16} className={isNothing ? "text-primary" : "text-text-muted"} />
                  <span
                    className={`font-heading text-xs lg:text-sm font-semibold ${
                      isNothing ? "text-text" : "text-text-muted"
                    }`}
                  >
                    Nothing to match — blank canvas
                  </span>
                </div>
                {isNothing && (
                  <span className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-primary text-white flex items-center justify-center">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </button>
            </div>

            {/* Right 7 Cols: Default Nigerian Paint Chart Picker */}
            <div className="lg:col-span-7">
              {hasRealElements ? (
                <div className="atelier-card p-3.5 lg:p-6 rounded-[20px] lg:rounded-[26px] border-primary/25 bg-[#FFFDF9]">
                  <div className="flex items-center justify-between gap-3 mb-3 lg:mb-4">
                    <div className="min-w-0">
                      <p className="font-button text-[8.5px] lg:text-[10px] font-bold tracking-[0.09em] uppercase text-primary">
                        ELEMENT COLOR (DEFAULT CHART)
                      </p>
                      <div className="font-title text-[14px] lg:text-[20px] font-extrabold text-text truncate mt-0.5">
                        {matchedChartItem
                          ? `${matchedChartItem.name} (${matchedChartItem.code})`
                          : "Custom Element Shade"}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex items-center gap-1.5 bg-surface-alt px-3 py-1.5 rounded-full font-num text-[10.5px] lg:text-xs font-bold text-text">
                        <Pipette size={13} className="text-primary" />
                        <span>{selectedColor.toUpperCase()}</span>
                      </div>
                      <label
                        aria-label="Pick custom element shade"
                        className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg border border-white shadow-sm cursor-pointer overflow-hidden relative shrink-0"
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
                  <div className="flex gap-1.5 lg:gap-2 overflow-x-auto scrollbar-none pb-1.5 mb-2.5 lg:mb-3.5 lg:flex-wrap">
                    {CHART_FAMILIES.map((fam) => (
                      <button
                        key={fam.id}
                        type="button"
                        onClick={() => setActiveFamily(fam.id)}
                        className={`shrink-0 font-heading text-[10.5px] lg:text-xs font-semibold px-2.5 lg:px-3.5 py-0.5 lg:py-1 rounded-full transition-all cursor-pointer ${
                          activeFamily === fam.id
                            ? "bg-primary text-white shadow-xs"
                            : "bg-surface-alt text-text-muted hover:text-text"
                        }`}
                      >
                        {fam.label}
                      </button>
                    ))}
                  </div>

                  {/* Default Paint Chart Swatches — larger readable desktop chips */}
                  <div className="grid grid-cols-4 gap-1.5 lg:gap-3 max-h-[152px] lg:max-h-[300px] overflow-y-auto scrollbar-none pr-0.5">
                    {chartColors.map((c) => {
                      const isActive = c.hex.toLowerCase() === selectedColor.toLowerCase();
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => setAnswer("matchingColor", c.hex)}
                          className={`text-left p-1 lg:p-2 rounded-[11px] lg:rounded-[15px] border transition-all cursor-pointer ${
                            isActive
                              ? "border-primary bg-primary-soft/40 shadow-xs"
                              : "border-black/6 bg-white hover:border-primary/35"
                          }`}
                        >
                          <div
                            className="h-7 lg:h-12 rounded-[7px] lg:rounded-[10px] w-full border border-black/8 relative mb-0.5 lg:mb-1.5 shadow-inner"
                            style={{ backgroundColor: c.hex }}
                          >
                            {isActive && (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <span className="w-4 h-4 lg:w-6 lg:h-6 rounded-full bg-white text-primary flex items-center justify-center shadow">
                                  <Check size={12} strokeWidth={3} />
                                </span>
                              </span>
                            )}
                          </div>
                          <div className="font-title text-[9.5px] lg:text-[12.5px] font-bold text-text truncate leading-tight">
                            {c.name}
                          </div>
                          <div className="hidden lg:block font-num text-[10.5px] font-semibold text-text-soft">
                            {c.code}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="hidden lg:flex flex-col items-center justify-center text-center p-10 rounded-[26px] border border-dashed border-border bg-white/45 min-h-[310px]">
                  <div className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center mb-3.5">
                    <Pipette size={22} />
                  </div>
                  <h3 className="font-title text-lg font-extrabold text-text mb-1">
                    Default Nigerian Paint Chart
                  </h3>
                  <p className="font-body text-sm text-text-muted max-w-sm leading-relaxed">
                    Select any existing element on the left (like Curtains, Furniture, or Floor Tiles) to pick its closest shade from our chart — or continue with a blank canvas.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <QuizActionBar
        onBack={() => navigate("/step3-color-in-mind")}
        to="/step5-paint-type"
        label="Continue"
        disabled={selectedMatching.length === 0}
        hint={hintText}
      />
    </div>
  );
}