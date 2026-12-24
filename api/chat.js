/**
 * Vercel Serverless Function: POST /api/chat
 * Catalog-Locked Multimodal AI Room Vision Chat (text + room photos/camera snapshots).
 * - Uses Gemini only with automatic primary -> backup model fallback (3.5-flash-lite -> 3.1-flash-lite).
 * - Enforces daily usage caps (2/day guest, 3/day signed-in account) to preserve quota.
 * - Trims conversation history & strips older base64 photos beyond the latest image turn.
 */
import {
  ALL_CATALOG_IDS,
  buildChatPromptData,
  normalizeChatRecommendation,
  parseOrRecoverChatPayload,
} from "../src/utils/colorEngine.js";
import { startTrace } from "./_ai.js";
import { flushLogs, logToPostHog } from "./_logs.js";

const GUEST_DAILY_LIMIT = 2;
const ACCOUNT_DAILY_LIMIT = 3;
const MAX_CHAT_TURNS = 8;
const FALLBACK_GEMINI_MODEL = "gemini-3.1-flash-lite";
const QUOTA_COOKIE_NAME = "cmng_chat_q";

const dailyUsageMap = new Map();

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function parseCookieQuota(cookieHeader, todayKey) {
  if (typeof cookieHeader !== "string" || !cookieHeader) return 0;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const name = part.slice(0, eq).trim();
    if (name !== QUOTA_COOKIE_NAME) continue;
    const val = decodeURIComponent(part.slice(eq + 1).trim());
    const dot = val.indexOf(".");
    if (dot === -1) return 0;
    const day = val.slice(0, dot);
    const count = parseInt(val.slice(dot + 1), 10);
    if (day === todayKey && Number.isFinite(count) && count >= 0) {
      return count;
    }
    return 0;
  }
  return 0;
}

