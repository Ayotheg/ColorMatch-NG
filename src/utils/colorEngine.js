// ============================================================
// colorEngine.js — Shared OKLab / LRV Color-Science &
// Catalog-Locking Engine (Browser + Node ESM compatible)
// ============================================================
import {
  emulsionColors,
  satinColors,
  glossColors,
  texcoatColors,
  ALL_CATALOG_COLORS,
  CATALOG_BY_ID,
  CORE_SATIN_IDS,
  PRIORITY_GLOSS_IDS,
} from "../data/colors.js";

export const ALL_CATALOG_IDS = ALL_CATALOG_COLORS.map((c) => c.id);

const SATIN_ID_SET = new Set(satinColors.map((c) => c.id));
const GLOSS_ID_SET = new Set(glossColors.map((c) => c.id));

const PRIORITY_GLOSS_SET = new Set(PRIORITY_GLOSS_IDS);
const CORE_SATIN_SET = new Set(CORE_SATIN_IDS);

const GLOSS_TRIM_USE = "Doors, Window Frames & Edges";

function isGlossFinish(paintType) {
  return String(paintType || "").toLowerCase() === "gloss";
}

/**
 * Single-colour decision shared by quiz, local engine, AI normalizer and chat.
 * Bathrooms/Toilets, Gloss and explicit "single" are always 1 colour; Bedrooms
 * default to 1 colour unless the user chose paired; Satin and Kitchen default
 * to 1 colour when the user did not choose a mode.
 */
export function shouldUseSingleColor(q = {}) {
  const paint = String(q?.paintType || "").toLowerCase();
  const room = q?.room || "";
  const mode = q?.colorCountMode ?? null;
  if (paint === "gloss") return true;
  if (room === "Bathroom") return true;
  if (room === "Bedroom" && mode !== "paired") return true;
  if (mode === "single") return true;
  if (mode == null && (paint === "satin" || room === "Kitchen")) return true;
  return false;
}

const CHAT_SINGLE_RE =
  /\b(one|1|single)\s+colou?r|just one|same colou?r|all walls the same|student|self[- ]?contain|bathroom|toilet|gloss\b/i;
const CHAT_PAIRED_RE = /two colou?rs?|2 colou?rs?|contrast/i;

export function detectChatSingleColorIntent(messages = []) {
  const userText = (Array.isArray(messages) ? messages : [])
    .filter((m) => m?.role === "user")
    .map((m) => String(m.text || ""))
    .join(" ");
  if (!userText) return false;
  if (CHAT_PAIRED_RE.test(userText)) return false;
  return CHAT_SINGLE_RE.test(userText);
}

// ─── COLOR MATH (sRGB <-> Linear <-> LRV <-> OKLab / OKLCH) ───────────────

export function sanitizeHex(val) {
  if (typeof val !== "string") return "";
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) return `#${trimmed.toUpperCase()}`;
  return "";
}

