import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import posthog from "posthog-js";
import { Check, Palette } from "lucide-react";
import { useNavbar } from "../context/NavbarContext";
import { useQuiz } from "../context/QuizContext";
import { useAuth } from "../context/AuthContext";
import { getColorSuggestion } from "../utils/getColorSuggestion";
import { needsGeminiForQuiz } from "../utils/colorEngine";
import { saveColorMatch } from "../utils/matchesService";

export default function Loading() {
  const navigate = useNavigate();
  const { setNavbar } = useNavbar();
  const { quizState } = useQuiz();
  const { user, profile } = useAuth();
  const [phase, setPhase] = useState(1);

  useEffect(() => {
    setNavbar({ hidden: true });

    const t1 = setTimeout(() => setPhase(2), 650);
    const t2 = setTimeout(() => setPhase(3), 1300);

    let cancelled = false;

    async function fetchResult() {
      try {
        const result = await getColorSuggestion(quizState);
        if (cancelled) return;

        posthog.capture("palette_generated", {
          room: quizState.room || "Living Room",
          paint_type: quizState.paintType || "Emulsion",
          concern_count: (quizState.concerns || []).filter((c) => c !== "None").length,
          used_custom_description: needsGeminiForQuiz(quizState),
        });
        posthog.logger.info("palette generated", { room: quizState.room || "Living Room" });

        let savedMatch = null;
        if (profile.auto_save !== false) {
          try {
            savedMatch = await saveColorMatch({ user, quizState, result, trigger: "auto" });
          } catch (saveErr) {
            console.warn("[ColorMatch] Auto-save skipped:", saveErr);
          }
        }

        navigate("/results", {
          replace: true,
          state: { result, savedMatch },
        });
      } catch (error) {
        if (cancelled) return;
        posthog.logger.error("palette generation failed", {
          room: quizState.room || "Living Room",
          error_name: error?.name,
        });
        setTimeout(() => {
          if (!cancelled) {
            navigate("/results", {
              replace: true,
              state: { error: error.message },
            });
          }
        }, 1400);
      }
    }

    fetchResult();

    return () => {
      cancelled = true;
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [navigate, setNavbar, quizState, user, profile.auto_save]);

  const contextSummary = [
    quizState.room || "Living Room",
    quizState.who || (quizState.room === "Exterior" ? "Weatherproof" : "Family"),
    quizState.paintType || "Emulsion",
  ].join(" · ");

  return (
    <div className="flex-1 flex flex-col justify-between items-center px-6 py-10 text-center">
      <div />

      <div className="flex flex-col items-center">
        {/* Multi-ring Atelier Loader */}
        <div className="relative w-32 h-32 flex items-center justify-center mb-8">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-primary/25 animate-[spin_14s_linear_infinite]" />
          <div className="absolute inset-3.5 rounded-full border-[3.5px] border-[#EADFD3] border-t-primary border-r-secondary animate-spin" />
          <div className="w-[68px] h-[68px] rounded-[22px] bg-white/85 backdrop-blur-xl border border-white shadow-lg flex items-center justify-center text-primary">
            <Palette size={24} />
          </div>
          <span className="absolute top-0.5 right-6 w-3.5 h-3.5 rounded-full bg-[#88C0E0] border-2 border-white shadow-sm" />
          <span className="absolute bottom-2 left-4 w-3 h-3 rounded-full bg-secondary border-2 border-white" />
        </div>

        <p className="font-button text-[10px] font-bold tracking-[0.09em] uppercase text-primary mb-2">
          MIXING YOUR PALETTE
        </p>
        <h1 className="font-display text-[30px] font-extrabold text-text leading-[1.12] tracking-[-0.03em] mb-2.5">
          Curating your
          <br />
          <span className="text-primary">perfect match</span>…
        </h1>
        <p className="font-body text-sm text-text-muted max-w-[265px] mb-7 leading-relaxed">
          Cross-referencing lighting, durability, and real Nigerian paint codes.
        </p>

        {/* Live Progress Checklist */}
        <div className="w-full max-w-[310px] p-4 rounded-[24px] bg-white/75 backdrop-blur-xl border border-white shadow-sm text-left space-y-3">
          <StepRow done={phase >= 1} active={phase === 0} text={contextSummary} />
          <StepRow
            done={phase >= 2}
            active={phase === 1}
            text="Scanning Finecoat & Prestige catalog"
          />
          <StepRow
            done={phase >= 3}
            active={phase >= 2}
            text="Pairing ceiling & accent harmonies…"
          />
        </div>
      </div>

      <p className="font-num text-[11.5px] font-semibold text-text-soft">
        {needsGeminiForQuiz(quizState) ? "Powered by Gemini AI" : "Finecoat & Prestige Color Engine"} ·{" "}
        {user ? "Auto-saving to your account" : "Ready in seconds"}
      </p>
    </div>
  );
}

function StepRow({ done, active, text }) {
  return (
    <div className="flex items-center gap-3">
      {done ? (
        <div className="w-5 h-5 rounded-full bg-secondary text-white flex items-center justify-center shrink-0">
          <Check size={12} strokeWidth={3} />
        </div>
      ) : (
        <div
          className={`w-5 h-5 rounded-full shrink-0 border-2 ${
            active
              ? "border-primary bg-primary-soft animate-pulse"
              : "border-border bg-white"
          }`}
        />
      )}
      <span
        className={`font-body text-[13px] ${
          done
            ? "text-text font-medium"
            : active
            ? "text-primary font-semibold"
            : "text-text-soft"
        }`}
      >
        {text}
      </span>
    </div>
  );
}
