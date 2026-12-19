
import {
    AlertTriangle,
    RefreshCw,
} from "lucide-react";

export default function ErrorState({
    title = "Unable to load information",
    message = "Something went wrong. Please try again.",
    onRetry,
    retrying = false,
}) {
    return (
        <section
            aria-busy={retrying}
            className="
                flex min-h-56 flex-col items-center
                justify-center rounded-2xl
                border border-red-500/20
                bg-[#0D1424] px-6 py-12 text-center
            "
        >

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">

                <AlertTriangle size={28} aria-hidden="true" />

            </div>

            <div role="alert">

                <h2 className="text-lg font-semibold text-white">
                    {title}
                </h2>

                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
                    {message}
                </p>

            </div>

            {typeof onRetry === "function" && (

                <button
                    type="button"
                    onClick={onRetry}
                    disabled={retrying}
                    className="
                        mt-5 inline-flex items-center gap-2
                        rounded-xl border border-slate-700
                        bg-slate-800 px-4 py-2.5
                        text-sm font-medium text-slate-200
                        hover:bg-slate-700
                        focus-visible:outline-2
                        focus-visible:outline-cyan-400
                        disabled:cursor-not-allowed disabled:opacity-50
                    "
                >

                    <RefreshCw
                        size={17}
                        aria-hidden="true"
                        className={retrying ? "motion-safe:animate-spin" : ""}
                    />

                    {retrying ? "Retrying..." : "Try again"}

                </button>

            )}

        </section>
    );
}
