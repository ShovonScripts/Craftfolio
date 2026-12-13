import Link from 'next/link';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border)] bg-[var(--bg-elevated)]/60 px-6 py-14 text-center">
      {icon && <div className="mb-4 text-[var(--fg-muted)]">{icon}</div>}
      <h3 className="text-base font-semibold text-[var(--fg)]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[var(--fg-muted)]">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-6 inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionHref && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex min-h-[44px] items-center rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
