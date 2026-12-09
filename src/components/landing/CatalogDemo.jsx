import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import RoomPreviewDiagram from "../RoomPreviewDiagram";
import {
  emulsionColors,
  satinColors,
  texcoatColors,
  glossColors,
} from "../../data/colors";
import { getBrightnessLabel, isLightHex } from "../../utils/colorEngine";

const FINISH_CONFIG = [
  {
    key: "emulsion",
    label: "Emulsion",
    tinSize: "4L & 20L",
    isExterior: false,
    singleColor: true,
    ids: [
      "int-3033",
      "int-4046",
      "int-3034",
      "int-3040",
      "int-7081",
      "int-7082",
      "int-6070",
      "int-7079",
      "int-9093",
      "int-9095",
      "int-1020",
      "int-3043",
    ],
    source: emulsionColors,
  },
  {
    key: "satin",
    label: "Satin",
    tinSize: "4L & 20L",
    isExterior: false,
    singleColor: true,
    ids: [
      "int-bw",
      "int-3033",
      "int-4046",
      "int-3034",
      "int-3040",
      "int-3035",
      "int-1020",
      "int-8090",
      "int-1021",
      "int-1703",
      "int-4055",
      "int-0004",
    ],
    source: satinColors,
  },
  {
    key: "texcoat",
    label: "Texcoat",
    tinSize: "4L & 20L",
    isExterior: true,
    singleColor: true,
    ids: [
      "tex-17-00",
      "tex-17-04",
      "tex-17-01",
      "tex-17-07",
      "tex-17-09",
      "tex-17-16",
      "tex-17-03",
      "tex-17-15",
      "tex-17-13",
      "tex-17-10",
      "tex-17-29",
      "tex-17-08",
    ],
    source: texcoatColors,
  },
  {
    key: "gloss",
    label: "Gloss",
    tinSize: "4L trim-only",
    isExterior: false,
    singleColor: true,
    ids: [
      "int-bw",
      "int-3033",
      "int-3044",
      "int-3045",
      "int-bb",
      "int-9097",
      "int-9095",
      "int-9093",
      "int-0010",
      "int-0013",
      "int-1710",
      "int-1023",
    ],
    source: glossColors,
  },
];

