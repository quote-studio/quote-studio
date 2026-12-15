"use client";

import { useId } from "react";
import { getGradientCoords } from "@/lib/exportQuote";
import type { ComputedQuoteLayout } from "@/lib/textLayout";
import type { QuoteEditorState, QuoteFontOption } from "@/types/quote";

interface QuoteSvgCanvasProps {
  state: QuoteEditorState;
  layout: ComputedQuoteLayout;
  font: QuoteFontOption;
  textColor: string;
}

export function QuoteSvgCanvas({
  state,
  layout,
  font,
  textColor,
}: QuoteSvgCanvasProps) {
  const gradientId = useId();
  const { canvasWidth: w, canvasHeight: h } = layout;
  const hasImage = state.uploadedImage !== null;
  const gradientCoords = getGradientCoords(state.gradient.style);
  const resolvedFontFamily = `var(${font.cssVariable}), ${font.svgFontFamily}`;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`Live quote preview for ${state.deviceMode} (${w} by ${h})`}
      className="max-h-full max-w-full h-auto w-auto rounded-xl border border-[var(--border)] shadow-xl select-none transition-all duration-200"
    >
      {!hasImage && state.backgroundMode === "gradient" && (
        <defs>
          {state.gradient.style === "radial" ? (
            <radialGradient id={gradientId} cx="50%" cy="50%" r="72%">
              <stop offset="0%" stopColor={state.gradient.startColor} />
              <stop offset="100%" stopColor={state.gradient.endColor} />
            </radialGradient>
          ) : (
            <linearGradient
              id={gradientId}
              x1={gradientCoords.x1}
              y1={gradientCoords.y1}
              x2={gradientCoords.x2}
              y2={gradientCoords.y2}
            >
              <stop offset="0%" stopColor={state.gradient.startColor} />
              <stop offset="100%" stopColor={state.gradient.endColor} />
            </linearGradient>
          )}
        </defs>
      )}

      {/* Background layer: uploaded image overrides solid & gradient */}
      {hasImage && state.uploadedImage ? (
        <>
          <image
            href={state.uploadedImage.dataUrl}
            x={0}
            y={0}
            width={w}
            height={h}
            preserveAspectRatio="xMidYMid slice"
          />
          {state.imageOverlayOpacity > 0 && (
            <rect
              x={0}
              y={0}
              width={w}
              height={h}
              fill="#000000"
              fillOpacity={state.imageOverlayOpacity}
            />
          )}
        </>
      ) : state.backgroundMode === "gradient" ? (
        <rect x={0} y={0} width={w} height={h} fill={`url(#${gradientId})`} />
      ) : (
        <rect x={0} y={0} width={w} height={h} fill={state.solidColor} />
      )}

      {/* Vector quote text */}
      <text
        textAnchor={layout.textAnchor}
        fill={textColor}
        fontFamily={resolvedFontFamily}
        fontSize={layout.fontSize}
        fontWeight={font.weight}
      >
        {layout.lines.map((line, index) => (
          <tspan
            key={`${index}-${line}`}
            x={layout.anchorX}
            y={layout.firstLineY + index * layout.lineHeight}
          >
            {line === "" ? "\u00A0" : line}
          </tspan>
        ))}
      </text>

      {layout.authorText && (
        <text
          x={layout.anchorX}
          y={layout.authorY}
          textAnchor={layout.textAnchor}
          fill={textColor}
          fillOpacity={0.82}
          fontFamily={resolvedFontFamily}
          fontSize={layout.authorFontSize}
          fontWeight={400}
          fontStyle={font.italicAuthor ? "italic" : "normal"}
        >
          {layout.authorText}
        </text>
      )}
    </svg>
  );
}
