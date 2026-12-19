
import { useRef, useState } from "react";
import { LockKeyhole, LoaderCircle } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { mfaService } from "../../services/mfaService";

export default function MFAVerify() {
  const { refreshAuth, signOut } = useAuth();

  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const operationLock = useRef(false);

  async function handleVerify(event) {
    event.preventDefault();

    if (
      operationLock.current ||
      !/^\d{6}$/.test(code)
    ) return;

    operationLock.current = true;
    setBusy(true);
    setError("");

    try {
      const factors =
        await mfaService.getVerifiedFactors();

      if (!factors.length) {
        throw new Error("No verified authenticator.");
      }

      await mfaService.challengeAndVerify(
        factors[0].id,
        code
      );

      setCode("");

      await refreshAuth();
    } catch {
      setCode("");

      setError(
        "Unable to verify your identity. " +
        "Check your authenticator code and try again."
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
      await signOut("local");
    } catch {
      setError("Unable to complete logout. Please retry.");
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#060A13] px-4 py-10 text-white">

      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#101624] p-8">

        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
          <LockKeyhole size={32} />
        </div>

        <p className="text-center text-xs tracking-[0.25em] text-cyan-400">
          IDENTITY VERIFICATION
        </p>

        <h1 className="mt-3 text-center text-2xl font-bold">
          Two-Factor Authentication
        </h1>

        <p className="mt-3 text-center text-sm text-slate-400">
          Enter the six-digit code from your
          authenticator app.
        </p>

        {error && (
          <div role="alert" className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify} className="mt-8 space-y-5">

          <label htmlFor="verify-otp" className="block text-sm">
            Authentication code
          </label>

          <input
            id="verify-otp"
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
            className="w-full rounded-xl bg-gradient-to-r from-cyan-600 to-violet-600 py-3.5 font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {busy ? (
              <LoaderCircle
                size={22}
                className="mx-auto animate-spin"
              />
            ) : (
              "Verify Identity"
            )}
          </button>

        </form>

        <button
          type="button"
          disabled={busy}
          onClick={handleCancel}
          className="mt-6 w-full text-sm text-slate-400 hover:text-white disabled:opacity-50"
        >
          Cancel and sign out
        </button>

        <p className="mt-6 border-t border-slate-800 pt-5 text-center text-xs text-slate-500">
          Protected administrator access
        </p>

      </div>
    </main>
  );
}
