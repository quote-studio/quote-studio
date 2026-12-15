"use client";

import { Monitor, Smartphone } from "lucide-react";
import { getCanvasPreset } from "@/config/canvas";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { DeviceMode, UploadedImageState } from "@/types/quote";

interface DeviceSwitcherProps {
  deviceMode: DeviceMode;
  uploadedImage: UploadedImageState | null;
  onChange: (mode: DeviceMode) => void;
}

export function DeviceSwitcher({
  deviceMode,
  uploadedImage,
  onChange,
}: DeviceSwitcherProps) {
  const preset = getCanvasPreset(deviceMode);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <div className="w-60 sm:w-64">
        <SegmentedControl
          size="sm"
          ariaLabel="Preview and export frame size"
          value={deviceMode}
          onChange={onChange}
          options={[
            {
              value: "desktop",
              label: "Desktop 16:9",
              icon: <Monitor className="h-3.5 w-3.5" />,
            },
            {
              value: "mobile",
              label: "Mobile 9:16",
              icon: <Smartphone className="h-3.5 w-3.5" />,
            },
          ]}
        />
      </div>

      <div className="hidden sm:flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11px] font-medium text-[var(--muted)]">
        <span className="font-mono text-[var(--foreground)]">
          {preset.width} × {preset.height}
        </span>
        <span>·</span>
        <span>Vector Text</span>
        {uploadedImage && (
          <>
            <span>·</span>
            <span>
              Image {uploadedImage.width}×{uploadedImage.height}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
