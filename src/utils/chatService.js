import {
  ALL_CATALOG_IDS,
  buildChatPromptData,
  classifyUndertone,
  normalizeChatRecommendation,
  oklabDeltaE,
  parseOrRecoverChatPayload,
  rgbToHex,
  rgbToLrv,
  sanitizeAiProse,
} from "./colorEngine.js";

/**
 * Sample downscaled 48x48 room image pixels to extract measured brightness (LRV)
 * and top dominant surface colors for color-science matching.
 */
export function extractRoomAnalysisFromCanvas(sourceCanvas) {
  try {
    if (!sourceCanvas || !sourceCanvas.width || !sourceCanvas.height) return null;
    const size = 48;
    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = size;
    sampleCanvas.height = size;
    const ctx = sampleCanvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(sourceCanvas, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    let lrvSum = 0;
    let totalCount = 0;
    const buckets = new Map();

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 128) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      lrvSum += rgbToLrv([r, g, b]);
      totalCount += 1;

      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      // Skip deeply crushed shadows and blown window highlights for surface hue clustering
      if (mx < 28 || mn > 246) continue;

      const qr = Math.min(255, Math.round(r / 24) * 24);
      const qg = Math.min(255, Math.round(g / 24) * 24);
      const qb = Math.min(255, Math.round(b / 24) * 24);
      const key = `${qr},${qg},${qb}`;
      const existing = buckets.get(key);
      if (existing) {
        existing.rSum += r;
        existing.gSum += g;
        existing.bSum += b;
        existing.count += 1;
      } else {
        buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
      }
    }

    if (totalCount === 0) return null;
    const avgLrv = Math.round((lrvSum / totalCount) * 10) / 10;
    const brightness = avgLrv < 28 ? "dim" : avgLrv > 58 ? "bright" : "balanced";

    const sorted = Array.from(buckets.values()).sort((x, y) => y.count - x.count);
    const merged = [];
    for (const c of sorted) {
      const rgb = [
        Math.round(c.rSum / c.count),
        Math.round(c.gSum / c.count),
        Math.round(c.bSum / c.count),
      ];
      const hex = rgbToHex(rgb);
      const match = merged.find((m) => oklabDeltaE(m.hex, hex) < 14);
      if (match) {
        const total = match.count + c.count;
        match.rgb = [
          Math.round((match.rgb[0] * match.count + rgb[0] * c.count) / total),
          Math.round((match.rgb[1] * match.count + rgb[1] * c.count) / total),
          Math.round((match.rgb[2] * match.count + rgb[2] * c.count) / total),
        ];
        match.hex = rgbToHex(match.rgb);
        match.count = total;
      } else {
        merged.push({ rgb, hex, count: c.count });
      }
    }

    const activeTotal = merged.reduce((s, m) => s + m.count, 0) || totalCount;
    const dominantColors = merged
      .filter((m) => (m.count / activeTotal) * 100 >= 5)
      .slice(0, 4)
      .map((m) => ({
        hex: m.hex,
        pct: Math.round((m.count / activeTotal) * 100),
        lrv: rgbToLrv(m.rgb),
        undertone: classifyUndertone(m.rgb),
      }));

    return { avgLrv, brightness, dominantColors };
  } catch {
    return null;
  }
}

export function buildChatSystemPrompt({ messages = [], roomAnalysis = null } = {}) {
  return buildChatPromptData({ messages, roomAnalysis }).systemPrompt;
}

/**
 * Resize an uploaded File or Blob to a clean JPEG (max 1024px) and extract
 * measured surface brightness & dominant colors for grounded shade selection.
 */
export function prepareRoomImage(fileOrBlob, maxDim = 1024, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(fileOrBlob);
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const analysis = extractRoomAnalysisFromCanvas(canvas);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        const base64 = dataUrl.split(",")[1];
        URL.revokeObjectURL(url);
        resolve({
          previewUrl: dataUrl,
          mimeType: "image/jpeg",
          data: base64,
          analysis,
        });
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image file."));
    };
    img.src = url;
  });
}

/**
 * Capture a crisp frame directly from a live HTMLVideoElement stream with room pixel analysis.
 */
