"use client";

import { DeviceSwitcher } from "@/components/preview/DeviceSwitcher";
import { QuoteSvgCanvas } from "@/components/preview/QuoteSvgCanvas";
import type { ComputedQuoteLayout } from "@/lib/textLayout";
import type {
  DeviceMode,
  QuoteEditorState,
  QuoteFontOption,
} from "@/types/quote";

interface PreviewStageProps {
  state: QuoteEditorState;
  layout: ComputedQuoteLayout;
  font: QuoteFontOption;
  textColor: string;
  onDeviceModeChange: (mode: DeviceMode) => void;
}

export function PreviewStage({
  state,
  layout,
  font,
  textColor,
  onDeviceModeChange,
}: PreviewStageProps) {
  return (
    <main className="relative flex min-h-0 flex-1 flex-col bg-[var(--canvas-stage)]">
      {/* Top bar of middle preview: Desktop vs Mobile switcher */}
      <header className="flex shrink-0 items-center justify-center border-b border-[var(--border)] bg-[var(--surface)]/80 px-4 py-2.5 backdrop-blur-sm">
        <DeviceSwitcher
          deviceMode={state.deviceMode}
          uploadedImage={state.uploadedImage}
          onChange={onDeviceModeChange}
        />
      </header>

      {/* Centered live vector preview */}
      <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-8 lg:p-10">
        <QuoteSvgCanvas
          state={state}
          layout={layout}
          font={font}
          textColor={textColor}
        />
      </div>
    </main>
  );
}
