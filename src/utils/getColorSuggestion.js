import { buildPrompt } from "./buildPrompt";

/**
 * Calls Google Gemini API (primary) with native JSON schema enforcement,
 * or falls back to OpenRouter if only VITE_OPENROUTER_API_KEY is configured.
 */
export async function getColorSuggestion(quizState) {
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  const openRouterKey = import.meta.env.VITE_OPENROUTER_API_KEY?.trim();

  if (geminiKey && !geminiKey.includes("your_gemini_api_key")) {
    return callGeminiAPI(quizState, geminiKey);
  }

  if (openRouterKey) {
    return callOpenRouterAPI(quizState, openRouterKey);
  }

  throw new Error(
    "No AI API key configured. Add VITE_GEMINI_API_KEY (recommended) or VITE_OPENROUTER_API_KEY to your .env file."
  );
}

async function callGeminiAPI(quizState, apiKey) {
  const model = import.meta.env.VITE_GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const { systemPrompt, userPrompt } = buildPrompt(quizState);

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  let response, data;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1200,
          responseMimeType: "application/json",
          responseSchema: {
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
          },
        },
      }),
    });
    data = await response.json();
  } catch {
    throw new Error("Network error reaching Gemini AI — check your connection and try again.");
  }

  if (data?.error) {
    throw new Error(`Gemini API error: ${data.error.message || JSON.stringify(data.error)}`);
  }

  if (!response.ok) {
    throw new Error(`Gemini request failed (${response.status}). Please try again.`);
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("No response from Gemini AI. Please try again.");
  }

  const result = parseAIResponse(rawText) || recoverTruncatedJSON(rawText);
  if (!result || !result.primary?.name || !Array.isArray(result.pairings)) {
    throw new Error("Unexpected response format from Gemini AI. Please try again.");
  }

  return result;
}

async function callOpenRouterAPI(quizState, apiKey) {
  const { systemPrompt, userPrompt } = buildPrompt(quizState);

  let response, data;
  try {
    response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": window.location.origin,
        "X-Title": "ColorMatch NG",
      },
      body: JSON.stringify({
        model: "openrouter/free",
        max_tokens: 1500,
        temperature: 0.3,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    data = await response.json();
  } catch {
    throw new Error("Network error — check your connection and try again.");
  }

  if (data?.error) {
    throw new Error(`AI service error: ${data.error?.message || JSON.stringify(data.error)}`);
  }

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}). Please try again.`);
  }

  const rawText = data?.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error("No response from AI. Please try again.");
  }

  const result = parseAIResponse(rawText) || recoverTruncatedJSON(rawText);
  if (!result || !result.primary?.name || !Array.isArray(result.pairings) || !result.reason) {
    throw new Error("Incomplete suggestion from AI. Please try again.");
  }

  return result;
}

function parseAIResponse(raw) {
  try {
    const parsed = JSON.parse(raw.trim());
    if (parsed.primary) return parsed;
  } catch {
    /* continue */
  }

  try {
    const stripped = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    const parsed = JSON.parse(stripped);
    if (parsed.primary) return parsed;
  } catch {
    /* continue */
  }

  try {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      const parsed = JSON.parse(raw.slice(start, end + 1));
      if (parsed.primary) return parsed;
    }
  } catch {
    /* continue */
  }

  return null;
}

function recoverTruncatedJSON(raw) {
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
      reason: reasonMatch?.[1] || "This color suits your space beautifully.",
    };
  } catch {
    return null;
  }
}