/**
 * Vercel Serverless Function: POST /api/suggest
 * Catalog-Locked Paint Recommendation Engine backed by verified Finecoat & Prestige charts.
 * Keeps GEMINI_API_KEY (and optional OPENROUTER_API_KEY) 100% server-side.
 */
import { buildPrompt } from "../src/utils/buildPrompt.js";
import { ALL_CATALOG_IDS, normalizeQuizResult } from "../src/utils/colorEngine.js";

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
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();

  if (!geminiKey && !openRouterKey) {
    return res.status(500).json({
      error:
        "Server AI key is not configured. Add GEMINI_API_KEY as a Sensitive Environment Variable in Vercel.",
    });
  }

  try {
    const result = geminiKey
      ? await callGemini(
          systemPrompt,
          userPrompt,
          geminiKey,
          allowedPrimaryIds,
          allowedPairingIds,
          quizState || {},
          isExterior
        )
      : await callOpenRouter(systemPrompt, userPrompt, openRouterKey, quizState || {}, isExterior);

    return res.status(200).json(result);
  } catch (err) {
    console.error("[/api/suggest] Error:", err);
    return res.status(502).json({
      error: err?.message || "Failed to generate color suggestion. Please try again.",
    });
  }
}

async function callGemini(
  systemPrompt,
  userPrompt,
  apiKey,
  allowedPrimaryIds,
  allowedPairingIds,
  quizState,
  isExterior
) {
  const configuredModel = process.env.GEMINI_MODEL?.trim();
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
    responseSchema: buildSuggestSchema(allowedPrimaryIds, allowedPairingIds),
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
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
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

async function callOpenRouter(systemPrompt, userPrompt, apiKey, quizState, isExterior) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-Title": "ColorMatch NG",
    },
    body: JSON.stringify({
      model: "openrouter/free",
      max_tokens: 1800,
      temperature: 0.25,
      messages: [
        {
          role: "system",
          content: `${systemPrompt}\nRespond ONLY with JSON: {"primaryId":"","preferredBrandVariant":"either","pairings":[{"id":"","use":""}],"reason":"","pairingWhy":"","painterTip":""}`,
        },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  const data = await response.json();
  if (data?.error) {
    throw new Error(`AI service error: ${data.error.message || JSON.stringify(data.error)}`);
  }
  if (!response.ok) {
    throw new Error(`AI request failed (${response.status}).`);
  }

  const rawText = data?.choices?.[0]?.message?.content || "";
  const parsed = parseAIResponse(rawText) || recoverTruncatedJSON(rawText, ALL_CATALOG_IDS);
  const normalized = normalizeQuizResult(parsed, { quizState, isExterior });
  if (!normalized) {
    throw new Error("Could not parse AI palette response. Please try again.");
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
