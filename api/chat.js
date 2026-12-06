/**
 * Vercel Serverless Function: POST /api/chat
 * Catalog-Locked Multimodal AI Room Vision Chat (text + room photos/camera snapshots).
 * Keeps GEMINI_API_KEY 100% server-side.
 */
import {
  ALL_CATALOG_IDS,
  buildChatPromptData,
  normalizeChatRecommendation,
} from "../src/utils/colorEngine.js";

function buildChatResponseSchema(primaryEnumIds, pairingEnumIds) {
  const safePrimary =
    Array.isArray(primaryEnumIds) && primaryEnumIds.length > 0
      ? primaryEnumIds
      : ALL_CATALOG_IDS;
  const safePairings =
    Array.isArray(pairingEnumIds) && pairingEnumIds.length > 0
      ? pairingEnumIds
      : ALL_CATALOG_IDS;

  return {
    type: "OBJECT",
    required: ["reply"],
    properties: {
      reply: { type: "STRING" },
      recommendation: {
        type: "OBJECT",
        required: ["room", "paintType", "primaryId", "preferredBrandVariant", "pairings", "reason"],
        properties: {
          room: { type: "STRING" },
          paintType: {
            type: "STRING",
            enum: ["Emulsion", "Satin", "Texcoat", "Gloss"],
          },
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
      },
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

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  if (messages.length === 0) {
    return res.status(400).json({ error: "Missing chat messages" });
  }

  const roomAnalysis = body?.roomAnalysis && typeof body.roomAnalysis === "object" ? body.roomAnalysis : null;
  const promptData = buildChatPromptData({ messages, roomAnalysis });
  const systemPrompt = promptData.systemPrompt;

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
      promptData.primaryEnumIds,
      promptData.pairingEnumIds,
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

async function callGeminiChat(
  systemPrompt,
  messages,
  apiKey,
  primaryEnumIds,
  pairingEnumIds,
  signal
) {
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
    responseSchema: buildChatResponseSchema(primaryEnumIds, pairingEnumIds),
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
    recommendation: normalizeChatRecommendation(parsed.recommendation),
  };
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