export function captureVideoFrame(videoEl, maxDim = 1024, quality = 0.84) {
  if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) {
    throw new Error("Camera feed is not ready yet.");
  }
  let width = videoEl.videoWidth;
  let height = videoEl.videoHeight;
  if (width > maxDim || height > maxDim) {
    const ratio = Math.min(maxDim / width, maxDim / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(videoEl, 0, 0, width, height);
  const analysis = extractRoomAnalysisFromCanvas(canvas);
  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  return {
    previewUrl: dataUrl,
    mimeType: "image/jpeg",
    data: dataUrl.split(",")[1],
    analysis,
  };
}

function buildLocalChatSchema(primaryIds, pairingIds) {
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
          paintType: { type: "STRING", enum: ["Emulsion", "Satin", "Texcoat", "Gloss"] },
          primaryId: { type: "STRING", enum: primaryIds || ALL_CATALOG_IDS },
          preferredBrandVariant: { type: "STRING", enum: ["either", "Finecoat", "Prestige"] },
          pairings: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              required: ["id", "use"],
              properties: {
                id: { type: "STRING", enum: pairingIds || ALL_CATALOG_IDS },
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

/**
 * Keep only the last 8 messages and strip older inline images beyond the most recent photo turn
 * so follow-up messages don't re-bill old base64 room photos.
 */
function prepareWireMessages(messages = []) {
  const recent = (Array.isArray(messages) ? messages : []).slice(-8);
  let lastImgIdx = -1;
  for (let i = recent.length - 1; i >= 0; i--) {
    if (recent[i]?.image?.data && recent[i]?.image?.mimeType) {
      lastImgIdx = i;
      break;
    }
  }
  return recent.map((m, idx) => ({
    role: m.role,
    text: m.text || "",
    ...(idx === lastImgIdx && m.image?.data && m.image?.mimeType
      ? { image: { mimeType: m.image.mimeType, data: m.image.data } }
      : {}),
  }));
}

const TRANSIENT_STATUSES = new Set([502, 503, 504]);

function waitAbortable(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const abortErr = new Error("The request was aborted.");
      abortErr.name = "AbortError";
      reject(abortErr);
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      const abortErr = new Error("The request was aborted.");
      abortErr.name = "AbortError";
      reject(abortErr);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener?.("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener?.("abort", onAbort, { once: true });
  });
}

/**
 * Send multimodal room chat messages + measured roomAnalysis to /api/chat
 * (with 1 automatic silent retry on transient cold-start/gateway errors,
 * and local Vite dev fallback if /api/chat returns 404).
 */
export async function sendRoomChat({ messages, signal, userId = null, conversationId = null }) {
  const wireMessages = prepareWireMessages(messages);

  const roomAnalysis =
    [...messages].reverse().find((m) => m.image?.analysis)?.image?.analysis || null;

  const payload = JSON.stringify({
    messages: wireMessages,
    roomAnalysis,
    ...(userId ? { userId } : {}),
    ...(conversationId ? { conversationId } : {}),
  });

  let res = null;
  let lastNetworkErr = null;
  const maxAttempts = 2;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        signal,
      });
      lastNetworkErr = null;
    } catch (err) {
      if (err?.name === "AbortError" || signal?.aborted) throw err;
      lastNetworkErr = err;
      if (attempt + 1 < maxAttempts) {
        await waitAbortable(450, signal);
        continue;
      }
      throw err;
    }

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");

    if (res.ok && isJson) {
      const data = await res.json();
      const rawReply = typeof data.reply === "string" ? data.reply.trim() : "";
      const recovered =
        rawReply.startsWith("{") || /"reply"\s*:/.test(rawReply)
          ? parseOrRecoverChatPayload(rawReply)
          : null;
      const finalReply =
        recovered?.reply ||
        sanitizeAiProse(rawReply, { maxSentences: 3, maxChars: 340 }) ||
        "Here is what I recommend for your space.";
      const finalRec = data.recommendation || recovered?.recommendation || null;

      return {
        reply: finalReply,
        recommendation: normalizeChatRecommendation(finalRec, { messages: wireMessages }),
        quota: data.quota || null,
      };
    }

    if (res.status === 404) {
      break;
    }

    if (TRANSIENT_STATUSES.has(res.status) && attempt + 1 < maxAttempts) {
      await waitAbortable(450, signal);
      continue;
    }

    if (isJson) {
      const errBody = await res.json();
      const err = new Error(errBody?.error || `Server error (${res.status}). Please try again.`);
      if (errBody?.code) err.code = errBody.code;
      if (errBody?.quota) err.quota = errBody.quota;
      throw err;
    }
    throw new Error(`Server error (${res.status}). Please try again.`);
  }

  if (lastNetworkErr) throw lastNetworkErr;

  if (signal?.aborted) {
    const abortErr = new Error("The request was aborted.");
    abortErr.name = "AbortError";
    throw abortErr;
  }

  // Local Vite dev fallback (only reached if /api/chat returns 404 on plain `npm run dev`)
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (!geminiKey || geminiKey.includes("your_gemini_api_key")) {
    throw new Error(
      "No AI key configured. On Vercel, GEMINI_API_KEY powers /api/chat automatically. Locally, run `vercel dev` or add VITE_GEMINI_API_KEY to `.env`."
    );
  }

  const configuredModel = import.meta.env.VITE_GEMINI_MODEL?.trim();
  const primaryModel =
    !configuredModel || configuredModel === "gemini-2.5-flash"
      ? "gemini-3.5-flash-lite"
      : configuredModel;
  const models =
    primaryModel === "gemini-3.1-flash-lite"
      ? [primaryModel]
      : [primaryModel, "gemini-3.1-flash-lite"];

  const promptData = buildChatPromptData({ messages: wireMessages, roomAnalysis });
  const contents = [];
  for (const m of wireMessages) {
    const parts = [];
    if (m.image?.data && m.image?.mimeType) {
      parts.push({ inline_data: { mime_type: m.image.mimeType, data: m.image.data } });
    }
    if (m.text && String(m.text).trim()) {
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

  let lastErr = null;
  for (const model of models) {
    if (signal?.aborted) {
      const abortErr = new Error("The request was aborted.");
      abortErr.name = "AbortError";
      throw abortErr;
    }
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(geminiKey)}`;

      const isLegacy2x = /gemini-2\./i.test(model);
      const generationConfig = {
        temperature: 0.25,
        maxOutputTokens: 900,
        responseMimeType: "application/json",
        responseSchema: buildLocalChatSchema(promptData.primaryEnumIds, promptData.pairingEnumIds),
      };
      if (isLegacy2x) {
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
          system_instruction: { parts: [{ text: promptData.systemPrompt }] },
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

      const parsed = parseOrRecoverChatPayload(rawText);
      if (!parsed) {
        throw new Error("Malformed JSON response from Gemini AI. Retrying...");
      }

      return {
        reply: parsed.reply || "Here is my paint recommendation for your room.",
        recommendation: normalizeChatRecommendation(parsed.recommendation, { messages: wireMessages }),
        quota: null,
      };
    } catch (err) {
      if (err?.name === "AbortError" || signal?.aborted) throw err;
      lastErr = err;
    }
  }

  throw lastErr || new Error("Matchi AI could not respond right now. Please try again.");
}
