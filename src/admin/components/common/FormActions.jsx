
import {
    Save,
    LoaderCircle,
} from "lucide-react";

export default function FormActions({
    onCancel,
    submitting = false,
    submitLabel = "Save changes",
    submittingLabel = "Saving...",
    cancelLabel = "Cancel",
    disabled = false,
}) {
    return (
        <div
            className="
                flex flex-col-reverse gap-3
                border-t border-slate-800 pt-5
                sm:flex-row sm:justify-end
            "
        >

            {typeof onCancel === "function" && (

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={submitting}
                    className="
                        inline-flex items-center justify-center
                        rounded-xl border border-slate-700
                        px-5 py-2.5 text-sm font-medium
                        text-slate-300 transition-colors
                        hover:bg-slate-800 hover:text-white
                        focus-visible:outline-2
                        focus-visible:outline-cyan-400
                        disabled:cursor-not-allowed disabled:opacity-50
                    "
                >
                    {cancelLabel}
                </button>

            )}

            <button
                type="submit"
                disabled={submitting || disabled}
                aria-busy={submitting}
                className="
                    inline-flex items-center justify-center gap-2
                    rounded-xl bg-cyan-500 px-5 py-2.5
                    text-sm font-semibold text-slate-950
                    transition-colors hover:bg-cyan-400
                    focus-visible:outline-2
                    focus-visible:outline-cyan-400
                    disabled:cursor-not-allowed disabled:opacity-50
                "
            >

                {submitting ? (

                    <LoaderCircle
                        size={17}
                        aria-hidden="true"
                        className="motion-safe:animate-spin"
                    />

                ) : (

                    <Save size={17} aria-hidden="true" />

                )}

                {submitting ? submittingLabel : submitLabel}

            </button>

        </div>
    );
}
