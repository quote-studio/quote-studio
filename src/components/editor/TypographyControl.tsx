"use client";

import { useEffect, useRef, useState } from "react";
import { AlignCenter, AlignLeft, Check, ChevronDown } from "lucide-react";
import { FONT_SIZE_BOUNDS } from "@/config/canvas";
import { QUOTE_FONTS } from "@/config/fonts";
import { ColorPickerField } from "@/components/ui/ColorPickerField";
import { PanelSection } from "@/components/ui/PanelSection";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type {
  DeviceMode,
  QuoteFontId,
  TextAlign,
  TextColorMode,
  TextSizeMode,
} from "@/types/quote";

interface TypographyControlProps {
  fontId: QuoteFontId;
  textSizeMode: TextSizeMode;
  customFontSize: number;
  computedFontSize: number;
  deviceMode: DeviceMode;
  textColorMode: TextColorMode;
  customTextColor: string;
  resolvedTextColor: string;
  textAlign: TextAlign;
  onFontChange: (id: QuoteFontId) => void;
  onTextSizeModeChange: (mode: TextSizeMode) => void;
  onCustomFontSizeChange: (size: number) => void;
  onTextColorModeChange: (mode: TextColorMode) => void;
  onCustomTextColorChange: (hex: string) => void;
  onTextAlignChange: (align: TextAlign) => void;
}

export function TypographyControl({
  fontId,
  textSizeMode,
  customFontSize,
  computedFontSize,
  deviceMode,
  textColorMode,
  customTextColor,
  resolvedTextColor,
  textAlign,
  onFontChange,
  onTextSizeModeChange,
  onCustomFontSizeChange,
  onTextColorModeChange,
  onCustomTextColorChange,
  onTextAlignChange,
}: TypographyControlProps) {
  const [fontMenuOpen, setFontMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const selectedFont =
    QUOTE_FONTS.find((font) => font.id === fontId) ?? QUOTE_FONTS[0];

  useEffect(() => {
    if (!fontMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setFontMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFontMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [fontMenuOpen]);

  return (
    <PanelSection title="Typography">
      <div className="space-y-3">
        {/* Font family selector */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={fontMenuOpen}
            aria-label="Quote font family"
            onClick={() => setFontMenuOpen((open) => !open)}
            className="flex h-10 w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-left text-sm text-[var(--foreground)] hover:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span
                className="truncate text-sm"
                style={{ fontFamily: `var(${selectedFont.cssVariable}), serif` }}
              >
                {selectedFont.label}
              </span>
              <span className="shrink-0 rounded bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--muted)]">
                {selectedFont.category}
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-[var(--muted)] transition-transform ${
                fontMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {fontMenuOpen && (
            <div
              role="listbox"
              aria-label="Available quote fonts"
              className="absolute left-0 right-0 z-30 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1 shadow-lg"
            >
              {QUOTE_FONTS.map((font) => {
                const isSelected = font.id === fontId;
                return (
                  <button
                    key={font.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onFontChange(font.id);
                      setFontMenuOpen(false);
                    }}
                    className={[
                      "flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left transition-colors cursor-pointer",
                      isSelected
                        ? "bg-[var(--surface-muted)] text-[var(--foreground)]"
                        : "text-[var(--foreground)] hover:bg-[var(--surface-hover)]",
                    ].join(" ")}
                  >
                    <div className="min-w-0">
                      <div
                        className="truncate text-sm"
                        style={{
                          fontFamily: `var(${font.cssVariable}), serif`,
                        }}
                      >
                        {font.label}
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        {font.sampleNote}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-[var(--foreground)]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Text size: Auto (default) vs Custom */}
        <div className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--muted)]">
              Text Size
            </span>
            <span className="font-mono text-[11px] text-[var(--muted)]">
              {textSizeMode === "auto"
                ? `Auto · ${computedFontSize}px (${deviceMode === "desktop" ? "16:9" : "9:16"})`
                : `${customFontSize}px`}
            </span>
          </div>

          <SegmentedControl
            size="sm"
            ariaLabel="Text sizing mode"
            value={textSizeMode}
            onChange={onTextSizeModeChange}
            options={[
              { value: "auto", label: "Auto Fit" },
              { value: "custom", label: "Custom Size" },
            ]}
          />

          {textSizeMode === "custom" && (
            <div className="flex items-center gap-3 pt-1">
              <input
                type="range"
                aria-label="Custom font size"
                min={FONT_SIZE_BOUNDS.min}
                max={FONT_SIZE_BOUNDS.max}
                step={FONT_SIZE_BOUNDS.step}
                value={customFontSize}
                onChange={(e) => onCustomFontSizeChange(Number(e.target.value))}
                className="h-1.5 flex-1 accent-[var(--accent)] cursor-pointer"
              />
              <span className="w-11 text-right font-mono text-xs text-[var(--foreground)]">
                {customFontSize}px
              </span>
            </div>
          )}
        </div>

        {/* Text alignment & Text color */}
        <div className="grid grid-cols-2 gap-2">
          <SegmentedControl
            size="sm"
            ariaLabel="Text alignment"
            value={textAlign}
            onChange={onTextAlignChange}
            options={[
              {
                value: "center",
                label: "Center",
                icon: <AlignCenter className="h-3.5 w-3.5" />,
              },
              {
                value: "left",
                label: "Left",
                icon: <AlignLeft className="h-3.5 w-3.5" />,
              },
            ]}
          />

          <SegmentedControl
            size="sm"
            ariaLabel="Text color mode"
            value={textColorMode}
            onChange={onTextColorModeChange}
            options={[
              { value: "auto", label: "Auto Ink" },
              { value: "custom", label: "Custom" },
            ]}
          />
        </div>

        {textColorMode === "custom" ? (
          <ColorPickerField
            label="Text Color (16M)"
            value={customTextColor}
            onChange={onCustomTextColorChange}
          />
        ) : (
          <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs text-[var(--muted)]">
            <span>Auto contrast ink</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[var(--foreground)]">
              <span
                className="h-3.5 w-3.5 rounded-full border border-[var(--border)]"
                style={{ backgroundColor: resolvedTextColor }}
              />
              {resolvedTextColor}
            </span>
          </div>
        )}
      </div>
    </PanelSection>
  );
}
