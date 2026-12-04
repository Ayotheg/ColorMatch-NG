/**
 * Vercel Serverless Function: POST /api/suggest
 * Keeps GEMINI_API_KEY (and optional OPENROUTER_API_KEY) 100% server-side.
 *
 * Set these as Sensitive Environment Variables in Vercel (NO VITE_ prefix):
 *   GEMINI_API_KEY=...
 *   GEMINI_MODEL=gemini-2.5-flash (optional)
 *   OPENROUTER_API_KEY=... (optional fallback)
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

  const systemPrompt = String(body?.systemPrompt || "").slice(0, 4000);
  const userPrompt = String(body?.userPrompt || "").slice(0, 8000);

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
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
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
        responseSchema: RESPONSE_SCHEMA,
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
  if (!rawText) {
    throw new Error("Empty response from Gemini AI.");
  }

  const parsed = parseAIResponse(rawText);
  if (!parsed?.primary?.name || !Array.isArray(parsed.pairings)) {
    throw new Error("Unexpected JSON shape from Gemini AI.");
  }
  return parsed;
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
    throw new Error(`AI service error: ${data.error.message || JSON.stringify(data.error)}`);
  }
  if (!response.ok) {
    throw new Error(`AI request failed (${response.status}).`);
  }

  const rawText = data?.choices?.[0]?.message?.content;
  const parsed = rawText ? parseAIResponse(rawText) : null;
  if (!parsed?.primary?.name || !Array.isArray(parsed.pairings)) {
    throw new Error("Unexpected JSON shape from AI.");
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
