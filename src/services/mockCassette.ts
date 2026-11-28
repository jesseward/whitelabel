import type { AIEnhanceOptions } from "../constants/aiStyles";

export const createMockCassette = (
  styleId: string,
  options?: AIEnhanceOptions,
): string => {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background (only visible in rounded corners)
  ctx.fillStyle = styleId === "mixtape_raw" ? "#f3f4f6" : "#111827";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Cassette Body (Full Bleed)
  ctx.fillStyle = "#374151";
  ctx.strokeStyle = "#1f2937";
  ctx.lineWidth = 12;
  const x = 0;
  const y = 0;
  const w = 600;
  const h = 400;
  const r = 30;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();

  // Cassette Center Window
  ctx.fillStyle = styleId === "mixtape_raw" ? "#1f2937" : "#111827";
  ctx.fillRect(150, 140, 300, 120);

  // Tape Reels
  ctx.fillStyle = "#9ca3af";
  ctx.beginPath();
  ctx.arc(225, 200, 30, 0, Math.PI * 2);
  ctx.arc(375, 200, 30, 0, Math.PI * 2);
  ctx.fill();

  // Teeth
  ctx.strokeStyle = "#4b5563";
  ctx.lineWidth = 4;
  for (const centerX of [225, 375]) {
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(centerX, 200);
      ctx.lineTo(centerX + Math.cos(angle) * 24, 200 + Math.sin(angle) * 24);
      ctx.stroke();
    }
  }

  if (styleId === "mixtape_raw") {
    // Maxell Markings
    ctx.fillStyle = "#f59e0b"; // Gold
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "ENERGY EFFICIENT AND ANTI-RESONANCE CASSETTE MECHANISM",
      300,
      30,
    );

    ctx.font = "900 20px sans-serif"; // Using 900 for extra bold
    ctx.fillText("XLII 90", 300, 55);

    ctx.font = "bold 10px sans-serif";
    ctx.fillText("POSITION • HIGH", 300, 75);

    // Large 'A' on the left
    ctx.fillStyle = "#10b981";
    ctx.font = "italic bold 36px serif";
    ctx.textAlign = "left";
    ctx.fillText("A", 70, 270);

    // maxell logo in middle
    ctx.fillStyle = "#ef4444";
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("maxell", 300, 105);

    // White Sticker Label
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#d1d5db";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(110, 280, 380, 90, 5);
    ctx.fill();
    ctx.stroke();

    // Noise Reduction info
    ctx.fillStyle = "#9ca3af";
    ctx.font = "bold 8px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("N.R.  YES  NO", 480, 295);

    // Title text (Handwritten)
    ctx.fillStyle = "#111827";
    ctx.font = "bold 22px 'Courier New', Courier, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    let textY = 310;
    if (options?.title) {
      ctx.fillText(options.title.toUpperCase(), 130, textY);
      textY += 25;
    }
    if (options?.dj) {
      ctx.fillStyle = "#ef4444"; // Red for DJ name
      ctx.fillText(`BY ${options.dj.toUpperCase()}`, 130, textY);
      textY += 20;
    }
    if (options?.extra) {
      ctx.fillStyle = "#4b5563";
      ctx.font = "14px 'Courier New', monospace";
      ctx.fillText(options.extra.toUpperCase(), 130, textY);
    }
  } else {
    // Rave Style
    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(80, 50, 440, 300, 10);
    ctx.stroke();

    // Title text
    ctx.fillStyle = "#06b6d4";
    ctx.font = "bold 28px 'Impact', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let textY = 95;
    if (options?.title) {
      ctx.fillText(options.title.toUpperCase(), 300, textY);
      textY += 35;
    }
    if (options?.dj) {
      ctx.fillStyle = "#a5f3fc";
      ctx.font = "bold 20px 'Impact', sans-serif";
      ctx.fillText(`DJ: ${options.dj.toUpperCase()}`, 300, textY);
    }

    // Subtitle / Extra info
    ctx.fillStyle = "#06b6d4";
    ctx.font = "12px monospace";
    const extraY = 290;
    if (options?.extra) {
      ctx.fillText(options.extra.toUpperCase(), 300, extraY);
    }

    // Simple Logos
    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(130, 200, 12, 28, Math.PI / 4, 0, Math.PI * 2);
    ctx.ellipse(130, 200, 12, 28, -Math.PI / 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#06b6d4";
    ctx.beginPath();
    ctx.arc(130, 200, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(470, 200, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(470, 200, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toDataURL("image/png");
};
