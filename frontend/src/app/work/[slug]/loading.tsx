export default function ProjectDetailLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading project details"
      className="min-h-screen bg-[#0A0A0B] px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px] space-y-8">
        <div className="h-8 w-28 animate-pulse rounded bg-zinc-800/60" />
        <div className="space-y-4 border-b border-zinc-800/80 pb-8">
          <div className="h-3 w-32 animate-pulse rounded bg-zinc-800/70" />
          <div className="h-12 max-w-2xl animate-pulse rounded-xl bg-zinc-800/70" />
          <div className="h-5 max-w-xl animate-pulse rounded bg-zinc-800/50" />
        </div>
        <div className="aspect-video w-full animate-pulse rounded-2xl bg-zinc-800/70" />
      </div>
    </div>
  );
}
