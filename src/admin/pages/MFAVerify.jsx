import { useEffect, useRef, useState } from "react";
import { LockKeyhole, LoaderCircle } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { mfaService } from "../../services/mfaService";

export default function MFAVerify() {
  const { refreshAuth, signOut } = useAuth();

  const [factors, setFactors] = useState([]);
  const [selectedFactorId, setSelectedFactorId] = useState("");
  const [loadingFactors, setLoadingFactors] = useState(true);

  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const operationLock = useRef(false);

  // ============================================
  // LOAD VERIFIED AUTHENTICATORS
  // ============================================

  useEffect(() => {
    let active = true;

    async function loadFactors() {
      try {
        const verifiedFactors =
          await mfaService.getVerifiedFactors();

        if (!active) return;

        setFactors(verifiedFactors);

        if (verifiedFactors.length === 1) {
          setSelectedFactorId(verifiedFactors[0].id);
        }

        if (!verifiedFactors.length) {
          setError("No verified authenticator found.");
        }
      } catch {
        if (active) {
          setError(
            "Unable to load authenticators. Refresh the page and try again."
          );
        }
      } finally {
        if (active) {
          setLoadingFactors(false);
        }
      }
    }

    void loadFactors();

    return () => {
      active = false;
    };
  }, []);

  // ============================================
  // VERIFY AUTHENTICATOR CODE
  // ============================================

  async function handleVerify(event) {
    event.preventDefault();

    if (
      operationLock.current ||
      loadingFactors ||
      !selectedFactorId ||
      !/^\d{6}$/.test(code)
    ) {
      return;
    }

    operationLock.current = true;
    setBusy(true);
    setError("");

    try {
      const verifiedFactors =
        await mfaService.getVerifiedFactors();

      const selectedFactor = verifiedFactors.find(
        (factor) => factor.id === selectedFactorId
      );

      if (!selectedFactor) {
        throw new Error("Selected authenticator is unavailable.");
      }

      await mfaService.challengeAndVerify(
        selectedFactor.id,
        code
      );

      setCode("");

      const refreshed = await refreshAuth();

      if (!refreshed) {
        setError(
          "Verification completed, but the session could not be refreshed. Please refresh the page."
        );
      }
    } catch {
      setCode("");

      setError(
        "Unable to verify your identity. " +
          "Check your selected authenticator and code."
      );
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  // ============================================
  // CANCEL AND SIGN OUT
  // ============================================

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

  // ============================================
  // USER INTERFACE
  // ============================================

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
          Enter the six-digit code from your authenticator app.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
          >
            {error}
          </div>
        )}

        {loadingFactors ? (
          <div className="mt-8 flex items-center justify-center gap-3 text-sm text-slate-400">
            <LoaderCircle
              size={20}
              className="animate-spin text-cyan-400"
            />
            Loading authenticators...
          </div>
        ) : (
          <form
            onSubmit={handleVerify}
            className="mt-8 space-y-5"
          >

            {/* AUTHENTICATOR SELECTION */}

            {factors.length > 1 && (
              <div className="space-y-2">

                <label
                  htmlFor="authenticator"
                  className="block text-sm"
                >
                  Select authenticator
                </label>

                <select
                  id="authenticator"
                  value={selectedFactorId}
                  disabled={busy}
                  required
                  onChange={(event) => {
                    setSelectedFactorId(event.target.value);
                    setCode("");
                    setError("");
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-4 py-3 text-sm outline-none focus:border-cyan-500"
                >
                  <option value="">
                    Choose your authenticator
                  </option>

                  {factors.map((factor, index) => (
                    <option
                      key={factor.id}
                      value={factor.id}
                    >
                      {factor.friendly_name || "Authenticator"}
                      {" — "}
                      {index + 1}
                    </option>
                  ))}
                </select>

              </div>
            )}

            {factors.length === 1 && (
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3 text-sm text-cyan-400">
                Authenticator:{" "}
                {factors[0].friendly_name ||
                  "Registered authenticator"}
              </div>
            )}

            {/* OTP INPUT */}

            <label
              htmlFor="verify-otp"
              className="block text-sm"
            >
              Authentication code
            </label>

            <input
              id="verify-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              disabled={busy || !selectedFactorId}
              onChange={(event) =>
                setCode(
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 6)
                )
              }
              placeholder="000000"
              className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-4 py-4 text-center font-mono text-2xl tracking-[0.4em] outline-none focus:border-cyan-500 disabled:opacity-50"
            />

            {/* VERIFY BUTTON */}

            <button
              type="submit"
              disabled={
                busy ||
                !selectedFactorId ||
                code.length !== 6
              }
              className="w-full rounded-xl bg-cyan-500 px-4 py-4 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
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
        )}

        {/* CANCEL BUTTON */}

        <button
          type="button"
          disabled={busy}
          onClick={handleCancel}
          className="mt-6 w-full text-sm text-slate-400 hover:text-white disabled:opacity-50"
        >
          Cancel and sign out
        </button>

        <p className="mt-6 border-t border-slate-800 pt-5 text-center text-xs text-slate-500">
          Never share your authentication code with anyone.
        </p>

      </div>
    </main>
  );
}