export default function CatalogDemo() {
  const navigate = useNavigate();
  const [finishKey, setFinishKey] = useState("emulsion");
  const [selectedByFinish, setSelectedByFinish] = useState({
    emulsion: "int-7082",
    satin: "int-3033",
    texcoat: "tex-17-01",
    gloss: "int-3044",
  });

  const activeFinish = useMemo(
    () => FINISH_CONFIG.find((f) => f.key === finishKey) || FINISH_CONFIG[0],
    [finishKey]
  );

  const swatches = useMemo(() => {
    const map = new Map(activeFinish.source.map((c) => [c.id, c]));
    return activeFinish.ids.map((id) => map.get(id)).filter(Boolean);
  }, [activeFinish]);

  const selectedShade = useMemo(() => {
    const currentId = selectedByFinish[finishKey];
    return swatches.find((s) => s.id === currentId) || swatches[0];
  }, [swatches, selectedByFinish, finishKey]);

  const handleSelectShade = (shadeId) => {
    setSelectedByFinish((prev) => ({ ...prev, [finishKey]: shadeId }));
  };

  return (
    <section
      id="catalog-demo"
      data-testid="landing-catalog-demo"
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-t border-border/70"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7 sm:mb-9">
          <div>
            <p className="font-button text-[10px] sm:text-[11px] font-bold tracking-[0.12em] uppercase text-primary mb-2">
              TRY THE COLOR CATALOG
            </p>
            <h2 className="font-title text-[28px] sm:text-[36px] lg:text-[42px] font-black leading-[1.08] tracking-tight text-text">
              Tap any shade. See it on your walls.
            </h2>
          </div>
          <p className="font-body text-sm sm:text-[15px] text-text-muted max-w-[420px]">
            Switch between interior Emulsion, wipeable Satin, exterior Texcoat,
            and Gloss doors &amp; windows — all using real Nigerian chart codes.
          </p>
        </div>

        {/* Interactive 2-column studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Finish tabs + Swatch grid */}
          <div className="lg:col-span-6 atelier-card rounded-[26px] p-4 sm:p-5 lg:p-6">
            <div
              className="flex flex-wrap items-center gap-1.5 mb-4"
              role="tablist"
              aria-label="Paint finish"
            >
              {FINISH_CONFIG.map((f) => {
                const active = f.key === finishKey;
                return (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`catalog-demo-finish-${f.key}`}
                    onClick={() => setFinishKey(f.key)}
                    className={`px-3.5 py-1.5 rounded-full font-heading text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-text text-white shadow-sm"
                        : "bg-surface-alt/90 text-text-muted hover:text-text"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {swatches.map((shade) => {
                const isSelected = shade.id === selectedShade?.id;
                const light = isLightHex(shade.hex);
                return (
                  <button
                    key={shade.id}
                    type="button"
                    data-testid={`catalog-demo-swatch-${shade.id}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectShade(shade.id)}
                    className={`group rounded-2xl p-1.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                      isSelected
                        ? "atelier-card-selected"
                        : "bg-bg/70 hover:bg-white border border-border/70"
                    }`}
                  >
                    <div
                      className="h-14 sm:h-16 rounded-xl border border-black/[0.08] relative flex items-start justify-end p-1.5"
                      style={{ backgroundColor: shade.hex }}
                    >
                      {isSelected && (
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center ${
                            light
                              ? "bg-text text-white"
                              : "bg-white text-text"
                          }`}
                        >
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <div className="px-1 pt-1.5 pb-0.5">
                      <div className="font-heading text-[11.5px] font-semibold text-text truncate">
                        {shade.name}
                      </div>
                      <div className="font-num text-[10.5px] font-semibold text-text-muted truncate">
                        {shade.code}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="font-body text-xs text-text-muted">
                Showing 12 of 70 verified Finecoat &amp; Prestige shades
              </span>
              <button
                type="button"
                onClick={() => navigate("/catalog")}
                data-testid="catalog-demo-open-full"
                className="inline-flex items-center gap-1.5 font-heading text-xs sm:text-sm font-semibold text-primary hover:text-primary-hover transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open Full 70-Shade Catalog</span>
                <ArrowRight size={14} className="shrink-0" />
              </button>
            </div>
          </div>

          {/* Right: Live Preview + Verified Code Card */}
          <div className="lg:col-span-6 flex flex-col gap-3.5">
            {selectedShade && (
              <>
                <RoomPreviewDiagram
                  primary={selectedShade}
                  isExterior={activeFinish.isExterior}
                  paintType={activeFinish.label}
                  singleColor={activeFinish.singleColor}
                  showCeiling={!activeFinish.isExterior && activeFinish.key !== "gloss"}
                />

                <div
                  data-testid="catalog-demo-selected-card"
                  className="rounded-[22px] bg-gradient-to-br from-[#221F1D] to-[#141210] text-white p-4 sm:p-5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className="w-12 h-12 rounded-2xl border-2 border-white/25 shrink-0"
                      style={{ backgroundColor: selectedShade.hex }}
                    />
                    <div className="min-w-0">
                      <div className="font-button text-[9px] font-bold tracking-[0.11em] uppercase text-[#F2A66B]">
                        {activeFinish.label} · {activeFinish.tinSize}
                      </div>
                      <div className="font-title text-lg font-extrabold text-white truncate">
                        {selectedShade.name}
                      </div>
                      <div className="font-num text-xs text-white/75">
                        Code {selectedShade.code} ·{" "}
                        {getBrightnessLabel(selectedShade.lrv).tag}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/catalog")}
                    className="px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 font-heading text-xs font-semibold text-white transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    Inspect in Catalog
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
