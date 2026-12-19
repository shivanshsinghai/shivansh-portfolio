
import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  KeyRound,
  ArrowLeft,
  LoaderCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Circle,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

// ============================================
// PASSWORD VALIDATION RULES
// ============================================

const passwordRules = [
  {
    label: "At least 12 characters",
    validate: (value) => value.length >= 12,
  },
  {
    label: "One uppercase letter",
    validate: (value) => /[A-Z]/.test(value),
  },
  {
    label: "One lowercase letter",
    validate: (value) => /[a-z]/.test(value),
  },
  {
    label: "One number",
    validate: (value) => /[0-9]/.test(value),
  },
  {
    label: "One special character",
    validate: (value) => /[^A-Za-z0-9\s]/.test(value),
  },
];

export default function ResetPassword() {

  const navigate = useNavigate();

  const {
    user,
    loading,
    isAdmin,
    isAuthenticated,
    isRecoveryMode,
    updatePassword,
    signOut,
  } = useAuth();

  // ============================================
  // FORM STATE
  // ============================================

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const operationLock = useRef(false);

  // ============================================
  // DERIVED STATE
  // ============================================

  const validRecovery = Boolean(
    user &&
    isAuthenticated &&
    isAdmin &&
    isRecoveryMode
  );

  const passedRules = passwordRules.filter(
    (rule) => rule.validate(password)
  ).length;

  const passwordsMatch =
    password.length > 0 &&
    password === confirmPassword;

  const validPassword =
    passedRules === passwordRules.length &&
    passwordsMatch;

  const strength =
    passedRules <= 2
      ? "Weak"
      : passedRules <= 4
        ? "Moderate"
        : "Strong";

  const strengthColor =
    passedRules <= 2
      ? "bg-red-500"
      : passedRules <= 4
        ? "bg-amber-500"
        : "bg-emerald-500";

  // ============================================
  // UPDATE PASSWORD
  // ============================================

  async function handleSubmit(event) {

    event.preventDefault();

    if (operationLock.current) return;

    setError("");

    if (!validRecovery) {
      setError("Invalid or expired recovery session.");
      return;
    }

    if (!validPassword) {
      setError("Please satisfy all password requirements.");
      return;
    }

    operationLock.current = true;
    setSubmitting(true);

    try {

      await updatePassword(password);

      setPassword("");
      setConfirmPassword("");

      navigate("/admin/login", {
        replace: true,
        state: { passwordReset: true },
      });

    } catch {

      setError(
        "Unable to complete password recovery. " +
        "If your password was changed, sign in again " +
        "using the new password."
      );

    } finally {

      operationLock.current = false;
      setSubmitting(false);

    }
  }

  // ============================================
  // CANCEL RECOVERY
  // ============================================

  async function cancelRecovery() {

    if (operationLock.current) return;

    operationLock.current = true;
    setSubmitting(true);
    setError("");

    try {

      await signOut("local");

      navigate("/admin/login", {
        replace: true,
      });

    } catch {

      setError(
        "Unable to end the session. Please try again."
      );

    } finally {

      operationLock.current = false;
      setSubmitting(false);

    }
  }

  const inputClasses = `
    w-full rounded-xl border border-slate-700
    bg-[#080D18] px-4 py-3.5 pr-12
    text-sm text-white outline-none
    placeholder:text-slate-600
    focus:border-cyan-400/70
    focus:ring-2 focus:ring-cyan-400/10
    disabled:opacity-50
  `;

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading) {

    return (
      <main className="
        min-h-screen flex flex-col items-center
        justify-center bg-[#050810] text-slate-100
      ">
        <LoaderCircle
          size={36}
          className="animate-spin text-cyan-400"
        />

        <p className="mt-4 text-sm text-slate-400">
          Verifying recovery session...
        </p>
      </main>
    );
  }

  // ============================================
  // RECOVERY INTERFACE
  // ============================================

  return (

    <main className="
      min-h-screen flex items-center justify-center
      bg-[#050810] px-4 py-12 text-slate-100
    ">

      <div className="
        w-full max-w-md rounded-3xl
        border border-slate-800 bg-[#0D1424]
        p-6 sm:p-9 shadow-2xl
      ">

        {/* HEADER */}

        <div className="text-center">

          <div className="
            mx-auto mb-5 h-16 w-16 rounded-2xl
            flex items-center justify-center
            bg-cyan-400/10 border border-cyan-400/20
          ">
            <KeyRound
              size={30}
              className="text-cyan-400"
            />
          </div>

          <p className="
            text-xs font-mono tracking-widest
            text-cyan-400
          ">
            ACCOUNT RECOVERY
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            Reset Password
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            {validRecovery
              ? "Create a new secure administrator password."
              : "Your recovery session is unavailable or invalid."}
          </p>

        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div
            role="alert"
            className="
              mt-5 flex items-start gap-3 rounded-xl
              border border-red-500/20 bg-red-500/10
              p-3 text-sm text-red-300
            "
          >
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* INVALID RECOVERY SESSION */}

        {!validRecovery ? (

          <div className="mt-7">

            <div className="
              rounded-xl border border-amber-500/20
              bg-amber-500/10 p-4
              text-sm text-amber-300
            ">
              Open a valid password recovery link
              from your email, or request a new one.
            </div>

            <button
              type="button"
              onClick={cancelRecovery}
              disabled={submitting}
              className="
                mt-5 w-full rounded-xl bg-slate-800
                py-3.5 font-medium hover:bg-slate-700
                disabled:opacity-50
              "
            >
              {submitting
                ? "Ending session..."
                : "Return to sign in"}
            </button>

          </div>

        ) : (

          <form
            onSubmit={handleSubmit}
            className="mt-7 space-y-5"
          >

            {/* NEW PASSWORD */}

            <div>

              <label
                htmlFor="new-password"
                className="mb-2 block text-sm text-slate-300"
              >
                New password
              </label>

              <div className="relative">

                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  disabled={submitting}
                  className={inputClasses}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={submitting}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="
                    absolute right-4 top-1/2
                    -translate-y-1/2 text-slate-400
                  "
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>

              </div>

            </div>

            {/* PASSWORD STRENGTH */}

            {password && (

              <div>

                <div className="
                  mb-2 flex justify-between
                  text-xs text-slate-400
                ">
                  <span>Password strength</span>
                  <span>{strength}</span>
                </div>

                <div className="flex gap-1.5">

                  {passwordRules.map((rule, index) => (
                    <div
                      key={rule.label}
                      className={`
                        h-1.5 flex-1 rounded-full
                        ${index < passedRules
                          ? strengthColor
                          : "bg-slate-800"}
                      `}
                    />
                  ))}

                </div>

              </div>

            )}

            {/* PASSWORD REQUIREMENTS */}

            <div className="
              space-y-2 rounded-xl
              border border-slate-800
              bg-[#080D18] p-4
            ">

              {passwordRules.map((rule) => {

                const passed = rule.validate(password);

                return (

                  <div
                    key={rule.label}
                    className={`
                      flex items-center gap-2 text-xs
                      ${passed
                        ? "text-emerald-400"
                        : "text-slate-500"}
                    `}
                  >

                    {passed
                      ? <CheckCircle2 size={15} />
                      : <Circle size={15} />}

                    {rule.label}

                  </div>
                );
              })}

            </div>

            {/* CONFIRM PASSWORD */}

            <div>

              <label
                htmlFor="confirm-password"
                className="mb-2 block text-sm text-slate-300"
              >
                Confirm password
              </label>

              <div className="relative">

                <input
                  id="confirm-password"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  disabled={submitting}
                  className={inputClasses}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  disabled={submitting}
                  aria-label={
                    showConfirm
                      ? "Hide confirmation password"
                      : "Show confirmation password"
                  }
                  className="
                    absolute right-4 top-1/2
                    -translate-y-1/2 text-slate-400
                  "
                >
                  {showConfirm
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>

              </div>

              {confirmPassword && (

                <p className={`
                  mt-2 text-xs
                  ${passwordsMatch
                    ? "text-emerald-400"
                    : "text-red-400"}
                `}>
                  {passwordsMatch
                    ? "Passwords match"
                    : "Passwords do not match"}
                </p>

              )}

            </div>

            {/* SUBMIT */}

            <button
              type="submit"
              disabled={!validPassword || submitting}
              className="
                w-full flex items-center justify-center
                gap-2 rounded-xl bg-gradient-to-r
                from-cyan-600 to-violet-600
                py-3.5 font-semibold text-white
                hover:brightness-110
                disabled:opacity-50
                disabled:cursor-not-allowed
              "
            >

              {submitting ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Updating password...
                </>
              ) : (
                <>
                  <ShieldCheck size={18} />
                  Update Password
                </>
              )}

            </button>

            <button
              type="button"
              onClick={cancelRecovery}
              disabled={submitting}
              className="
                w-full text-sm text-slate-400
                hover:text-cyan-400
                disabled:opacity-50
              "
            >
              Cancel recovery
            </button>

          </form>

        )}

        {/* SECURITY NOTICE */}

        <div className="
          mt-6 border-t border-slate-800 pt-5
          flex items-start gap-2
          text-xs leading-relaxed text-slate-500
        ">
          <ShieldCheck
            size={17}
            className="shrink-0 text-cyan-500"
          />

          After updating your password, you will
          be signed out and required to sign in again.
        </div>

        <Link
          to="/"
          className="
            mt-6 flex items-center justify-center
            gap-2 text-sm text-slate-400
            hover:text-cyan-400
          "
        >
          <ArrowLeft size={16} />
          Back to portfolio
        </Link>

      </div>

    </main>
  );
}