export function hexToRgb(hex = "#71B5B8") {
  const clean = sanitizeHex(hex).slice(1) || "71B5B8";
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function rgbToHex([r, g, b]) {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function srgbToLinear(c255) {
  const c = Math.max(0, Math.min(1, c255 / 255));
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function rgbToLrv([r, g, b]) {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  return Math.round((0.2126 * lr + 0.7152 * lg + 0.0722 * lb) * 1000) / 10;
}

export function isLightHex(hex = "#71B5B8") {
  const clean = sanitizeHex(hex);
  if (!clean) return false;
  return rgbToLrv(hexToRgb(clean)) >= 42;
}

export function rgbToOklab([r255, g255, b255]) {
  const r = srgbToLinear(r255);
  const g = srgbToLinear(g255);
  const b = srgbToLinear(b255);

  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  };
}

export function oklabToOklch(lab) {
  const C = Math.hypot(lab.a, lab.b);
  const h = ((Math.atan2(lab.b, lab.a) * 180) / Math.PI + 360) % 360;
  return { L: lab.L, C, h };
}

export function oklabDeltaE(hexA, hexB) {
  const a = rgbToOklab(hexToRgb(hexA));
  const b = rgbToOklab(hexToRgb(hexB));
  return Math.round(Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b) * 1000) / 10;
}

export function classifyUndertone(rgb) {
  const lab = rgbToOklab(rgb);
  const { L, C, h } = oklabToOklch(lab);

  if (C < 0.014) return "true neutral";
  if (C < 0.032) {
    if (h >= 45 && h < 115) return L > 0.78 ? "warm cream-neutral" : "warm taupe-neutral";
    if ((h >= 15 && h < 45) || h >= 335) return "soft warm-pink";
    if (h >= 195 && h < 275) return "cool slate-neutral";
    if (h >= 115 && h < 195) return "cool sage-neutral";
    return "soft mauve-neutral";
  }

  if (h >= 0 && h < 38) return L < 0.58 ? "warm red-terracotta" : "warm coral-rose";
  if (h >= 38 && h < 72) return C > 0.08 ? "warm terracotta-sand" : "warm beige-tan";
  if (h >= 72 && h < 108) return L > 0.72 ? "warm gold-yellow" : "warm ochre-olive";
  if (h >= 108 && h < 155) return h < 130 ? "earthy olive-green" : "fresh leaf-green";
  if (h >= 155 && h < 195) return "cool aqua-teal";
  if (h >= 195 && h < 268) return "cool blue";
  if (h >= 268 && h < 335) return "soft lilac-violet";
  return "dusty rose";
}

function getTempBucket(undertone = "") {
  const u = undertone.toLowerCase();
  if (u.includes("warm") || u.includes("olive") || u.includes("rose") || u.includes("terracotta") || u.includes("gold")) {
    return "warm";
  }
  if (u.includes("cool") || u.includes("aqua") || u.includes("blue") || u.includes("lilac") || u.includes("fresh")) {
    return "cool";
  }
  return "neutral";
}

// ─── CATALOG LOOKUP, HYDRATION & CROSS-BRAND BACKUP ────────────────────────

export function findCrossBrandAlternative(shade) {
  if (!shade || !Array.isArray(shade.brands) || shade.brands.length !== 1) {
    return null;
  }
  const missingBrand = shade.brands[0] === "Finecoat" ? "Prestige" : "Finecoat";
  const sameFinishPool = shade.finishes?.includes("Texcoat") ? texcoatColors : emulsionColors;
  const candidates = sameFinishPool.filter((c) => c.id !== shade.id && c.brands.includes(missingBrand));
  if (candidates.length === 0) return null;

  let best = candidates[0];
  let bestDelta = oklabDeltaE(shade.hex, best.hex);
  for (let i = 1; i < candidates.length; i++) {
    const d = oklabDeltaE(shade.hex, candidates[i].hex);
    if (d < bestDelta) {
      bestDelta = d;
      best = candidates[i];
    }
  }

  return {
    id: best.id,
    name: best.name,
    code: best.code,
    hex: best.hex,
    brand: missingBrand,
    deltaE: bestDelta,
  };
}

export function hydrateShade(
  shadeOrId,
  { use = "Main walls", preferredBrandVariant = "either" } = {}
) {
  const shade = typeof shadeOrId === "string" ? CATALOG_BY_ID[shadeOrId] : shadeOrId;
  if (!shade) return null;

  const variant =
    preferredBrandVariant === "Prestige" || preferredBrandVariant === "Finecoat"
      ? preferredBrandVariant
      : "either";

  let hex = shade.hex;
  if (variant === "Prestige" && shade.prestigeHex) {
    hex = shade.prestigeHex;
  } else if (variant === "Finecoat" && shade.finecoatHex) {
    hex = shade.finecoatHex;
  }

  let brandLabel = "Finecoat & Prestige";
  if (variant === "Prestige" && shade.prestigeHex && shade.finecoatHex) {
    brandLabel = "Prestige (Deeper tone)";
  } else if (variant === "Finecoat" && shade.prestigeHex && shade.finecoatHex) {
    brandLabel = "Finecoat";
  } else if (shade.brands.length === 1) {
    brandLabel = `${shade.brands[0]} Only`;
  }

  const brandAlternative = findCrossBrandAlternative(shade);
  const noteParts = [];
  if (shade.shopNote) noteParts.push(shade.shopNote);
  if (brandAlternative) {
    noteParts.push(
      `Closest ${brandAlternative.brand} shop backup: ${brandAlternative.name} (${brandAlternative.code}).`
    );
  }

  return {
    id: shade.id,
    name: shade.name,
    code: shade.code,
    finecoatCode: shade.finecoatCode,
    prestigeCode: shade.prestigeCode,
    hex: hex.toUpperCase(),
    use: use || "Main walls",
    lrv: variant === "either" ? shade.lrv : rgbToLrv(hexToRgb(hex)),
    undertone: shade.undertone,
    brands: shade.brands,
    brandLabel,
    preferredBrandVariant: variant,
    shopNote: noteParts.join(" ") || "",
    brandAlternative,
  };
}

export function resolveCatalogShade(
  rawObj,
  { finish = "interior", use = "Main walls", preferredBrandVariant = "either" } = {}
) {
  const pool = finish === "texcoat" ? texcoatColors : emulsionColors;

  // 1. Exact ID lookup
  if (rawObj?.id && CATALOG_BY_ID[rawObj.id]) {
    return hydrateShade(CATALOG_BY_ID[rawObj.id], {
      use: rawObj.use || use,
      preferredBrandVariant: rawObj.preferredBrandVariant || preferredBrandVariant,
    });
  }

  const rawCode = String(rawObj?.code || "").trim().toLowerCase();
  const rawName = String(rawObj?.name || "").trim().toLowerCase();
  const rawHex = sanitizeHex(rawObj?.hex);

  // 2. Exact code match in target pool then full catalog
  let matched =
    (rawCode &&
      (pool.find(
        (c) =>
          c.code.toLowerCase() === rawCode ||
          c.finecoatCode?.toLowerCase() === rawCode ||
          c.prestigeCode?.toLowerCase() === rawCode
      ) ||
        ALL_CATALOG_COLORS.find(
          (c) =>
            c.code.toLowerCase() === rawCode ||
            c.finecoatCode?.toLowerCase() === rawCode ||
            c.prestigeCode?.toLowerCase() === rawCode
        ))) ||
    null;

  // 3. Exact name match (ignore spaces/hyphens slightly for Off White / Off-White)
  if (!matched && rawName) {
    const cleanName = rawName.replace(/[-_]/g, " ").replace(/\s+/g, " ");
    matched =
      pool.find(
        (c) => c.name.toLowerCase().replace(/[-_]/g, " ") === cleanName
      ) ||
      ALL_CATALOG_COLORS.find(
        (c) => c.name.toLowerCase().replace(/[-_]/g, " ") === cleanName
      ) ||
      null;
  }

  // 4. Nearest perceptual OKLab ΔE snap inside pool
  if (!matched && rawHex) {
    let best = pool[0];
    let bestD = oklabDeltaE(rawHex, best.hex);
    for (let i = 1; i < pool.length; i++) {
      const d = oklabDeltaE(rawHex, pool[i].hex);
      if (d < bestD) {
        bestD = d;
        best = pool[i];
      }
    }
    matched = best;
  }

  // 5. Safe deterministic default
  if (!matched) {
    matched = finish === "texcoat" ? CATALOG_BY_ID["tex-17-01"] : CATALOG_BY_ID["int-3033"];
  }

  return hydrateShade(matched, {
    use: rawObj?.use || use,
    preferredBrandVariant: rawObj?.preferredBrandVariant || preferredBrandVariant,
  });
}

// ─── PAIRING SCIENCE & PLAIN-ENGLISH HOMEOWNER GUIDES ──────────────────────

export function getBrightnessLabel(lrv = 50) {
  const val = Number(lrv);
  const safeLrv = Number.isFinite(val) ? val : 50;
  if (safeLrv >= 74) {
    return {
      tag: "Bright & Airy",
      hint: "Reflects daylight strongly — helps smaller or dim rooms feel open.",
    };
  }
  if (safeLrv >= 50) {
    return {
      tag: "Light & Balanced",
      hint: "Bright and welcoming without feeling harsh or stark.",
    };
  }
  if (safeLrv >= 28) {
    return {
      tag: "Soft Mid-Tone",
      hint: "Adds cozy warmth and hides everyday dust or scuffs well.",
    };
  }
  if (safeLrv >= 14) {
    return {
      tag: "Rich & Deep",
      hint: "Strong personality — looks best balanced with lighter walls or white ceilings.",
    };
  }
  return {
    tag: "Bold Dark Tone",
    hint: "High-drama depth — best used on 1 standout wall, lower bands, or gates.",
  };
}

export function scorePairingHarmony(
  primaryShade,
  candidateShade,
  { isExterior = false, style = "balanced" } = {}
) {
  if (!primaryShade || !candidateShade) return -999;
  if (candidateShade.id === primaryShade.id) return -999;
  if (candidateShade.id === "int-bw") return -999;
  if (!isExterior && candidateShade.id === "int-bb" && style !== "bold") return -999;

  const primaryHex = sanitizeHex(primaryShade.hex) || "#71B5B8";
  const candidateHex = sanitizeHex(candidateShade.hex) || "#EAD8A4";
  const pLrv = Number.isFinite(Number(primaryShade.lrv))
    ? Number(primaryShade.lrv)
    : rgbToLrv(hexToRgb(primaryHex));
  const cLrv = Number.isFinite(Number(candidateShade.lrv))
    ? Number(candidateShade.lrv)
    : rgbToLrv(hexToRgb(candidateHex));

  const dE = oklabDeltaE(primaryHex, candidateHex);
  const lrvGap = Math.abs(pLrv - cLrv);

  const pLch = oklabToOklch(rgbToOklab(hexToRgb(primaryHex)));
  const cLch = oklabToOklch(rgbToOklab(hexToRgb(candidateHex)));
  const C = cLch.C;
  let hueDiff = Math.abs(pLch.h - cLch.h);
  if (hueDiff > 180) hueDiff = 360 - hueDiff;

  const pTemp = getTempBucket(primaryShade.undertone || classifyUndertone(hexToRgb(primaryHex)));
  const cTemp = getTempBucket(candidateShade.undertone || classifyUndertone(hexToRgb(candidateHex)));

  let score = 0;

  // Heavy penalty on muddy near-identical tones so two similar shades never fight awkwardly
  if (dE < 12 || lrvGap < 12) {
    score -= 45;
  }

  // Directional lightness contrast
  if (pLrv >= 55) {
    if (cLrv <= pLrv - 16) {
      score += 22;
      if (cLrv >= 10 && cLrv <= 48) score += 10;
    }
  } else if (pLrv < 45) {
    if (cLrv >= 58) score += 30;
    if (cLrv < 28) score -= 30;
  }

  // Style preference scoring
  if (style === "safe") {
    if (cTemp === pTemp || cTemp === "neutral" || pTemp === "neutral") score += 24;
    else score -= 6;
    if (C <= 0.11) score += 16;
    if (lrvGap >= 16 && lrvGap <= 52) score += 22;
    if (C > 0.15) score -= 18;
  } else if (style === "bold") {
    if (lrvGap >= 28 && dE >= 22) score += 28;
    if (C >= 0.06 && C <= 0.19) score += 18;
    if (hueDiff >= 65 && hueDiff <= 170) score += 18;
  } else {
    if (lrvGap >= 20 && lrvGap <= 62) score += 24;
    if (dE >= 15 && dE <= 48) score += 20;
    if (cTemp === pTemp || cTemp === "neutral" || pTemp === "neutral") score += 18;
    else if (hueDiff >= 50) score += 8;
  }

  // Exterior Nigerian facade practicality
  if (isExterior) {
    if (pLrv >= 50 && cLrv >= 10 && cLrv <= 44) score += 16;
    if (pLrv < 50 && (cLrv >= 58 || ["tex-17-01", "tex-17-00", "tex-17-04"].includes(candidateShade.id))) {
      score += 18;
    }
    if (candidateShade.tags?.includes("popular")) score += 4;
  } else if (style !== "bold" && candidateShade.tags?.includes("popular")) {
    score += 3;
  }

  return score;
}

export function describePairingRelationship(
  primaryShade,
  pairingShade,
  { isExterior = false } = {}
) {
  if (!primaryShade || !pairingShade) {
    return {
      harmonyTag: "Balanced Contrast",
      harmonyExplanation: "Chosen to give clean visual separation from the main walls.",
    };
  }

  const primaryHex = sanitizeHex(primaryShade.hex) || "#71B5B8";
  const pairingHex = sanitizeHex(pairingShade.hex) || "#EAD8A4";
  const pLrv = Number.isFinite(Number(primaryShade.lrv))
    ? Number(primaryShade.lrv)
    : rgbToLrv(hexToRgb(primaryHex));
  const sLrv = Number.isFinite(Number(pairingShade.lrv))
    ? Number(pairingShade.lrv)
    : rgbToLrv(hexToRgb(pairingHex));

  const pTemp = getTempBucket(primaryShade.undertone || classifyUndertone(hexToRgb(primaryHex)));
  const cTemp = getTempBucket(pairingShade.undertone || classifyUndertone(hexToRgb(pairingHex)));
  const surfaceText = isExterior ? "lower bands and pillars" : "1 standout wall";

  if (pLrv >= 55 && sLrv <= pLrv - 16) {
    return {
      harmonyTag: "Deep-on-Light Contrast",
      harmonyExplanation: `${pairingShade.name} adds crisp depth against light ${primaryShade.name} main walls, making ${surfaceText} pop without darkening the whole space.`,
    };
  }
  if (pLrv < 50 && sLrv >= 55) {
    return {
      harmonyTag: "Light-on-Deep Balance",
      harmonyExplanation: `Light ${pairingShade.name} lifts deeper ${primaryShade.name} surfaces and reflects daylight so the space stays balanced and open.`,
    };
  }
  if (pTemp === cTemp || cTemp === "neutral" || pTemp === "neutral") {
    const tempWord = cTemp === "neutral" ? (pTemp === "neutral" ? "balanced" : pTemp) : cTemp;
    return {
      harmonyTag: "Soft Tonal Harmony",
      harmonyExplanation: `Both ${primaryShade.name} and ${pairingShade.name} share calm ${tempWord} undertones with clean light-to-dark separation for a natural, cozy look.`,
    };
  }
  return {
    harmonyTag: "Warm & Cool Balance",
    harmonyExplanation: `Pairing ${primaryShade.name} (${pTemp}) with ${pairingShade.name} (${cTemp}) keeps the palette lively so neither warm nor cool tones take over.`,
  };
}

export function getRecommendedPairings(
  primaryShade,
  { isExterior = false, style = "balanced", excludeIds = [], limit = 3 } = {}
) {
  if (!primaryShade) return [];
  const excluded = new Set([primaryShade.id, "int-bw", ...(excludeIds || [])]);
  const pool = (isExterior ? texcoatColors : emulsionColors).filter(
    (c) => !excluded.has(c.id)
  );

  const scored = pool
    .map((candidate) => ({
      shade: candidate,
      score: scorePairingHarmony(primaryShade, candidate, { isExterior, style }),
    }))
    .sort((a, b) => b.score - a.score || a.shade.id.localeCompare(b.shade.id));

  return scored.slice(0, limit).map(({ shade, score }) => {
    const hydrated = hydrateShade(shade, {
      use: isExterior ? "Trim / Lower Band" : "Standout wall",
    });
    const rel = describePairingRelationship(primaryShade, hydrated, { isExterior });
    return {
      ...hydrated,
      ...rel,
      pairingScore: score,
    };
  });
}

export function getRoomRoleGuide({
  roomName = "Living Room",
  paintType = "Emulsion",
  isExterior: forceExterior,
  primary,
  nonCeilingPairings = [],
  showCeiling,
  singleColor = false,
} = {}) {
  const exterior =
    typeof forceExterior === "boolean"
      ? forceExterior
      : paintType === "Texcoat" || roomName === "Exterior";
  const resolvedShowCeiling =
    typeof showCeiling === "boolean" ? showCeiling : !exterior && !isGlossFinish(paintType);
  const isGloss = !exterior && String(paintType || "").toLowerCase() === "gloss";
  const roomLower = String(roomName || "").toLowerCase();

  const mainRole = isGloss
    ? {
        label: "Doors, Window Frames, Gates & Edges",
        shortLabel: "Doors & Edges",
        proportion: "100% Trim",
        placement:
          "Use on wooden/metal doors, window frames, burglar-proof, gates, railings and skirting only — never full walls.",
      }
    : exterior && singleColor
    ? {
        label: "Whole Building (One Color)",
        shortLabel: "Whole Facade",
        proportion: "~100%",
        placement: "Use this one Texcoat shade on the main walls and compound fence.",
      }
    : singleColor
    ? {
        label: "All Walls (One Color)",
        shortLabel: "All Walls",
        proportion: "~80%",
        placement: "Paint every wall in this one color for a clean, neat finish.",
      }
    : exterior
    ? {
        label: "Main Facade Walls",
        shortLabel: "Main Facade",
        proportion: "~70%",
        placement: "Covers the main upper exterior and compound walls.",
      }
    : {
        label: "Main Walls (3 Walls)",
        shortLabel: "3 Main Walls",
        proportion: "~70%",
        placement: "Paint 3 of your 4 walls with this color — it sets the overall feel of the room.",
      };

  const ceilingRole = resolvedShowCeiling
    ? {
        label: "Ceiling (Standard White)",
        shortLabel: "Ceiling · BW",
        proportion: "~20%",
        placement:
          "Nigerian standard ceiling color — reflects light down and makes the room feel taller.",
      }
    : null;

  const pairingRoles = (nonCeilingPairings || []).map((p, idx) => {
    const u = String(p?.use || "").toLowerCase();
    const rel = describePairingRelationship(primary, p, { isExterior: exterior });

    let role;
    if (exterior) {
      if (/gate|fence/.test(u)) {
        role = {
          label: "Gate & Fence Trim",
          shortLabel: "Gate / Fence",
          proportion: "~15–30%",
          placement: "Weather-tough contrast for metal gates, security doors, or perimeter rails.",
        };
      } else if (/border|pillar|window|arch|trim/.test(u) || idx > 0) {
        role = {
          label: idx === 0 ? "Lower Band & Pillars" : "Pillars & Window Borders",
          shortLabel: idx === 0 ? "Lower Band" : "Pillars / Borders",
          proportion: idx === 0 ? "~25%" : "~15%",
          placement:
            idx === 0
              ? "Paint the bottom 1–1.2m wall band and pillars to hide rain splash and compound dust."
              : "Frames pillars, arches, and window edges for crisp curb appeal.",
        };
      } else {
        role = {
          label: "Lower Band & Pillars",
          shortLabel: "Lower Band",
          proportion: "~30%",
          placement: "Paint the bottom 1–1.2m wall band and pillars to hide rain splash and compound dust.",
        };
      }
    } else if (isGloss) {
      if (idx === 0) {
        role = {
          label: "Lower Half Wall",
          shortLabel: "Lower Half",
          proportion: "~35%",
          placement: "Paint from floor to waist height so shoe marks and handprints wipe clean.",
        };
      } else {
        role = {
          label: "Doors & Window Trim",
          shortLabel: "Doors & Trim",
          proportion: "~10%",
          placement: "Protective wipe-clean gloss finish for wooden doors, skirting, and window frames.",
        };
      }
    } else if (idx === 0) {
      if (/bed/.test(roomLower)) {
        role = {
          label: "1 Standout Wall (Behind the Bed)",
          shortLabel: "Headboard Wall",
          proportion: "~10%",
          placement: "Paint ONLY the wall behind your bed headboard for a calm, hotel-style look.",
        };
      } else if (/kitchen/.test(roomLower)) {
        role = {
          label: "Feature Wall or Door Trim",
          shortLabel: "Feature / Trim",
          proportion: "~10%",
          placement: "Use on doors, window frames, or one short dining-side wall away from cooking splash.",
        };
      } else if (/bath/.test(roomLower)) {
        role = {
          label: "Vanity Wall or Trim",
          shortLabel: "Vanity / Trim",
          proportion: "~10%",
          placement: "Use on the mirror/vanity wall or door frames while keeping other walls bright.",
        };
      } else if (/office|school/.test(roomLower)) {
        role = {
          label: "1 Focus Wall (Behind Desk / Board)",
          shortLabel: "1 Focus Wall",
          proportion: "~10%",
          placement: "Paint just one wall behind the desk or display area so the room stays bright and focused.",
        };
      } else {
        role = {
          label: "1 Standout Wall (TV / Sofa Wall)",
          shortLabel: "1 Standout Wall",
          proportion: "~10%",
          placement: "Paint ONLY 1 wall (behind your TV or main sofa) so the room pops without feeling crowded.",
        };
      }
    } else {
      role = {
        label: /trim|door|frame/.test(u) ? "Doors & Window Trim" : "Secondary Contrast Detail",
        shortLabel: "Doors / Detail",
        proportion: "~5%",
        placement: "Use sparingly on window frames, doors, or recessed wall niches to tie the room together.",
      };
    }

    return {
      ...role,
      harmonyTag: p?.harmonyTag || rel.harmonyTag,
      harmonyExplanation: p?.harmonyExplanation || rel.harmonyExplanation,
    };
  });

  return {
    isExterior: exterior,
    mainRole,
    ceilingRole,
    pairingRoles,
  };
}

// Only flags phrases that guess HOW MANY tins/buckets/litres are needed.
// Stating which container sizes exist ("sold in 4L tins") is allowed.
const HAS_PAINT_QUANTITY_RE =
  /\b(?:need|needs|needed|buy|get|require|requires|order)\s+(?:about\s+|around\s+|roughly\s+|approximately\s+|at least\s+)?(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|a couple of|a few)\s*(?:x\s*)?(?:\d+\s*)?(?:l|ltr|litres?|liters?|gallons?|buckets?|drums?|tins?|cans?)\b|\b\d+\s*(?:buckets?|drums?|tins?|gallons?|litres?|liters?|ltrs?)\b|\b\d+\s*x\s*\d*\s*(?:l|ltr|litres?|tins?|buckets?)\b/i;

export function getPainterTip({
  paintType = "Emulsion",
  isExterior: forceExterior,
} = {}) {
  const exterior = typeof forceExterior === "boolean" ? forceExterior : paintType === "Texcoat";

  if (exterior) {
    return "Scrub off loose dust or green algae and apply Texcoat on clean, dry, primed walls with a textured roller. Let your painter measure the building walls before buying paint quantities, and test a small patch in daylight first.";
  }
  if (String(paintType || "").toLowerCase() === "gloss") {
    return "Gloss is sold in 4L tins in most Nigerian paint shops (20L is special order). Sand and prime wood/metal first; your painter will confirm how many tins you need.";
  }
  if (String(paintType || "").toLowerCase() === "satin") {
    return "Satin comes in 4L and 20L. Most homes use one Satin color on all walls with a BW emulsion ceiling. Always test a small sample patch in natural daylight.";
  }
  const finishNote = "smooth Emulsion";
  return `Always paint Brilliant White (BW) ceilings in flat Emulsion so spotlights never show roller shine, and use ${finishNote} on the walls. Let your painter measure your room before buying paint quantities, and always test a small sample patch in natural daylight.`;
}

function resolveSafePainterTip(rawTip, opts) {
  const trimmed = String(rawTip || "").trim();
  if (!trimmed || HAS_PAINT_QUANTITY_RE.test(trimmed)) {
    return getPainterTip(opts);
  }
  return trimmed;
}

// ─── DETERMINISTIC CANDIDATE SCORING (QUIZ & CHAT) ─────────────────────────

function scoreElementHarmony(candidate, targetHex) {
  if (!targetHex) return 0;
  const dE = oklabDeltaE(candidate.hex, targetHex);
  const candTemp = getTempBucket(candidate.undertone);
  const targetTemp = getTempBucket(classifyUndertone(hexToRgb(targetHex)));

  let score = 0;
  // Penalize muddy near-identical wall + floor/curtain tone unless light neutral
  if (dE < 7 && candidate.lrv < 70) {
    score -= 12;
  } else if (dE >= 11 && dE <= 36) {
    score += 22;
  } else if (dE > 36 && candidate.lrv >= 60) {
    score += 10;
  }

  if (candTemp === "neutral") {
    score += 10;
  } else if (candTemp === targetTemp) {
    score += 14;
  } else if (targetTemp === "warm" && candTemp === "cool" && candidate.lrv < 45) {
    score -= 6;
  }

  return score;
}

export function rankQuizCandidates(quizState = {}) {
  const {
    room = "Living Room",
    exteriorType = "",
    who = "",
    colorInMind = "",
    colorDescription = "",
    hasColorInMind = false,
    matching = [],
    matchingColor = "",
    paintType = "Emulsion",
    concerns = [],
  } = quizState;

  const paintLower = String(paintType || "emulsion").toLowerCase();
  const isGloss = paintLower === "gloss";
  const isExterior = paintLower === "texcoat" || (room === "Exterior" && !isGloss);
  const pool = isExterior
    ? texcoatColors
    : isGloss
    ? glossColors
    : paintLower === "satin"
    ? satinColors
    : emulsionColors;
  const finishLabel = isExterior ? "Texcoat" : isGloss ? "Gloss" : paintType || "Emulsion";

  const validMatchingHex =
    Array.isArray(matching) &&
    matching.some((m) => m && m !== "Nothing") &&
    sanitizeHex(matchingColor);

  const prefKeyword =
    hasColorInMind === "describe"
      ? String(colorDescription || "").toLowerCase()
      : hasColorInMind === true && colorInMind
      ? String(colorInMind).toLowerCase()
      : "";

  const wantsPurple = /purple|violet|plum|lavender|lilac|mauve/i.test(prefKeyword);
  const explicitMatch =
    hasColorInMind === true && colorInMind
      ? ALL_CATALOG_COLORS.find(
          (c) =>
            c.name.toLowerCase() === colorInMind.toLowerCase() ||
            c.code.toLowerCase() === colorInMind.toLowerCase() ||
            c.finecoatCode?.toLowerCase() === colorInMind.toLowerCase() ||
            c.prestigeCode?.toLowerCase() === colorInMind.toLowerCase()
        )
      : null;

  const lowLight =
    concerns?.some((c) => /little light|dark|dim|small window/i.test(c)) ||
    /little light|dark|dim/i.test(prefKeyword);
  // Kids / traffic, rough walls & hairline cracks, damp & grease → forgiving mid-tones that wipe clean
  const kidsConcern =
    concerns?.some((c) => /kid|stain|clean|wipe|traffic|handprint|rough|crack|damp|grease|steam/i.test(c)) ||
    /kids|children/i.test(who);
  const warmConcern =
    concerns?.some((c) => /warm|cosy|cozy/i.test(c)) || /warm|cosy|cozy|luxury|earthy|terracotta/i.test(prefKeyword);
  const calmConcern =
    concerns?.some((c) => /calm|sleep|elderly|glare|strong sun/i.test(c)) || /elderly|calm/i.test(who);
  const coolCue = /cool|fresh|airy|coastal|breezy|calm|ocean|mint/i.test(prefKeyword);
  const brightMoodCue = /light|bright|airy|white|cream|open/i.test(prefKeyword);
  const deepMoodCue = /dark|moody|deep|bold|dramatic|rich/i.test(prefKeyword);
  const budgetConcern = concerns?.some((c) => /budget/i.test(c));
  const guestsConcern =
    concerns?.some((c) => /guest|entertain/i.test(c)) || /guests|adults/i.test(who);
  const rainSunConcern = concerns?.some((c) => /sun|rain|fade|dust|algae|humid|steam/i.test(c));
  const dampConcern = concerns?.some((c) => /damp|steam|grease/i.test(c));

  const words = prefKeyword.split(/[\s,]+/).filter((w) => w.length > 2);

  const scored = pool.map((shade) => {
    let score = 0;
    const { C } = oklabToOklch(rgbToOklab(hexToRgb(shade.hex)));
    const temp = getTempBucket(shade.undertone);

    // 1. Explicit chart choice or neighbor
    if (explicitMatch) {
      if (shade.id === explicitMatch.id || shade.name.toLowerCase() === explicitMatch.name.toLowerCase()) {
        score += 110;
      } else {
        const dE = oklabDeltaE(shade.hex, explicitMatch.hex);
        if (dE < 24) score += Math.round(35 * (1 - dE / 24));
      }
    }

    // 2. Keyword & description affinity
    if (words.length > 0) {
      if (words.some((w) => shade.name.toLowerCase().includes(w))) score += 40;
      if (words.some((w) => shade.family.toLowerCase().includes(w))) score += 28;
      if (words.some((w) => shade.undertone.toLowerCase().includes(w))) score += 22;
      if (words.some((w) => shade.tags?.some((t) => t.toLowerCase().includes(w)))) score += 20;
    }
    if (wantsPurple && shade.id === "int-8090") score += 45;

    // 3. Finish appropriateness
    if (!isExterior) {
      if (paintLower === "satin" && SATIN_ID_SET.has(shade.id)) score += 10;
      if (isGloss && GLOSS_ID_SET.has(shade.id)) score += 10;
      if (isGloss && PRIORITY_GLOSS_SET.has(shade.id)) score += 40;
      if (paintLower === "satin" && CORE_SATIN_SET.has(shade.id)) score += 12;
    }

    // 4. Room & Lighting & Occupants
    if (lowLight || brightMoodCue) {
      if (shade.lrv >= 55) score += 28;
      else if (shade.lrv >= 38) score += 14;
      else if (shade.lrv < 20) score -= 24;
    }
    if (deepMoodCue) {
      if (shade.lrv <= 28) score += 24;
      else if (shade.lrv >= 75) score -= 12;
    }
    if (kidsConcern) {
      if (shade.lrv >= 18 && shade.lrv <= 68) score += 16;
      if (shade.lrv > 82) score -= 16; // pure Brilliant White shows handprints fast
      if (SATIN_ID_SET.has(shade.id)) score += 8;
    }
    if (warmConcern) {
      if (temp === "warm") score += 18;
      else if (temp === "cool") score -= 8;
    }
    if (coolCue) {
      if (temp === "cool") score += 18;
    }
    if (calmConcern) {
      if (C < 0.085 && shade.lrv >= 32 && shade.lrv <= 86) score += 18;
      if (C > 0.14) score -= 18;
    }
    if (dampConcern && SATIN_ID_SET.has(shade.id)) score += 6;
    if (budgetConcern && shade.tags?.some((t) => t === "popular" || t === "classic")) {
      score += 12;
    }
    if (guestsConcern && ((shade.lrv >= 35 && shade.lrv <= 85) || shade.family === "beige" || shade.family === "cream")) {
      score += 8;
    }
    if (isExterior && rainSunConcern) {
      // Mid/earthy exterior shades resist Nigerian dust & algae far better than bright white
      if (shade.lrv >= 14 && shade.lrv <= 62) score += 14;
      if (/gate|fence/i.test(exteriorType) && shade.lrv <= 26) score += 14;
    }

    // 5. Room role baselines
    const roomSlug = room.toLowerCase().replace(/[^a-z]+/g, "-");
    if (roomSlug.includes("bedroom") && shade.lrv >= 28 && shade.lrv <= 86 && C < 0.12) score += 8;
    if (roomSlug.includes("living") && (shade.lrv >= 34 || shade.family === "beige" || shade.family === "cream")) score += 8;
    if (roomSlug.includes("kitchen") && shade.lrv >= 42 && C < 0.12) score += 10;
    if (roomSlug.includes("bathroom") && (temp === "cool" || temp === "neutral") && shade.lrv >= 35) score += 12;
    if (roomSlug.includes("office") && (shade.family === "white" || shade.family === "grey" || GLOSS_ID_SET.has(shade.id))) score += 8;

    // 6. Existing element harmony
    if (validMatchingHex) {
      score += scoreElementHarmony(shade, validMatchingHex);
    }

    // Never default to pure Brilliant Black or Brilliant White for primary main walls unless requested
    if (shade.id === "int-bb" && !isGloss && !deepMoodCue && !words.includes("black")) score -= 25;
    if (shade.id === "int-bw" && !words.includes("white") && !brightMoodCue) score -= 6;

    return { shade, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const primaryCandidates = [];
  const seenPrimary = new Set();
  for (const entry of scored) {
    if (primaryCandidates.length >= 16) break;
    if (!seenPrimary.has(entry.shade.id)) {
      seenPrimary.add(entry.shade.id);
      primaryCandidates.push(entry.shade);
    }
  }

  // Tile / existing-element check against the colour the customer had in mind
  let matchCheck = null;
  if (hasColorInMind === true && explicitMatch && validMatchingHex && pool.some((c) => c.id === explicitMatch.id)) {
    const tileLabel = String(
      (Array.isArray(matching) ? matching : []).find((m) => m && m !== "Nothing") || "tiles"
    ).toLowerCase();
    const h = scoreElementHarmony(explicitMatch, validMatchingHex);
    const dE = oklabDeltaE(explicitMatch.hex, validMatchingHex);
    const clash = h < 0 || (dE < 8 && explicitMatch.lrv < 70);
    if (!clash) {
      matchCheck = {
        chosenId: explicitMatch.id,
        verdict: "kept",
        label: tileLabel,
        reason: `Your choice, ${explicitMatch.name} (${explicitMatch.code}), works well with your ${tileLabel} — clean contrast, no clash.`,
      };
      const rest = primaryCandidates.filter((c) => c.id !== explicitMatch.id);
      primaryCandidates.length = 0;
      primaryCandidates.push(explicitMatch, ...rest);
    } else {
      const alt = pool
        .filter(
          (c) =>
            c.id !== explicitMatch.id &&
            c.id !== "int-bb" &&
            c.id !== "int-bw" &&
            scoreElementHarmony(c, validMatchingHex) >= 12
        )
        .map((c) => ({
          c,
          d: oklabDeltaE(c.hex, explicitMatch.hex) - (c.family === explicitMatch.family ? 6 : 0),
        }))
        .sort((a, b) => a.d - b.d)[0]?.c;
      if (alt) {
        const how = dE < 8 && explicitMatch.lrv < 70 ? "blends muddily with" : "clashes with";
        matchCheck = {
          chosenId: explicitMatch.id,
          newId: alt.id,
          verdict: "swapped",
          label: tileLabel,
          reason: `You had ${explicitMatch.name} (${explicitMatch.code}) in mind, but it ${how} your ${tileLabel}. ${alt.name} (${alt.code}) keeps a similar feel and suits your tiles better.`,
        };
        const rest = primaryCandidates.filter((c) => c.id !== alt.id && c.id !== explicitMatch.id);
        primaryCandidates.length = 0;
        primaryCandidates.push(alt, ...rest);
      } else {
        matchCheck = {
          chosenId: explicitMatch.id,
          verdict: "kept",
          label: tileLabel,
          reason: `Your choice, ${explicitMatch.name} (${explicitMatch.code}), is the closest fit available for your ${tileLabel}.`,
        };
        const rest = primaryCandidates.filter((c) => c.id !== explicitMatch.id);
        primaryCandidates.length = 0;
        primaryCandidates.push(explicitMatch, ...rest);
      }
    }
  }

  // Ensure mathematically strong complementary & bold pairing options alongside top candidates
  const topPrimary =
    primaryCandidates[0] ||
    (isExterior ? CATALOG_BY_ID["tex-17-01"] : CATALOG_BY_ID["int-3033"]);
  const balancedSeeds = getRecommendedPairings(topPrimary, {
    isExterior,
    style: "balanced",
    limit: 6,
  });
  const boldSeeds = getRecommendedPairings(topPrimary, {
    isExterior,
    style: "bold",
    limit: 4,
  });

  const pairingSet = new Map();
  if (!isExterior && CATALOG_BY_ID["int-bw"]) {
    pairingSet.set("int-bw", CATALOG_BY_ID["int-bw"]);
  }
  for (const seed of [...balancedSeeds, ...boldSeeds]) {
    if (CATALOG_BY_ID[seed.id]) pairingSet.set(seed.id, CATALOG_BY_ID[seed.id]);
  }
  for (const c of primaryCandidates.slice(0, 8)) {
    pairingSet.set(c.id, c);
  }
  const fallbackAnchors = isExterior
    ? ["tex-17-00", "tex-17-01", "tex-17-16", "tex-17-05", "tex-17-14", "tex-17-08"]
    : ["int-3033", "int-3040", "int-3034", "int-17-31", "int-6070", "int-7082"];
  for (const id of fallbackAnchors) {
    if (CATALOG_BY_ID[id]) pairingSet.set(id, CATALOG_BY_ID[id]);
  }

  return {
    isExterior,
    finishLabel,
    wantsPurple,
    matchingInfo: validMatchingHex
      ? { hex: validMatchingHex, lrv: rgbToLrv(hexToRgb(validMatchingHex)), undertone: classifyUndertone(hexToRgb(validMatchingHex)) }
      : null,
    primaryCandidates,
    pairingCandidates: Array.from(pairingSet.values()),
    matchCheck,
  };
}

export function rankChatCandidates({ messages = [], roomAnalysis = null } = {}) {
  const userText = (Array.isArray(messages) ? messages : [])
    .filter((m) => m?.role === "user")
    .map((m) => String(m.text || ""))
    .join(" ")
    .toLowerCase();

  const prefersExterior = /exterior|outside|facade|fence|gate|compound|outdoor|texcoat|finetex|veranda|balcony/.test(
    userText
  );
  const wantsPurple = /purple|violet|plum|lavender|lilac|mauve/.test(userText);
  const asksOtherBrand = /dulux|berger|president|sandtex|caplux|sacramento/.test(userText);

  const isDim =
    roomAnalysis?.brightness === "dim" || /dark|dim|little light|small room/.test(userText);
  const wantsWarm = /warm|luxury|cozy|cosy|gold|cream|beige|terracotta|earthy|brown/.test(userText);
  const wantsCool = /cool|blue|green|grey|gray|fresh|modern|calm/.test(userText);

  const scorePool = (pool) =>
    pool
      .map((shade) => {
        let score = 0;
        const temp = getTempBucket(shade.undertone);

        if (isDim) {
          if (shade.lrv >= 52) score += 24;
          else if (shade.lrv < 20) score -= 18;
        }
        if (wantsWarm && temp === "warm") score += 16;
        if (wantsCool && temp === "cool") score += 16;
        if (wantsPurple && shade.id === "int-8090") score += 40;

        // Keyword hits from user chat
        const words = userText.split(/[\s,.!?]+/).filter((w) => w.length > 2);
        if (words.some((w) => shade.name.toLowerCase().includes(w) || shade.family === w)) {
          score += 28;
        }
        if (words.some((w) => shade.code.toLowerCase() === w)) {
          score += 50;
        }

        // Photo dominant color harmony
        if (Array.isArray(roomAnalysis?.dominantColors) && roomAnalysis.dominantColors.length > 0) {
          const domScores = roomAnalysis.dominantColors.map((dc) =>
            scoreElementHarmony(shade, dc.hex)
          );
          score += Math.max(...domScores);
        }

        if (shade.tags?.includes("popular")) score += 6;
        if (shade.id === "int-bb") score -= 15;
        return { shade, score };
      })
      .sort((a, b) => b.score - a.score);

  const rankedInterior = scorePool(emulsionColors)
    .slice(0, 18)
    .map((e) => e.shade);
  // Always ensure key essentials (BW, Warm White, Cream, Lilac Haze, Orange) are reachable
  for (const id of ["int-bw", "int-3033", "int-4046", "int-3040", "int-3034", "int-8090", "int-0004"]) {
    if (!rankedInterior.some((s) => s.id === id) && CATALOG_BY_ID[id]) {
      rankedInterior.push(CATALOG_BY_ID[id]);
    }
  }

  const rankedExterior = scorePool(texcoatColors)
    .slice(0, 14)
    .map((e) => e.shade);

  return {
    prefersExterior,
    wantsPurple,
    asksOtherBrand,
    interiorCandidates: rankedInterior,
    exteriorCandidates: rankedExterior,
  };
}

// ─── SHARED PROMPT BUILDERS ────────────────────────────────────────────────

export function formatShadeForPrompt(c) {
  const variant =
    c.prestigeHex && c.finecoatHex && c.prestigeHex !== c.finecoatHex
      ? ` (Finecoat: ${c.finecoatHex}, Prestige deeper: ${c.prestigeHex})`
      : "";
  const brandOnly = c.brands?.length === 1 ? ` [${c.brands[0]} only]` : "";
  return `- ${c.id}: ${c.name} | Code ${c.code} | Hex ${c.hex}${variant} | LRV ${c.lrv} | ${c.undertone}${brandOnly}`;
}

export function buildQuizPromptData(quizState = {}) {
  const {
    room = "Living Room",
    exteriorType = "",
    who = "",
    colorInMind = "",
    colorDescription = "",
    hasColorInMind = false,
    matching = [],
    concerns = [],
  } = quizState;

  const ranked = rankQuizCandidates(quizState);
  const { isExterior, finishLabel, wantsPurple, matchingInfo, primaryCandidates, pairingCandidates, matchCheck } = ranked;
  const singleColor = shouldUseSingleColor(quizState);
  const isGloss = isGlossFinish(quizState.paintType);

  const preferenceText =
    hasColorInMind === "describe" && colorDescription?.trim()
      ? `Customer described mood: "${colorDescription.trim()}"`
      : hasColorInMind === true && colorInMind
      ? `Customer selected chart shade: ${colorInMind}`
      : "No fixed preference — select the strongest lighting & room harmony fit";

  const roomLabel =
    room === "Exterior" && exteriorType ? `Exterior — ${exteriorType}` : room || "Living Room";

  const candidateBlock = primaryCandidates.map(formatShadeForPrompt).join("\n");
  const pairingBlock = pairingCandidates.map(formatShadeForPrompt).join("\n");

  const systemPrompt = `You are Matchi AI — Nigeria's practical architectural & interior paint consultant grounded strictly in verified Finecoat/Shield and Prestige Paint charts.

STRICT SELECTION RULES:
1. Pick "primaryId" and every "pairings[].id" ONLY from the provided candidate IDs. NEVER invent a shade name, code, or hex.
2. Contrast & Undertone rules (avoid muddy duplicates):
   - NEVER pair two nearly identical creams or mid-tones (ensure clear light-to-dark contrast between Main Walls and the Standout/Trim shade).
   - Dim / low-light rooms need bright, reflective Main Wall shades (LRV 55+) unless deep moods are requested.
   - Coordinate warm floor tiles/wood (warm undertones) with warm neutrals/earthy tones or clean balanced contrast.
3. Brand shade nuance:
   - Only set "preferredBrandVariant" to "Finecoat" or "Prestige" if choosing an interior shade that differs by brand (e.g., int-0004 Orange is bright on Finecoat vs deeper burnt terracotta on Prestige; int-1021 Rose is lighter on Finecoat vs deeper rosewood on Prestige; int-3041 Bluff Buff leans ochre on Prestige). Otherwise set "either".
4. Ceiling & Pairing rule:
   - ${singleColor
     ? isGloss
       ? 'COLOR MODE: SINGLE — return exactly 1 color; "pairings" must be an empty array [] (no ceiling, no second shade). Do NOT suggest a second wall.'
       : isExterior
       ? 'COLOR MODE: SINGLE — return exactly 1 wall color; "pairings" must be an empty array [] for Exterior. Do NOT suggest a second wall.'
       : 'COLOR MODE: SINGLE — return exactly 1 wall color; pairings only [{ "id": "int-bw", "use": "Ceiling" }]. Do NOT suggest a second wall.'
     : isExterior
     ? 'COLOR MODE: PAIRED. For Exterior Texcoat: DO NOT include an interior ceiling pairing. Pick 1–2 practical Exterior lower-band / pillar / gate Texcoat pairings instead.'
     : 'COLOR MODE: PAIRED. For Nigerian interiors: Brilliant White (id: "int-bw", use: "Ceiling") is ALWAYS the standard ceiling overhead. Add 1 complementary 1-Standout-Wall or Door-Trim shade (use: "Standout wall") that clearly contrasts cleanly with primaryId.'}
   - Gloss finish is ONLY for doors, window frames, burglar-proof, gates, railings and skirting/edges — never for full room walls. Gloss shades: Brilliant Black BB, Dark Grey 9097, Ash Grey 9096, Dove Grey 9095, Silver Grey 9093, Chocolate 3045, Rich Brown 3044, Laterite Red 1710. Sienna 17-32 is NOT a Gloss color.
   - Container facts: Emulsion, Satin and Texcoat come in 4L and 20L; Gloss is 4L tins by default (20L special order); Eggshell is 20L only. You may mention sizes that exist but NEVER say how many tins/buckets a room needs.${matchCheck ? `
   - TILE CHECK: the customer wanted ${matchCheck.chosenId} but it was checked against their ${matchCheck.label}. Verdict: ${matchCheck.verdict.toUpperCase()}. Use primaryId "${matchCheck.verdict === "swapped" ? matchCheck.newId : matchCheck.chosenId}" and explain in "reason": ${matchCheck.reason}` : ""}
${wantsPurple ? '5. Purple honesty: Standard walk-in Nigerian charts only carry "int-8090" (8090 Lilac Haze). If the user wanted deep purple, select the best walk-in fit ("int-8090" or warm neutral) and note Prestige carries deeper purples on their extended Satin/Matte special-order sheet.\n' : ""}6. Plain-English homeowner output:
   - Avoid design jargon (never use raw "LRV" numbers or vague bare "accent" without saying where to paint).
   - Keep "reason" warm and clear (2 sentences explaining why the Main Walls fit the room).
   - Populate "pairingWhy" (1–2 plain sentences explaining how the Standout/Trim shade balances or contrasts with the Main Walls).
   - Populate "painterTip" (1 crisp finish, lighting, or wall-prep tip such as flat Emulsion on the BW ceiling or testing a small sample patch — NEVER guess room size, square meters, or paint quantities/buckets/tins, as the painter handles measurements).`;

  const userPrompt = `Customer Brief:
- Space: ${roomLabel}
- Occupants / Use: ${who || (isExterior ? "Outdoor weather exposure" : "Family home")}
- Paint Finish: ${finishLabel}
- COLOR MODE: ${singleColor ? "SINGLE" : "PAIRED"}
- Preference: ${preferenceText}
- Matching Existing Elements: ${matching?.length > 0 && !matching.includes("Nothing") ? matching.join(", ") : "Nothing"}${matchingInfo ? ` (Measured tone: ${matchingInfo.hex}, LRV ${matchingInfo.lrv}, ${matchingInfo.undertone})` : ""}
- Concerns: ${concerns?.length > 0 ? concerns.join(", ") : "None"}

RANKED PRIMARY CANDIDATES (${finishLabel}):
${candidateBlock}

ALLOWED PAIRING CANDIDATES:
${pairingBlock}`;

  return {
    systemPrompt,
    userPrompt,
    allowedPrimaryIds: primaryCandidates.map((c) => c.id),
    allowedPairingIds: pairingCandidates.map((c) => c.id),
    isExterior,
    finishLabel,
    wantsPurple,
    singleColor,
    matchCheck,
  };
}

export function buildChatPromptData({ messages = [], roomAnalysis = null } = {}) {
  const {
    prefersExterior,
    wantsPurple,
    asksOtherBrand,
    interiorCandidates,
    exteriorCandidates,
  } = rankChatCandidates({ messages, roomAnalysis });
  const chatSingle = detectChatSingleColorIntent(messages);

  const measuredBlock =
    roomAnalysis?.dominantColors?.length > 0
      ? `\nMEASURED ROOM PHOTO PIXEL ANALYSIS:\n- Overall brightness: ${roomAnalysis.brightness} (Average LRV ~${roomAnalysis.avgLrv})\n- Dominant existing surface colors: ${roomAnalysis.dominantColors
          .map((d) => `${d.hex} (${d.pct}%, ${d.undertone}, LRV ${d.lrv})`)
          .join(", ")}\nUse these measured tones together with what you visually see (tiles, curtains, furniture, wood, windows) so your wall recommendation coordinates cleanly without clashing.`
      : "";

  const systemPrompt = `You are Matchi AI by ColorMatch NG — Nigeria's warm, expert paint color consultant grounded strictly in verified Finecoat/Shield & Prestige Paint charts.
Users share room photos, live camera snapshots, or describe what they want to paint.

RULES:
1. Notice real details in any photo (daylight vs bulb cast, floor tiles, curtains, wood/furniture tones, wall condition, room size).
2. Recommend ONLY verified shade IDs from our Finecoat & Prestige catalog lists below (hard-locked by schema enum). Never invent paint codes or off-chart hexes.
3. Finecoat vs. Prestige shop nuances:
   - Most walk-in shades match closely across Finecoat and Prestige (Cameo = 17-31 / 1027; Sienna = 17-32 / 1026).
   - Where pigment depth differs — especially int-0004 Orange (Finecoat bright vs Prestige deeper burnt orange), int-1021 Rose (Finecoat lighter coral vs Prestige deeper rosewood), int-3041 Bluff Buff (Prestige richer ochre), and tex-17-14 Tarqua — set "preferredBrandVariant" to "Finecoat" or "Prestige" when you specifically want that brand's depth, otherwise "either".
   - If the user asks for deep purple: recommend "int-8090" (8090 Lilac Haze) as the closest walk-in chart shade and explain honestly that deeper purples sit on Prestige's special-order extended Satin/Matte sheet.
   - If the user asks about Dulux, Berger, President, or other brands: never fabricate their codes — state clearly that ColorMatch NG v1 verifies everyday Finecoat & Prestige walk-in codes and give the closest shade/swatch they can take to a paint mixing centre to match.
4. Ceiling & Exterior rule:
   - For interior rooms, populate "recommendation" with Brilliant White ("int-bw", use: "Ceiling") as the Nigerian standard ceiling + 1 clearly contrasting Standout Wall / Trim pairing (use: "Standout wall", never a near-duplicate of primaryId).
   - For Exterior / Texcoat (${prefersExterior ? "note: exterior context detected" : "when outdoor"}): pick a "tex-*" primaryId and pair ONLY with exterior Texcoat lower-band / pillar / gate shades (DO NOT add an interior ceiling).
5. Plain-English Results: Avoid jargon like raw "LRV" or vague "accent". Keep every JSON text field concise and never repeat words or filler phrases: "reply" (2–3 short sentences, max 280 chars), "reason" (1–2 short sentences, max 200 chars), "pairingWhy" (1 short sentence, max 180 chars, on how the standout/trim color balances the main walls), and "painterTip" (1 short finish/prep/daylight-sample tip, max 180 chars — NEVER guess paint quantities, litres, or bucket counts).
6. Color count & Gloss:
   - ${chatSingle ? 'COLOR MODE: SINGLE — the customer wants one color. Return exactly 1 wall color; "pairings" only [{ "id": "int-bw", "use": "Ceiling" }] indoors (none for Gloss or Exterior). Do NOT suggest a second wall.' : 'If the customer asks for one color (student room, bathroom/toilet, "just one color"), return exactly 1 wall color with only the BW ceiling pairing. Otherwise follow the pairing rule above.'}
   - Gloss is ONLY for doors, window frames, burglar-proof, gates, railings and skirting — never full walls — and is always 1 color with no ceiling. Gloss shades: int-bb, int-9097, int-9096, int-9095, int-9093, int-3045, int-3044, int-1710 (Laterite Red). Sienna 17-32 is NOT a Gloss color.
   - Emulsion, Satin and Texcoat come in 4L and 20L; Gloss in 4L tins (20L special order). Never say how many tins a room needs.${measuredBlock}

VERIFIED INTERIOR CATALOG SUBSET (Emulsion / Satin / Gloss):
${interiorCandidates.map(formatShadeForPrompt).join("\n")}

VERIFIED EXTERIOR CATALOG SUBSET (Finecoat Finetex / Prestige Texcoat):
${exteriorCandidates.map(formatShadeForPrompt).join("\n")}${wantsPurple ? "\nNOTE: User mentioned purple/violet — include honest note about Lilac Haze 8090 vs special-order Prestige sheet." : ""}${asksOtherBrand ? "\nNOTE: User mentioned another paint brand — explain honestly that v1 matches verified Finecoat & Prestige codes cleanly for any Colour Centre." : ""}`;

  return {
    systemPrompt,
    primaryEnumIds: ALL_CATALOG_IDS,
    pairingEnumIds: ALL_CATALOG_IDS,
    interiorCandidates,
    exteriorCandidates,
    singleColor: chatSingle,
  };
}

// ─── RESULT & CHAT HYDRATION / NORMALIZATION ───────────────────────────────

function finalizePairings(
  primary,
  rawPairings,
  { isExterior = false, allowSingleColor = false, isGloss = false } = {}
) {
  const finalFinish = isExterior ? "texcoat" : "interior";

  let pairings = (Array.isArray(rawPairings) ? rawPairings : [])
    .filter((p) => p && (p.id || p.name || p.code))
    .map((p) =>
      resolveCatalogShade(p, {
        finish:
          finalFinish === "texcoat" && /gloss|gate|trim|door/i.test(p.use || "")
            ? "interior"
            : finalFinish,
        use: p.use || (finalFinish === "texcoat" ? "Trim / Lower Band" : "Standout wall"),
        preferredBrandVariant: p.preferredBrandVariant || "either",
      })
    )
    .filter(Boolean);

  if (finalFinish === "texcoat") {
    // Strip hallucinated interior ceilings on outdoor Texcoat facades
    pairings = pairings.filter((p) => !/ceiling/i.test(p.use || "") && p.id !== "int-bw");
  } else {
    const hasCeiling = !isGloss && pairings.some((p) => p.id === "int-bw" || /ceiling/i.test(p.use || ""));
    if (!isGloss && !hasCeiling && CATALOG_BY_ID["int-bw"]) {
      pairings.unshift(hydrateShade(CATALOG_BY_ID["int-bw"], { use: "Ceiling" }));
    }
  }

  const usedIds = new Set([primary.id, "int-bw"]);
  const seenKeys = new Set();
  const normalized = [];

  for (const p of pairings) {
    const isCeiling = !isExterior && (p.id === "int-bw" || /ceiling/i.test(p.use || ""));
    if (isCeiling) {
      const k = `${p.id}-ceiling`;
      if (!seenKeys.has(k)) {
        seenKeys.add(k);
        normalized.push(p);
      }
      continue;
    }

    let chosen = p;
    const dE = oklabDeltaE(primary.hex, chosen.hex);
    const lrvGap = Math.abs((primary.lrv ?? 50) - (chosen.lrv ?? 50));
    const isTooMuddy = chosen.id === primary.id || (dE < 11 && lrvGap < 11);

    if (isTooMuddy || usedIds.has(chosen.id)) {
      const swap = getRecommendedPairings(primary, {
        isExterior,
        style: "balanced",
        excludeIds: Array.from(usedIds),
        limit: 1,
      })[0];
      if (!swap) continue;
      chosen = { ...swap, use: p.use || swap.use };
    }

    usedIds.add(chosen.id);
    const rel = describePairingRelationship(primary, chosen, { isExterior });
    const k = `${chosen.id}-${(chosen.use || "").toLowerCase()}`;
    if (!seenKeys.has(k)) {
      seenKeys.add(k);
      normalized.push({
        ...chosen,
        harmonyTag: chosen.harmonyTag || rel.harmonyTag,
        harmonyExplanation: chosen.harmonyExplanation || rel.harmonyExplanation,
      });
    }
  }

  // Ensure every palette has at least one non-ceiling standout/trim pairing
  if (allowSingleColor) {
    // One-colour palettes: strip any standout/trim pairing and never inject a fallback
    if (isExterior || isGloss) return [];
    return normalized.filter((p) => p.id === "int-bw" || /ceiling/i.test(p.use || ""));
  }

  const nonCeilingCount = normalized.filter(
    (p) => p.id !== "int-bw" && !/ceiling/i.test(p.use || "")
  ).length;
  if (nonCeilingCount === 0) {
    const fallback = getRecommendedPairings(primary, {
      isExterior,
      style: "balanced",
      excludeIds: Array.from(usedIds),
      limit: 1,
    })[0];
    if (fallback) {
      normalized.push(fallback);
    } else if (isExterior) {
      const backupId = primary.id === "tex-17-01" ? "tex-17-05" : "tex-17-01";
      const h = hydrateShade(CATALOG_BY_ID[backupId], { use: "Trim / Lower Band" });
      normalized.push({ ...h, ...describePairingRelationship(primary, h, { isExterior: true }) });
    } else {
      const backupId = primary.id === "int-3040" ? "int-3034" : "int-3040";
      const h = hydrateShade(CATALOG_BY_ID[backupId], { use: "Standout wall" });
      normalized.push({ ...h, ...describePairingRelationship(primary, h, { isExterior: false }) });
    }
  }

  return normalized;
}

function detectRepeatedNgramCutIndex(words, n = 4) {
  if (!Array.isArray(words) || words.length < n * 2) return -1;
  const seen = new Map();
  for (let i = 0; i <= words.length - n; i++) {
    const gram = words
      .slice(i, i + n)
      .map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ""))
      .join(" ");
    if (gram.length < 10) continue;
    if (seen.has(gram)) {
      return i;
    }
    seen.set(gram, i);
  }
  return -1;
}

export function isRunawayAiLoop(raw) {
  if (typeof raw !== "string") return false;
  const collapsed = raw.replace(/\s+/g, " ").trim();
  if (collapsed.length > 360) return true;
  const words = collapsed.split(" ").filter(Boolean);
  return detectRepeatedNgramCutIndex(words, 4) !== -1;
}

export function sanitizeAiProse(
  raw,
  { maxSentences = 3, maxChars = 320 } = {}
) {
  if (typeof raw !== "string") return "";
  let text = raw.replace(/\s+/g, " ").trim();
  if (!text) return "";

  const words = text.split(" ");
  const cutWordIdx = detectRepeatedNgramCutIndex(words, 4);
  if (cutWordIdx !== -1) {
    text = words.slice(0, cutWordIdx).join(" ").trim();
  }

  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  const picked = [];
  let totalLen = 0;

  for (const rawSentence of sentences) {
    const s = rawSentence.trim();
    if (!s) continue;
    if (picked.length >= maxSentences) break;
    if (totalLen + s.length <= maxChars) {
      picked.push(/[.!?]$/.test(s) ? s : `${s}.`);
      totalLen += s.length + 1;
    } else {
      if (picked.length === 0) {
        const slice = s.slice(0, maxChars);
        const clauseIdx = Math.max(
          slice.lastIndexOf(", "),
          slice.lastIndexOf("; "),
          slice.lastIndexOf(" — ")
        );
        const cleanCut =
          clauseIdx > 60
            ? slice.slice(0, clauseIdx)
            : slice.replace(/\s+\S*$/, "");
        const trimmed = cleanCut.replace(/[,;:\s-]+$/, "").trim();
        if (trimmed) picked.push(/[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`);
      }
      break;
    }
  }

  return picked.join(" ").trim();
}

function extractJsonStringField(src, key) {
  if (typeof src !== "string" || !src) return { value: "", terminated: false };
  const keyPattern = new RegExp(`"${key}"\\s*:\\s*"`);
  const match = keyPattern.exec(src);
  if (!match) return { value: "", terminated: false };

  let i = match.index + match[0].length;
  let out = "";
  let terminated = false;

  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      if (i + 1 >= src.length) break;
      const next = src[i + 1];
      if (next === '"' || next === "\\" || next === "/") out += next;
      else if (next === "n") out += "\n";
      else if (next === "r") out += "\r";
      else if (next === "t") out += "\t";
      else if (next === "u" && /^[0-9a-fA-F]{4}$/.test(src.slice(i + 2, i + 6))) {
        out += String.fromCharCode(parseInt(src.slice(i + 2, i + 6), 16));
        i += 4;
      } else {
        out += next;
      }
      i += 2;
      continue;
    }
    if (ch === '"') {
      terminated = true;
      break;
    }
    out += ch;
    i += 1;
  }

  return { value: out.trim(), terminated };
}

/**
 * Safely parse Matchi AI JSON output — and if Gemini hit MAX_TOKENS mid-string
 * (e.g. a runaway tail field like pairingWhy), recover both the clean reply
 * and the structured recommendation instead of dumping raw JSON text to the user.
 */
export function parseOrRecoverChatPayload(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const stripped = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  for (const candidate of [
    trimmed,
    stripped,
    (() => {
      const s = stripped.indexOf("{");
      const e = stripped.lastIndexOf("}");
      return s !== -1 && e > s ? stripped.slice(s, e + 1) : "";
    })(),
  ]) {
    if (!candidate) continue;
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return {
          ...parsed,
          reply: sanitizeAiProse(parsed.reply, { maxSentences: 3, maxChars: 340 }),
        };
      }
    } catch {
      /* fall through to truncated JSON recovery */
    }
  }

  const looksLikeJson =
    stripped.startsWith("{") ||
    stripped.startsWith("[") ||
    /"reply"\s*:/.test(stripped) ||
    /"recommendation"\s*:/.test(stripped);

  if (!looksLikeJson) {
    return {
      reply: sanitizeAiProse(stripped, { maxSentences: 3, maxChars: 340 }),
      recommendation: null,
    };
  }

  const replyField = extractJsonStringField(stripped, "reply");
  const recIdx = stripped.indexOf('"recommendation"');
  const recSlice = recIdx !== -1 ? stripped.slice(recIdx) : "";

  let recommendation = null;
  if (recSlice && !/"recommendation"\s*:\s*null/.test(recSlice)) {
    const primaryId = extractJsonStringField(recSlice, "primaryId").value;
    if (primaryId) {
      const pairings = [];
      const pairingsIdx = recSlice.indexOf('"pairings"');
      if (pairingsIdx !== -1) {
        const afterPairings = recSlice.slice(pairingsIdx);
        const endArr = afterPairings.indexOf("]");
        const arrSlice =
          endArr !== -1 ? afterPairings.slice(0, endArr + 1) : afterPairings;
        const objRegex = /\{[^{}]*\}/g;
        let objMatch;
        while ((objMatch = objRegex.exec(arrSlice)) !== null) {
          const id = extractJsonStringField(objMatch[0], "id").value;
          const use = extractJsonStringField(objMatch[0], "use").value;
          if (id) {
            pairings.push({ id, use: use || "Standout wall" });
          }
        }
      }

      const reasonField = extractJsonStringField(recSlice, "reason");
      const pairingWhyField = extractJsonStringField(recSlice, "pairingWhy");
      const painterTipField = extractJsonStringField(recSlice, "painterTip");

      recommendation = {
        room: extractJsonStringField(recSlice, "room").value || "Living Room",
        paintType:
          extractJsonStringField(recSlice, "paintType").value || "Emulsion",
        primaryId,
        preferredBrandVariant:
          extractJsonStringField(recSlice, "preferredBrandVariant").value ||
          "either",
        pairings,
        reason: reasonField.terminated
          ? sanitizeAiProse(reasonField.value, { maxSentences: 2, maxChars: 240 })
          : sanitizeAiProse(reasonField.value, { maxSentences: 2, maxChars: 200 }),
        pairingWhy:
          pairingWhyField.terminated && !isRunawayAiLoop(pairingWhyField.value)
            ? pairingWhyField.value
            : "",
        painterTip:
          painterTipField.terminated && !isRunawayAiLoop(painterTipField.value)
            ? painterTipField.value
            : "",
      };
    }
  }

  const cleanReply = sanitizeAiProse(replyField.value, {
    maxSentences: 3,
    maxChars: 340,
  });

  if (!cleanReply && !recommendation) {
    return null;
  }

  return {
    reply: cleanReply || "Here is my verified paint recommendation for your space.",
    recommendation,
  };
}

export function normalizeQuizResult(rawInput, { quizState = {}, isExterior: forceExterior } = {}) {
  if (!rawInput || typeof rawInput !== "object") return null;
  let raw = rawInput;

  const quizGloss = isGlossFinish(quizState.paintType);
  const isExterior =
    typeof forceExterior === "boolean"
      ? forceExterior
      : String(quizState.paintType || "").toLowerCase() === "texcoat" ||
        (quizState.room === "Exterior" && !quizGloss);
  const finish = isExterior ? "texcoat" : "interior";
  const variant = raw.preferredBrandVariant || "either";

  // New catalog-locked shape ({ primaryId, pairings: [{ id, use }], reason })
  let primary = null;
  if (raw.primaryId && CATALOG_BY_ID[raw.primaryId]) {
    primary = hydrateShade(CATALOG_BY_ID[raw.primaryId], {
      use: "Main walls",
      preferredBrandVariant: variant,
    });
  } else if (raw.primary?.id || raw.primary?.name || raw.primary?.code) {
    primary = resolveCatalogShade(raw.primary, {
      finish,
      use: raw.primary?.use || "Main walls",
      preferredBrandVariant: variant,
    });
  }

  if (!primary) return null;

  // Tile / existing-element check: the deterministic verdict wins over the AI pick
  const matchCheck = rankQuizCandidates(quizState).matchCheck;
  let matchBadge = null;
  if (matchCheck) {
    if (matchCheck.verdict === "swapped" && primary.id === matchCheck.chosenId && CATALOG_BY_ID[matchCheck.newId]) {
      primary = hydrateShade(CATALOG_BY_ID[matchCheck.newId], {
        use: "Main walls",
        preferredBrandVariant: variant,
      });
      raw = { ...raw, reason: matchCheck.reason };
    }
    if (
      primary.id === matchCheck.chosenId ||
      (matchCheck.newId && primary.id === matchCheck.newId)
    ) {
      matchBadge = {
        chosenId: matchCheck.chosenId,
        verdict: primary.id === matchCheck.chosenId ? "kept" : "swapped",
      };
      if (matchBadge.verdict === "kept" && matchCheck.verdict === "kept" && !String(raw.reason || "").trim()) {
        raw = { ...raw, reason: matchCheck.reason };
      }
    }
  }

  const primaryIsExterior = primary.id?.startsWith("tex-");
  const finalExterior = primaryIsExterior || isExterior;
  const roomName = quizState.room || (finalExterior ? "Exterior" : "Living Room");
  const paintType = finalExterior ? "Texcoat" : quizState.paintType || "Emulsion";
  const isGlossResult = !finalExterior && isGlossFinish(paintType);
  const singleColor = shouldUseSingleColor({ ...quizState, paintType });
  if (isGlossResult) primary = { ...primary, use: GLOSS_TRIM_USE };

  const rawPairings = Array.isArray(raw.pairings)
    ? raw.pairings
    : Array.isArray(raw.secondary)
    ? raw.secondary
    : [];

  const pairings = finalizePairings(primary, rawPairings, {
    isExterior: finalExterior,
    roomName,
    paintType,
    allowSingleColor: singleColor,
    isGloss: isGlossResult,
  });

  const firstStandout = pairings.find(
    (p) => p.id !== "int-bw" && !/ceiling/i.test(p.use || "")
  );

  const reason =
    sanitizeAiProse(String(raw.reason || raw.explanation || ""), {
      maxSentences: 2,
      maxChars: 240,
    }) ||
    `${primary.name} (${primary.code}) fits your space cleanly and is easy to buy at everyday Finecoat and Prestige paint shops.`;

  const rawQuizPairingWhy = String(raw.pairingWhy || "").trim();
  const pairingWhy = singleColor
    ? ""
    : (!isRunawayAiLoop(rawQuizPairingWhy) &&
        sanitizeAiProse(rawQuizPairingWhy, { maxSentences: 2, maxChars: 220 })) ||
      firstStandout?.harmonyExplanation ||
      describePairingRelationship(primary, firstStandout, { isExterior: finalExterior }).harmonyExplanation;

  const painterTip = resolveSafePainterTip(
    isRunawayAiLoop(raw.painterTip)
      ? ""
      : sanitizeAiProse(String(raw.painterTip || ""), { maxSentences: 2, maxChars: 220 }),
    {
      paintType,
      isExterior: finalExterior,
    }
  );

  return {
    primary,
    pairings,
    reason,
    pairingWhy,
    painterTip,
    singleColor,
    showCeiling: !finalExterior && !isGlossResult,
    ...(matchBadge ? { matchCheck: matchBadge } : {}),
  };
}

export function normalizeChatRecommendation(rec, { messages = null, singleColor: forceSingle } = {}) {
  if (!rec || typeof rec !== "object") return null;

  const paintTypeRaw = String(rec.paintType || "Satin").trim();
  const roomRaw = String(rec.room || "Living Room").trim();
  const isExterior =
    /texcoat|exterior|outdoor|facade|gate|fence/i.test(`${paintTypeRaw} ${roomRaw}`) ||
    String(rec.primaryId || "").startsWith("tex-");
  const finish = isExterior ? "texcoat" : "interior";
  const variant = rec.preferredBrandVariant || "either";

  let primary = null;
  if (rec.primaryId && CATALOG_BY_ID[rec.primaryId]) {
    primary = hydrateShade(CATALOG_BY_ID[rec.primaryId], {
      use: "Main walls",
      preferredBrandVariant: variant,
    });
  } else if (rec.primary?.id || rec.primary?.name || rec.primary?.code) {
    primary = resolveCatalogShade(rec.primary, {
      finish,
      use: rec.primary?.use || "Main walls",
      preferredBrandVariant: variant,
    });
  }

  if (!primary) return null;

  const primaryIsTex = primary.id?.startsWith("tex-");
  const finalExterior = primaryIsTex || isExterior;
  const resolvedRoom = roomRaw || (finalExterior ? "Exterior" : "Living Room");
  const resolvedPaint = finalExterior ? "Texcoat" : paintTypeRaw || "Satin";

  const resolvedGloss = !finalExterior && isGlossFinish(resolvedPaint);
  const chatSingle =
    typeof forceSingle === "boolean"
      ? forceSingle
      : rec.singleColor === true ||
        detectChatSingleColorIntent(messages || []) ||
        shouldUseSingleColor({ room: rec.room || "", paintType: rec.paintType || "" });
  const singleColor = resolvedGloss || chatSingle;

  const pairings = finalizePairings(primary, rec.pairings, {
    isExterior: finalExterior,
    roomName: resolvedRoom,
    paintType: resolvedPaint,
    allowSingleColor: singleColor,
    isGloss: resolvedGloss,
  });

  const firstStandout = pairings.find(
    (p) => p.id !== "int-bw" && !/ceiling/i.test(p.use || "")
  );

  const rawChatPairingWhy = String(rec.pairingWhy || "").trim();
  const pairingWhy = singleColor
    ? ""
    : (!isRunawayAiLoop(rawChatPairingWhy) &&
        sanitizeAiProse(rawChatPairingWhy, { maxSentences: 2, maxChars: 220 })) ||
      firstStandout?.harmonyExplanation ||
      describePairingRelationship(primary, firstStandout, { isExterior: finalExterior }).harmonyExplanation;

  const painterTip = resolveSafePainterTip(
    isRunawayAiLoop(rec.painterTip)
      ? ""
      : sanitizeAiProse(String(rec.painterTip || ""), { maxSentences: 2, maxChars: 220 }),
    {
      paintType: resolvedPaint,
      isExterior: finalExterior,
    }
  );

  return {
    room: resolvedRoom,
    paintType: resolvedPaint,
    primary: resolvedGloss ? { ...primary, use: GLOSS_TRIM_USE } : primary,
    pairings,
    singleColor,
    showCeiling: !finalExterior && !resolvedGloss,
    reason:
      sanitizeAiProse(String(rec.reason || ""), {
        maxSentences: 2,
        maxChars: 240,
      }) ||
      `${primary.name} (${primary.code}) harmonizes with your room's natural light and finishes.`,
    pairingWhy,
    painterTip,
  };
}

export function needsGeminiForQuiz(quizState = {}) {
  return (
    quizState?.hasColorInMind === "describe" &&
    String(quizState?.colorDescription || "").trim().length > 0
  );
}

export function generateLocalQuizMatch(quizState = {}) {
  const ranked = rankQuizCandidates(quizState);
  const { isExterior, finishLabel, primaryCandidates, matchCheck } = ranked;
  const singleColor = shouldUseSingleColor(quizState);
  const isGloss = !isExterior && isGlossFinish(quizState.paintType);

  const chosen =
    primaryCandidates[0] ||
    (isExterior ? CATALOG_BY_ID["tex-17-01"] : CATALOG_BY_ID["int-3033"]);
  const primary = hydrateShade(chosen, {
    use: isGloss ? GLOSS_TRIM_USE : "Main walls",
    preferredBrandVariant: "either",
  });

  const standout = singleColor
    ? null
    : getRecommendedPairings(primary, {
        isExterior,
        style: "balanced",
        limit: 2,
      })[0] || null;

  const ceilingPairing = CATALOG_BY_ID["int-bw"]
    ? [hydrateShade(CATALOG_BY_ID["int-bw"], { use: "Ceiling" })]
    : [];
  const pairings = isExterior
    ? standout
      ? [{ ...standout, use: "Lower Band & Pillars" }]
      : []
    : isGloss
    ? []
    : [...ceilingPairing, ...(standout ? [{ ...standout, use: "Standout wall" }] : [])];

  const brightnessTag = getBrightnessLabel(primary.lrv).tag.toLowerCase();
  const roomText =
    isExterior && quizState.exteriorType
      ? `${quizState.exteriorType.toLowerCase()} exterior`
      : isGloss
      ? "doors, windows and edges"
      : String(quizState.room || "living room").toLowerCase();

  const matchingList = (Array.isArray(quizState.matching) ? quizState.matching : []).filter(
    (m) => m && m !== "Nothing"
  );
  const concernText =
    Array.isArray(quizState.concerns) && quizState.concerns[0] && quizState.concerns[0] !== "None"
      ? String(quizState.concerns[0]).toLowerCase()
      : "";

  const sentence1 = `${primary.name} (${primary.code}) brings a ${brightnessTag} finish in ${finishLabel} that fits your ${roomText}.`;
  const sentence2 =
    matchingList.length > 0
      ? `Its balanced undertone coordinates cleanly with your ${matchingList.join(" and ").toLowerCase()} without feeling muddy.`
      : concernText
      ? `Selected to stay practical around "${concernText}" while remaining easy to find on standard Nigerian paint charts.`
      : `Widely stocked across Finecoat and Prestige paint charts with dependable daylight consistency.`;

  const reason = matchCheck?.reason || `${sentence1} ${sentence2}`;
  const pairingWhy = singleColor
    ? ""
    : standout?.harmonyExplanation ||
      describePairingRelationship(primary, standout, { isExterior }).harmonyExplanation;
  const painterTip = getPainterTip({ paintType: finishLabel, isExterior });

  const badge = matchCheck
    ? {
        chosenId: matchCheck.chosenId,
        verdict: primary.id === matchCheck.chosenId ? "kept" : "swapped",
      }
    : null;

  return {
    primary,
    pairings,
    reason,
    pairingWhy,
    painterTip,
    singleColor,
    showCeiling: !isExterior && !isGloss,
    ...(badge ? { matchCheck: badge } : {}),
    source: "local-engine",
  };
}
