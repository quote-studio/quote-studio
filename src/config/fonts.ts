import type { QuoteFontId, QuoteFontOption } from "@/types/quote";

export const QUOTE_FONTS: QuoteFontOption[] = [
  {
    id: "playfair",
    label: "Playfair Display",
    category: "Editorial Serif",
    cssVariable: "--font-playfair",
    svgFontFamily: "'Playfair Display', Georgia, serif",
    weight: 600,
    italicAuthor: true,
    sampleNote: "Classic magazine contrast",
  },
  {
    id: "lora",
    label: "Lora",
    category: "Classic Book",
    cssVariable: "--font-lora",
    svgFontFamily: "'Lora', Georgia, serif",
    weight: 500,
    italicAuthor: true,
    sampleNote: "Warm literary serif",
  },
  {
    id: "merriweather",
    label: "Merriweather",
    category: "Classic Book",
    cssVariable: "--font-merriweather",
    svgFontFamily: "'Merriweather', Georgia, serif",
    weight: 400,
    italicAuthor: false,
    sampleNote: "Highly legible print body",
  },
  {
    id: "cormorant",
    label: "Cormorant Garamond",
    category: "Editorial Serif",
    cssVariable: "--font-cormorant",
    svgFontFamily: "'Cormorant Garamond', Garamond, serif",
    weight: 600,
    italicAuthor: true,
    sampleNote: "Poetic high-fashion serif",
  },
  {
    id: "baskerville",
    label: "Libre Baskerville",
    category: "Classic Book",
    cssVariable: "--font-baskerville",
    svgFontFamily: "'Libre Baskerville', Baskerville, serif",
    weight: 400,
    italicAuthor: true,
    sampleNote: "Timeless book typography",
  },
  {
    id: "dm-serif",
    label: "DM Serif Display",
    category: "Editorial Serif",
    cssVariable: "--font-dm-serif",
    svgFontFamily: "'DM Serif Display', Georgia, serif",
    weight: 400,
    italicAuthor: false,
    sampleNote: "Bold headline statement",
  },
  {
    id: "inter",
    label: "Inter",
    category: "Modern Sans",
    cssVariable: "--font-inter",
    svgFontFamily: "'Inter', system-ui, sans-serif",
    weight: 500,
    italicAuthor: false,
    sampleNote: "Clean Swiss precision",
  },
  {
    id: "space-grotesk",
    label: "Space Grotesk",
    category: "Modern Sans",
    cssVariable: "--font-space-grotesk",
    svgFontFamily: "'Space Grotesk', system-ui, sans-serif",
    weight: 500,
    italicAuthor: false,
    sampleNote: "Crisp modern character",
  },
];

export function getQuoteFont(fontId: QuoteFontId): QuoteFontOption {
  return QUOTE_FONTS.find((f) => f.id === fontId) ?? QUOTE_FONTS[0];
}

export function getResolvedCanvasFontFamily(font: QuoteFontOption): string {
  if (typeof document !== "undefined") {
    const resolved = getComputedStyle(document.documentElement)
      .getPropertyValue(font.cssVariable)
      .trim();
    if (resolved) {
      return resolved;
    }
  }
  return font.svgFontFamily;
}
