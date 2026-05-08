export function LoadingState() {
  return (
    <div
      aria-live="polite"
      className="min-h-[34rem] overflow-hidden rounded-lg border border-white/65 bg-white/82 shadow-[0_34px_100px_-52px_rgba(15,23,42,0.9)] backdrop-blur-2xl"
      role="status"
    >
      <div className="border-b border-white/20 bg-gradient-to-br from-slate-700 via-slate-600 to-slate-500 px-6 py-8 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
          Loading current conditions
        </p>
        <div className="mt-5 grid gap-7 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="space-y-4">
            <div className="h-12 w-2/3 animate-pulse rounded-lg bg-white/22" />
            <div className="h-5 w-40 animate-pulse rounded bg-white/16" />
            <div className="h-10 w-32 animate-pulse rounded-lg bg-white/16" />
          </div>
          <div className="h-32 w-32 animate-pulse rounded-lg bg-white/16" />
        </div>
      </div>

      <div className="space-y-5 px-5 py-5 sm:px-6 sm:py-6">
        <div className="h-16 animate-pulse rounded-lg bg-white/70" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="h-28 animate-pulse rounded-lg bg-white/70" />
          <div className="h-28 animate-pulse rounded-lg bg-white/70" />
          <div className="h-28 animate-pulse rounded-lg bg-white/70" />
        </div>
      </div>
    </div>
  );
}
