import posthog from "posthog-js";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

const LOCAL_STORAGE_KEY = "colormatch_ng_saved_matches_v1";

function readLocalMatches() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalMatches(matches) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(matches));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Normalize a saved match row into the shape used across Results & SavedPalettes.
 */
export function normalizeMatch(row) {
  return {
    id: row.id,
    room: row.room || "Living Room",
    exteriorType: row.exterior_type ?? row.exteriorType ?? "",
    who: row.who_for ?? row.who ?? "",
    paintType: row.paint_type ?? row.paintType ?? "Emulsion",
    colorInMind: row.color_in_mind ?? row.colorInMind ?? "",
    matching: row.matching_elements ?? row.matching ?? [],
    matchingColor: row.matching_color ?? row.matchingColor ?? "",
    concerns: row.concerns ?? [],
    primary: row.primary_color ?? row.primary,
    pairings: row.pairings ?? [],
    reason: row.reason ?? "",
    createdAt: row.created_at ?? row.createdAt ?? new Date().toISOString(),
    synced: Boolean(row.synced ?? row.user_id),
  };
}

/**
 * Fetch saved color matches for a signed-in Supabase user, or local guest matches.
 */
export async function fetchSavedMatches(user) {
  if (user && isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("color_matches")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[ColorMatch] Failed to fetch Supabase matches:", error);
      return readLocalMatches().map(normalizeMatch);
    }
    return (data || []).map((row) => normalizeMatch({ ...row, synced: true }));
  }

  return readLocalMatches().map(normalizeMatch);
}

/**
 * Persist a generated AI color match to Supabase (if signed in) or localStorage (guest).
 */
export async function saveColorMatch({ user, quizState, result, trigger = "manual" }) {
  const payload = {
    room: quizState.room || "Living Room",
    exterior_type: quizState.exteriorType || "",
    who_for: quizState.who || "",
    paint_type: quizState.paintType || "Emulsion",
    color_in_mind: quizState.colorInMind || quizState.colorDescription || "",
    matching_elements: Array.isArray(quizState.matching) ? quizState.matching : [],
    matching_color: quizState.matchingColor || "",
    concerns: Array.isArray(quizState.concerns) ? quizState.concerns : [],
    primary_color: result.primary,
    pairings: result.pairings || [],
    reason: result.reason || "",
  };

  const eventProperties = {
    paint_type: payload.paint_type,
    primary_color_code: result.primary?.code,
    pairing_count: payload.pairings.length,
    save_trigger: trigger,
  };

  if (user && isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("color_matches")
      .insert([{ ...payload, user_id: user.id }])
      .select()
      .single();

    if (!error && data) {
      posthog.capture("palette_saved", { ...eventProperties, storage: "account" });
      return normalizeMatch({ ...data, synced: true });
    }
    console.error("[ColorMatch] Supabase insert error, falling back locally:", error);
    posthog.logger.warn("account palette save failed, saving on device", {
      error_code: error?.code,
    });
  }

  // Local guest fallback
  const localRecord = normalizeMatch({
    ...payload,
    id: `local_${Date.now()}`,
    created_at: new Date().toISOString(),
    synced: false,
  });

  const existing = readLocalMatches();
  writeLocalMatches([localRecord, ...existing].slice(0, 30));
  posthog.capture("palette_saved", { ...eventProperties, storage: "device" });
  return localRecord;
}

/**
 * Sync any locally saved guest matches into Supabase after a user signs in.
 */
export async function syncLocalMatchesToSupabase(user) {
  if (!user || !isSupabaseConfigured || !supabase) return 0;
  const local = readLocalMatches();
  if (local.length === 0) return 0;

  const rows = local.map((m) => {
    const norm = normalizeMatch(m);
    return {
      user_id: user.id,
      room: norm.room,
      exterior_type: norm.exteriorType,
      who_for: norm.who,
      paint_type: norm.paintType,
      color_in_mind: norm.colorInMind,
      matching_elements: norm.matching,
      matching_color: norm.matchingColor,
      concerns: norm.concerns,
      primary_color: norm.primary,
      pairings: norm.pairings,
      reason: norm.reason,
      created_at: norm.createdAt,
    };
  });

  const { error } = await supabase.from("color_matches").insert(rows);
  if (!error) {
    writeLocalMatches([]);
    return rows.length;
  }
  return 0;
}

/**
 * Delete a saved match by ID.
 */
export async function deleteColorMatch({ user, matchId }) {
  if (user && isSupabaseConfigured && supabase && !String(matchId).startsWith("local_")) {
    const { error } = await supabase
      .from("color_matches")
      .delete()
      .eq("id", matchId)
      .eq("user_id", user.id);

    if (error) {
      console.error("[ColorMatch] Failed to delete match from Supabase:", error);
      throw error;
    }
    posthog.capture("palette_removed", { storage: "account" });
    return true;
  }

  const remaining = readLocalMatches().filter((m) => m.id !== matchId);
  writeLocalMatches(remaining);
  posthog.capture("palette_removed", { storage: "device" });
  return true;
}
