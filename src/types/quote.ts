export type DeviceMode = "desktop" | "mobile";

export type BackgroundMode = "solid" | "gradient" | "image";

export type GradientStyle =
  | "linear-135"
  | "linear-45"
  | "linear-90"
  | "linear-180"
  | "radial";

export type TextSizeMode = "auto" | "custom";

export type TextColorMode = "auto" | "custom";

export type TextAlign = "center" | "left";

export type ExportFormat = "png" | "webp" | "svg";

export type ActionState = "generate" | "download";

export type QuoteFontId =
  | "playfair"
  | "lora"
  | "merriweather"
  | "cormorant"
  | "baskerville"
  | "dm-serif"
  | "inter"
  | "space-grotesk";

export interface QuoteFontOption {
  id: QuoteFontId;
  label: string;
  category: "Editorial Serif" | "Classic Book" | "Modern Sans";
  /** Actual CSS font-family name registered by next/font/google or fallback */
  cssVariable: string;
  svgFontFamily: string;
  weight: number;
  italicAuthor: boolean;
  sampleNote: string;
}

export interface SolidColorPreset {
  id: string;
  name: string;
  hex: string;
}

export interface GradientPreset {
  id: string;
  name: string;
  startColor: string;
  endColor: string;
  style: GradientStyle;
}

export interface GradientConfig {
  startColor: string;
  endColor: string;
  style: GradientStyle;
}

export interface UploadedImageState {
  dataUrl: string;
  width: number;
  height: number;
  fileName: string;
  detectedOrientation: DeviceMode;
}

export interface QuoteEditorState {
  quoteText: string;
  authorText: string;
  fontId: QuoteFontId;
  textSizeMode: TextSizeMode;
  customFontSize: number;
  textColorMode: TextColorMode;
  customTextColor: string;
  textAlign: TextAlign;
  deviceMode: DeviceMode;
  backgroundMode: BackgroundMode;
  solidColor: string;
  gradient: GradientConfig;
  uploadedImage: UploadedImageState | null;
  imageOverlayOpacity: number;
  exportFormat: ExportFormat;
}

export interface GeneratedOutput {
  blobUrl: string;
  fileName: string;
  format: ExportFormat;
  width: number;
  height: number;
}
