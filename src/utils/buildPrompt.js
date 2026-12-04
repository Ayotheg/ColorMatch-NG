import { getColorsByType } from "../data/colors";

/**
 * buildPrompt.js
 * Builds a concise, high-accuracy AI prompt from quiz answers,
 * sending only the most relevant Nigerian paint chart colors WITH their real codes & hex values.
 */
export function buildPrompt(quizState) {
  const {
    room,
    exteriorType,
    who,
    colorInMind,
    colorDescription,
    hasColorInMind,
    matching,
    matchingColor,
    paintType,
    concerns,
  } = quizState;

  const type = (paintType || "emulsion").toLowerCase();
  const allColors = getColorsByType(type);
  const relevantColors = getRelevantColors(allColors, quizState);
  const colorList = relevantColors
    .map((c) => `${c.name} (Code: ${c.code}, Hex: ${c.hex})`)
    .join("; ");

  const preferenceText =
    hasColorInMind === "describe" && colorDescription?.trim()
      ? `Customer described vibe: "${colorDescription.trim()}"`
      : hasColorInMind && colorInMind
      ? colorInMind
      : "No preference — suggest the best fit";

  const roomLabel =
    room === "Exterior" && exteriorType
      ? `Exterior — ${exteriorType}`
      : room || "Living Room";

  const systemPrompt = `You are a Nigerian paint shop color expert recommending colors from the Finecoat / Shield / Prestige Paint range.
STRICT RULES:
- Reply with ONLY a valid JSON object. No markdown fences, no commentary.
- Ceiling in Nigerian interiors is ALWAYS Brilliant White (Code: BW, Hex: #FFFFFF).
- Pick primary and accent colors strictly from the Available colors list with their exact name, code, and hex.
- Keep "reason" warm, clear, and concise (2 short sentences).`;

  const userPrompt = `Customer details:
- Space: ${roomLabel}
- Used by: ${who || (room === "Exterior" ? "Outdoor exposure" : "Family")}
- Paint finish: ${paintType || "Emulsion"}
- Color preference: ${preferenceText}
- Matching existing elements: ${matching?.length > 0 ? matching.join(", ") : "Nothing"}${matchingColor ? ` (tone: ${matchingColor})` : ""}
- Concerns: ${concerns?.length > 0 ? concerns.join(", ") : "None"}

Available colors: ${colorList}

Return ONLY this exact JSON shape:
{"primary":{"name":"","code":"","hex":"","use":"Main walls"},"pairings":[{"name":"Brilliant White","code":"BW","hex":"#FFFFFF","use":"Ceiling"},{"name":"","code":"","hex":"","use":"Accent wall"}],"reason":""}`;

  return { systemPrompt, userPrompt };
}

function getRelevantColors(colors, quizState) {
  const { room, concerns, colorInMind, colorDescription, hasColorInMind } = quizState;

  const neutralFamilies = ["white", "cream", "beige"];
  const neutrals = colors.filter((c) => neutralFamilies.includes(c.family));

  let preferredFamily = [];
  const prefKeyword =
    hasColorInMind === "describe"
      ? (colorDescription || "").toLowerCase()
      : hasColorInMind && colorInMind
      ? colorInMind.toLowerCase()
      : "";

  if (prefKeyword) {
    const words = prefKeyword.split(/\s+/).filter((w) => w.length > 2);
    preferredFamily = colors.filter(
      (c) =>
        c.name.toLowerCase().includes(prefKeyword) ||
        c.family.toLowerCase().includes(prefKeyword) ||
        words.some(
          (w) =>
            c.name.toLowerCase().includes(w) ||
            c.family.toLowerCase().includes(w) ||
            c.tags?.some((t) => t.toLowerCase().includes(w))
        )
    );
  }

  const roomFamilyMap = {
    Bedroom: ["blue", "pink", "purple", "green"],
    "Living Room": ["beige", "cream", "green", "blue", "grey"],
    Kitchen: ["white", "cream", "green", "yellow"],
    Bathroom: ["blue", "green", "grey", "white"],
    "Office/ School": ["grey", "blue", "white", "green"],
    Exterior: ["white", "beige", "brown", "grey", "red"],
  };
  const targetFamilies = roomFamilyMap[room] || ["blue", "green", "beige"];
  const roomColors = colors.filter((c) => targetFamilies.includes(c.family));

  let concernColors = [];
  if (concerns?.includes("Kids that may stain walls")) {
    concernColors = colors.filter((c) =>
      ["brown", "grey", "green"].includes(c.family)
    );
  }
  if (concerns?.includes("Little light in the room")) {
    concernColors = [
      ...concernColors,
      ...colors.filter((c) => c.tags?.includes("lighter") || c.family === "white"),
    ];
  }

  const merged = [...preferredFamily, ...neutrals, ...roomColors, ...concernColors];

  const seen = new Set();
  const unique = merged.filter((c) => {
    if (seen.has(c.code)) return false;
    seen.add(c.code);
    return true;
  });

  return unique.slice(0, 22);
}