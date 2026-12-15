"use client";

import { useRef, useState } from "react";
import { ImagePlus, Palette, Sparkles, Trash2 } from "lucide-react";
import {
  GRADIENT_PRESETS,
  GRADIENT_STYLE_OPTIONS,
  SOLID_COLOR_PRESETS,
} from "@/config/palettes";
import { normalizeHex } from "@/lib/colorUtils";
import { Button } from "@/components/ui/Button";
import { ColorPickerField } from "@/components/ui/ColorPickerField";
import { PanelSection } from "@/components/ui/PanelSection";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type {
  BackgroundMode,
  GradientConfig,
  GradientPreset,
  GradientStyle,
  UploadedImageState,
} from "@/types/quote";

interface BackgroundControlProps {
  backgroundMode: BackgroundMode;
  solidColor: string;
  gradient: GradientConfig;
  uploadedImage: UploadedImageState | null;
  imageOverlayOpacity: number;
  onBackgroundModeChange: (mode: BackgroundMode) => void;
  onSolidColorChange: (hex: string) => void;
  onGradientChange: (patch: Partial<GradientConfig>) => void;
  onApplyGradientPreset: (preset: GradientPreset) => void;
  onUploadImage: (file: File) => void;
  onRemoveImage: () => void;
  onImageOverlayChange: (opacity: number) => void;
}

function getCssGradientPreview(gradient: GradientConfig): string {
  const { startColor, endColor, style } = gradient;
  switch (style) {
    case "radial":
      return `radial-gradient(circle at center, ${startColor}, ${endColor})`;
    case "linear-45":
      return `linear-gradient(45deg, ${startColor}, ${endColor})`;
    case "linear-90":
      return `linear-gradient(90deg, ${startColor}, ${endColor})`;
    case "linear-180":
      return `linear-gradient(180deg, ${startColor}, ${endColor})`;
    case "linear-135":
    default:
      return `linear-gradient(135deg, ${startColor}, ${endColor})`;
  }
}

export function BackgroundControl({
  backgroundMode,
  solidColor,
  gradient,
  uploadedImage,
  imageOverlayOpacity,
  onBackgroundModeChange,
  onSolidColorChange,
  onGradientChange,
  onApplyGradientPreset,
  onUploadImage,
  onRemoveImage,
  onImageOverlayChange,
}: BackgroundControlProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const hasImageOverride = uploadedImage !== null;

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) {
      onUploadImage(file);
    }
  };

  return (
    <PanelSection title="Background">
      <div className="space-y-3">
        <SegmentedControl
          size="sm"
          ariaLabel="Background type"
          value={hasImageOverride ? "image" : backgroundMode}
          onChange={(nextMode) => {
            if (hasImageOverride && nextMode !== "image") {
              onRemoveImage();
            }
            onBackgroundModeChange(nextMode);
          }}
          options={[
            {
              value: "solid",
              label: "Solid",
              icon: <Palette className="h-3.5 w-3.5" />,
            },
            {
              value: "gradient",
              label: "Gradient",
              icon: <Sparkles className="h-3.5 w-3.5" />,
            },
            {
              value: "image",
              label: "Image",
              icon: <ImagePlus className="h-3.5 w-3.5" />,
            },
          ]}
        />

        {hasImageOverride && uploadedImage ? (
          <div className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
            <div className="flex items-start gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={uploadedImage.dataUrl}
                alt="Uploaded quote background"
                className="h-14 w-14 shrink-0 rounded-md border border-[var(--border)] object-cover"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="truncate text-xs font-medium text-[var(--foreground)]">
                  {uploadedImage.fileName}
                </p>
                <p className="text-[11px] text-[var(--muted)]">
                  {uploadedImage.width} × {uploadedImage.height} px ·{" "}
                  {uploadedImage.detectedOrientation === "desktop"
                    ? "Landscape (Desktop)"
                    : "Portrait (Mobile)"}
                </p>
                <p className="text-[11px] text-[var(--muted)]">
                  Color & gradient disabled while image is active.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted)]">Readability Dim</span>
                <span className="font-mono text-[var(--foreground)]">
                  {Math.round(imageOverlayOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                aria-label="Image readability dim"
                min={0}
                max={0.65}
                step={0.05}
                value={imageOverlayOpacity}
                onChange={(e) => onImageOverlayChange(Number(e.target.value))}
                className="h-1.5 w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => fileInputRef.current?.click()}
              >
                Replace Image
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onRemoveImage}
                aria-label="Remove uploaded image"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </Button>
            </div>
          </div>
        ) : backgroundMode === "solid" ? (
          <div className="space-y-3">
            <div className="grid grid-cols-5 gap-2">
              {SOLID_COLOR_PRESETS.map((preset) => {
                const selected =
                  normalizeHex(solidColor) === normalizeHex(preset.hex);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.name}
                    aria-label={preset.name}
                    aria-pressed={selected}
                    onClick={() => onSolidColorChange(preset.hex)}
                    className={[
                      "h-8 w-full rounded-md border transition-transform cursor-pointer",
                      selected
                        ? "ring-2 ring-[var(--ring)] ring-offset-2 ring-offset-[var(--surface)] border-transparent scale-95"
                        : "border-[var(--border)] hover:scale-105",
                    ].join(" ")}
                    style={{ backgroundColor: preset.hex }}
                  />
                );
              })}
            </div>

            <ColorPickerField
              label="Custom Color (16M)"
              value={solidColor}
              onChange={onSolidColorChange}
            />
          </div>
        ) : backgroundMode === "gradient" ? (
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2">
              {GRADIENT_PRESETS.map((preset) => {
                const selected =
                  normalizeHex(gradient.startColor) ===
                    normalizeHex(preset.startColor) &&
                  normalizeHex(gradient.endColor) ===
                    normalizeHex(preset.endColor) &&
                  gradient.style === preset.style;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.name}
                    aria-label={preset.name}
                    aria-pressed={selected}
                    onClick={() => onApplyGradientPreset(preset)}
                    className={[
                      "h-9 w-full rounded-md border transition-transform cursor-pointer",
                      selected
                        ? "ring-2 ring-[var(--ring)] ring-offset-2 ring-offset-[var(--surface)] border-transparent scale-95"
                        : "border-[var(--border)] hover:scale-105",
                    ].join(" ")}
                    style={{
                      background: getCssGradientPreview({
                        startColor: preset.startColor,
                        endColor: preset.endColor,
                        style: preset.style,
                      }),
                    }}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <ColorPickerField
                label="Start"
                value={gradient.startColor}
                onChange={(startColor) => onGradientChange({ startColor })}
              />
              <ColorPickerField
                label="End"
                value={gradient.endColor}
                onChange={(endColor) => onGradientChange({ endColor })}
              />
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--muted)]">
                Gradient Style
              </span>
              <select
                aria-label="Gradient style"
                value={gradient.style}
                onChange={(e) =>
                  onGradientChange({ style: e.target.value as GradientStyle })
                }
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm text-[var(--foreground)] focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/20 cursor-pointer"
              >
                {GRADIENT_STYLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={[
              "flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center transition-colors cursor-pointer",
              isDragging
                ? "border-[var(--ring)] bg-[var(--surface-muted)]"
                : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]",
            ].join(" ")}
          >
            <ImagePlus className="h-6 w-6 text-[var(--muted)]" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-[var(--foreground)]">
                Drop an image or click to upload
              </p>
              <p className="text-[11px] text-[var(--muted)]">
                PNG, JPG, WebP · Auto-detects Desktop or Mobile size
              </p>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="sr-only"
          aria-label="Upload background image"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
    </PanelSection>
  );
}
