export default function WorkLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading projects"
      className="min-h-screen bg-[#0A0A0B] px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px] space-y-8">
        <div className="h-10 w-52 animate-pulse rounded-lg bg-zinc-800/70" />
        <div className="flex gap-2">
          <div className="h-11 w-20 animate-pulse rounded-full bg-zinc-800/70" />
          <div className="h-11 w-28 animate-pulse rounded-full bg-zinc-800/60" />
          <div className="h-11 w-28 animate-pulse rounded-full bg-zinc-800/60" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/50"
            >
              <div className="aspect-video w-full animate-pulse bg-zinc-800/70" />
              <div className="space-y-2.5 p-5">
                <div className="h-5 w-2/3 animate-pulse rounded bg-zinc-800/70" />
                <div className="h-4 w-full animate-pulse rounded bg-zinc-800/50" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
