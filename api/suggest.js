/**
 * Vercel Serverless Function: POST /api/suggest
 * Hybrid Paint Recommendation Engine backed by verified Finecoat & Prestige charts.
 * - Button-only 6-Step Studio selections resolve in-memory with 0 Gemini tokens.
 * - Custom free-text descriptions call Gemini (3.5-flash-lite -> 3.1-flash-lite)
 *   and automatically fall back to our OKLab engine if Gemini is unavailable.
 */
import { buildPrompt } from "../src/utils/buildPrompt.js";
import {
  ALL_CATALOG_IDS,
  generateLocalQuizMatch,
  needsGeminiForQuiz,
  normalizeQuizResult,
} from "../src/utils/colorEngine.js";
import { startTrace } from "./_ai.js";
import { flushLogs, logToPostHog } from "./_logs.js";

const FALLBACK_GEMINI_MODEL = "gemini-3.1-flash-lite";

function getGeminiModelChain() {
  const configured = process.env.GEMINI_MODEL?.trim();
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

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON request body" });
    }
  }

  const quizState = body?.quizState && typeof body.quizState === "object" ? body.quizState : null;

  // Button-only Studio flows resolve deterministically with 0 Gemini tokens
  if (quizState && !needsGeminiForQuiz(quizState)) {
    return res.status(200).json(generateLocalQuizMatch(quizState));
  }

  let systemPrompt = "";
  let userPrompt = "";
  let allowedPrimaryIds = ALL_CATALOG_IDS;
  let allowedPairingIds = ALL_CATALOG_IDS;
  let isExterior = false;

  if (quizState) {
    const promptData = buildPrompt(quizState);
    systemPrompt = promptData.systemPrompt;
    userPrompt = promptData.userPrompt;
    allowedPrimaryIds = promptData.allowedPrimaryIds;
    allowedPairingIds = promptData.allowedPairingIds;
    isExterior = promptData.isExterior;
  } else {
    systemPrompt = String(body?.systemPrompt || "").slice(0, 8000);
    userPrompt = String(body?.userPrompt || "").slice(0, 12000);
    if (!systemPrompt || !userPrompt) {
      return res.status(400).json({ error: "Missing prompt or quiz payload" });
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!geminiKey) {
    if (quizState) {
      return res.status(200).json(generateLocalQuizMatch(quizState));
    }
    return res.status(500).json({
      error:
        "Server AI key is not configured. Add GEMINI_API_KEY as a Sensitive Environment Variable in Vercel.",
    });
  }

  const models = getGeminiModelChain();
  let lastError = null;
  // One-shot request, so it belongs to no multi-turn AI session.
  const trace = startTrace(req, { spanName: "palette_suggestion" });

  for (const model of models) {
    const generation = trace.generation(model);
    try {
      const result = await callGeminiWithModel(
        model,
        systemPrompt,
        userPrompt,
        geminiKey,
        allowedPrimaryIds,
        allowedPairingIds,
        quizState || {},
        isExterior,
        generation
      );
      generation.end();
      logToPostHog(req, "info", "palette suggestion generated", { model });
      await Promise.all([trace.flush(), flushLogs()]);
      return res.status(200).json(result);
    } catch (err) {
      generation.end(err);
      lastError = err;
      console.warn(`[/api/suggest] Model ${model} failed:`, err?.message || err);
      logToPostHog(req, "warn", "palette suggestion model attempt failed", {
        model,
        error_name: err?.name,
      });
    }
  }

  logToPostHog(req, "error", "palette suggestion failed on all models", {
    local_fallback: Boolean(quizState),
  });
  await Promise.all([trace.flush(), flushLogs()]);

  if (quizState) {
    return res.status(200).json(generateLocalQuizMatch(quizState));
  }

  return res.status(502).json({
    error: lastError?.message || "Failed to generate color suggestion. Please try again.",
  });
}

async function callGeminiWithModel(
  model,
  systemPrompt,
  userPrompt,
  apiKey,
  allowedPrimaryIds,
  allowedPairingIds,
  quizState,
  isExterior,
  generation
) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const isLegacy2x = /gemini-2\./i.test(model);
  const generationConfig = {
    temperature: 0.25,
    maxOutputTokens: 900,
    responseMimeType: "application/json",
    responseSchema: buildSuggestSchema(allowedPrimaryIds, allowedPairingIds),
  };

  if (isLegacy2x) {
    if (model.includes("2.5")) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 };
    }
  } else {
    generationConfig.thinkingConfig = { thinkingLevel: "low" };
  }

  const requestBody = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    generationConfig,
  };

  generation.request(requestBody);
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  });

  const data = await response.json();
  generation.response(response.status, data);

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
      .trim() ||
    parts.find((p) => typeof p?.text === "string")?.text?.trim() ||
    "";

  if (!rawText) {
    throw new Error("Empty response from Gemini AI. Please try again.");
  }

  const parsed = parseAIResponse(rawText) || recoverTruncatedJSON(rawText, allowedPrimaryIds);
  const normalized = normalizeQuizResult(parsed, { quizState, isExterior });
  if (!normalized) {
    throw new Error("Could not parse Gemini AI palette response. Please try again.");
  }
  return normalized;
}

function parseAIResponse(raw) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw.trim());
    if (parsed) return parsed;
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

function recoverTruncatedJSON(raw, allowedPrimaryIds) {
  if (!raw) return null;
  try {
    const primaryIdMatch = raw.match(/"primaryId"\s*:\s*"([^"]+)"/);
    const reasonMatch = raw.match(/"reason"\s*:\s*"([^"]+)"/);
    if (primaryIdMatch) {
      return {
        primaryId: primaryIdMatch[1],
        preferredBrandVariant: "either",
        pairings: [],
        reason: reasonMatch?.[1] || "",
      };
    }
    const nameMatch = raw.match(/"name"\s*:\s*"([^"]+)"/);
    const codeMatch = raw.match(/"code"\s*:\s*"([^"]+)"/);
    const hexMatch = raw.match(/"hex"\s*:\s*"([^"]+)"/);
    if (nameMatch || codeMatch) {
      return {
        primary: {
          name: nameMatch?.[1] || "",
          code: codeMatch?.[1] || "",
          hex: hexMatch?.[1] || "",
          use: "Main walls",
        },
        pairings: [],
        reason: reasonMatch?.[1] || "",
      };
    }
    if (allowedPrimaryIds?.[0]) {
      return {
        primaryId: allowedPrimaryIds[0],
        preferredBrandVariant: "either",
        pairings: [],
        reason: reasonMatch?.[1] || "",
      };
    }
  } catch {
    /* ignore */
  }
  return null;
}
