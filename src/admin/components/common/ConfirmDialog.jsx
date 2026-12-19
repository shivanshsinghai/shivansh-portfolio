
import {
    useEffect,
    useId,
    useRef,
    useState,
} from "react";

import {
    AlertTriangle,
    LoaderCircle,
    X,
} from "lucide-react";

import {
    getCMSErrorDetails,
} from "../../../utils/cmsErrors";

export default function ConfirmDialog({
    open = false,
    title = "Confirm action",
    message = "Are you sure you want to continue?",
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    onConfirm,
    onCancel,
    submitting = false,
    error = null,
    variant = "danger",
}) {

    const dialogRef = useRef(null);

    const cancelRef = useRef(null);

    const submittingRef = useRef(false);

    const mountedRef = useRef(false);

    const titleId = useId();

    const descriptionId = useId();

    const [localSubmitting, setLocalSubmitting] =
        useState(false);

    const [localError, setLocalError] =
        useState("");

    const [confirmationLocked, setConfirmationLocked] =
        useState(false);

    const busy = submitting || localSubmitting;

    const danger = variant === "danger";

    useEffect(() => {

        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };

    }, []);

    useEffect(() => {

        const dialog = dialogRef.current;

        if (!dialog) return;

        if (open && !dialog.open) {

            dialog.showModal();

            cancelRef.current?.focus();
        }

        if (!open && dialog.open) {

            dialog.close();
        }

        return () => {

            if (dialog.open) {
                dialog.close();
            }
        };

    }, [open]);

    function handleCancel() {

        if (busy || submittingRef.current) return;

        setLocalError("");

        setConfirmationLocked(false);

        onCancel?.();
    }

    function handleEscape(event) {

        event.preventDefault();

        handleCancel();
    }

    async function handleConfirm() {

        if (
            busy ||
            submittingRef.current ||
            confirmationLocked ||
            typeof onConfirm !== "function"
        ) {
            return;
        }

        submittingRef.current = true;

        setLocalSubmitting(true);

        setLocalError("");

        try {

            await onConfirm();

            if (mountedRef.current) {

                setConfirmationLocked(true);
            }

        } catch (caughtError) {

            const details = getCMSErrorDetails(caughtError);

            if (mountedRef.current) {

                setLocalError(details.message);

                if (
                    details.outcomeUncertain ||
                    details.mutationCommitted
                ) {
                    setConfirmationLocked(true);
                }
            }

        } finally {

            submittingRef.current = false;

            if (mountedRef.current) {
                setLocalSubmitting(false);
            }
        }
    }

    const displayedError = localError || (
        typeof error === "string"
            ? error
            : error?.message
    );

    const externalLock = Boolean(
        error?.outcomeUncertain ||
        error?.mutationCommitted
    );

    return (
        <dialog
            ref={dialogRef}
            onCancel={handleEscape}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-busy={busy}
            className="
                fixed inset-0 m-auto
                w-[calc(100%-2rem)] max-w-md
                max-h-[calc(100dvh-2rem)]
                overflow-y-auto rounded-2xl
                border border-slate-700 bg-[#0D1424]
                p-0 text-slate-100 shadow-2xl
                backdrop:bg-black/75 backdrop:backdrop-blur-sm
            "
        >

            <div className="p-6">

                <div className="flex items-start justify-between">

                    <div
                        className={`
                            flex h-12 w-12 items-center
                            justify-center rounded-xl
                            ${
                                danger
                                    ? "bg-red-500/10 text-red-400"
                                    : "bg-cyan-500/10 text-cyan-400"
                            }
                        `}
                    >
                        <AlertTriangle size={24} aria-hidden="true" />
                    </div>

                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={busy}
                        aria-label="Close confirmation dialog"
                        className="
                            rounded-lg p-2 text-slate-400
                            hover:bg-slate-800 hover:text-white
                            focus-visible:outline-2
                            focus-visible:outline-cyan-400
                            disabled:cursor-not-allowed disabled:opacity-40
                        "
                    >
                        <X size={20} aria-hidden="true" />
                    </button>

                </div>

                <h2
                    id={titleId}
                    className="mt-5 text-xl font-bold text-white"
                >
                    {title}
                </h2>

                <p
                    id={descriptionId}
                    className="mt-2 text-sm leading-relaxed text-slate-400"
                >
                    {message}
                </p>

                {displayedError && (

                    <div
                        role="alert"
                        className="
                            mt-4 rounded-xl border border-red-500/20
                            bg-red-500/10 p-3 text-sm text-red-300
                        "
                    >
                        {displayedError}
                    </div>

                )}

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={handleCancel}
                        disabled={busy}
                        className="
                            rounded-xl border border-slate-700
                            px-4 py-2.5 text-sm font-medium
                            text-slate-300 hover:bg-slate-800
                            focus-visible:outline-2
                            focus-visible:outline-cyan-400
                            disabled:cursor-not-allowed disabled:opacity-50
                        "
                    >
                        {confirmationLocked || externalLock
                            ? "Close"
                            : cancelLabel}
                    </button>

                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={
                            busy ||
                            confirmationLocked ||
                            externalLock ||
                            typeof onConfirm !== "function"
                        }
                        className={`
                            inline-flex items-center justify-center gap-2
                            rounded-xl px-4 py-2.5 text-sm font-semibold
                            focus-visible:outline-2
                            disabled:cursor-not-allowed disabled:opacity-50
                            ${
                                danger
                                    ? "bg-red-600 text-white hover:bg-red-500 focus-visible:outline-red-400"
                                    : "bg-cyan-500 text-slate-950 hover:bg-cyan-400 focus-visible:outline-cyan-400"
                            }
                        `}
                    >

                        {busy && (

                            <LoaderCircle
                                size={17}
                                aria-hidden="true"
                                className="motion-safe:animate-spin"
                            />

                        )}

                        {busy ? "Processing..." : confirmLabel}

                    </button>

                </div>

            </div>

        </dialog>
    );
}

