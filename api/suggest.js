/**
 * Vercel Serverless Function: POST /api/suggest
 * Keeps GEMINI_API_KEY (and optional OPENROUTER_API_KEY) 100% server-side.
 */

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  required: ["primary", "pairings", "reason"],
  properties: {
    primary: {
      type: "OBJECT",
      required: ["name", "code", "hex", "use"],
      properties: {
        name: { type: "STRING" },
        code: { type: "STRING" },
        hex: { type: "STRING" },
        use: { type: "STRING" },
      },
    },
    pairings: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        required: ["name", "code", "hex", "use"],
        properties: {
          name: { type: "STRING" },
          code: { type: "STRING" },
          hex: { type: "STRING" },
          use: { type: "STRING" },
        },
      },
    },
    reason: { type: "STRING" },
  },
};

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

  const systemPrompt = String(body?.systemPrompt || "").slice(0, 5000);
  const userPrompt = String(body?.userPrompt || "").slice(0, 10000);

  if (!systemPrompt || !userPrompt) {
    return res.status(400).json({ error: "Missing prompt payload" });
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
      ? await callGemini(systemPrompt, userPrompt, geminiKey)
      : await callOpenRouter(systemPrompt, userPrompt, openRouterKey);

    return res.status(200).json(result);
  } catch (err) {
    console.error("[/api/suggest] Error:", err);
    return res.status(502).json({
      error: err?.message || "Failed to generate color suggestion. Please try again.",
    });
  }
}

async function callGemini(systemPrompt, userPrompt, apiKey) {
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
    responseSchema: RESPONSE_SCHEMA,
  };

  // Gemini 3.5+ removed sampling overrides like temperature and replaced thinkingBudget with thinkingLevel
  if (isLegacy2x) {
    generationConfig.temperature = 0.3;
    if (model.includes("2.5")) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 };
    }
  } else if (/gemini-3\.5-flash-lite|gemini-3\.6-flash|gemini-3\.1-flash-lite/i.test(model)) {
    generationConfig.thinkingConfig = { thinkingLevel: "minimal" };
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

  const normalized = normalizeSuggestion(parseAIResponse(rawText) || recoverTruncatedJSON(rawText));
  if (!normalized) {
    throw new Error("Could not parse Gemini AI palette response. Please try again.");
  }
  return normalized;
}

async function callOpenRouter(systemPrompt, userPrompt, apiKey) {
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
      temperature: 0.3,
      messages: [
        { role: "system", content: systemPrompt },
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
  const normalized = normalizeSuggestion(parseAIResponse(rawText) || recoverTruncatedJSON(rawText));
  if (!normalized) {
    throw new Error("Could not parse AI palette response. Please try again.");
  }
  return normalized;
}

function normalizeSuggestion(obj) {
  if (!obj || typeof obj !== "object") return null;

  const rawPrimary = obj.primary || obj.primary_color || obj.primaryColor || obj.main;
  if (!rawPrimary || !rawPrimary.name) return null;

  const primary = {
    name: String(rawPrimary.name).trim(),
    code: String(rawPrimary.code || "—").trim(),
    hex: sanitizeHex(rawPrimary.hex) || "#88C0E0",
    use: String(rawPrimary.use || "Main walls").trim(),
  };

  const rawPairings = Array.isArray(obj.pairings)
    ? obj.pairings
    : Array.isArray(obj.secondary)
    ? obj.secondary
    : [];

  const pairings = rawPairings
    .filter((p) => p && p.name)
    .map((p) => ({
      name: String(p.name).trim(),
      code: String(p.code || "—").trim(),
      hex: sanitizeHex(p.hex) || "#F5E6C8",
      use: String(p.use || "Accent wall").trim(),
    }));

  if (pairings.length === 0) {
    pairings.push({ name: "Brilliant White", code: "BW", hex: "#FFFFFF", use: "Ceiling" });
  }

  const reason =
    String(obj.reason || obj.explanation || "").trim() ||
    `${primary.name} pairs cleanly with a Brilliant White ceiling to give your space a balanced, refined Nigerian finish.`;

  return { primary, pairings, reason };
}

function sanitizeHex(val) {
  if (typeof val !== "string") return "";
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) return `#${trimmed.toUpperCase()}`;
  return "";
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

function recoverTruncatedJSON(raw) {
  if (!raw) return null;
  try {
    const nameMatch = raw.match(/"name"\s*:\s*"([^"]+)"/);
    const codeMatch = raw.match(/"code"\s*:\s*"([^"]+)"/);
    const hexMatch = raw.match(/"hex"\s*:\s*"([^"]+)"/);
    const reasonMatch = raw.match(/"reason"\s*:\s*"([^"]+)"/);
    if (!nameMatch) return null;
    return {
      primary: {
        name: nameMatch[1],
        code: codeMatch?.[1] || "—",
        hex: hexMatch?.[1] || "#88C0E0",
        use: "Main walls",
      },
      pairings: [{ name: "Brilliant White", code: "BW", hex: "#FFFFFF", use: "Ceiling" }],
      reason:
        reasonMatch?.[1] ||
        "This shade balances light and warmth beautifully for your room.",
    };
  } catch {
    return null;
  }
}
