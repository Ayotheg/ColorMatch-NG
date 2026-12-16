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
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20"
    >
      <div className="max-w-6xl mx-auto">
        {/* Crisp editorial header with Teak-style highlighted keyword */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-9">
          <div>
            <p className="font-num text-[11px] font-bold tracking-[0.12em] uppercase text-primary mb-2">
              01 · LIVE COLOR CATALOG
            </p>
            <h2 className="font-display text-[28px] sm:text-[38px] lg:text-[44px] font-extrabold leading-[1.06] tracking-[-0.035em] text-text">
              Tap any shade. See it on{" "}
              <span className="inline-block px-2 py-0.5 rounded-lg bg-[#F0E3C1] text-text">
                real walls.
              </span>
            </h2>
          </div>
          <p className="font-body text-sm sm:text-[15px] text-text-muted max-w-[390px]">
            Test interior Emulsion, wipeable Satin, exterior Texcoat, and
            trim-only Gloss across verified Nigerian paint codes.
          </p>
        </div>

        {/* Mobile-first: Preview ON TOP, thumb-scrollable swatches directly beneath; Desktop: 12-col split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          {/* Preview Column (order-1 on mobile so tapping swatches shows instant feedback in same viewport) */}
          <div className="order-1 lg:order-2 lg:col-span-7 flex flex-col gap-3">
            {selectedShade && (
              <>
                <RoomPreviewDiagram
                  primary={selectedShade}
                  isExterior={activeFinish.isExterior}
                  paintType={activeFinish.label}
                  singleColor={activeFinish.singleColor}
                  showCeiling={
                    !activeFinish.isExterior && activeFinish.key !== "gloss"
                  }
                />

                {/* Compact Obsidian Walk-In Code Bar */}
                <div
                  data-testid="catalog-demo-selected-card"
                  className="rounded-2xl bg-text text-white px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-white/25 shrink-0"
                      style={{ backgroundColor: selectedShade.hex }}
                    />
                    <div className="min-w-0">
                      <div className="font-num text-[9.5px] sm:text-[10px] font-bold tracking-[0.1em] uppercase text-[#F2A66B]">
                        {activeFinish.label} · {activeFinish.tinSize}
                      </div>
                      <div className="font-display text-[15px] sm:text-lg font-extrabold tracking-tight text-white truncate">
                        {selectedShade.name}
                      </div>
                      <div className="font-num text-[11px] sm:text-xs text-white/70 truncate">
                        Code {selectedShade.code} ·{" "}
                        {getBrightnessLabel(selectedShade.lrv).tag}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/catalog")}
                    className="px-3.5 py-2 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 font-display text-xs font-semibold tracking-normal text-white transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    Open Catalog
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Controls Column: Finish pills + mobile horizontal rail / desktop 3x4 grid */}
          <div className="order-2 lg:order-1 lg:col-span-5 bg-white rounded-[24px] border border-border p-4 sm:p-5">
            <div
              className="grid grid-cols-4 gap-1 p-1 rounded-full bg-bg border border-border/80 mb-4"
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
                    className={`py-1.5 px-2 rounded-full font-display text-xs font-semibold tracking-normal transition-all cursor-pointer truncate ${
                      active
                        ? "bg-text text-white shadow-xs"
                        : "text-text-muted hover:text-text"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            {/* Horizontal thumb rail on mobile (<sm), crisp grid on sm+ */}
            <div className="flex sm:grid sm:grid-cols-4 lg:grid-cols-3 gap-2.5 overflow-x-auto sm:overflow-visible pb-1.5 sm:pb-0 scrollbar-none">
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
                    className={`shrink-0 w-[92px] sm:w-auto rounded-2xl p-1.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                      isSelected
                        ? "bg-white border-[1.5px] border-text shadow-sm"
                        : "bg-bg/70 hover:bg-bg border border-border/80"
                    }`}
                  >
                    <div
                      className="h-12 sm:h-14 rounded-xl border border-black/[0.08] relative flex items-start justify-end p-1.5"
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
                          <Check size={11} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <div className="px-1 pt-1.5 pb-0.5">
                      <div className="font-display text-[11.5px] font-bold tracking-normal text-text truncate">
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

            <div className="mt-4 pt-3.5 border-t border-border flex items-center justify-between gap-3">
              <span className="font-body text-xs text-text-muted">
                12 of 70 verified shades
              </span>
              <button
                type="button"
                onClick={() => navigate("/catalog")}
                data-testid="catalog-demo-open-full"
                className="inline-flex items-center gap-1.5 font-display text-xs sm:text-[13px] font-bold tracking-normal text-primary hover:text-primary-hover transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Browse all 70</span>
                <ArrowRight size={14} className="shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
