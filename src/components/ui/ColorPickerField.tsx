"use client";

import { normalizeHex } from "@/lib/colorUtils";

interface ColorPickerFieldProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  disabled?: boolean;
}

export function ColorPickerField({
  label,
  value,
  onChange,
  disabled = false,
}: ColorPickerFieldProps) {
  const safeHex = normalizeHex(value);

  return (
    <label className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5">
      <span className="text-xs font-medium text-[var(--muted)] truncate">
        {label}
      </span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-[var(--foreground)] uppercase">
          {safeHex}
        </span>
        <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded-md border border-[var(--border)] shadow-xs">
          <input
            type="color"
            aria-label={label}
            value={safeHex}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute -inset-2 h-10 w-10 cursor-pointer border-0 bg-transparent p-0"
          />
        </span>
      </div>
    </label>
  );
}
