"use client";

import { Download, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { ActionState, ExportFormat, GeneratedOutput } from "@/types/quote";

interface GenerateActionBarProps {
  exportFormat: ExportFormat;
  actionState: ActionState;
  isGenerating: boolean;
  generatedOutput: GeneratedOutput | null;
  errorMessage: string | null;
  onFormatChange: (format: ExportFormat) => void;
  onPrimaryAction: () => void;
}

export function GenerateActionBar({
  exportFormat,
  actionState,
  isGenerating,
  generatedOutput,
  errorMessage,
  onFormatChange,
  onPrimaryAction,
}: GenerateActionBarProps) {
  const isReadyToDownload = actionState === "download" && generatedOutput !== null;

  return (
    <div className="space-y-2.5">
      {errorMessage && (
        <p
          role="alert"
          className="rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs text-red-600 dark:text-red-400"
        >
          {errorMessage}
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--muted)]">Format</span>
        <div className="w-48">
          <SegmentedControl
            size="sm"
            ariaLabel="Download file format"
            value={exportFormat}
            onChange={onFormatChange}
            options={[
              { value: "png", label: "PNG" },
              { value: "webp", label: "WebP" },
              { value: "svg", label: "SVG" },
            ]}
          />
        </div>
      </div>

      <Button
        variant={isReadyToDownload ? "success" : "primary"}
        size="lg"
        fullWidth
        disabled={isGenerating}
        onClick={onPrimaryAction}
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Generating…</span>
          </>
        ) : isReadyToDownload ? (
          <>
            <Download className="h-4 w-4" />
            <span>
              Download {generatedOutput.format.toUpperCase()} ({generatedOutput.width}×
              {generatedOutput.height})
            </span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Generate</span>
          </>
        )}
      </Button>
    </div>
  );
}
