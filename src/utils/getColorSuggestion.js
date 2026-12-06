import { buildPrompt } from "./buildPrompt.js";
import { ALL_CATALOG_IDS, normalizeQuizResult } from "./colorEngine.js";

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
 * Primary path: calls our server-side Vercel Function (/api/suggest) with { quizState }
 * so prompt ranking, enum locking, and catalog hydration stay 100% server-authoritative.
 *
 * Local dev fallback: runs only if /api/suggest returns HTTP 404 (plain `npm run dev`).
 */
export async function getColorSuggestion(quizState) {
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
    throw new Error("AI returned an unexpected format. Please try again.");
  }

  if (res.status !== 404) {
    if (isJson) {
      const errBody = await res.json();
      throw new Error(errBody?.error || `Server error (${res.status}). Please try again.`);
    }
    throw new Error(`Server error (${res.status}). Please try again.`);
  }

  // Local Vite dev fallback (only reached when /api/suggest returns 404)
  const promptData = buildPrompt(quizState);
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  const openRouterKey = import.meta.env.VITE_OPENROUTER_API_KEY?.trim();

  if (geminiKey && !geminiKey.includes("your_gemini_api_key")) {
    return callGeminiDirect(promptData, quizState, geminiKey);
  }

  if (openRouterKey) {
    return callOpenRouterDirect(promptData, quizState, openRouterKey);
  }

  throw new Error(
    "No AI key configured. On Vercel, add GEMINI_API_KEY as a Sensitive Environment Variable. Locally, run `vercel dev` or add VITE_GEMINI_API_KEY to `.env`."
  );
}

async function callGeminiDirect(promptData, quizState, apiKey) {
  const configuredModel = import.meta.env.VITE_GEMINI_MODEL?.trim();
  const model =
    !configuredModel || configuredModel === "gemini-2.5-flash"
      ? "gemini-3.5-flash-lite"
      : configuredModel;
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

async function callOpenRouterDirect(promptData, quizState, apiKey) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": window.location.origin,
      "X-Title": "ColorMatch NG",
    },
    body: JSON.stringify({
      model: "openrouter/free",
      max_tokens: 1800,
      temperature: 0.25,
      messages: [
        {
          role: "system",
          content: `${promptData.systemPrompt}\nRespond ONLY with JSON: {"primaryId":"","preferredBrandVariant":"either","pairings":[{"id":"","use":""}],"reason":"","pairingWhy":"","painterTip":""}`,
        },
        { role: "user", content: promptData.userPrompt },
      ],
    }),
  });
  const data = await response.json();

  if (data?.error) {
    throw new Error(`AI service error: ${data.error?.message || JSON.stringify(data.error)}`);
  }
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}).`);
  }

  const rawText = data?.choices?.[0]?.message?.content || "";
  const finalized = normalizeQuizResult(parseAIResponse(rawText), {
    quizState,
    isExterior: promptData.isExterior,
  });
  if (!finalized) {
    throw new Error("Could not parse AI response. Please try again.");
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