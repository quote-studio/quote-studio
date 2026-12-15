import type { DeviceMode } from "@/types/quote";

export interface CanvasPreset {
  mode: DeviceMode;
  label: string;
  shortLabel: string;
  aspectLabel: string;
  width: number;
  height: number;
  horizontalPaddingRatio: number;
  verticalPaddingRatio: number;
}

export const CANVAS_PRESETS: Record<DeviceMode, CanvasPreset> = {
  desktop: {
    mode: "desktop",
    label: "Desktop",
    shortLabel: "Desktop",
    aspectLabel: "16:9",
    width: 1920,
    height: 1080,
    horizontalPaddingRatio: 0.14,
    verticalPaddingRatio: 0.14,
  },
  mobile: {
    mode: "mobile",
    label: "Mobile",
    shortLabel: "Mobile",
    aspectLabel: "9:16",
    width: 1080,
    height: 1920,
    horizontalPaddingRatio: 0.12,
    verticalPaddingRatio: 0.16,
  },
};

export const FONT_SIZE_BOUNDS = {
  min: 24,
  max: 140,
  step: 2,
  defaultCustom: 64,
} as const;

export function getCanvasPreset(deviceMode: DeviceMode): CanvasPreset {
  return CANVAS_PRESETS[deviceMode];
}
