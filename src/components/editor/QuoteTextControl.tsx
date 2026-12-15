"use client";

import { X } from "lucide-react";
import { PanelSection } from "@/components/ui/PanelSection";

interface QuoteTextControlProps {
  quoteText: string;
  authorText: string;
  onQuoteChange: (value: string) => void;
  onAuthorChange: (value: string) => void;
}

export function QuoteTextControl({
  quoteText,
  authorText,
  onQuoteChange,
  onAuthorChange,
}: QuoteTextControlProps) {
  return (
    <PanelSection
      title="Quote"
      rightSlot={
        quoteText.length > 0 ? (
          <button
            type="button"
            onClick={() => onQuoteChange("")}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer transition-colors"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        ) : null
      }
    >
      <div className="space-y-2.5">
        <div className="relative">
          <textarea
            value={quoteText}
            onChange={(e) => onQuoteChange(e.target.value)}
            rows={4}
            placeholder="Write your quote here..."
            aria-label="Quote text"
            className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm leading-relaxed text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/20 transition-shadow"
          />
          <span className="pointer-events-none absolute bottom-2 right-2.5 text-[11px] tabular-nums text-[var(--muted)]">
            {quoteText.length}
          </span>
        </div>

        <input
          type="text"
          value={authorText}
          onChange={(e) => onAuthorChange(e.target.value)}
          placeholder="Author name (optional)"
          aria-label="Quote author"
          className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/20 transition-shadow"
        />
      </div>
    </PanelSection>
  );
}
