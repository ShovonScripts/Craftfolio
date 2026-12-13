import type { ReactNode } from 'react';
import Link from 'next/link';
import messages from '@/messages/en.json';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6">
      <header className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          ← {messages.common.backToPortfolio}
        </Link>
        <span className="text-sm font-semibold tracking-tight text-zinc-100">
          {messages.common.appName}
        </span>
      </header>

      <main className="mx-auto w-full max-w-md py-8">{children}</main>

      <footer className="mx-auto w-full max-w-md text-center text-xs text-zinc-600">
        {messages.common.appName}
      </footer>
    </div>
  );
}
