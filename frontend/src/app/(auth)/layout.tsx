import type { ReactNode } from 'react';
import Link from 'next/link';
import messages from '@/messages/en.json';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0A0A0B] px-4 py-8 text-[#F5F5F4] sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(229, 180, 84, 0.11), transparent 48%), linear-gradient(to right, rgba(255, 255, 255, 0.02) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.02) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 64px 64px, 64px 64px',
        }}
      />
      <header className="relative mx-auto flex w-full max-w-[440px] items-center justify-between border-b border-zinc-800/80 pb-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-md text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B454]"
        >
          ← {messages.common.backToPortfolio}
        </Link>
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#E5B454]">
          {messages.common.appName}
        </span>
      </header>

      <main className="relative mx-auto w-full max-w-[440px] py-8">{children}</main>

      <footer className="relative mx-auto w-full max-w-[440px] text-center font-mono text-xs text-zinc-600">
        {messages.common.appName}
      </footer>
    </div>
  );
}
