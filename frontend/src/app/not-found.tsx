import Link from 'next/link';
import messages from '@/messages/en.json';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0A0A0B] px-6 text-center text-[#F5F5F4]">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E5B454]">
        404
      </p>
      <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-zinc-400">
        The page you are looking for does not exist or is no longer published.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-[3px] bg-[#E5B454] px-6 text-sm font-semibold text-[#0A0A0B] transition-opacity hover:opacity-90"
        >
          {messages.common.backToPortfolio}
        </Link>
        <Link
          href="/work"
          className="inline-flex min-h-[44px] items-center rounded-[3px] border border-zinc-700 px-6 text-sm font-medium text-zinc-200 hover:border-zinc-500"
        >
          {messages.portfolio.navWork}
        </Link>
      </div>
    </main>
  );
}
