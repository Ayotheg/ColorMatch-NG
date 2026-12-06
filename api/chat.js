/**
 * Vercel Serverless Function: POST /api/chat
 * Multimodal AI Room Vision Chat (text + room photos/camera snapshots).
 * Keeps GEMINI_API_KEY 100% server-side.
 */

const CHAT_RESPONSE_SCHEMA = {
  type: "OBJECT",
  required: ["reply"],
  properties: {
    reply: { type: "STRING" },
    recommendation: {
      type: "OBJECT",
      required: ["primary", "pairings", "reason"],
      properties: {
        room: { type: "STRING" },
        paintType: { type: "STRING" },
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

  const systemPrompt = String(body?.systemPrompt || "").slice(0, 12000);
  const messages = Array.isArray(body?.messages) ? body.messages : [];

  if (!systemPrompt || messages.length === 0) {
    return res.status(400).json({ error: "Missing chat messages or system prompt" });
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!geminiKey) {
    return res.status(500).json({
      error:
        "Server AI key is not configured. Add GEMINI_API_KEY as a Sensitive Environment Variable in Vercel.",
    });
  }

  const upstreamController = new AbortController();
  const handleDisconnect = () => {
    if (!res.writableEnded) {
      upstreamController.abort();
    }
  };
  req.on?.("aborted", handleDisconnect);
  res.on?.("close", handleDisconnect);

  try {
    const result = await callGeminiChat(
      systemPrompt,
      messages,
      geminiKey,
      upstreamController.signal
    );
    return res.status(200).json(result);
  } catch (err) {
    if (err?.name === "AbortError" || upstreamController.signal.aborted) {
      return res.writableEnded ? undefined : res.status(499).end();
    }
    console.error("[/api/chat] Error:", err);
    return res.status(502).json({
      error: err?.message || "Failed to generate AI chat response. Please try again.",
    });
  } finally {
    req.off?.("aborted", handleDisconnect);
    res.off?.("close", handleDisconnect);
  }
}

async function callGeminiChat(systemPrompt, messages, apiKey, signal) {
  const configuredModel = process.env.GEMINI_MODEL?.trim();
  const model =
    !configuredModel || configuredModel === "gemini-2.5-flash"
      ? "gemini-3.5-flash-lite"
      : configuredModel;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = messages
    .map((m) => {
      const parts = [];
      if (m?.image?.data && m?.image?.mimeType) {
        parts.push({
          inline_data: {
            mime_type: String(m.image.mimeType),
            data: String(m.image.data),
          },
        });
      }
      if (m?.text && String(m.text).trim()) {
        parts.push({ text: String(m.text).trim() });
      }
      if (parts.length === 0) return null;
      return {
        role: m.role === "model" ? "model" : "user",
        parts,
      };
    })
    .filter(Boolean);

  if (contents.length === 0) {
    throw new Error("Please include a message or room photo.");
  }

  const isLegacy2x = /gemini-2\./i.test(model);
  const generationConfig = {
    maxOutputTokens: 2048,
    responseMimeType: "application/json",
    responseSchema: CHAT_RESPONSE_SCHEMA,
  };

  if (isLegacy2x) {
    generationConfig.temperature = 0.35;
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
      contents,
      generationConfig,
    }),
    signal,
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

  const parsed = parseJSON(rawText);
  if (!parsed) {
    return { reply: rawText, recommendation: null };
  }

  return {
    reply: String(parsed.reply || "Here is my paint recommendation for your space.").trim(),
    recommendation: normalizeRecommendation(parsed.recommendation),
  };
}

function normalizeRecommendation(rec) {
  if (!rec || typeof rec !== "object") return null;
  const rawPrimary = rec.primary;
  if (!rawPrimary || !rawPrimary.name) return null;

  const primary = {
    name: String(rawPrimary.name).trim(),
    code: String(rawPrimary.code || "—").trim(),
    hex: sanitizeHex(rawPrimary.hex) || "#88C0E0",
    use: String(rawPrimary.use || "Main walls").trim(),
  };

  const pairings = (Array.isArray(rec.pairings) ? rec.pairings : [])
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

  return {
    room: String(rec.room || "Living Room").trim(),
    paintType: String(rec.paintType || "Satin").trim(),
    primary,
    pairings,
    reason:
      String(rec.reason || "").trim() ||
      `${primary.name} balances the natural lighting and furnishings in your room with a crisp Nigerian paint finish.`,
  };
}

function sanitizeHex(val) {
  if (typeof val !== "string") return "";
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) return `#${trimmed.toUpperCase()}`;
  return "";
}

function parseJSON(raw) {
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
