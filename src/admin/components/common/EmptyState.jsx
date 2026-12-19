
import { Inbox, Plus } from "lucide-react";

export default function EmptyState({
    title = "No records found",
    description = "There is no information to display.",
    icon: Icon = Inbox,
    actionLabel,
    onAction,
}) {
    return (
        <section
            className="
                flex min-h-56 flex-col items-center
                justify-center rounded-2xl
                border border-dashed border-slate-700
                bg-[#0D1424] px-6 py-12 text-center
            "
        >

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-slate-400">

                <Icon size={28} aria-hidden="true" />

            </div>

            <h2 className="text-lg font-semibold text-white">
                {title}
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
                {description}
            </p>

            {actionLabel && typeof onAction === "function" && (

                <button
                    type="button"
                    onClick={onAction}
                    className="
                        mt-5 inline-flex items-center gap-2
                        rounded-xl bg-cyan-500 px-4 py-2.5
                        text-sm font-semibold text-slate-950
                        hover:bg-cyan-400
                        focus-visible:outline-2
                        focus-visible:outline-cyan-400
                    "
                >
                    <Plus size={18} aria-hidden="true" />

                    {actionLabel}

                </button>

            )}

        </section>
    );
}
