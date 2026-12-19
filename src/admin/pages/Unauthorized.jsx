
import { useState } from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    ShieldX,
    ArrowLeft,
    LogOut,
    LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

// ======================================================
// PORTFOLIO 2.0 - UNAUTHORIZED ACCESS PAGE
// ======================================================

export default function Unauthorized() {

    const navigate = useNavigate();

    const { signOut } = useAuth();

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    async function handleLogout() {

        if (submitting) return;

        setSubmitting(true);
        setError("");

        try {

            await signOut("local");

            navigate("/admin/login", {
                replace: true,
            });

        } catch {

            setError(
                "Unable to complete logout. Please try again."
            );

        } finally {

            setSubmitting(false);
        }
    }

    return (

        <main
            className="
                min-h-screen flex items-center justify-center
                bg-[#050810] px-4 py-12
                text-slate-100
            "
        >

            <div
                className="
                    w-full max-w-md
                    rounded-3xl border border-slate-800
                    bg-[#0D1424]
                    p-7 sm:p-9
                    text-center
                "
            >

                <div
                    className="
                        mx-auto mb-6
                        h-20 w-20 rounded-2xl
                        flex items-center justify-center
                        border border-red-500/20
                        bg-red-500/10
                    "
                >

                    <ShieldX
                        size={38}
                        className="text-red-400"
                    />

                </div>

                <p
                    className="
                        text-xs font-mono
                        tracking-[0.2em]
                        text-red-400
                    "
                >
                    AUTHORIZATION REQUIRED
                </p>

                <h1
                    className="
                        mt-4 text-3xl font-bold
                        text-white
                    "
                >
                    Access Denied
                </h1>

                <p
                    className="
                        mt-4 text-sm
                        leading-relaxed text-slate-400
                    "
                >
                    Your account does not have permission
                    to access the administrator workspace.
                </p>

                {error && (

                    <p
                        role="alert"
                        className="
                            mt-5 rounded-xl
                            bg-red-500/10 p-3
                            text-sm text-red-300
                        "
                    >
                        {error}
                    </p>

                )}

                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={submitting}
                    className="
                        mt-8 w-full
                        flex items-center justify-center gap-2
                        rounded-xl bg-gradient-to-r
                        from-cyan-600 to-violet-600
                        px-5 py-3.5
                        font-semibold text-white
                        hover:brightness-110
                        transition-all
                        disabled:opacity-50
                    "
                >

                    {submitting ? (

                        <LoaderCircle
                            size={18}
                            className="animate-spin motion-reduce:animate-none"
                        />

                    ) : (

                        <LogOut size={18} />

                    )}

                    {submitting ? "Signing out..." : "Sign out"}

                </button>

                <Link
                    to="/"
                    className="
                        mt-6 inline-flex items-center gap-2
                        text-sm text-slate-400
                        hover:text-cyan-400
                        transition-colors
                    "
                >

                    <ArrowLeft size={16} />

                    Back to portfolio

                </Link>

            </div>

        </main>
    );
}
