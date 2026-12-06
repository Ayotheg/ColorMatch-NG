import { buildQuizPromptData, rankQuizCandidates } from "./colorEngine.js";

/**
 * buildPrompt.js
 * Delegates to the shared OKLab/LRV colorEngine so client fallback and
 * server (/api/suggest) produce identical catalog-locked prompts and IDs.
 */
export function buildPrompt(quizState) {
  return buildQuizPromptData(quizState);
}

export { rankQuizCandidates };