import { buildPrompt } from "./buildPrompt";
import { emulsionColors, texcoatColors } from "../data/colors";

const ALL_CATALOG_COLORS = [...emulsionColors, ...texcoatColors];

function enrichColorWithCatalog(colorObj) {
  if (!colorObj) return colorObj;
  const match = ALL_CATALOG_COLORS.find(
    (c) =>
      (colorObj.code && c.code.toLowerCase() === String(colorObj.code).toLowerCase()) ||
      (colorObj.name && c.name.toLowerCase() === String(colorObj.name).toLowerCase())
  );

  if (!match) return colorObj;

  return {
    ...colorObj,
    code: colorObj.code && colorObj.code !== "—" ? colorObj.code : match.code,
    hex:
      colorObj.hex && /^#[0-9a-fA-F]{6}$/.test(colorObj.hex)
        ? colorObj.hex.toUpperCase()
        : match.hex.toUpperCase(),
  };
}

function finalizeResult(raw) {
  if (!raw?.primary?.name) return null;
  const primary = enrichColorWithCatalog({
    name: String(raw.primary.name).trim(),
    code: String(raw.primary.code || "—").trim(),
    hex: raw.primary.hex || "#88C0E0",
    use: raw.primary.use || "Main walls",
  });

  const pairings = (Array.isArray(raw.pairings) ? raw.pairings : [])
    .filter((p) => p && p.name)
    .map((p) =>
      enrichColorWithCatalog({
        name: String(p.name).trim(),
        code: String(p.code || "—").trim(),
        hex: p.hex || "#F5E6C8",
        use: p.use || "Accent wall",
      })
    );

  if (pairings.length === 0) {
    pairings.push({ name: "Brilliant White", code: "BW", hex: "#FFFFFF", use: "Ceiling" });
  }

  return {
    primary,
    pairings,
    reason:
      String(raw.reason || "").trim() ||
      `${primary.name} pairs cleanly with a Brilliant White ceiling to suit your room's light and daily use.`,
  };
}

/**
 * Primary path: calls our server-side Vercel Function (/api/suggest) so
 * GEMINI_API_KEY stays completely secret on the server (no VITE_ prefix).
 *
 * Local dev fallback: only runs when /api/suggest does not exist (HTTP 404 on plain `npm run dev`).
 */
export async function getColorSuggestion(quizState) {
  const { systemPrompt, userPrompt } = buildPrompt(quizState);

  let endpointMissing = false;

  try {
    const res = await fetch("/api/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemPrompt, userPrompt }),
    });

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");

    if (res.ok && isJson) {
      const data = await res.json();
      const finalized = finalizeResult(data);
      if (finalized) return finalized;
      throw new Error("AI returned an unexpected format. Please try again.");
    }

    if (res.status === 404) {
      endpointMissing = true;
    } else if (isJson) {
      const errBody = await res.json();
      throw new Error(errBody?.error || `Server error (${res.status}). Please try again.`);
    } else {
      throw new Error(`Server error (${res.status}). Please try again.`);
    }
  } catch (err) {
    if (!endpointMissing) {
      // Surface real /api/suggest errors directly instead of falling back to stale client keys
      throw err;
    }
  }

  // Local Vite dev fallback (only reached if /api/suggest returned 404)
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  const openRouterKey = import.meta.env.VITE_OPENROUTER_API_KEY?.trim();

  if (geminiKey && !geminiKey.includes("your_gemini_api_key")) {
    return callGeminiDirect(systemPrompt, userPrompt, geminiKey);
  }

  if (openRouterKey) {
    return callOpenRouterDirect(systemPrompt, userPrompt, openRouterKey);
  }

  throw new Error(
    "No AI key configured. On Vercel, add GEMINI_API_KEY as a Sensitive Environment Variable. Locally, run `vercel dev` or add VITE_GEMINI_API_KEY to `.env`."
  );
}

async function callGeminiDirect(systemPrompt, userPrompt, apiKey) {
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
  };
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
      .trim() || "";

  const finalized = finalizeResult(parseAIResponse(rawText) || recoverTruncatedJSON(rawText));
  if (!finalized) {
    throw new Error("Could not parse Gemini AI response. Please try again.");
  }
  return finalized;
}

async function callOpenRouterDirect(systemPrompt, userPrompt, apiKey) {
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
      temperature: 0.3,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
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
  const finalized = finalizeResult(parseAIResponse(rawText) || recoverTruncatedJSON(rawText));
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