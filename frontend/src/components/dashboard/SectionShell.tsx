import { ArrowDown, ArrowUp, Info } from 'lucide-react';
import type { ReactNode } from 'react';

export function DashboardPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[var(--fg)] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function ReorderButtons({
  index,
  total,
  label,
  disabled = false,
  onMove,
}: {
  index: number;
  total: number;
  label: string;
  disabled?: boolean;
  onMove: (index: number, delta: -1 | 1) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`Move up: ${label}`}
        disabled={disabled || index === 0}
        onClick={() => onMove(index, -1)}
        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg)] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-30"
      >
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`Move down: ${label}`}
        disabled={disabled || index === total - 1}
        onClick={() => onMove(index, 1)}
        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg)] hover:text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-30"
      >
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Displays consistent placement purpose, dimension/duration guidance,
 * and file format limits beneath dashboard media upload controls.
 */
export function MediaSpecHint({
  purpose,
  dimensions,
  formats,
}: {
  purpose: string;
  dimensions: string;
  formats: string;
}) {
  return (
    <div className="mt-2.5 flex items-start gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)]/70 px-3 py-2 text-[11px] leading-relaxed text-[var(--fg-muted)]">
      <Info
        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
        aria-hidden="true"
      />
      <dl className="space-y-0.5">
        <div>
          <dt className="inline font-semibold text-[var(--fg)]">Used for: </dt>
          <dd className="inline">{purpose}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-[var(--fg)]">
            Recommended size:{' '}
          </dt>
          <dd className="inline">{dimensions}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-[var(--fg)]">Formats: </dt>
          <dd className="inline">{formats}</dd>
        </div>
      </dl>
    </div>
  );
}
