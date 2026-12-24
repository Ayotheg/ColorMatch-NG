import posthog from "posthog-js";
import { getBrightnessLabel } from "./colorEngine.js";

/**
 * Renders a crisp 1080x1350px branded ColorMatch NG Paint Shop Card PNG
 * directly on an offscreen HTML5 Canvas for native image sharing or download.
 */

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = String(text || "").split(/\s+/);
  let line = "";
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount++;
      if (lineCount >= maxLines - 1) {
        let rest = [line, ...words.slice(i + 1)].join(" ");
        let truncated = false;
        while (ctx.measureText(rest + "…").width > maxWidth && rest.length > 5) {
          rest = rest.slice(0, -1);
          truncated = true;
        }
        ctx.fillText(truncated ? `${rest.replace(/[.,;:\s]+$/, "")}…` : rest, x, y + lineCount * lineHeight);
        return y + (lineCount + 1) * lineHeight;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
    lineCount++;
  }
  return y + lineCount * lineHeight;
}

function isLightColor(hex = "#88C0E0") {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 186;
}

export async function generateResultCardBlob({
  data,
  roomName = "Living Room",
  paintType = "Emulsion",
  brand = "Finecoat & Prestige",
  nonCeilingPairings = [],
  roleGuide = null,
  showCeiling = paintType !== "Texcoat",
  singleColor = false,
  shopNote = "",
}) {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      /* ignore */
    }
  }

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // 1. Warm Alabaster Canvas Background + subtle warm glow
  ctx.fillStyle = "#F6F3EE";
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W - 120, 80, 20, W - 120, 80, 460);
  glow.addColorStop(0, "rgba(214, 130, 68, 0.20)");
  glow.addColorStop(1, "rgba(246, 243, 238, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 2. Top Floating Brand Header Pill
  drawRoundedRect(ctx, 64, 52, W - 128, 90, 45);
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(26,25,24,0.08)";
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRect(ctx, 96, 77, 22, 32, 7);
  ctx.fillStyle = "#B24A03";
  ctx.fill();
  drawRoundedRect(ctx, 110, 85, 22, 32, 7);
  ctx.fillStyle = "#1E4D3B";
  ctx.fill();

  ctx.font = '800 30px "Bricolage Grotesque", "Satoshi", sans-serif';
  ctx.fillStyle = "#171615";
  ctx.fillText("ColorMatch", 148, 108);
  const cmWidth = ctx.measureText("ColorMatch ").width;
  ctx.fillStyle = "#B24A03";
  ctx.fillText("NG", 148 + cmWidth, 108);

  const isGlossCard = singleColor && !showCeiling && String(paintType).toLowerCase() === "gloss";
  const tagText = singleColor
    ? `1-COLOR PICK  ·  ${paintType.toUpperCase()}`
    : `${roomName.toUpperCase()}  ·  ${paintType.toUpperCase()}`;
  ctx.font = '700 18px "Montserrat", sans-serif';
  const tagW = ctx.measureText(tagText).width + 44;
  drawRoundedRect(ctx, W - 88 - tagW, 73, tagW, 48, 24);
  ctx.fillStyle = "#F9E8DB";
  ctx.fill();
  ctx.fillStyle = "#B24A03";
  ctx.fillText(tagText, W - 88 - tagW + 22, 103);

  // 3. Hero Primary Paint Swatch Card
  const primaryHex = data?.primary?.hex || "#71B5B8";
  const heroLight = isLightColor(primaryHex);
  const heroInk = heroLight ? "#171615" : "#FFFFFF";
  const heroMuted = heroLight ? "rgba(23,22,21,0.68)" : "rgba(255,255,255,0.82)";
  const mainRoleLabel = isGlossCard
    ? "DOORS, WINDOWS & EDGES · GLOSS 4L"
    : singleColor
    ? showCeiling
      ? "ALL 4 WALLS · 1-COLOR PICK"
      : "FULL EXTERIOR FACADE · 1-COLOR PICK"
    : `${(
        roleGuide?.mainRole?.label || (showCeiling ? "MAIN WALLS (3 WALLS)" : "MAIN FACADE WALLS")
      ).toUpperCase()} · ${roleGuide?.mainRole?.proportion || "~70%"}`;
  const brightnessTag = getBrightnessLabel(data?.primary?.lrv).tag;

  drawRoundedRect(ctx, 64, 170, W - 128, 396, 42);
  ctx.fillStyle = primaryHex;
  ctx.fill();
  ctx.strokeStyle = "rgba(26,25,24,0.08)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const sheen = ctx.createLinearGradient(64, 170, W - 64, 566);
  sheen.addColorStop(0, "rgba(255,255,255,0.22)");
  sheen.addColorStop(0.5, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(0,0,0,0.14)");
  drawRoundedRect(ctx, 64, 170, W - 128, 396, 42);
  ctx.fillStyle = sheen;
  ctx.fill();

  const codeLabel = `CODE ${data?.primary?.code || "—"}`;
  ctx.font = '800 24px "Manrope", sans-serif';
  const codeW = ctx.measureText(codeLabel).width + 48;
  drawRoundedRect(ctx, W - 104 - codeW, 206, codeW, 54, 27);
  ctx.fillStyle = heroLight ? "rgba(23,22,21,0.10)" : "rgba(255,255,255,0.24)";
  ctx.fill();
  ctx.fillStyle = heroInk;
  ctx.fillText(codeLabel, W - 104 - codeW + 24, 242);

  ctx.font = '700 20px "Poppins", sans-serif';
  const brandW = ctx.measureText(brand).width + 40;
  drawRoundedRect(ctx, 104, 209, brandW, 48, 24);
  ctx.fillStyle = heroLight ? "rgba(23,22,21,0.08)" : "rgba(0,0,0,0.18)";
  ctx.fill();
  ctx.fillStyle = heroInk;
  ctx.fillText(brand, 124, 240);

  ctx.font = '700 19px "Montserrat", sans-serif';
  ctx.fillStyle = heroMuted;
  ctx.fillText(mainRoleLabel, 104, 428);

  ctx.font = '900 70px "Satoshi", "Bricolage Grotesque", sans-serif';
  ctx.fillStyle = heroInk;
  ctx.fillText(data?.primary?.name || "Custom Match", 104, 498);

  ctx.font = '700 24px "Manrope", sans-serif';
  ctx.fillStyle = heroMuted;
  ctx.fillText(`${primaryHex.toUpperCase()} · ${brightnessTag}`, 104, 540);

  // 4. Room Proportion Balance Bar (visually shows where paint ratio goes)
  const standoutHex = nonCeilingPairings[0]?.hex || primaryHex;
  const standoutShort =
    roleGuide?.pairingRoles?.[0]?.shortLabel ||
    (showCeiling ? "1 Standout Wall" : "Lower Band & Pillars");
  const mainShort = isGlossCard
    ? "Doors & Edges"
    : singleColor
    ? showCeiling
      ? "All 4 Walls"
      : "Full Facade"
    : roleGuide?.mainRole?.shortLabel || (showCeiling ? "3 Main Walls" : "Main Facade");

  const barSegments = isGlossCard
    ? [{ pct: 1.0, hex: primaryHex, label: "Doors, Windows & Edges (100% Trim)" }]
    : singleColor
    ? showCeiling
      ? [
          { pct: 0.8, hex: primaryHex, label: "All 4 Walls (80%)" },
          { pct: 0.2, hex: "#F8F8F5", label: "Ceiling BW (20%)" },
        ]
      : [{ pct: 1.0, hex: primaryHex, label: "Full Exterior Facade (100%)" }]
    : showCeiling
    ? [
        { pct: 0.7, hex: primaryHex, label: `${mainShort} (70%)` },
        { pct: 0.2, hex: "#F8F8F5", label: "Ceiling BW (20%)" },
        { pct: 0.1, hex: standoutHex, label: `${standoutShort} (10%)` },
      ]
    : [
        { pct: 0.7, hex: primaryHex, label: `${mainShort} (70%)` },
        { pct: 0.3, hex: standoutHex, label: `${standoutShort} (30%)` },
      ];

  const barX = 64;
  const barY = 586;
  const barW = W - 128;
  const barH = 18;

  ctx.save();
  drawRoundedRect(ctx, barX, barY, barW, barH, 9);
  ctx.clip();
  let curX = barX;
  barSegments.forEach((seg, idx) => {
    const segW = idx === barSegments.length - 1 ? barX + barW - curX : Math.round(barW * seg.pct);
    ctx.fillStyle = seg.hex;
    ctx.fillRect(curX, barY, segW, barH);
    curX += segW;
  });
  ctx.restore();

  drawRoundedRect(ctx, barX, barY, barW, barH, 9);
  ctx.strokeStyle = "rgba(26,25,24,0.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  let legX = 68;
  ctx.font = '700 18px "Manrope", sans-serif';
  barSegments.forEach((seg) => {
    ctx.beginPath();
    ctx.arc(legX + 7, barY + 34, 7, 0, Math.PI * 2);
    ctx.fillStyle = seg.hex;
    ctx.fill();
    ctx.strokeStyle = "rgba(26,25,24,0.18)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#5B554E";
    ctx.fillText(seg.label, legX + 22, barY + 40);
    legX += ctx.measureText(seg.label).width + 52;
  });

  // 5. Pairings Row
  const pairingsToShow = singleColor
    ? showCeiling
      ? [{ name: "Brilliant White", code: "BW", hex: "#F8F8F5", shortRole: "CEILING (STANDARD WHITE)" }]
      : isGlossCard
      ? [
          {
            name: "Gloss · 4L tin",
            customSub: "Doors, window frames, gates & railings only · never full walls",
            hex: primaryHex,
            shortRole: "TRIM ONLY",
          },
        ]
      : [
          {
            name: "Single-Color Texcoat",
            customSub: "Full exterior facade · No interior ceiling needed",
            hex: primaryHex,
            shortRole: "FULL EXTERIOR",
          },
        ]
    : [
        ...(showCeiling
          ? [{ name: "Brilliant White", code: "BW", hex: "#F8F8F5", shortRole: "CEILING (STANDARD)" }]
          : []),
        ...nonCeilingPairings.slice(0, showCeiling ? 2 : 3).map((p, idx) => ({
          ...p,
          shortRole: (
            roleGuide?.pairingRoles?.[idx]?.shortLabel ||
            p.use ||
            "1 STANDOUT WALL"
          ).toUpperCase(),
        })),
      ];

  const gap = 24;
  const colW =
    pairingsToShow.length > 0
      ? (W - 128 - gap * (pairingsToShow.length - 1)) / pairingsToShow.length
      : W - 128;

  pairingsToShow.forEach((p, idx) => {
    const px = 64 + idx * (colW + gap);
    const py = 650;
    drawRoundedRect(ctx, px, py, colW, 138, 28);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = "rgba(26,25,24,0.08)";
    ctx.lineWidth = 2;
    ctx.stroke();

    drawRoundedRect(ctx, px + 22, py + 22, 94, 94, 20);
    ctx.fillStyle = p.hex || "#EAD8A4";
    ctx.fill();
    ctx.strokeStyle = "rgba(26,25,24,0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '700 15px "Montserrat", sans-serif';
    ctx.fillStyle = "#968E85";
    ctx.fillText(p.shortRole, px + 134, py + 50);

    ctx.font = '800 26px "Satoshi", sans-serif';
    ctx.fillStyle = "#171615";
    ctx.fillText(p.name, px + 134, py + 86);

    ctx.font = '700 20px "Manrope", sans-serif';
    ctx.fillStyle = "#625C56";
    ctx.fillText(p.customSub || `Code ${p.code || "—"}`, px + 134, py + 116);
  });

  // 6. Obsidian Paint Shop List
  const slipY = 814;
  const slipH = 286;
  drawRoundedRect(ctx, 64, slipY, W - 128, slipH, 34);
  ctx.fillStyle = "#181614";
  ctx.fill();

  ctx.font = '700 20px "Montserrat", sans-serif';
  ctx.fillStyle = "#F2A66B";
  ctx.fillText(
    singleColor ? (isGlossCard ? "SHOW PAINT SELLER · 1 CODE" : "SHOW PAINT SELLER · 1-COLOR SHOP LIST") : "SHOW PAINT SELLER · PAINT SHOP LIST",
    104,
    slipY + 54
  );

  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(104, slipY + 76);
  ctx.lineTo(W - 104, slipY + 76);
  ctx.stroke();
  ctx.setLineDash([]);

  const slipRows = singleColor
    ? [
        [
          isGlossCard
            ? "Doors, Windows & Edges (Gloss 4L)"
            : showCeiling
            ? `All 4 Walls (${paintType})`
            : "Full Facade (Texcoat)",
          `${data?.primary?.name || "—"} · ${data?.primary?.code || "—"}`,
        ],
        ...(showCeiling ? [["Ceiling (Standard)", "Brilliant White · BW"]] : []),
      ]
    : [
        [`${mainShort} (${paintType})`, `${data?.primary?.name || "—"} · ${data?.primary?.code || "—"}`],
        ...(showCeiling ? [["Ceiling (Standard)", "Brilliant White · BW"]] : []),
        ...nonCeilingPairings
          .slice(0, showCeiling ? 2 : 3)
          .map((p, i) => [
            roleGuide?.pairingRoles?.[i]?.shortLabel || "1 Standout Wall",
            `${p.name} · ${p.code || "—"}`,
          ]),
      ];

  slipRows.forEach(([left, right], i) => {
    const ry = slipY + 122 + i * 46;
    ctx.font = '500 23px "Geist", "Inter", sans-serif';
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.fillText(left, 104, ry);

    ctx.font = '800 24px "Manrope", sans-serif';
    ctx.fillStyle = "#FFFFFF";
    const rw = ctx.measureText(right).width;
    ctx.fillText(right, W - 104 - rw, ry);
  });

  // 7. Why + Shop Note + Footer
  drawRoundedRect(ctx, 64, 1126, W - 128, 140, 28);
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.fill();
  ctx.strokeStyle = "rgba(26,25,24,0.06)";
  ctx.stroke();

  const explanationParts = [data?.reason, data?.pairingWhy].filter(Boolean).join(" ");
  const noteBody = shopNote ? `${explanationParts} Shop note: ${shopNote}`.trim() : explanationParts;
  ctx.font = '500 20px "Geist", "Inter", sans-serif';
  ctx.fillStyle = "#625C56";
  wrapText(ctx, noteBody, 96, 1166, W - 192, 28, 3);

  ctx.font = '600 18px "Manrope", sans-serif';
  ctx.fillStyle = "#968E85";
  const footer = "Generated with ColorMatch NG · Finecoat & Prestige Standard Catalog";
  const fw = ctx.measureText(footer).width;
  ctx.fillText(footer, (W - fw) / 2, 1316);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("Could not render image"));
        else resolve(blob);
      },
      "image/png",
      1
    );
  });
}

function trackPaletteShared(method, options) {
  posthog.capture("palette_shared", {
    method,
    paint_type: options.paintType,
    primary_color_code: options.data?.primary?.code || options.primary?.code,
  });
}

export async function shareOrDownloadResultImage(options) {
  const blob = await generateResultCardBlob(options);
  const safeName = (options.data?.primary?.name || "palette")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const code = (options.data?.primary?.code || "").replace(/[^a-zA-Z0-9]+/g, "");
  const fileName = `ColorMatchNG-${safeName}${code ? `-${code}` : ""}.png`;
  const file = new File([blob], fileName, { type: "image/png" });

  // Native image file sharing on mobile (WhatsApp, Instagram, Messages, Save to Photos)
  if (
    !options.forceDownload &&
    navigator.share &&
    navigator.canShare &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: `ColorMatch NG — ${options.data?.primary?.name}`,
        files: [file],
      });
      trackPaletteShared("shared", options);
      return { method: "shared", fileName };
    } catch (err) {
      if (err?.name === "AbortError") {
        return { method: "cancelled", fileName };
      }
    }
  }

  // Fallback: direct PNG download
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  trackPaletteShared("downloaded", options);
  return { method: "downloaded", fileName };
}
