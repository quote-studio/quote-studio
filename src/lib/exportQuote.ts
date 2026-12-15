import { getResolvedCanvasFontFamily } from "@/config/fonts";
import type { ComputedQuoteLayout } from "@/lib/textLayout";
import type {
  DeviceMode,
  ExportFormat,
  GeneratedOutput,
  GradientStyle,
  QuoteEditorState,
  QuoteFontOption,
} from "@/types/quote";

export function buildQuoteFileName(
  quoteText: string,
  deviceMode: DeviceMode,
  format: ExportFormat
): string {
  const words = (quoteText.replace(/['’]/g, "").match(/[\p{L}\p{N}]+/gu) ?? [])
    .slice(0, 5)
    .map((word) => word.toLowerCase());

  let slug = "";
  for (const word of words) {
    const candidate = slug ? `${slug}-${word}` : word;
    if (candidate.length > 48 && slug) break;
    slug = candidate;
  }

  const baseName = slug ? slug.slice(0, 48).replace(/-+$/, "") : "quote";
  return `${baseName}-${deviceMode}.${format}`;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function getGradientCoords(style: GradientStyle): {
  x1: string;
  y1: string;
  x2: string;
  y2: string;
} {
  switch (style) {
    case "linear-45":
      return { x1: "0%", y1: "100%", x2: "100%", y2: "0%" };
    case "linear-90":
      return { x1: "0%", y1: "50%", x2: "100%", y2: "50%" };
    case "linear-180":
      return { x1: "50%", y1: "0%", x2: "50%", y2: "100%" };
    case "linear-135":
    default:
      return { x1: "0%", y1: "0%", x2: "100%", y2: "100%" };
  }
}

export function buildStandaloneSvg(params: {
  state: QuoteEditorState;
  layout: ComputedQuoteLayout;
  font: QuoteFontOption;
  textColor: string;
}): string {
  const { state, layout, font, textColor } = params;
  const { canvasWidth: w, canvasHeight: h } = layout;
  const hasImage = state.uploadedImage !== null;

  let defs = "";
  let backgroundLayer = "";

  if (hasImage && state.uploadedImage) {
    backgroundLayer = `<image href="${escapeXml(state.uploadedImage.dataUrl)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" />`;
    if (state.imageOverlayOpacity > 0) {
      backgroundLayer += `\n  <rect x="0" y="0" width="${w}" height="${h}" fill="#000000" fill-opacity="${state.imageOverlayOpacity.toFixed(2)}" />`;
    }
  } else if (state.backgroundMode === "gradient") {
    if (state.gradient.style === "radial") {
      defs = `<defs>
    <radialGradient id="quote-bg" cx="50%" cy="50%" r="72%">
      <stop offset="0%" stop-color="${escapeXml(state.gradient.startColor)}" />
      <stop offset="100%" stop-color="${escapeXml(state.gradient.endColor)}" />
    </radialGradient>
  </defs>`;
    } else {
      const coords = getGradientCoords(state.gradient.style);
      defs = `<defs>
    <linearGradient id="quote-bg" x1="${coords.x1}" y1="${coords.y1}" x2="${coords.x2}" y2="${coords.y2}">
      <stop offset="0%" stop-color="${escapeXml(state.gradient.startColor)}" />
      <stop offset="100%" stop-color="${escapeXml(state.gradient.endColor)}" />
    </linearGradient>
  </defs>`;
    }
    backgroundLayer = `<rect x="0" y="0" width="${w}" height="${h}" fill="url(#quote-bg)" />`;
  } else {
    backgroundLayer = `<rect x="0" y="0" width="${w}" height="${h}" fill="${escapeXml(state.solidColor)}" />`;
  }

  const tspans = layout.lines
    .map((line, index) => {
      const y = layout.firstLineY + index * layout.lineHeight;
      const safeLine = line === "" ? "&#160;" : escapeXml(line);
      return `<tspan x="${layout.anchorX}" y="${y}">${safeLine}</tspan>`;
    })
    .join("\n      ");

  const authorNode = layout.authorText
    ? `\n  <text x="${layout.anchorX}" y="${layout.authorY}" text-anchor="${layout.textAnchor}" fill="${escapeXml(textColor)}" fill-opacity="0.82" font-family="${escapeXml(font.svgFontFamily)}" font-size="${layout.authorFontSize}" font-weight="400"${font.italicAuthor ? ' font-style="italic"' : ""}>${escapeXml(layout.authorText)}</text>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  ${defs}
  ${backgroundLayer}
  <text text-anchor="${layout.textAnchor}" fill="${escapeXml(textColor)}" font-family="${escapeXml(font.svgFontFamily)}" font-size="${layout.fontSize}" font-weight="${font.weight}">
      ${tspans}
  </text>${authorNode}
</svg>`;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  targetW: number,
  targetH: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = targetW / targetH;
  let drawW = targetW;
  let drawH = targetH;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > targetRatio) {
    drawH = targetH;
    drawW = targetH * imgRatio;
    offsetX = (targetW - drawW) / 2;
  } else {
    drawW = targetW;
    drawH = targetW / imgRatio;
    offsetY = (targetH - drawH) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image for export."));
    img.src = src;
  });
}

function createCanvasGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  style: GradientStyle,
  startColor: string,
  endColor: string
): CanvasGradient {
  if (style === "radial") {
    const r = Math.hypot(w, h) * 0.52;
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, r);
    grad.addColorStop(0, startColor);
    grad.addColorStop(1, endColor);
    return grad;
  }

  let x0 = 0;
  let y0 = 0;
  let x1 = w;
  let y1 = h;

  if (style === "linear-45") {
    x0 = 0;
    y0 = h;
    x1 = w;
    y1 = 0;
  } else if (style === "linear-90") {
    x0 = 0;
    y0 = h / 2;
    x1 = w;
    y1 = h / 2;
  } else if (style === "linear-180") {
    x0 = w / 2;
    y0 = 0;
    x1 = w / 2;
    y1 = h;
  }

  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, startColor);
  grad.addColorStop(1, endColor);
  return grad;
}

