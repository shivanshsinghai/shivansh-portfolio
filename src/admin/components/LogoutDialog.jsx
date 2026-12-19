
import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  LogOut,
  X,
  Monitor,
  ShieldAlert,
  AlertTriangle,
  LoaderCircle,
} from "lucide-react";

// ============================================
// PORTFOLIO 2.0 - LOGOUT CONFIRMATION DIALOG
// ============================================

export default function LogoutDialog({
  open = false,
  onClose,
  onConfirm,
  isSigningOut = false,
  error = null,
}) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const submittingRef = useRef(false);

  const titleId = useId();
  const descriptionId = useId();
  const scopeGroupId = useId();

  const [scope, setScope] = useState("local");
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState("");

  const busy = submitting || isSigningOut;

  // ============================================
  // OPEN AND CLOSE NATIVE DIALOG
  // ============================================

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

  // ============================================
  // RESET AND CLOSE
  // ============================================

  function handleClose() {
    if (busy || submittingRef.current) return;

    setScope("local");
    setLocalError("");

    onClose?.();
  }

  // ============================================
  // ESCAPE KEY HANDLING
  // ============================================

  function handleCancel(event) {
    event.preventDefault();

    handleClose();
  }

  // ============================================
  // CONFIRM LOGOUT
  // ============================================

  async function handleConfirm() {
    if (busy || submittingRef.current) return;

    submittingRef.current = true;

    setSubmitting(true);
    setLocalError("");

    try {
      if (typeof onConfirm !== "function") {
        throw new Error(
          "Logout handler is not configured."
        );
      }

      await onConfirm(scope);

      setScope("local");

      onClose?.();
    } catch {
      setLocalError(
        "Unable to confirm logout. " +
          "Please reconnect and try again."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  // ============================================
  // LOGOUT OPTIONS
  // ============================================

  const logoutOptions = [
    {
      value: "local",
      title: "Logout from this session",
      description:
        "End your current authentication session.",
      icon: Monitor,
    },
    {
      value: "global",
      title: "Logout from all devices",
      description:
        "Revoke refresh tokens across all your sessions.",
      icon: ShieldAlert,
    },
  ];

  // ============================================
  // DIALOG INTERFACE
  // ============================================

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-busy={busy}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-md
        max-h-[calc(100dvh-2rem)]
        overflow-y-auto rounded-2xl
        border border-slate-700
        bg-[#0D1424] p-0 text-slate-100
        shadow-2xl
        backdrop:bg-black/75
        backdrop:backdrop-blur-sm
      "
    >
      <div className="p-5 sm:p-6">

        {/* DIALOG HEADER */}

        <div className="flex items-start justify-between">

          <div
            className="
              flex h-12 w-12 items-center
              justify-center rounded-xl
              border border-red-500/20
              bg-red-500/10 text-red-400
            "
          >
            <LogOut size={24} aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={busy}
            aria-label="Close logout dialog"
            className="
              rounded-lg p-2 text-slate-400
              transition-colors
              hover:bg-slate-800 hover:text-white
              focus-visible:outline-2
              focus-visible:outline-cyan-400
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            <X size={20} aria-hidden="true" />
          </button>

        </div>

        {/* TITLE AND DESCRIPTION */}

        <div className="mt-5">

          <h2
            id={titleId}
            className="text-xl font-bold text-white"
          >
            Confirm logout
          </h2>

          <p
            id={descriptionId}
            className="
              mt-2 text-sm leading-relaxed
              text-slate-400
            "
          >
            Choose how you want to end your
            administrator session.
          </p>

        </div>

        {/* LOGOUT SCOPE OPTIONS */}

        <fieldset
          disabled={busy}
          className="mt-6 space-y-3"
        >
          <legend className="sr-only">
            Logout scope
          </legend>

          {logoutOptions.map((option) => {
            const Icon = option.icon;
            const selected = scope === option.value;

            return (
              <label
                key={option.value}
                className={`
                  flex cursor-pointer items-center
                  gap-3 rounded-xl border p-4
                  transition-colors
                  focus-within:ring-2
                  focus-within:ring-cyan-400
                  ${
                    selected
                      ? "border-cyan-400/50 bg-cyan-400/5"
                      : "border-slate-800 bg-[#080D18] hover:border-slate-600"
                  }
                  ${
                    busy
                      ? "cursor-not-allowed opacity-60"
                      : ""
                  }
                `}
              >

                <Icon
                  size={22}
                  aria-hidden="true"
                  className={`
                    shrink-0
                    ${
                      selected
                        ? "text-cyan-400"
                        : "text-slate-400"
                    }
                  `}
                />

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-semibold">
                    {option.title}
                  </p>

                  <p
                    className="
                      mt-1 text-xs leading-relaxed
                      text-slate-400
                    "
                  >
                    {option.description}
                  </p>

                </div>

                <input
                  type="radio"
                  name={scopeGroupId}
                  value={option.value}
                  checked={selected}
                  onChange={() => {
                    setScope(option.value);
                    setLocalError("");
                  }}
                  className="
                    h-4 w-4 shrink-0
                    accent-cyan-400
                  "
                />

              </label>
            );
          })}
        </fieldset>

        {/* GLOBAL LOGOUT WARNING */}

        {scope === "global" && (
          <div
            className="
              mt-4 flex items-start gap-3
              rounded-xl border border-amber-500/20
              bg-amber-500/5 p-3
            "
          >
            <AlertTriangle
              size={18}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-amber-400"
            />

            <p
              className="
                text-xs leading-relaxed
                text-amber-300
              "
            >
              Other sessions will lose refresh access.
              Existing access tokens may remain valid
              until they expire.
            </p>
          </div>
        )}

        {/* LOGOUT ERROR */}

        {(error || localError) && (
          <div
            role="alert"
            className="
              mt-4 flex items-start gap-3
              rounded-xl border border-red-500/20
              bg-red-500/10 p-3
            "
          >
            <AlertTriangle
              size={18}
              aria-hidden="true"
              className="shrink-0 text-red-400"
            />

            <p
              className="
                text-sm leading-relaxed text-red-300
              "
            >
              {error || localError}
            </p>
          </div>
        )}

        {/* ACTION BUTTONS */}

        <div
          className="
            mt-6 grid grid-cols-1 gap-3
            border-t border-slate-800 pt-5
            sm:grid-cols-2
          "
        >

          <button
            ref={cancelRef}
            type="button"
            onClick={handleClose}
            disabled={busy}
            className="
              rounded-xl border border-slate-700
              px-4 py-3 text-sm font-medium
              text-slate-300 transition-colors
              hover:bg-slate-800 hover:text-white
              focus-visible:outline-2
              focus-visible:outline-cyan-400
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className="
              flex items-center justify-center gap-2
              rounded-xl bg-red-600
              px-4 py-3 text-sm font-semibold
              text-white transition-colors
              hover:bg-red-500
              focus-visible:outline-2
              focus-visible:outline-red-300
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            {busy ? (
              <>
                <LoaderCircle
                  size={17}
                  aria-hidden="true"
                  className="
                    animate-spin
                    motion-reduce:animate-none
                  "
                />
                Signing out...
              </>
            ) : (
              <>
                <LogOut
                  size={17}
                  aria-hidden="true"
                />
                {scope === "global"
                  ? "Logout all devices"
                  : "Confirm logout"}
              </>
            )}
          </button>

        </div>

        {/* ACCESSIBLE OPERATION STATUS */}

        <p
          role="status"
          aria-live="polite"
          className="sr-only"
        >
          {busy ? "Logout is in progress." : ""}
        </p>

      </div>
    </dialog>
  );
}
