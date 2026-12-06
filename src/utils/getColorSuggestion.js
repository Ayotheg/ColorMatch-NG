import { buildPrompt } from "./buildPrompt.js";
import {
  ALL_CATALOG_IDS,
  generateLocalQuizMatch,
  needsGeminiForQuiz,
  normalizeQuizResult,
} from "./colorEngine.js";

const FALLBACK_GEMINI_MODEL = "gemini-3.1-flash-lite";

function getGeminiModelChain() {
  const configured = import.meta.env.VITE_GEMINI_MODEL?.trim();
  const primary =
    !configured || configured === "gemini-2.5-flash" ? "gemini-3.5-flash-lite" : configured;
  return primary === FALLBACK_GEMINI_MODEL ? [primary] : [primary, FALLBACK_GEMINI_MODEL];
}

function buildSuggestSchema(allowedPrimaryIds, allowedPairingIds) {
  const safePrimary =
    Array.isArray(allowedPrimaryIds) && allowedPrimaryIds.length > 0
      ? allowedPrimaryIds
      : ALL_CATALOG_IDS;
  const safePairings =
    Array.isArray(allowedPairingIds) && allowedPairingIds.length > 0
      ? allowedPairingIds
      : ALL_CATALOG_IDS;

  return {
    type: "OBJECT",
    required: ["primaryId", "preferredBrandVariant", "pairings", "reason"],
    properties: {
      primaryId: { type: "STRING", enum: safePrimary },
      preferredBrandVariant: {
        type: "STRING",
        enum: ["either", "Finecoat", "Prestige"],
      },
      pairings: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          required: ["id", "use"],
          properties: {
            id: { type: "STRING", enum: safePairings },
            use: { type: "STRING" },
          },
        },
      },
      reason: { type: "STRING" },
      pairingWhy: { type: "STRING" },
      painterTip: { type: "STRING" },
    },
  };
}

/**
 * Resolves 6-Step Studio recommendations cleanly:
 * - Button-only Studio selections run 100% locally via our OKLab engine (0 tokens, instant).
 * - Custom free-text "Describe a vibe" requests call /api/suggest (Gemini 3.5 -> 3.1 Flash-Lite),
 *   falling back smoothly to local OKLab matching if live AI is busy or unavailable.
 */
export async function getColorSuggestion(quizState) {
  if (!needsGeminiForQuiz(quizState)) {
    return generateLocalQuizMatch(quizState);
  }

  try {
    const res = await fetch("/api/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quizState }),
    });

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");

    if (res.ok && isJson) {
      const data = await res.json();
      const finalized = normalizeQuizResult(data, { quizState });
      if (finalized) return finalized;
    }

    if (res.status === 404) {
      const geminiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
      if (geminiKey && !geminiKey.includes("your_gemini_api_key")) {
        const promptData = buildPrompt(quizState);
        for (const model of getGeminiModelChain()) {
          try {
            return await callGeminiDirect(model, promptData, quizState, geminiKey);
          } catch {
            /* try next model */
          }
        }
      }
    }
  } catch {
    /* fall through to deterministic OKLab engine */
  }

  return generateLocalQuizMatch(quizState);
}

async function callGeminiDirect(model, promptData, quizState, apiKey) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const isLegacy2x = /gemini-2\./i.test(model);
  const generationConfig = {
    maxOutputTokens: 2048,
    responseMimeType: "application/json",
    responseSchema: buildSuggestSchema(
      promptData.allowedPrimaryIds,
      promptData.allowedPairingIds
    ),
  };
  if (isLegacy2x) {
    generationConfig.temperature = 0.25;
    if (model.includes("2.5")) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 };
    }
  } else {
    generationConfig.thinkingConfig = { thinkingLevel: "low" };
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: promptData.systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: promptData.userPrompt }] }],
      generationConfig,
    }),
  });
  const data = await response.json();

  if (data?.error) {
    throw new Error(`Gemini API error: ${data.error.message || JSON.stringify(data.error)}`);
  }
  if (!response.ok) {
    throw new Error(`Gemini request failed (${response.status}).`);
  }

  const parts = data?.candidates?.[0]?.content?.parts || [];
  const rawText =
    parts
      .filter((p) => typeof p?.text === "string" && !p.thought)
      .map((p) => p.text)
      .join("")
      .trim() || "";

  const finalized = normalizeQuizResult(parseAIResponse(rawText), {
    quizState,
    isExterior: promptData.isExterior,
  });
  if (!finalized) {
    throw new Error("Could not parse Gemini AI response. Please try again.");
  }
  return finalized;
}

function parseAIResponse(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw.trim());
  } catch {
    /* continue */
  }
  try {
    const stripped = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    return JSON.parse(stripped);
  } catch {
    /* continue */
  }
  try {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(raw.slice(start, end + 1));
    }
  } catch {
    /* continue */
  }
  return null;
}