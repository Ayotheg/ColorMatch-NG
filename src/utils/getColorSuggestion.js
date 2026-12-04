import { buildPrompt } from "./buildPrompt";

/**
 * Primary path: calls our server-side Vercel Function (/api/suggest) so
 * GEMINI_API_KEY stays completely secret on the server (no VITE_ prefix).
 *
 * Local dev fallback: if running plain `npm run dev` (without `vercel dev`)
 * and /api/suggest returns 404, falls back to local VITE_GEMINI_API_KEY or
 * VITE_OPENROUTER_API_KEY if provided in `.env`.
 */
export async function getColorSuggestion(quizState) {
  const { systemPrompt, userPrompt } = buildPrompt(quizState);

  // 1. Try server-side Vercel serverless function (/api/suggest) first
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
      if (data?.primary?.name && Array.isArray(data?.pairings)) {
        return data;
      }
    }

    // If /api/suggest exists and returned a real JSON error (not a Vite 404 HTML page),
    // surface that error directly unless we're in local dev with a fallback key.
    if (res.status !== 404 && isJson) {
      const errBody = await res.json();
      throw new Error(errBody?.error || `Server request failed (${res.status}).`);
    }
  } catch (err) {
    // Re-throw real server errors; only swallow network/404 when falling back locally
    const hasLocalKey = Boolean(
      import.meta.env.VITE_GEMINI_API_KEY?.trim() ||
        import.meta.env.VITE_OPENROUTER_API_KEY?.trim()
    );
    if (!hasLocalKey) {
      throw new Error(
        err?.message ||
          "Could not reach /api/suggest. On Vercel, add GEMINI_API_KEY as a Sensitive Environment Variable. Locally, run `vercel dev` or add VITE_GEMINI_API_KEY to `.env`."
      );
    }
  }

  // 2. Local dev fallback (when running `npm run dev` without `vercel dev`)
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  const openRouterKey = import.meta.env.VITE_OPENROUTER_API_KEY?.trim();

  if (geminiKey && !geminiKey.includes("your_gemini_api_key")) {
    return callGeminiDirect(systemPrompt, userPrompt, geminiKey);
  }

  if (openRouterKey) {
    return callOpenRouterDirect(systemPrompt, userPrompt, openRouterKey);
  }

  throw new Error(
    "No AI key configured. On Vercel, set GEMINI_API_KEY (Sensitive, no VITE_ prefix). Locally, run `vercel dev` or add VITE_GEMINI_API_KEY to `.env`."
  );
}

async function callGeminiDirect(systemPrompt, userPrompt, apiKey) {
  const model = import.meta.env.VITE_GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1200,
        responseMimeType: "application/json",
      },
    }),
  });
  const data = await response.json();

  if (data?.error) {
    throw new Error(`Gemini API error: ${data.error.message || JSON.stringify(data.error)}`);
  }
  if (!response.ok) {
    throw new Error(`Gemini request failed (${response.status}).`);
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  const parsed = rawText ? parseAIResponse(rawText) : null;
  if (!parsed?.primary?.name || !Array.isArray(parsed.pairings)) {
    throw new Error("Unexpected response format from Gemini AI.");
  }
  return parsed;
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
      max_tokens: 1500,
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

  const rawText = data?.choices?.[0]?.message?.content;
  const parsed = rawText ? parseAIResponse(rawText) : null;
  if (!parsed?.primary?.name || !Array.isArray(parsed.pairings)) {
    throw new Error("Incomplete suggestion from AI.");
  }
  return parsed;
}

function parseAIResponse(raw) {
  try {
    const parsed = JSON.parse(raw.trim());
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