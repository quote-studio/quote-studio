import type { ReactNode } from "react";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "sm" | "md";
  disabled?: boolean;
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  size = "md",
  disabled = false,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        "inline-flex w-full items-center rounded-lg bg-[var(--surface-muted)] p-1 border border-[var(--border)]",
        disabled ? "opacity-50 pointer-events-none" : "",
      ].join(" ")}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={[
              "flex-1 inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-all duration-150 cursor-pointer",
              size === "sm" ? "h-7 px-2 text-xs" : "h-8 px-3 text-xs sm:text-sm",
              selected
                ? "bg-[var(--surface)] text-[var(--foreground)] shadow-xs border border-[var(--border)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)] border border-transparent",
            ].join(" ")}
          >
            {option.icon}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
