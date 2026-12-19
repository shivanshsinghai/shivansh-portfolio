
import {
    CheckCircle2,
    AlertTriangle,
    Info,
    XCircle,
    X,
} from "lucide-react";

const FEEDBACK_CONFIG = {

    success: {
        icon: CheckCircle2,
        style: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
        title: "Success",
    },

    error: {
        icon: XCircle,
        style: "border-red-500/20 bg-red-500/10 text-red-300",
        title: "Operation failed",
    },

    warning: {
        icon: AlertTriangle,
        style: "border-amber-500/20 bg-amber-500/10 text-amber-300",
        title: "Attention required",
    },

    info: {
        icon: Info,
        style: "border-cyan-500/20 bg-cyan-500/10 text-cyan-300",
        title: "Information",
    },
};

export default function OperationFeedback({
    type = "info",
    title,
    message,
    onDismiss,
}) {

    if (!message) {
        return null;
    }

    const config = Object.hasOwn(FEEDBACK_CONFIG, type)
        ? FEEDBACK_CONFIG[type]
        : FEEDBACK_CONFIG.info;

    const Icon = config.icon;

    const urgent =
        type === "error" ||
        type === "warning";

    return (
        <div
            role={urgent ? "alert" : "status"}
            className={`
                flex items-start gap-3 rounded-xl
                border p-4
                ${config.style}
            `}
        >

            <Icon
                size={20}
                aria-hidden="true"
                className="mt-0.5 shrink-0"
            />

            <div className="min-w-0 flex-1">

                <p className="text-sm font-semibold">
                    {title ?? config.title}
                </p>

                <p className="mt-1 break-words text-sm leading-relaxed">
                    {message}
                </p>

            </div>

            {typeof onDismiss === "function" && (

                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Dismiss notification"
                    className="
                        shrink-0 rounded-lg p-1 opacity-70
                        hover:bg-white/10 hover:opacity-100
                        focus-visible:outline-2
                        focus-visible:outline-current
                    "
                >
                    <X size={17} aria-hidden="true" />
                </button>

            )}

        </div>
    );
}
