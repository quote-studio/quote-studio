import type { ReactNode } from "react";

interface PanelSectionProps {
  title: string;
  rightSlot?: ReactNode;
  children: ReactNode;
}

export function PanelSection({ title, rightSlot, children }: PanelSectionProps) {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
          {title}
        </h2>
        {rightSlot}
      </div>
      {children}
    </section>
  );
}
