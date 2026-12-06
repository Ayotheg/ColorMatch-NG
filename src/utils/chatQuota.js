export const GUEST_DAILY_LIMIT = 2;
export const ACCOUNT_DAILY_LIMIT = 3;

const STORAGE_KEY = "colormatch_ng_ai_quota_v1";

export function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getBucketKey(user) {
  return `${getTodayKey()}:${user?.id || "guest"}`;
}

function readStore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(store) {
  try {
    const todayPrefix = `${getTodayKey()}:`;
    const pruned = {};
    for (const [k, v] of Object.entries(store || {})) {
      if (k.startsWith(todayPrefix)) pruned[k] = v;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pruned));
  } catch {
    /* ignore storage failures */
  }
}

export function getChatQuota(user) {
  const limit = user?.id ? ACCOUNT_DAILY_LIMIT : GUEST_DAILY_LIMIT;
  const dayKey = getTodayKey();
  const key = getBucketKey(user);
  const store = readStore();
  const used = Math.max(0, Number(store[key]) || 0);
  return {
    used,
    limit,
    remaining: Math.max(0, limit - used),
    dayKey,
  };
}

export function recordChatUse(user, serverQuota = null) {
  const current = getChatQuota(user);
  const serverUsed = Number(serverQuota?.used);
  const nextUsed = Number.isFinite(serverUsed)
    ? Math.max(current.used + 1, serverUsed)
    : current.used + 1;
  const store = readStore();
  store[getBucketKey(user)] = nextUsed;
  writeStore(store);
  return {
    used: nextUsed,
    limit: serverQuota?.limit || current.limit,
    remaining: Math.max(0, (serverQuota?.limit || current.limit) - nextUsed),
    dayKey: current.dayKey,
  };
}

export function syncChatQuotaFromServer(user, serverQuota = null) {
  const current = getChatQuota(user);
  if (!serverQuota || typeof serverQuota !== "object") return current;
  const serverUsed = Number(serverQuota.used);
  const limit = Number(serverQuota.limit) || current.limit;
  const nextUsed = Number.isFinite(serverUsed) ? Math.max(current.used, serverUsed) : current.used;
  const store = readStore();
  store[getBucketKey(user)] = nextUsed;
  writeStore(store);
  return {
    used: nextUsed,
    limit,
    remaining: Math.max(0, limit - nextUsed),
    dayKey: current.dayKey,
  };
}
