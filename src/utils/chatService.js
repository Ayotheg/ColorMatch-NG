import { emulsionColors, texcoatColors } from "../data/colors";

const ALL_CATALOG_COLORS = [...emulsionColors, ...texcoatColors];

function formatCatalog(list) {
  return list.map((c) => `${c.name} (${c.code}, ${c.hex})`).join(", ");
}

export function buildChatSystemPrompt(brand = "Finecoat / Shield") {
  return `You are ColorMatch NG — Nigeria's warm, expert interior & architectural paint color consultant.
Users show you photos or live camera snapshots of their rooms (walls, floor tiles, curtains, furniture, natural lighting, exterior facades) or describe what they want.

RULES:
1. Speak warmly, clearly, and practically — notice real details in any photo (lighting brightness, floor tile shade, curtain colors, wood tones, wall texture, room size).
2. Always recommend REAL verified paint shades from the Nigerian paint catalog below (${brand} / Prestige standard codes). Never invent fake paint codes.
3. Whenever the user shares a room photo OR asks for a paint color recommendation or adjustment, ALWAYS populate the "recommendation" JSON object with:
   - room: detected room type (e.g. "Living Room", "Bedroom", "Kitchen", "Bathroom", "Office/ School", "Exterior")
   - paintType: best finish ("Emulsion", "Satin", "Texcoat", or "Gloss")
   - primary: { name, code, hex, use: "Main walls" }
   - pairings: array including Brilliant White (BW, #FFFFFF, Ceiling) plus 1 complementary Accent Wall / Trim / Gate shade from the catalog
   - reason: 1–2 concise sentences explaining why this exact palette fits their room photo & Nigerian lighting.
4. Keep "reply" concise (2–4 crisp sentences) and directly answer their question. If they ask a purely general question without needing a color pick yet, you may omit "recommendation".

INTERIOR / EMULSION / SATIN / GLOSS CATALOG:
${formatCatalog(emulsionColors)}

EXTERIOR / TEXCOAT CATALOG:
${formatCatalog(texcoatColors)}`;
}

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

function finalizeRecommendation(rec) {
  if (!rec?.primary?.name) return null;
  const primary = enrichColorWithCatalog({
    name: String(rec.primary.name).trim(),
    code: String(rec.primary.code || "—").trim(),
    hex: rec.primary.hex || "#88C0E0",
    use: rec.primary.use || "Main walls",
  });

  const pairings = (Array.isArray(rec.pairings) ? rec.pairings : [])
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
    room: rec.room || "Living Room",
    paintType: rec.paintType || "Satin",
    primary,
    pairings,
    reason:
      String(rec.reason || "").trim() ||
      `${primary.name} pairs cleanly with a Brilliant White ceiling to complement your room's light and surfaces.`,
  };
}

/**
 * Resize an uploaded File or Blob to a clean JPEG (max 1024px) so mobile photos
 * stay comfortably under Vercel's request size limit while preserving accurate room colors.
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
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        const base64 = dataUrl.split(",")[1];
        URL.revokeObjectURL(url);
        resolve({
          previewUrl: dataUrl,
          mimeType: "image/jpeg",
          data: base64,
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
 * Capture a crisp frame directly from a live HTMLVideoElement stream.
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
  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  return {
    previewUrl: dataUrl,
    mimeType: "image/jpeg",
    data: dataUrl.split(",")[1],
  };
}

/**
 * Send multimodal room chat messages to /api/chat (with local Vite dev fallback if 404).
 */
export async function sendRoomChat({ messages, brand, signal }) {
  const systemPrompt = buildChatSystemPrompt(brand);

  const wireMessages = messages.map((m) => ({
    role: m.role,
    text: m.text || "",
    ...(m.image ? { image: { mimeType: m.image.mimeType, data: m.image.data } } : {}),
  }));

  let endpointMissing = false;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemPrompt, messages: wireMessages }),
      signal,
    });

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");

    if (res.ok && isJson) {
      const data = await res.json();
      return {
        reply: data.reply || "Here is what I recommend for your space.",
        recommendation: finalizeRecommendation(data.recommendation),
      };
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
    if (err?.name === "AbortError" || signal?.aborted) {
      throw err;
    }
    if (!endpointMissing) {
      throw err;
    }
  }

  // Local Vite dev fallback (only reached if /api/chat returns 404 on plain `npm run dev`)
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (!geminiKey || geminiKey.includes("your_gemini_api_key")) {
    throw new Error(
      "No AI key configured. On Vercel, GEMINI_API_KEY powers /api/chat automatically. Locally, run `vercel dev` or add VITE_GEMINI_API_KEY to `.env`."
    );
  }

  const configuredModel = import.meta.env.VITE_GEMINI_MODEL?.trim();
  const model =
    !configuredModel || configuredModel === "gemini-2.5-flash"
      ? "gemini-3.5-flash-lite"
      : configuredModel;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(geminiKey)}`;

  const contents = wireMessages.map((m) => {
    const parts = [];
    if (m.image?.data && m.image?.mimeType) {
      parts.push({ inline_data: { mime_type: m.image.mimeType, data: m.image.data } });
    }
    if (m.text) parts.push({ text: m.text });
    return { role: m.role === "model" ? "model" : "user", parts };
  });

  const generationConfig = {
    maxOutputTokens: 2048,
    responseMimeType: "application/json",
    thinkingConfig: { thinkingLevel: "minimal" },
  };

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
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const rawText =
    parts
      .filter((p) => typeof p?.text === "string" && !p.thought)
      .map((p) => p.text)
      .join("")
      .trim() || "";

  let parsed = null;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    parsed = { reply: rawText };
  }

  return {
    reply: parsed?.reply || rawText || "Here is my paint recommendation for your room.",
    recommendation: finalizeRecommendation(parsed?.recommendation),
  };
}
