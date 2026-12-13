'use client';

import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';
import messages from '@/messages/en.json';

export function ShareProjectButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const t = messages.portfolio;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`${t.shareProject}: ${title}`}
      className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-elevated)] px-4 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
      ) : (
        <Share2 className="h-3.5 w-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
      )}
      <span>{copied ? t.linkCopied : t.shareProject}</span>
    </button>
  );
}
