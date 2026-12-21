
export default function PublicSectionState({
  id,
  title,
  loading = false,
  error = null,
  onRetry,
  emptyMessage = "No published content is available.",
}) {
  return (
    <section
      id={id}
      aria-busy={loading}
      className="relative py-24 scroll-mt-20
      border-t border-slate-800/50"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        <h2 className="text-3xl font-bold text-white mb-8">
          {title}
        </h2>

        <div
          role={error ? "alert" : "status"}
          className="rounded-2xl border
          border-slate-800 bg-slate-900/40
          p-10 text-center"
        >
          {loading ? (
            <>
              <div
                aria-hidden="true"
                className="mx-auto mb-5 h-8 w-8
                rounded-full border-2
                border-slate-700 border-t-cyan-400
                motion-safe:animate-spin"
              />

              <p className="text-slate-400">
                Loading content...
              </p>
            </>
          ) : error ? (
            <>
              <p className="text-slate-300">
                {error}
              </p>

              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-5 px-5 py-2
                  rounded-lg border border-cyan-400/30
                  text-cyan-400 hover:bg-cyan-400/10
                  transition-colors"
                >
                  Try Again
                </button>
              )}
            </>
          ) : (
            <p className="text-slate-400">
              {emptyMessage}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
