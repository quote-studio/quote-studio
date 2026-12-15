import { FONT_SIZE_BOUNDS, getCanvasPreset } from "@/config/canvas";
import { getResolvedCanvasFontFamily } from "@/config/fonts";
import type {
  DeviceMode,
  QuoteFontOption,
  TextAlign,
  TextSizeMode,
} from "@/types/quote";

export interface ComputedQuoteLayout {
  canvasWidth: number;
  canvasHeight: number;
  fontSize: number;
  lineHeight: number;
  lines: string[];
  authorText: string;
  authorFontSize: number;
  authorGap: number;
  firstLineY: number;
  authorY: number;
  anchorX: number;
  textAnchor: "middle" | "start";
}

let measureCanvas: HTMLCanvasElement | null = null;

function measureTextWidth(
  text: string,
  fontSize: number,
  font: QuoteFontOption,
  useCanvasMeasurement: boolean
): number {
  if (!useCanvasMeasurement || typeof document === "undefined") {
    return text.length * fontSize * 0.52;
  }
  if (!measureCanvas) {
    measureCanvas = document.createElement("canvas");
  }
  const ctx = measureCanvas.getContext("2d");
  if (!ctx) {
    return text.length * fontSize * 0.52;
  }
  ctx.font = `${font.weight} ${fontSize}px ${getResolvedCanvasFontFamily(font)}`;
  return ctx.measureText(text).width;
}

function wrapLines(
  rawText: string,
  maxWidth: number,
  fontSize: number,
  font: QuoteFontOption,
  useCanvasMeasurement: boolean
): string[] {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    return ["Your quote appears here."];
  }

  const paragraphs = normalized.split("\n");
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const trimmedParagraph = paragraph.trim();
    if (!trimmedParagraph) {
      lines.push("");
      continue;
    }

    const words = trimmedParagraph.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (
        measureTextWidth(candidate, fontSize, font, useCanvasMeasurement) <=
        maxWidth
      ) {
        currentLine = candidate;
      } else {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = "";
        }
        if (
          measureTextWidth(word, fontSize, font, useCanvasMeasurement) <=
          maxWidth
        ) {
          currentLine = word;
        } else {
          // Break unusually long single tokens cleanly
          let chunk = "";
          for (const char of word) {
            const nextChunk = chunk + char;
            if (
              measureTextWidth(nextChunk, fontSize, font, useCanvasMeasurement) >
                maxWidth &&
              chunk
            ) {
              lines.push(chunk);
              chunk = char;
            } else {
              chunk = nextChunk;
            }
          }
          currentLine = chunk;
        }
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines.length > 0 ? lines : ["Your quote appears here."];
}

function computeAutoFontSize(
  quoteText: string,
  hasAuthor: boolean,
  deviceMode: DeviceMode,
  font: QuoteFontOption,
  useCanvasMeasurement: boolean
): number {
  const preset = getCanvasPreset(deviceMode);
  const maxWidth = preset.width * (1 - preset.horizontalPaddingRatio * 2);
  const maxHeight = preset.height * (1 - preset.verticalPaddingRatio * 2);

  const startSize = deviceMode === "desktop" ? 88 : 76;
  const minSize = FONT_SIZE_BOUNDS.min;

  for (let size = startSize; size >= minSize; size -= 2) {
    const lineHeight = size * 1.34;
    const lines = wrapLines(
      quoteText,
      maxWidth,
      size,
      font,
      useCanvasMeasurement
    );
    const authorSize = Math.round(Math.max(22, Math.min(36, size * 0.44)));
    const authorBlock = hasAuthor ? Math.round(size * 0.72) + authorSize : 0;
    const totalHeight = lines.length * lineHeight + authorBlock;

    if (totalHeight <= maxHeight && lines.length <= (deviceMode === "desktop" ? 7 : 12)) {
      return size;
    }
  }

  return minSize;
}

export function computeQuoteLayout(params: {
  quoteText: string;
  authorText: string;
  deviceMode: DeviceMode;
  font: QuoteFontOption;
  textSizeMode: TextSizeMode;
  customFontSize: number;
  textAlign: TextAlign;
  useCanvasMeasurement?: boolean;
}): ComputedQuoteLayout {
  const {
    quoteText,
    authorText,
    deviceMode,
    font,
    textSizeMode,
    customFontSize,
    textAlign,
    useCanvasMeasurement = false,
  } = params;

  const preset = getCanvasPreset(deviceMode);
  const paddingX = preset.width * preset.horizontalPaddingRatio;
  const maxWidth = preset.width - paddingX * 2;
  const formattedAuthor = authorText.trim() ? `— ${authorText.trim()}` : "";

  const fontSize =
    textSizeMode === "auto"
      ? computeAutoFontSize(
          quoteText,
          Boolean(formattedAuthor),
          deviceMode,
          font,
          useCanvasMeasurement
        )
      : Math.min(FONT_SIZE_BOUNDS.max, Math.max(FONT_SIZE_BOUNDS.min, customFontSize));

  const lineHeight = Math.round(fontSize * 1.34);
  const lines = wrapLines(
    quoteText,
    maxWidth,
    fontSize,
    font,
    useCanvasMeasurement
  );

  const authorFontSize = Math.round(Math.max(20, Math.min(38, fontSize * 0.44)));
  const authorGap = formattedAuthor ? Math.round(fontSize * 0.75) : 0;

  const quoteBlockHeight = lines.length * lineHeight;
  const totalBlockHeight =
    quoteBlockHeight + (formattedAuthor ? authorGap + authorFontSize : 0);

  const topY = (preset.height - totalBlockHeight) / 2;
  // Center baseline visually within each line box
  const firstLineY = topY + lineHeight * 0.72;
  const authorY = topY + quoteBlockHeight + authorGap + authorFontSize * 0.72;

  return {
    canvasWidth: preset.width,
    canvasHeight: preset.height,
    fontSize,
    lineHeight,
    lines,
    authorText: formattedAuthor,
    authorFontSize,
    authorGap,
    firstLineY,
    authorY,
    anchorX: textAlign === "center" ? preset.width / 2 : paddingX,
    textAnchor: textAlign === "center" ? "middle" : "start",
  };
}
