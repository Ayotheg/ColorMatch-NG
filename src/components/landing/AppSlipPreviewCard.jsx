import { CheckCircle2 } from "lucide-react";

/**
 * Stepped, authentic mini-render of the ColorMatch NG Walk-In Paint Slip
 * and Exterior Texcoat code card — rises flush from the bottom-left of the hero.
 */
export default function AppSlipPreviewCard() {
  return (
    <div
      data-testid="hero-stepped-cards"
      className="relative flex items-end gap-2.5 sm:gap-3.5 pt-2 sm:pt-4 select-none"
    >
      {/* Back stepped card: Exterior Texcoat mini slip */}
      <div className="w-[44%] sm:w-[210px] rounded-t-[20px] sm:rounded-t-[22px] bg-[#1E4D3B] text-white p-3.5 sm:p-4 pb-5 sm:pb-7 border border-white/15 border-b-0 shadow-[0_-8px_28px_rgba(23,22,21,0.12)] translate-y-2 sm:translate-y-3">
        <div className="flex items-center justify-between gap-1 mb-3">
          <span className="font-num text-[9px] sm:text-[10px] font-bold tracking-[0.09em] uppercase text-[#B9DFCD]">
            TEXCOAT
          </span>
          <span className="font-num text-[9px] sm:text-[10px] font-semibold text-white/70">
            4L &amp; 20L
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 rounded-lg bg-white/10 p-1.5 sm:p-2">
            <span
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-md border border-white/25 shrink-0"
              style={{ backgroundColor: "#DEC6AB" }}
            />
            <div className="min-w-0">
              <div className="font-display text-[11px] sm:text-xs font-bold tracking-normal text-white truncate">
                Magnolia
              </div>
              <div className="font-num text-[9.5px] sm:text-[10px] text-white/75 truncate">
                FT/PPT 17-01
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-white/10 p-1.5 sm:p-2">
            <span
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-md border border-white/25 shrink-0"
              style={{ backgroundColor: "#BAA48D" }}
            />
            <div className="min-w-0">
              <div className="font-display text-[11px] sm:text-xs font-bold tracking-normal text-white truncate">
                Abuja Brown
              </div>
              <div className="font-num text-[9.5px] sm:text-[10px] text-white/75 truncate">
                FT/PPT 17-16
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Front dominant card: Obsidian Walk-In Paint Slip */}
      <div className="flex-1 sm:w-[275px] sm:flex-none rounded-t-[22px] sm:rounded-t-[26px] bg-gradient-to-b from-[#231F1D] to-[#141210] text-white p-4 sm:p-5 pb-6 sm:pb-8 border border-white/15 border-b-0 shadow-[0_-14px_40px_rgba(20,18,16,0.24)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <CheckCircle2 size={13} className="text-[#F2A66B] shrink-0" />
            <span className="font-num text-[9.5px] sm:text-[10px] font-bold tracking-[0.1em] uppercase text-[#F2A66B]">
              WALK-IN SLIP
            </span>
          </div>
          <span className="font-num text-[9.5px] sm:text-[10px] font-semibold text-white/65 whitespace-nowrap">
            Satin · 4L/20L
          </span>
        </div>

        <div className="font-display text-[15px] sm:text-[17px] font-extrabold tracking-tight text-white mb-3">
          Living Room Match
        </div>

        {/* Mini visual room ratio bar */}
        <div className="flex h-2.5 w-full rounded-full overflow-hidden mb-3.5 border border-white/10">
          <div className="w-[70%]" style={{ backgroundColor: "#F5EED2" }} />
          <div className="w-[20%]" style={{ backgroundColor: "#F8F8F5" }} />
          <div className="w-[10%]" style={{ backgroundColor: "#71B5B8" }} />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.07] border border-white/10 px-2.5 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-6 h-6 rounded-md border border-white/25 shrink-0"
                style={{ backgroundColor: "#F5EED2" }}
              />
              <span className="font-display text-xs font-semibold tracking-normal text-white truncate">
                Warm White
              </span>
            </div>
            <span className="font-num text-[11px] font-bold text-[#F2A66B] shrink-0">
              3033
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.07] border border-white/10 px-2.5 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-6 h-6 rounded-md border border-white/25 shrink-0"
                style={{ backgroundColor: "#71B5B8" }}
              />
              <span className="font-display text-xs font-semibold tracking-normal text-white truncate">
                Sky Blue
              </span>
            </div>
            <span className="font-num text-[11px] font-bold text-white/80 shrink-0">
              7082
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
