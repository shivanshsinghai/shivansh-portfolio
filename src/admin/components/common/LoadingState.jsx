
import { LoaderCircle } from "lucide-react";

export default function LoadingState({
    message = "Loading information...",
    compact = false,
}) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className={`
                flex flex-col items-center justify-center gap-4
                rounded-2xl border border-slate-800
                bg-[#0D1424] px-6 text-center
                ${compact ? "py-8" : "min-h-56 py-12"}
            `}
        >

            <LoaderCircle
                size={32}
                aria-hidden="true"
                className="text-cyan-400 motion-safe:animate-spin"
            />

            <p className="text-sm font-medium text-slate-400">
                {message}
            </p>

        </div>
    );
}