export async function generateQuoteOutput(params: {
  state: QuoteEditorState;
  layout: ComputedQuoteLayout;
  font: QuoteFontOption;
  textColor: string;
}): Promise<GeneratedOutput> {
  const { state, layout, font, textColor } = params;
  const { canvasWidth: w, canvasHeight: h } = layout;
  const format: ExportFormat = state.exportFormat;
  const fileName = buildQuoteFileName(state.quoteText, state.deviceMode, format);

  if (format === "svg") {
    const svgString = buildStandaloneSvg({ state, layout, font, textColor });
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    return {
      blobUrl: URL.createObjectURL(blob),
      fileName,
      format,
      width: w,
      height: h,
    };
  }

  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  // Layer 1: Background (image overrides solid/gradient)
  if (state.uploadedImage !== null) {
    const img = await loadImage(state.uploadedImage.dataUrl);
    drawCoverImage(ctx, img, w, h);
    if (state.imageOverlayOpacity > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${state.imageOverlayOpacity})`;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (state.backgroundMode === "gradient") {
    ctx.fillStyle = createCanvasGradient(
      ctx,
      w,
      h,
      state.gradient.style,
      state.gradient.startColor,
      state.gradient.endColor
    );
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = state.solidColor;
    ctx.fillRect(0, 0, w, h);
  }

  // Layer 2: Crisp typography matching exact SVG layout coordinates
  const resolvedFamily = getResolvedCanvasFontFamily(font);
  ctx.fillStyle = textColor;
  ctx.textAlign = state.textAlign === "center" ? "center" : "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `${font.weight} ${layout.fontSize}px ${resolvedFamily}`;

  layout.lines.forEach((line, index) => {
    const y = layout.firstLineY + index * layout.lineHeight;
    if (line !== "") {
      ctx.fillText(line, layout.anchorX, y);
    }
  });

  if (layout.authorText) {
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.font = `${font.italicAuthor ? "italic " : ""}400 ${layout.authorFontSize}px ${resolvedFamily}`;
    ctx.fillText(layout.authorText, layout.anchorX, layout.authorY);
    ctx.restore();
  }

  const mimeType = format === "webp" ? "image/webp" : "image/png";
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error(`Failed to export ${format.toUpperCase()} image.`));
      },
      mimeType,
      0.96
    );
  });

  return {
    blobUrl: URL.createObjectURL(blob),
    fileName,
    format,
    width: w,
    height: h,
  };
}

export function triggerFileDownload(blobUrl: string, fileName: string): void {
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
