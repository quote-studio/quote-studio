import type { GradientPreset, GradientStyle, SolidColorPreset } from "@/types/quote";

export const SOLID_COLOR_PRESETS: SolidColorPreset[] = [
  { id: "obsidian", name: "Obsidian Ink", hex: "#111113" },
  { id: "slate-night", name: "Slate Night", hex: "#1E293B" },
  { id: "forest-deep", name: "Deep Pine", hex: "#14281D" },
  { id: "espresso", name: "Espresso", hex: "#231917" },
  { id: "warm-paper", name: "Warm Paper", hex: "#F5F2EB" },
  { id: "ivory-stone", name: "Ivory Stone", hex: "#EAE6DF" },
  { id: "sage-mist", name: "Sage Mist", hex: "#DCE5DE" },
  { id: "terracotta", name: "Terracotta", hex: "#9A4A38" },
  { id: "cobalt", name: "Editorial Blue", hex: "#1D4ED8" },
  { id: "plum", name: "Muted Plum", hex: "#3B1D36" },
];

export const GRADIENT_PRESETS: GradientPreset[] = [
  {
    id: "midnight-slate",
    name: "Midnight Slate",
    startColor: "#0F172A",
    endColor: "#334155",
    style: "linear-135",
  },
  {
    id: "warm-linen",
    name: "Warm Linen",
    startColor: "#FAF7F0",
    endColor: "#E5DEC9",
    style: "linear-180",
  },
  {
    id: "nordic-dusk",
    name: "Nordic Dusk",
    startColor: "#1E1B4B",
    endColor: "#312E81",
    style: "linear-135",
  },
  {
    id: "moss-stone",
    name: "Moss & Stone",
    startColor: "#182B24",
    endColor: "#355E4B",
    style: "linear-45",
  },
  {
    id: "amber-clay",
    name: "Amber Clay",
    startColor: "#7C2D12",
    endColor: "#C2410C",
    style: "linear-135",
  },
  {
    id: "soft-rose",
    name: "Soft Quartz",
    startColor: "#FDF2F8",
    endColor: "#E9D5FF",
    style: "radial",
  },
  {
    id: "ocean-abyss",
    name: "Ocean Abyss",
    startColor: "#0C4A6E",
    endColor: "#0F172A",
    style: "linear-180",
  },
  {
    id: "graphite-halo",
    name: "Graphite Halo",
    startColor: "#27272A",
    endColor: "#09090B",
    style: "radial",
  },
];

export const GRADIENT_STYLE_OPTIONS: {
  value: GradientStyle;
  label: string;
}[] = [
  { value: "linear-135", label: "Diagonal (135°)" },
  { value: "linear-45", label: "Diagonal (45°)" },
  { value: "linear-90", label: "Horizontal (90°)" },
  { value: "linear-180", label: "Vertical (180°)" },
  { value: "radial", label: "Radial Center" },
];
