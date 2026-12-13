export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading portfolio"
      className="min-h-screen bg-[#0A0A0B] px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px] space-y-12">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-5">
          <div className="h-6 w-36 animate-pulse rounded-md bg-zinc-800/70" />
          <div className="flex gap-3">
            <div className="h-9 w-20 animate-pulse rounded-lg bg-zinc-800/60" />
            <div className="h-9 w-24 animate-pulse rounded-full bg-zinc-800/80" />
          </div>
        </div>
        <div className="space-y-5 pt-20">
          <div className="h-3 w-44 animate-pulse rounded bg-zinc-800/70" />
          <div className="h-16 max-w-3xl animate-pulse rounded-xl bg-zinc-800/70 sm:h-24" />
          <div className="h-5 max-w-xl animate-pulse rounded bg-zinc-800/60" />
          <div className="flex gap-3 pt-4">
            <div className="h-11 w-40 animate-pulse rounded-full bg-zinc-800/80" />
            <div className="h-11 w-32 animate-pulse rounded-full bg-zinc-800/60" />
          </div>
        </div>
      </div>
    </div>
  );
}
