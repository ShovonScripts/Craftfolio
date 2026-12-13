import type { ReactNode } from 'react';
import Link from 'next/link';
import messages from '@/messages/en.json';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, rgba(229, 180, 84, 0.09), transparent 48%)',
        }}
      />
      <header className="relative mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-md text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          ← {messages.common.backToPortfolio}
        </Link>
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-amber-400">
          {messages.common.appName}
        </span>
      </header>

      <main className="relative mx-auto w-full max-w-md py-8">{children}</main>

      <footer className="relative mx-auto w-full max-w-md text-center font-mono text-xs text-zinc-600">
        {messages.common.appName}
      </footer>
    </div>
  );
}
