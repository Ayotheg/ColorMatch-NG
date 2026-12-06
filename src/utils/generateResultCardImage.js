/**
 * Renders a crisp 1080x1350px branded ColorMatch NG Paint Mixing Card PNG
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
  showCeiling = paintType !== "Texcoat",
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
  drawRoundedRect(ctx, 64, 54, W - 128, 92, 46);
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(26,25,24,0.08)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brand mark rectangles
  drawRoundedRect(ctx, 96, 80, 22, 32, 7);
  ctx.fillStyle = "#B24A03";
  ctx.fill();
  drawRoundedRect(ctx, 110, 88, 22, 32, 7);
  ctx.fillStyle = "#1E4D3B";
  ctx.fill();

  ctx.font = '800 30px "Bricolage Grotesque", "Satoshi", sans-serif';
  ctx.fillStyle = "#171615";
  ctx.fillText("ColorMatch", 148, 111);
  const cmWidth = ctx.measureText("ColorMatch ").width;
  ctx.fillStyle = "#B24A03";
  ctx.fillText("NG", 148 + cmWidth, 111);

  // Right context pill inside header
  const tagText = `${roomName.toUpperCase()}  ·  ${paintType.toUpperCase()}`;
  ctx.font = '700 18px "Montserrat", sans-serif';
  const tagW = ctx.measureText(tagText).width + 44;
  drawRoundedRect(ctx, W - 88 - tagW, 76, tagW, 48, 24);
  ctx.fillStyle = "#F9E8DB";
  ctx.fill();
  ctx.fillStyle = "#B24A03";
  ctx.fillText(tagText, W - 88 - tagW + 22, 106);

  // 3. Hero Primary Paint Swatch Card
  const primaryHex = data?.primary?.hex || "#71B5B8";
  const heroLight = isLightColor(primaryHex);
  const heroInk = heroLight ? "#171615" : "#FFFFFF";
  const heroMuted = heroLight ? "rgba(23,22,21,0.68)" : "rgba(255,255,255,0.82)";

  drawRoundedRect(ctx, 64, 178, W - 128, 430, 44);
  ctx.fillStyle = primaryHex;
  ctx.fill();
  ctx.strokeStyle = "rgba(26,25,24,0.08)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle sheen gradient
  const sheen = ctx.createLinearGradient(64, 178, W - 64, 608);
  sheen.addColorStop(0, "rgba(255,255,255,0.22)");
  sheen.addColorStop(0.5, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(0,0,0,0.14)");
  drawRoundedRect(ctx, 64, 178, W - 128, 430, 44);
  ctx.fillStyle = sheen;
  ctx.fill();

  // Code pill top-right
  const codeLabel = `CODE ${data?.primary?.code || "—"}`;
  ctx.font = '800 24px "Manrope", sans-serif';
  const codeW = ctx.measureText(codeLabel).width + 48;
  drawRoundedRect(ctx, W - 104 - codeW, 218, codeW, 56, 28);
  ctx.fillStyle = heroLight ? "rgba(23,22,21,0.10)" : "rgba(255,255,255,0.24)";
  ctx.fill();
  ctx.fillStyle = heroInk;
  ctx.fillText(codeLabel, W - 104 - codeW + 24, 255);

  // Brand pill top-left
  ctx.font = '700 20px "Poppins", sans-serif';
  const brandW = ctx.measureText(brand).width + 40;
  drawRoundedRect(ctx, 104, 222, brandW, 48, 24);
  ctx.fillStyle = heroLight ? "rgba(23,22,21,0.08)" : "rgba(0,0,0,0.18)";
  ctx.fill();
  ctx.fillStyle = heroInk;
  ctx.fillText(brand, 124, 253);

  // Primary Color Name bottom-left
  ctx.font = '700 20px "Montserrat", sans-serif';
  ctx.fillStyle = heroMuted;
  ctx.fillText("PRIMARY WALL COLOR", 104, 466);

  ctx.font = '900 72px "Satoshi", "Bricolage Grotesque", sans-serif';
  ctx.fillStyle = heroInk;
  ctx.fillText(data?.primary?.name || "Custom Match", 104, 540);

  ctx.font = '700 26px "Manrope", sans-serif';
  ctx.fillStyle = heroMuted;
  ctx.fillText(primaryHex.toUpperCase(), 104, 582);

  // 4. Pairings Row (Interior includes Ceiling; Exterior shows Exterior pairings)
  const pairingsToShow = [
    ...(showCeiling
      ? [{ name: "Brilliant White", code: "BW", hex: "#F8F8F5", smartLabel: "CEILING" }]
      : []),
    ...nonCeilingPairings.slice(0, showCeiling ? 2 : 3),
  ];

  const gap = 24;
  const colW =
    pairingsToShow.length > 0
      ? (W - 128 - gap * (pairingsToShow.length - 1)) / pairingsToShow.length
      : W - 128;

  pairingsToShow.forEach((p, idx) => {
    const px = 64 + idx * (colW + gap);
    const py = 638;
    drawRoundedRect(ctx, px, py, colW, 146, 30);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = "rgba(26,25,24,0.08)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Swatch square
    drawRoundedRect(ctx, px + 22, py + 24, 98, 98, 22);
    ctx.fillStyle = p.hex || "#EAD8A4";
    ctx.fill();
    ctx.strokeStyle = "rgba(26,25,24,0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '700 16px "Montserrat", sans-serif';
    ctx.fillStyle = "#968E85";
    ctx.fillText((p.smartLabel || "PAIRING").toUpperCase(), px + 140, py + 54);

    ctx.font = '800 28px "Satoshi", sans-serif';
    ctx.fillStyle = "#171615";
    ctx.fillText(p.name, px + 140, py + 92);

    ctx.font = '700 21px "Manrope", sans-serif';
    ctx.fillStyle = "#625C56";
    ctx.fillText(`Code ${p.code || "—"}`, px + 140, py + 122);
  });

  // 5. Obsidian Shopkeeper Mixing Slip
  const slipY = 816;
  const slipH = 290;
  drawRoundedRect(ctx, 64, slipY, W - 128, slipH, 36);
  ctx.fillStyle = "#181614";
  ctx.fill();

  ctx.font = '700 20px "Montserrat", sans-serif';
  ctx.fillStyle = "#F2A66B";
  ctx.fillText("SHOW SHOP ASSISTANT · PAINT MIXING SLIP", 104, slipY + 56);

  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(104, slipY + 78);
  ctx.lineTo(W - 104, slipY + 78);
  ctx.stroke();
  ctx.setLineDash([]);

  const slipRows = [
    [`Main Walls (${paintType})`, `${data?.primary?.name || "—"} · ${data?.primary?.code || "—"}`],
    ...(showCeiling ? [["Ceiling (Standard)", "Brilliant White · BW"]] : []),
    ...nonCeilingPairings
      .slice(0, showCeiling ? 2 : 3)
      .map((p) => [p.smartLabel || "Accent Wall", `${p.name} · ${p.code || "—"}`]),
  ];

  slipRows.forEach(([left, right], i) => {
    const ry = slipY + 126 + i * 48;
    ctx.font = '500 24px "Geist", "Inter", sans-serif';
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.fillText(left, 104, ry);

    ctx.font = '800 25px "Manrope", sans-serif';
    ctx.fillStyle = "#FFFFFF";
    const rw = ctx.measureText(right).width;
    ctx.fillText(right, W - 104 - rw, ry);
  });

  // 6. Editorial Note + Shop Tip + Footer
  drawRoundedRect(ctx, 64, 1134, W - 128, 134, 28);
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.fill();
  ctx.strokeStyle = "rgba(26,25,24,0.06)";
  ctx.stroke();

  const noteBody = shopNote ? `${data?.reason || ""} Shop tip: ${shopNote}`.trim() : data?.reason || "";
  ctx.font = '500 21px "Geist", "Inter", sans-serif';
  ctx.fillStyle = "#625C56";
  wrapText(ctx, noteBody, 96, 1172, W - 192, 29, 3);

  ctx.font = '600 18px "Manrope", sans-serif';
  ctx.fillStyle = "#968E85";
  const footer = "Generated with ColorMatch NG · Pure Tone. Mixed Right.";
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
  return { method: "downloaded", fileName };
}
