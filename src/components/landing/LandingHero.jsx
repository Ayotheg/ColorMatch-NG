import { useNavigate } from "react-router-dom";
import { useQuiz } from "../../context/QuizContext";
import AppSlipPreviewCard from "./AppSlipPreviewCard";

export default function LandingHero({ onJumpTo }) {
  const navigate = useNavigate();
  const { resetQuiz } = useQuiz();

  const handleStartStudio = () => {
    resetQuiz();
    navigate("/step1-room");
  };

  return (
    <section
      id="landing-top"
      data-testid="landing-hero"
      className="px-3 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-10 sm:pb-14"
    >
      {/* Wise-inspired high-contrast Forest Atelier stage */}
      <div className="max-w-6xl mx-auto rounded-[24px] sm:rounded-[32px] bg-secondary-light text-text px-5 sm:px-10 lg:px-14 pt-7 sm:pt-12 lg:pt-14 pb-0 overflow-hidden border border-secondary/12 flex flex-col justify-start lg:justify-between lg:min-h-[640px]">
        {/* Monumental Figtree display statement */}
        <div className="max-w-full">
          <h1 className="font-display text-[38px] sm:text-[62px] lg:text-[82px] xl:text-[92px] font-black uppercase leading-[0.93] tracking-[-0.045em] text-secondary">
            NEVER GUESS A{" "}
            <span className="text-text">NIGERIAN PAINT</span> CODE AGAIN.
          </h1>
        </div>

        {/* Bottom split: Stepped Paint Slip Cards (left) + Pitch & Dual Pills (right) */}
        <div className="mt-7 sm:mt-10 lg:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-end">
          {/* Copy + Actions (first on mobile for 5-second clarity, right on desktop like Wise) */}
          <div className="order-1 lg:order-2 lg:col-span-5 lg:pb-12 flex flex-col items-start">
            <p className="font-body text-[15px] sm:text-[16.5px] text-text/85 leading-[1.55] max-w-[410px] mb-5 sm:mb-6">
              Match any room, tile, or facade to{" "}
              <strong className="font-semibold text-text">
                70 verified Finecoat &amp; Prestige shades
              </strong>{" "}
              — preview live and take an exact slip to the paint shop.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={handleStartStudio}
                data-testid="hero-start-studio-btn"
                className="h-11 sm:h-12 px-5 sm:px-6 rounded-full bg-text hover:bg-primary text-white font-display text-[13.5px] sm:text-sm font-semibold tracking-normal inline-flex items-center gap-2 active:scale-[0.98] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 focus-visible:ring-offset-2 focus-visible:ring-offset-secondary-light whitespace-nowrap"
              >
                <span>Match My Room</span>
                <span aria-hidden="true" className="text-[11px] leading-none">
                  &#9656;
                </span>
              </button>

              <button
                type="button"
                onClick={() => onJumpTo?.("catalog-demo")}
                data-testid="hero-try-demo-btn"
                className="h-11 sm:h-12 px-5 sm:px-6 rounded-full border-[1.5px] border-text/75 hover:border-text hover:bg-text/5 text-text font-display text-[13.5px] sm:text-sm font-semibold tracking-normal inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/65 whitespace-nowrap"
              >
                <span>Try live demos</span>
              </button>
            </div>
          </div>

          {/* Stepped App Slip & Texcoat Cards anchored flush to bottom edge */}
          <div className="order-2 lg:order-1 lg:col-span-7">
            <AppSlipPreviewCard />
          </div>
        </div>
      </div>
    </section>
  );
}
