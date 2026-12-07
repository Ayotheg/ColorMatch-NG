// Shared quiz-flow helpers (kept out of QuizContext.jsx to satisfy react-refresh).

/**
 * Step 3 ("How do you want to paint it?") is skipped when the answer is already
 * obvious: Gloss (trim only), Bathroom / Toilet (1 color matched to tiles) and
 * Bedroom (1 color by default).
 */
export function isStep3Skipped(state = {}) {
  return (
    String(state?.paintType || "").toLowerCase() === "gloss" ||
    state?.room === "Bathroom" ||
    state?.room === "Bedroom"
  );
}

/** Finishes that make sense for the chosen room. */
export function getAllowedPaintTypes(room) {
  if (room === "Exterior") return ["Texcoat", "Gloss"];
  return ["Emulsion", "Satin", "Gloss"];
}
