
import { useRef, useState } from "react";
import { ShieldCheck, LoaderCircle } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { mfaService } from "../../services/mfaService";

export default function MFASetup() {
  const { refreshAuth, signOut } = useAuth();

  const [enrollment, setEnrollment] = useState(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const operationLock = useRef(false);

  async function startEnrollment() {
    if (operationLock.current || enrollment) return;

    operationLock.current = true;
    setBusy(true);
    setError("");

    try {
      const result = await mfaService.enrollTOTP();
      setEnrollment(result);
    } catch {
      setError("Unable to initialize MFA. Please try again.");
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  async function handleVerify(event) {
    event.preventDefault();

    if (
      operationLock.current ||
      !enrollment ||
      !/^\d{6}$/.test(code)
    ) return;

    operationLock.current = true;
    setBusy(true);
    setError("");

    try {
      await mfaService.challengeAndVerify(
        enrollment.factorId,
        code
      );

      setCode("");
      setEnrollment(null);

      await refreshAuth();
    } catch {
      setError(
        "Verification could not be completed. " +
        "Check your code and try again."
      );
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  async function handleCancel() {
    if (operationLock.current) return;

    operationLock.current = true;
    setBusy(true);
    setError("");

    try {
      if (enrollment) {
        try {
          await mfaService.unenrollFactor(
            enrollment.factorId
          );
        } catch {
          console.warn("MFA enrollment cleanup could not be confirmed. Continuing logout.");
        }
      }

      setEnrollment(null);
      setCode("");

      await signOut("local");
    } catch {
      setError("Unable to complete logout. Please retry.");
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  const buttonClasses = `
    w-full rounded-xl py-3.5 font-semibold
    bg-gradient-to-r from-cyan-600 to-violet-600
    text-white transition
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#060A13] px-4 py-10 text-white">

      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#101624] p-8">

        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
          <ShieldCheck size={32} />
        </div>

        <p className="text-center text-xs tracking-[0.25em] text-cyan-400">
          ACCOUNT SECURITY
        </p>

        <h1 className="mt-3 text-center text-2xl font-bold">
          Set Up Two-Factor Authentication
        </h1>

        <p className="mt-3 text-center text-sm text-slate-400">
          Protect your administrator account with
          an authenticator app.
        </p>

        {error && (
          <div role="alert" className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {!enrollment ? (
          <button
            type="button"
            disabled={busy}
            onClick={startEnrollment}
            className={`${buttonClasses} mt-8`}
          >
            {busy ? "Preparing..." : "Set Up Authenticator"}
          </button>
        ) : (
          <form onSubmit={handleVerify} className="mt-6 space-y-5">

            <p className="text-center text-sm text-slate-400">
              Scan this QR code using Google Authenticator
              or another compatible app.
            </p>

            <div className="mx-auto w-fit rounded-xl bg-white p-3">
              <img
                src={enrollment.qrCode}
                alt="Authenticator enrollment QR code"
                className="h-44 w-44"
              />
            </div>

            <details className="text-sm text-slate-400">
              <summary className="cursor-pointer">
                Enter setup key manually
              </summary>

              <p className="mt-3 break-all rounded-lg bg-slate-900 p-3 font-mono text-cyan-400">
                {enrollment.secret}
              </p>
            </details>

            <label htmlFor="setup-otp" className="block text-sm">
              Verification code
            </label>

            <input
              id="setup-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              disabled={busy}
              onChange={(event) =>
                setCode(
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 6)
                )
              }
              placeholder="000000"
              className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-4 py-4 text-center font-mono text-2xl tracking-[0.4em] outline-none focus:border-cyan-500"
            />

            <button
              type="submit"
              disabled={busy || code.length !== 6}
              className={buttonClasses}
            >
              {busy ? (
                <LoaderCircle
                  className="mx-auto animate-spin"
                  size={22}
                />
              ) : (
                "Verify & Enable MFA"
              )}
            </button>

          </form>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleCancel}
          className="mt-6 w-full text-sm text-slate-400 hover:text-white disabled:opacity-50"
        >
          Cancel and sign out
        </button>

        <p className="mt-6 border-t border-slate-800 pt-5 text-center text-xs text-slate-500">
          Never share your authenticator setup key.
        </p>

      </div>
    </main>
  );
}
