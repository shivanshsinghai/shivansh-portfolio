
import { useRef, useState } from "react";

import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  LoaderCircle,
  AlertTriangle,
  Monitor,
  Globe,
  Lock,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

// ============================================
// PORTFOLIO 2.0 - PENDING LOGOUT SCREEN
// ============================================

export default function LogoutPendingScreen() {
  const {
    logoutScope,
    logoutError,
    isSigningOut,
    retryLogout,
  } = useAuth();

  const [retrying, setRetrying] = useState(false);
  const [localError, setLocalError] = useState("");

  const retryLockRef = useRef(false);

  const busy = retrying || isSigningOut;

  const isGlobalLogout = logoutScope === "global";

  // ============================================
  // RETRY LOGOUT HANDLER
  // ============================================

  async function handleRetry() {
    if (busy || retryLockRef.current) return;

    retryLockRef.current = true;

    setRetrying(true);
    setLocalError("");

    try {
      await retryLogout();

      // Route guards will redirect automatically
      // after successful session termination.
    } catch {
      setLocalError(
        "Logout could not be confirmed. " +
          "Please retry to complete logout."
      );
    } finally {
      retryLockRef.current = false;
      setRetrying(false);
    }
  }

  // ============================================
  // DISPLAY MESSAGE
  // ============================================

  const errorMessage =
    localError ||
    logoutError ||
    "A previous logout operation is incomplete. " +
      "Please retry to terminate your session.";

  // ============================================
  // PENDING LOGOUT INTERFACE
  // ============================================

  return (
    <div
      className="
        flex min-h-screen items-center
        justify-center bg-[#050810]
        px-4 py-10 text-slate-100
      "
    >
      <section
        aria-labelledby="pending-logout-title"
        aria-busy={busy}
        className="
          w-full max-w-md rounded-2xl
          border border-slate-800
          bg-[#0D1424] p-6 shadow-2xl
          sm:p-8
        "
      >

        {/* STATUS ICON */}

        <div className="flex justify-center">
          <div
            className="
              flex h-16 w-16 items-center
              justify-center rounded-2xl
              border border-amber-500/20
              bg-amber-500/10
              text-amber-400
            "
          >
            {busy ? (
              <LoaderCircle
                size={32}
                aria-hidden="true"
                className="
                  animate-spin
                  motion-reduce:animate-none
                "
              />
            ) : (
              <ShieldAlert
                size={32}
                aria-hidden="true"
              />
            )}
          </div>
        </div>

        {/* TITLE AND DESCRIPTION */}

        <div className="mt-6 text-center">
          <h1
            id="pending-logout-title"
            className="
              text-2xl font-bold text-white
            "
          >
            {busy
              ? "Completing logout..."
              : "Logout incomplete"}
          </h1>

          <p
            className="
              mt-3 text-sm leading-relaxed
              text-slate-400
            "
          >
            {busy
              ? "Please wait while we attempt to terminate your authentication session."
              : "We could not confirm that your authentication session has ended."}
          </p>
        </div>

        {/* SESSION INFORMATION */}

        <div
          className="
            mt-6 space-y-4 rounded-xl
            border border-slate-800
            bg-[#080D18] p-4
          "
        >

          <div
            className="
              flex items-center
              justify-between gap-3
            "
          >
            <div
              className="
                flex items-center gap-2
                text-sm text-slate-400
              "
            >
              {isGlobalLogout ? (
                <Globe
                  size={17}
                  aria-hidden="true"
                />
              ) : (
                <Monitor
                  size={17}
                  aria-hidden="true"
                />
              )}

              Logout scope
            </div>

            <span
              className="
                text-right text-sm
                font-medium text-slate-200
              "
            >
              {isGlobalLogout
                ? "All devices"
                : "Current session"}
            </span>
          </div>

          <div
            className="
              flex items-center
              justify-between gap-3
            "
          >
            <div
              className="
                flex items-center gap-2
                text-sm text-slate-400
              "
            >
              <Lock
                size={17}
                aria-hidden="true"
              />

              Administrator access
            </div>

            <span
              className="
                text-sm font-medium
                text-red-400
              "
            >
              Locked
            </span>
          </div>

        </div>

        {/* ERROR MESSAGE */}

        {!busy && (
          <div
            role="alert"
            className="
              mt-5 flex items-start gap-3
              rounded-xl border
              border-red-500/20
              bg-red-500/10 p-4
            "
          >
            <AlertTriangle
              size={18}
              aria-hidden="true"
              className="
                mt-0.5 shrink-0
                text-red-400
              "
            />

            <p
              className="
                text-sm leading-relaxed
                text-red-300
              "
            >
              {errorMessage}
            </p>
          </div>
        )}

        {/* GLOBAL LOGOUT INFORMATION */}

        {isGlobalLogout && (
          <p
            className="
              mt-4 text-xs leading-relaxed
              text-amber-300
            "
          >
            Logout from all devices was requested.
            Remote session revocation may remain
            incomplete until the logout request
            succeeds.
          </p>
        )}

        {/* RETRY BUTTON */}

        <button
          type="button"
          onClick={handleRetry}
          disabled={busy}
          className="
            mt-6 flex w-full items-center
            justify-center gap-2
            rounded-xl bg-cyan-500
            px-4 py-3 text-sm font-semibold
            text-slate-950 transition-colors
            hover:bg-cyan-400
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-cyan-400
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          {busy ? (
            <>
              <LoaderCircle
                size={18}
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
              <RefreshCw
                size={18}
                aria-hidden="true"
              />

              Retry logout
            </>
          )}
        </button>

        {/* SECURITY INFORMATION */}

        <div
          className="
            mt-5 flex items-start gap-2
            rounded-lg bg-slate-800/40 p-3
          "
        >
          <ShieldCheck
            size={17}
            aria-hidden="true"
            className="
              mt-0.5 shrink-0 text-cyan-400
            "
          />

          <p
            className="
              text-xs leading-relaxed
              text-slate-400
            "
          >
            Dashboard access remains blocked in
            this tab while logout is incomplete.
            Check your connection if necessary, then retry.
          </p>
        </div>

        {/* ACCESSIBLE STATUS */}

        <p
          role="status"
          aria-live="polite"
          className="sr-only"
        >
          {busy
            ? "Logout retry is in progress."
            : "Logout requires your attention."}
        </p>

        {/* FOOTER */}

        <p
          className="
            mt-6 text-center text-[10px]
            font-mono tracking-wider
            text-slate-500
          "
        >
          PORTFOLIO CMS · SESSION MANAGEMENT
        </p>

      </section>
    </div>
  );
}
