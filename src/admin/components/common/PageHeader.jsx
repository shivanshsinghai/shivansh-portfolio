
import { Plus } from "lucide-react";

export default function PageHeader({
    title,
    description,
    actionLabel,
    onAction,
    actionIcon: ActionIcon = Plus,
    actionDisabled = false,
    children,
}) {
    return (
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="min-w-0">

                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {title}
                </h1>

                {description && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                        {description}
                    </p>
                )}

            </div>

            <div className="flex flex-wrap items-center gap-3">

                {children}

                {actionLabel && typeof onAction === "function" && (
                    <button
                        type="button"
                        onClick={onAction}
                        disabled={actionDisabled}
                        className="
                            inline-flex items-center justify-center gap-2
                            rounded-xl bg-cyan-500 px-4 py-2.5
                            text-sm font-semibold text-slate-950
                            transition-colors hover:bg-cyan-400
                            focus-visible:outline-2
                            focus-visible:outline-cyan-400
                            disabled:cursor-not-allowed disabled:opacity-50
                        "
                    >
                        {ActionIcon && (
                            <ActionIcon size={18} aria-hidden="true" />
                        )}

                        {actionLabel}
                    </button>
                )}

            </div>

        </header>
    );
}
