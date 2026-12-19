
import { useState } from "react";
import { Link } from "react-router-dom";

import {
    ArrowLeft,
    ArrowRight,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ShieldCheck,
    LoaderCircle,
    AlertCircle,
    CheckCircle2,
    KeyRound,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

// ======================================================
// PORTFOLIO 2.0 - ADMINISTRATOR LOGIN PAGE
// ======================================================

export default function AdminLogin() {

    // 1. AUTHENTICATION CONTEXT

    const {
        signIn,
        resetPassword,
        clearError,
    } = useAuth();


    // 2. FORM STATE

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [isForgotPassword, setIsForgotPassword] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [formError, setFormError] =
        useState("");

    const [successMessage, setSuccessMessage] =
        useState("");


    // 3. SWITCH BETWEEN LOGIN AND RECOVERY

    function switchMode() {

        setIsForgotPassword((previous) => !previous);

        setPassword("");
        setShowPassword(false);
        setFormError("");
        setSuccessMessage("");

        clearError();
    }


    // 4. FORM VALIDATION

    function validateForm() {

        if (!email.trim()) {
            return "Please enter your email address.";
        }

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            return "Please enter a valid email address.";
        }

        if (!isForgotPassword && !password) {
            return "Please enter your password.";
        }

        return "";
    }


    // 5. HANDLE FORM SUBMISSION

    async function handleSubmit(event) {

        event.preventDefault();

        if (submitting) {
            return;
        }

        setFormError("");
        setSuccessMessage("");

        clearError();

        const validationError = validateForm();

        if (validationError) {
            setFormError(validationError);
            return;
        }

        setSubmitting(true);

        try {

            if (isForgotPassword) {

                await resetPassword(email);

                setSuccessMessage(
                    "If an eligible account exists, " +
                    "password recovery instructions " +
                    "will be sent to its email address."
                );

            } else {

                await signIn(email, password);

                // GuestRoute will automatically redirect
                // an authorized administrator to the dashboard.

            }

        } catch {

            // Avoid exposing internal authentication errors
            // or revealing whether an account exists.

            if (isForgotPassword) {

                setFormError(
                    "Unable to process the recovery request. " +
                    "Please try again later."
                );

            } else {

                setFormError(
                    "Unable to sign in. Please verify your " +
                    "credentials and try again."
                );

            }

        } finally {

            setSubmitting(false);
        }
    }


    // 6. SHARED INPUT STYLING

    const inputClasses = `
        w-full rounded-xl
        border border-slate-700/70
        bg-[#080D18]
        py-3.5 pl-12 pr-4
        text-sm text-white
        placeholder:text-slate-600
        outline-none
        transition-all duration-200
        focus:border-cyan-400/70
        focus:ring-2 focus:ring-cyan-400/10
        disabled:cursor-not-allowed
        disabled:opacity-60
    `;


    // 7. ADMINISTRATOR LOGIN INTERFACE

    return (

        <main
            className="
                relative min-h-screen
                overflow-hidden
                bg-[#050810]
                text-slate-100
                flex flex-col
            "
        >

            {/* BACKGROUND EFFECTS */}

            <div
                className="
                    pointer-events-none
                    absolute inset-0
                    overflow-hidden
                "
                aria-hidden="true"
            >

                <div
                    className="
                        absolute -top-40 -left-40
                        h-[450px] w-[450px]
                        rounded-full
                        bg-cyan-500/[0.06]
                        blur-[120px]
                    "
                />

                <div
                    className="
                        absolute -bottom-40 -right-40
                        h-[450px] w-[450px]
                        rounded-full
                        bg-violet-500/[0.08]
                        blur-[120px]
                    "
                />

                <div
                    className="
                        absolute inset-0
                        opacity-[0.025]
                        bg-[linear-gradient(#ffffff_1px,transparent_1px),linear-gradient(90deg,#ffffff_1px,transparent_1px)]
                        bg-[size:50px_50px]
                    "
                />

            </div>


            {/* HEADER */}

            <header
                className="
                    relative z-10
                    w-full max-w-7xl
                    mx-auto px-6 py-6
                    flex items-center
                    justify-between
                "
            >

                <Link
                    to="/"
                    className="flex items-center gap-3"
                >

                    <div
                        className="
                            h-11 w-11
                            flex items-center justify-center
                            rounded-xl
                            border border-cyan-400/30
                            bg-cyan-400/5
                        "
                    >

                        <span
                            className="
                                text-xl font-bold
                                bg-gradient-to-br
                                from-cyan-400 to-violet-500
                                bg-clip-text text-transparent
                            "
                        >
                            SS
                        </span>

                    </div>

                    <div>

                        <p className="font-semibold text-white">
                            Shivansh Singh
                        </p>

                        <p
                            className="
                                text-[10px] sm:text-xs
                                tracking-wider
                                text-slate-500
                                font-mono
                            "
                        >
                            PORTFOLIO MANAGEMENT
                        </p>

                    </div>

                </Link>

                <div
                    className="
                        hidden sm:flex
                        items-center gap-2
                        text-xs text-slate-400
                    "
                >

                    <ShieldCheck
                        size={17}
                        className="text-cyan-400"
                    />

                    Private Administrator Portal

                </div>

            </header>


            {/* MAIN CONTENT */}

            <section
                className="
                    relative z-10
                    flex flex-1
                    items-center justify-center
                    px-4 py-12 sm:px-6
                "
            >

                <div className="w-full max-w-md">

                    {/* LOGIN CARD */}

                    <div
                        className="
                            rounded-3xl
                            border border-slate-700/60
                            bg-[#0D1424]/90
                            p-6 sm:p-9
                            shadow-2xl shadow-black/30
                            backdrop-blur-xl
                        "
                    >

                        {/* CARD HEADING */}

                        <div
                            className="
                                flex flex-col items-center
                                text-center mb-8
                            "
                        >

                            <div
                                className="
                                    h-16 w-16
                                    rounded-2xl
                                    flex items-center
                                    justify-center
                                    border border-cyan-400/20
                                    bg-cyan-400/10
                                    mb-5
                                "
                            >

                                {isForgotPassword ? (

                                    <KeyRound
                                        size={29}
                                        className="text-cyan-400"
                                    />

                                ) : (

                                    <LockKeyhole
                                        size={29}
                                        className="text-cyan-400"
                                    />

                                )}

                            </div>

                            <span
                                className="
                                    text-xs font-mono
                                    tracking-[0.2em]
                                    text-cyan-400
                                    mb-3
                                "
                            >
                                RESTRICTED ACCESS
                            </span>

                            <h1
                                className="
                                    text-3xl
                                    font-bold text-white
                                    tracking-tight
                                "
                            >
                                {isForgotPassword
                                    ? "Reset Password"
                                    : "Admin Portal"}
                            </h1>

                            <p
                                className="
                                    mt-3 text-sm
                                    text-slate-400
                                    leading-relaxed
                                "
                            >
                                {isForgotPassword
                                    ? "Enter your email to request password recovery instructions."
                                    : "Sign in to manage your digital portfolio."}
                            </p>

                        </div>


                        {/* ERROR MESSAGE */}

                        {formError && (

                            <div
                                role="alert"
                                className="
                                    mb-5 flex items-start
                                    gap-3 rounded-xl
                                    border border-red-500/20
                                    bg-red-500/10
                                    p-3.5 text-sm
                                    text-red-300
                                "
                            >

                                <AlertCircle
                                    size={18}
                                    className="shrink-0 mt-0.5"
                                />

                                <p>{formError}</p>

                            </div>

                        )}


                        {/* SUCCESS MESSAGE */}

                        {successMessage && (

                            <div
                                role="status"
                                className="
                                    mb-5 flex items-start
                                    gap-3 rounded-xl
                                    border border-emerald-500/20
                                    bg-emerald-500/10
                                    p-3.5 text-sm
                                    text-emerald-300
                                "
                            >

                                <CheckCircle2
                                    size={18}
                                    className="shrink-0 mt-0.5"
                                />

                                <p>{successMessage}</p>

                            </div>

                        )}


                        {/* AUTHENTICATION FORM */}

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                            noValidate
                        >

                            {/* EMAIL FIELD */}

                            <div>

                                <label
                                    htmlFor="admin-email"
                                    className="
                                        block mb-2
                                        text-sm font-medium
                                        text-slate-300
                                    "
                                >
                                    Email address
                                </label>

                                <div className="relative">

                                    <Mail
                                        size={19}
                                        className="
                                            absolute left-4
                                            top-1/2
                                            -translate-y-1/2
                                            text-slate-500
                                        "
                                        aria-hidden="true"
                                    />

                                    <input
                                        id="admin-email"
                                        name="email"
                                        type="email"
                                        value={email}
                                        onChange={(event) =>
                                            setEmail(event.target.value)
                                        }
                                        placeholder="Enter your admin email"
                                        autoComplete="email"
                                        autoCapitalize="none"
                                        spellCheck={false}
                                        disabled={submitting}
                                        className={inputClasses}
                                        required
                                    />

                                </div>

                            </div>


                            {/* PASSWORD FIELD */}

                            {!isForgotPassword && (

                                <div>

                                    <label
                                        htmlFor="admin-password"
                                        className="
                                            block mb-2
                                            text-sm font-medium
                                            text-slate-300
                                        "
                                    >
                                        Password
                                    </label>

                                    <div className="relative">

                                        <LockKeyhole
                                            size={19}
                                            className="
                                                absolute left-4
                                                top-1/2
                                                -translate-y-1/2
                                                text-slate-500
                                            "
                                            aria-hidden="true"
                                        />

                                        <input
                                            id="admin-password"
                                            name="password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            value={password}
                                            onChange={(event) =>
                                                setPassword(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Enter your password"
                                            autoComplete="current-password"
                                            disabled={submitting}
                                            className={
                                                `${inputClasses} pr-12`
                                            }
                                            required
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    (previous) => !previous
                                                )
                                            }
                                            disabled={submitting}
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                            className="
                                                absolute right-4
                                                top-1/2
                                                -translate-y-1/2
                                                text-slate-500
                                                hover:text-cyan-400
                                                transition-colors
                                            "
                                        >

                                            {showPassword ? (

                                                <EyeOff size={19} />

                                            ) : (

                                                <Eye size={19} />

                                            )}

                                        </button>

                                    </div>

                                </div>

                            )}


                            {/* FORGOT PASSWORD LINK */}

                            {!isForgotPassword && (

                                <div className="flex justify-end">

                                    <button
                                        type="button"
                                        onClick={switchMode}
                                        disabled={submitting}
                                        className="
                                            text-sm text-cyan-400
                                            hover:text-cyan-300
                                            transition-colors
                                            disabled:opacity-50
                                        "
                                    >
                                        Forgot password?
                                    </button>

                                </div>

                            )}


                            {/* SUBMIT BUTTON */}

                            <button
                                type="submit"
                                disabled={submitting}
                                aria-busy={submitting}
                                className="
                                    w-full
                                    flex items-center
                                    justify-center gap-2
                                    rounded-xl
                                    bg-gradient-to-r
                                    from-cyan-600
                                    to-violet-600
                                    px-5 py-3.5
                                    font-semibold text-white
                                    shadow-lg shadow-cyan-500/10
                                    transition-all duration-300
                                    hover:brightness-110
                                    disabled:cursor-not-allowed
                                    disabled:opacity-60
                                "
                            >

                                {submitting ? (

                                    <>

                                        <LoaderCircle
                                            size={19}
                                            className="
                                                animate-spin
                                                motion-reduce:animate-none
                                            "
                                        />

                                        {isForgotPassword
                                            ? "Sending request..."
                                            : "Verifying credentials..."}

                                    </>

                                ) : (

                                    <>

                                        {isForgotPassword
                                            ? "Send Recovery Email"
                                            : "Sign In"}

                                        <ArrowRight size={18} />

                                    </>

                                )}

                            </button>


                            {/* RETURN TO LOGIN */}

                            {isForgotPassword && (

                                <button
                                    type="button"
                                    onClick={switchMode}
                                    disabled={submitting}
                                    className="
                                        w-full flex
                                        items-center justify-center
                                        gap-2 text-sm
                                        text-slate-400
                                        hover:text-cyan-400
                                        transition-colors
                                    "
                                >

                                    <ArrowLeft size={16} />

                                    Back to sign in

                                </button>

                            )}

                        </form>


                        {/* SECURITY NOTICE */}

                        <div
                            className="
                                mt-7 pt-6
                                border-t border-slate-800
                                flex items-center
                                justify-center gap-2
                                text-xs text-slate-500
                            "
                        >

                            <ShieldCheck
                                size={15}
                                className="text-cyan-500/70"
                            />

                            Authorized personnel only

                        </div>

                    </div>


                    {/* BACK TO PORTFOLIO */}

                    <div className="mt-7 text-center">

                        <Link
                            to="/"
                            className="
                                inline-flex items-center
                                gap-2 text-sm
                                text-slate-400
                                hover:text-cyan-400
                                transition-colors
                            "
                        >

                            <ArrowLeft size={16} />

                            Back to portfolio

                        </Link>

                    </div>

                </div>

            </section>


            {/* FOOTER */}

            <footer
                className="
                    relative z-10
                    py-6 px-4
                    text-center
                    text-xs text-slate-600
                "
            >

                © {new Date().getFullYear()} Shivansh Singh.
                Portfolio Management System.

            </footer>

        </main>
    );
}
