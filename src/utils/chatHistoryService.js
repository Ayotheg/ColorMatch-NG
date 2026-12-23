import { supabase, isSupabaseConfigured } from "../lib/supabase";

const STORAGE_PREFIX = "colormatch_ng_chat_history_v1:";
const MAX_STORED_MESSAGES = 24;
const MAX_INLINE_PREVIEW_CHARS = 180_000;

function getStorageKey(user) {
  return `${STORAGE_PREFIX}${user?.id || "guest"}`;
}

/**
 * Prepare messages for durable storage:
 * - Caps length to the latest 24 messages
 * - Drops raw base64 upload payload (`image.data`) so we don't blow localStorage/DB limits
 * - Preserves compact `previewUrl` thumbnails when under budget, or omits them on fallback
 */
export function serializeMessagesForStorage(messages = [], { includeImages = true } = {}) {
  if (!Array.isArray(messages)) return [];
  return messages.slice(-MAX_STORED_MESSAGES).map((m) => {
    const base = {
      id: String(m?.id || `msg-${Date.now()}`),
      role: m?.role === "model" ? "model" : "user",
      text: typeof m?.text === "string" ? m.text : "",
    };
    if (m?.recommendation && typeof m.recommendation === "object") {
      base.recommendation = m.recommendation;
    }
    if (
      includeImages &&
      m?.image?.previewUrl &&
      typeof m.image.previewUrl === "string" &&
      m.image.previewUrl.length <= MAX_INLINE_PREVIEW_CHARS
    ) {
      base.image = {
        previewUrl: m.image.previewUrl,
        ...(m.image.analysis ? { analysis: m.image.analysis } : {}),
      };
    } else if (m?.image?.analysis) {
      base.image = { analysis: m.image.analysis };
    }
    return base;
  });
}

export function loadLocalChatHistory(user) {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return { messages: [], savedIds: {}, updatedAt: 0 };
    }
    const raw = window.localStorage.getItem(getStorageKey(user));
    if (!raw) return { messages: [], savedIds: {}, updatedAt: 0 };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return { messages: [], savedIds: {}, updatedAt: 0 };
    }
    return {
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      savedIds:
        parsed.savedIds && typeof parsed.savedIds === "object"
          ? parsed.savedIds
          : {},
      updatedAt: Number(parsed.updatedAt) || 0,
    };
  } catch {
    return { messages: [], savedIds: {}, updatedAt: 0 };
  }
}

export function saveLocalChatHistory(user, { messages = [], savedIds = {} } = {}) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    const key = getStorageKey(user);
    if (!Array.isArray(messages) || messages.length === 0) {
      window.localStorage.removeItem(key);
      return;
    }
    const payload = {
      messages: serializeMessagesForStorage(messages, { includeImages: true }),
      savedIds: savedIds && typeof savedIds === "object" ? savedIds : {},
      updatedAt: Date.now(),
    };
    try {
      window.localStorage.setItem(key, JSON.stringify(payload));
    } catch {
      // Storage quota exceeded — retry without inline image thumbnails so all text & cards stay saved
      const compactPayload = {
        ...payload,
        messages: serializeMessagesForStorage(messages, { includeImages: false }),
      };
      window.localStorage.setItem(key, JSON.stringify(compactPayload));
    }
  } catch {
    /* ignore storage failures */
  }
}

export function clearLocalChatHistory(user) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.removeItem(getStorageKey(user));
  } catch {
    /* ignore */
  }
}

export async function fetchCloudChatHistory(user) {
  if (!user?.id || !isSupabaseConfigured || !supabase) return null;
  try {
    const { data, error } = await supabase
      .from("chat_history")
      .select("messages, saved_ids, updated_at")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error || !data) return null;
    return {
      messages: Array.isArray(data.messages) ? data.messages : [],
      savedIds:
        data.saved_ids && typeof data.saved_ids === "object"
          ? data.saved_ids
          : {},
      updatedAt: data.updated_at ? Date.parse(data.updated_at) || 0 : 0,
    };
  } catch {
    return null;
  }
}

export async function syncCloudChatHistory(user, { messages = [], savedIds = {} } = {}) {
  if (!user?.id || !isSupabaseConfigured || !supabase) return;
  try {
    const serialized = serializeMessagesForStorage(messages, { includeImages: false });
    await supabase.from("chat_history").upsert(
      {
        user_id: user.id,
        messages: serialized,
        saved_ids: savedIds && typeof savedIds === "object" ? savedIds : {},
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
  } catch {
    /* fail silently if table is not migrated yet */
  }
}

export async function clearCloudChatHistory(user) {
  if (!user?.id || !isSupabaseConfigured || !supabase) return;
  try {
    await supabase.from("chat_history").delete().eq("user_id", user.id);
  } catch {
    /* ignore */
  }
}
