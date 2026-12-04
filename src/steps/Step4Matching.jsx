import { useEffect } from "react";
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

const QUICK_TONES = [
  { hex: "#D1B390", label: "Warm Oak / Linen" },
  { hex: "#8D6E63", label: "Walnut / Brown Wood" },
  { hex: "#E8E2D8", label: "Cream Porcelain Tile" },
  { hex: "#4B5563", label: "Charcoal / Slate" },
  { hex: "#1E4D3B", label: "Deep Forest Green" },
  { hex: "#2C3E50", label: "Navy / Midnight" },
];

export default function Step4Matching() {
  const { setNavbar } = useNavbar();
  const navigate = useNavigate();
  const { quizState, setAnswer } = useQuiz();

  const selectedMatching = quizState.matching || [];
  const selectedColor = quizState.matchingColor || "#D1B390";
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

  useEffect(() => {
    const validIds = selectionTypes.map((t) => t.id);
    const cleaned = selectedMatching.filter(
      (id) => id === "Nothing" || validIds.includes(id)
    );
    if (cleaned.length !== selectedMatching.length) {
      setAnswer("matching", cleaned);
    }
  }, [room]);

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
        setAnswer("matchingColor", "#D1B390");
      }
    }
  };

  const activeToneName =
    QUICK_TONES.find((t) => t.hex.toLowerCase() === selectedColor.toLowerCase())?.label ||
    "Custom Element Shade";

  return (
    <div className="flex-1 flex flex-col px-5 pt-1 pb-6">
      <div className="flex-1">
        <h1 className="font-title text-[31px] font-black text-text leading-[1.07] mb-2">
          Matching <span className="font-brand font-extrabold text-primary">existing</span>
          <br />
          elements?
        </h1>
        <p className="font-body text-[14px] text-text-muted leading-relaxed mb-5">
          Select anything already in the room so our palette harmonizes with it seamlessly.
        </p>

        {/* Multi-select grid */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          {selectionTypes.map((item) => {
            const Icon = item.icon;
            const isSelected = selectedMatching.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleSelection(item.id)}
                className={`text-left p-4 rounded-[24px] min-h-[110px] flex flex-col justify-between relative transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "atelier-card-selected -translate-y-0.5"
                    : "atelier-card hover:shadow-md"
                }`}
              >
                {isSelected ? (
                  <span className="w-[22px] h-[22px] rounded-full bg-primary text-white flex items-center justify-center absolute top-3.5 right-3.5">
                    <Check size={13} strokeWidth={3} />
                  </span>
                ) : (
                  <span className="w-[22px] h-[22px] rounded-full border border-[#D5CCC0] bg-white/80 absolute top-3.5 right-3.5" />
                )}

                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    isSelected
                      ? "bg-primary-soft text-primary"
                      : "bg-surface-alt text-text-muted"
                  }`}
                >
                  <Icon size={20} strokeWidth={1.85} />
                </div>

                <div className="font-title text-[15.5px] font-extrabold text-text mt-2.5">
                  {item.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* Inline Element Tone Selector */}
        {hasRealElements && (
          <div className="atelier-card p-4 rounded-[22px] border-primary/25 bg-[#FFFDF9] mb-3">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <p className="font-button text-[9px] font-bold tracking-[0.08em] uppercase text-primary">
                  ELEMENT TONE
                </p>
                <div className="font-title text-[15px] font-extrabold text-text mt-0.5">
                  {activeToneName}
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-surface-alt px-3 py-1.5 rounded-full font-num text-[11.5px] font-bold text-text">
                <Pipette size={13} className="text-primary" />
                <span>{selectedColor.toUpperCase()}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {QUICK_TONES.map((tone) => {
                  const isActive =
                    tone.hex.toLowerCase() === selectedColor.toLowerCase();
                  return (
                    <button
                      key={tone.hex}
                      type="button"
                      aria-label={tone.label}
                      onClick={() => setAnswer("matchingColor", tone.hex)}
                      className={`w-7 h-7 rounded-[9px] transition-all cursor-pointer ${
                        isActive
                          ? "ring-2 ring-primary ring-offset-2 ring-offset-white scale-105"
                          : "border border-black/10 hover:scale-105"
                      }`}
                      style={{ backgroundColor: tone.hex }}
                    />
                  );
                })}
              </div>

              {/* Native Color Wheel Input styled as Conic Rainbow Swatch */}
              <label
                aria-label="Pick custom element color"
                className="w-7 h-7 rounded-[9px] border border-white shadow-sm cursor-pointer overflow-hidden relative shrink-0"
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
        )}

        {/* Nothing to match */}
        <button
          type="button"
          onClick={() => toggleSelection("Nothing")}
          className={`w-full text-left p-3.5 px-4 rounded-[18px] flex items-center justify-between transition-all cursor-pointer ${
            isNothing
              ? "atelier-card-selected"
              : "bg-surface-alt/90 border border-border/80 hover:bg-white"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Ban size={17} className={isNothing ? "text-primary" : "text-text-muted"} />
            <span
              className={`font-heading text-[13px] font-semibold ${
                isNothing ? "text-text" : "text-text-muted"
              }`}
            >
              Nothing to match — blank canvas
            </span>
          </div>
          {isNothing && (
            <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center">
              <Check size={12} strokeWidth={3} />
            </span>
          )}
        </button>
      </div>

      <div className="sticky bottom-0 pt-4 pb-1 mt-4 z-30">
        <Button
          to="/step5-paint-type"
          label="Continue"
          disabled={selectedMatching.length === 0}
        />
      </div>
    </div>
  );
}