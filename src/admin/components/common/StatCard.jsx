
const COLOR_STYLES = {

    cyan: "bg-cyan-500/10 text-cyan-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
    violet: "bg-violet-500/10 text-violet-400",
    amber: "bg-amber-500/10 text-amber-400",
    blue: "bg-blue-500/10 text-blue-400",
    purple: "bg-purple-500/10 text-purple-400",
    rose: "bg-rose-500/10 text-rose-400",
};

export default function StatCard({
    title,
    value,
    icon: Icon,
    description,
    color = "cyan",
    loading = false,
    error = null,
}) {

    const unavailable =
        value === null ||
        value === undefined ||
        Boolean(error);

    return (
        <article
            aria-busy={loading}
            className="
                min-w-0 rounded-2xl border border-slate-800
                bg-[#0D1424] p-5 transition-colors
                hover:border-slate-700
            "
        >

            {Icon && (
                <div
                    className={`
                        mb-4 flex h-11 w-11 items-center
                        justify-center rounded-xl
                        ${COLOR_STYLES[color] ?? COLOR_STYLES.cyan}
                    `}
                >
                    <Icon size={22} aria-hidden="true" />
                </div>
            )}

            <p className="text-sm text-slate-400">
                {title}
            </p>

            {loading ? (

                <div
                    role="status"
                    className="mt-3 h-8 w-20 rounded-lg bg-slate-800 motion-safe:animate-pulse"
                >
                    <span className="sr-only">Loading {title}</span>
                </div>

            ) : (

                <p className="mt-2 break-words text-3xl font-bold tabular-nums text-white">

                    {unavailable
                        ? "—"
                        : typeof value === "number"
                            ? value.toLocaleString("en-IN")
                            : value}

                </p>
            )}

            {!loading && unavailable ? (

                <p className="mt-2 text-xs text-amber-400">
                    Unavailable
                </p>

            ) : description && (

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    {description}
                </p>

            )}

        </article>
    );
}
