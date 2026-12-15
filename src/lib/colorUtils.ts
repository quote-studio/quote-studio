import type { BackgroundMode, GradientConfig, UploadedImageState } from "@/types/quote";

export function isValidHex(value: string): boolean {
  return /^#([0-9A-Fa-f]{6})$/.test(value.trim());
}

export function normalizeHex(value: string, fallback = "#111113"): string {
  const trimmed = value.trim();
  if (/^#([0-9A-Fa-f]{6})$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  if (/^([0-9A-Fa-f]{6})$/.test(trimmed)) {
    return `#${trimmed.toUpperCase()}`;
  }
  return fallback;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = normalizeHex(hex, "#111113").slice(1);
  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  };
}

function linearizeChannel(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** WCAG 2.1 relative luminance in range [0, 1] */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

export function pickReadableInk(luminance: number): "#FFFFFF" | "#111113" {
  return luminance > 0.38 ? "#111113" : "#FFFFFF";
}

export function resolveAutoTextColor(params: {
  backgroundMode: BackgroundMode;
  solidColor: string;
  gradient: GradientConfig;
  uploadedImage: (UploadedImageState & { centerLuminance?: number }) | null;
  imageOverlayOpacity: number;
}): "#FFFFFF" | "#111113" {
  const {
    backgroundMode,
    solidColor,
    gradient,
    uploadedImage,
    imageOverlayOpacity,
  } = params;

  if (uploadedImage !== null || backgroundMode === "image") {
    const baseLum = uploadedImage?.centerLuminance ?? 0.25;
    // Dark scrim lowers effective luminance beneath text
    const effectiveLum = baseLum * (1 - imageOverlayOpacity);
    return pickReadableInk(effectiveLum);
  }

  if (backgroundMode === "gradient") {
    const avgLum =
      (getRelativeLuminance(gradient.startColor) +
        getRelativeLuminance(gradient.endColor)) /
      2;
    return pickReadableInk(avgLum);
  }

  return pickReadableInk(getRelativeLuminance(solidColor));
}