function getClientIp(req) {
  const fwd = req.headers?.["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "local";
}

function pruneStaleQuota(todayKey) {
  const prefix = `${todayKey}:`;
  if (dailyUsageMap.size <= 500) {
    for (const k of dailyUsageMap.keys()) {
      if (!k.startsWith(prefix)) dailyUsageMap.delete(k);
    }
    return;
  }
  for (const k of dailyUsageMap.keys()) {
    if (!k.startsWith(prefix)) dailyUsageMap.delete(k);
  }
}

export function trimChatMessages(messages = []) {
  const sliced = (Array.isArray(messages) ? messages : []).slice(-MAX_CHAT_TURNS);
  let lastImgIdx = -1;
  for (let i = sliced.length - 1; i >= 0; i--) {
    if (sliced[i]?.image?.data && sliced[i]?.image?.mimeType) {
      lastImgIdx = i;
      break;
    }
  }
  return sliced.map((m, idx) => ({
    role: m?.role === "model" ? "model" : "user",
    text: m?.text ? String(m.text) : "",
    ...(idx === lastImgIdx && m?.image?.data && m?.image?.mimeType
      ? {
          image: {
            mimeType: String(m.image.mimeType),
            data: String(m.image.data),
          },
        }
      : {}),
  }));
}

function getChatModelChain() {
  const configured = process.env.GEMINI_MODEL?.trim();
  const primary =
    !configured || configured === "gemini-2.5-flash" ? "gemini-3.5-flash-lite" : configured;
  return primary === FALLBACK_GEMINI_MODEL ? [primary] : [primary, FALLBACK_GEMINI_MODEL];
}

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
      reply: {
        type: "STRING",
        description: "2-3 short conversational sentences (max 260 chars). Do not repeat words.",
      },
      recommendation: {
        type: "OBJECT",
        required: ["room", "paintType", "primaryId", "preferredBrandVariant", "pairings", "reason"],
        properties: {
          room: { type: "STRING", description: "Short room name, e.g. Living Room." },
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
                use: { type: "STRING", description: "e.g. Ceiling or Standout wall" },
              },
            },
          },
          reason: {
            type: "STRING",
            description: "1-2 short sentences (max 180 chars) on why primaryId fits.",
          },
          pairingWhy: {
            type: "STRING",
            description: "1 short sentence (max 160 chars) on how the pairing balances primaryId.",
          },
          painterTip: {
            type: "STRING",
            description: "1 short application tip (max 160 chars). Never guess tin counts.",
          },
        },
      },
    },
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader?.("Allow", "POST");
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

  const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
  if (rawMessages.length === 0) {
    return res.status(400).json({ error: "Missing chat messages" });
  }

  // Enforce per-day quota (2/day guest, 3/day signed-in account)
  const dayKey = getTodayKey();
  pruneStaleQuota(dayKey);
  const rawUserId = typeof body?.userId === "string" ? body.userId.trim() : "";
  const validUserId = /^[a-zA-Z0-9_-]{6,64}$/.test(rawUserId) ? rawUserId : "";
  const limit = validUserId ? ACCOUNT_DAILY_LIMIT : GUEST_DAILY_LIMIT;
  const quotaKey = `${dayKey}:${validUserId || getClientIp(req)}`;
  const memUsed = dailyUsageMap.get(quotaKey) || 0;
  const cookieUsed = parseCookieQuota(req.headers?.cookie, dayKey);
  const effectiveUsed = Math.max(memUsed, cookieUsed);

  if (effectiveUsed >= limit) {
    return res.status(429).json({
      error: "You've reached your daily Matchi AI limit.",
      code: "DAILY_LIMIT_REACHED",
      quota: { used: effectiveUsed, limit, remaining: 0 },
    });
  }

  const messages = trimChatMessages(rawMessages);
  const roomAnalysis =
    body?.roomAnalysis && typeof body.roomAnalysis === "object" ? body.roomAnalysis : null;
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

  const conversationId =
    typeof body?.conversationId === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(body.conversationId)
      ? body.conversationId
      : null;
  const trace = startTrace(req, { spanName: "room_chat", sessionId: conversationId });

  try {
    const models = getChatModelChain();
    let result = null;
    let lastError = null;

    for (const model of models) {
      if (upstreamController.signal.aborted) {
        const abortErr = new Error("Aborted");
        abortErr.name = "AbortError";
        throw abortErr;
      }
      const generation = trace.generation(model);
      try {
        result = await callGeminiChatWithModel(
          model,
          systemPrompt,
          messages,
          geminiKey,
          promptData.primaryEnumIds,
          promptData.pairingEnumIds,
          upstreamController.signal,
          generation
        );
        generation.end();
        break;
      } catch (err) {
        generation.end(err);
        if (err?.name === "AbortError" || upstreamController.signal.aborted) {
          throw err;
        }
        lastError = err;
        console.warn(`[/api/chat] Model ${model} failed:`, err?.message || err);
        logToPostHog(req, "warn", "chat model attempt failed", { model, error_name: err?.name });
      }
    }

    if (!result) {
      throw lastError || new Error("Gemini chat models failed.");
    }

    logToPostHog(req, "info", "chat reply generated", { turn_count: messages.length });
    await Promise.all([trace.flush(), flushLogs()]);

    const nextUsed = effectiveUsed + 1;
    dailyUsageMap.set(quotaKey, nextUsed);
    res.setHeader?.(
      "Set-Cookie",
      `${QUOTA_COOKIE_NAME}=${dayKey}.${nextUsed}; Path=/; Max-Age=86400; SameSite=Lax; HttpOnly`
    );

    return res.status(200).json({
      ...result,
      quota: {
        used: nextUsed,
        limit,
        remaining: Math.max(0, limit - nextUsed),
      },
    });
  } catch (err) {
    const aborted = err?.name === "AbortError" || upstreamController.signal.aborted;
    if (!aborted) {
      logToPostHog(req, "error", "chat request failed", { error_name: err?.name });
    }
    await Promise.all([trace.flush(), flushLogs()]);
    if (aborted) {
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

const MODEL_ATTEMPT_TIMEOUT_MS = 18000;

async function callGeminiChatWithModel(
  model,
  systemPrompt,
  messages,
  apiKey,
  primaryEnumIds,
  pairingEnumIds,
  signal,
  generation
) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  // Coalesce consecutive turns with the same role (e.g. after a retried message)
  // so Gemini always receives clean alternating user/model turns.
  const contents = [];
  for (const m of messages) {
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
    if (parts.length === 0) continue;
    const role = m.role === "model" ? "model" : "user";
    const prev = contents[contents.length - 1];
    if (prev && prev.role === role) {
      prev.parts.push(...parts);
    } else {
      contents.push({ role, parts });
    }
  }

  if (contents.length === 0) {
    throw new Error("Please include a message or room photo.");
  }

  const isLegacy2x = /gemini-2\./i.test(model);
  const generationConfig = {
    temperature: 0.25,
    maxOutputTokens: 900,
    responseMimeType: "application/json",
    responseSchema: buildChatResponseSchema(primaryEnumIds, pairingEnumIds),
  };

  if (isLegacy2x) {
    if (model.includes("2.5")) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 };
    }
  } else {
    generationConfig.thinkingConfig = { thinkingLevel: "low" };
  }

  const attemptController = new AbortController();
  let timedOut = false;
  const onParentAbort = () => attemptController.abort();
  if (signal?.aborted) {
    attemptController.abort();
  } else {
    signal?.addEventListener?.("abort", onParentAbort, { once: true });
  }
  const timer = setTimeout(() => {
    timedOut = true;
    attemptController.abort();
  }, MODEL_ATTEMPT_TIMEOUT_MS);

  const requestBody = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig,
  };

  let response;
  try {
    generation.request(requestBody);
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
      signal: attemptController.signal,
    });
  } catch (err) {
    if (timedOut && !signal?.aborted) {
      throw new Error(`Gemini model ${model} timed out after ${MODEL_ATTEMPT_TIMEOUT_MS / 1000}s.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener?.("abort", onParentAbort);
  }

  let data = null;
  if (typeof response.text === "function") {
    const rawBody = await response.text();
    try {
      data = rawBody ? JSON.parse(rawBody) : null;
    } catch {
      data = null;
    }
  } else if (typeof response.json === "function") {
    data = await response.json();
  }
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

  const parsed = parseOrRecoverChatPayload(rawText);
  if (!parsed) {
    throw new Error("Malformed JSON response from Gemini AI. Retrying...");
  }

  return {
    reply: String(parsed.reply || "Here is my paint recommendation for your space.").trim(),
    recommendation: normalizeChatRecommendation(parsed.recommendation, { messages }),
  };
}
