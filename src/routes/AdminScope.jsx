import { useEffect } from "react";
import { Outlet } from "react-router-dom";

import { AuthProvider } from "../context/AuthProvider";
import { useAuth } from "../hooks/useAuth";
import LogoutPendingScreen from "../admin/components/LogoutPendingScreen";

function AdminSessionGate() {

    const {
        logoutPending,
        isSigningOut,
    } = useAuth();

    // Pending logout takes priority over
    // every administrator route.

    if (logoutPending) {

        return <LogoutPendingScreen />;
    }

    // Handle the active logout transition.

    if (isSigningOut) {

        return (

            <div
                role="status"
                aria-live="polite"
                className="
                    flex min-h-screen items-center
                    justify-center bg-[#050810]
                    px-6 text-slate-100
                "
            >

                <div
                    className="
                        flex flex-col items-center
                        gap-5 text-center
                    "
                >

                    <div
                        aria-hidden="true"
                        className="
                            h-12 w-12 animate-spin
                            rounded-full border-4
                            border-slate-800
                            border-t-cyan-400
                            motion-reduce:animate-none
                        "
                    />

                    <h2 className="text-lg font-semibold">
                        Signing out securely...
                    </h2>

                    <p className="text-sm text-slate-400">
                        Please wait a moment.
                    </p>

                </div>

            </div>
        );
    }

    // Continue to the requested administrator
    // route when no logout operation is pending.

    return <Outlet />;
}


// ============================================
// ADMINISTRATOR AUTHENTICATION SCOPE
// ============================================

export default function AdminScope() {

    useEffect(() => {

        const previousTitle = document.title;

        document.title =
            "Administrator Portal | Shivansh Singh";

        let robots =
            document.querySelector('meta[name="robots"]');

        const existed = Boolean(robots);

        const previousContent =
            robots?.getAttribute("content");

        if (!robots) {

            robots = document.createElement("meta");

            robots.name = "robots";

            document.head.appendChild(robots);
        }

        robots.content = "noindex, nofollow";

        return () => {

            document.title = previousTitle;

            if (!existed) {

                robots.remove();

            } else if (previousContent !== null) {

                robots.setAttribute(
                    "content",
                    previousContent
                );

            } else {

                robots.removeAttribute("content");
            }
        };

    }, []);

    return (

        <AuthProvider>

            <AdminSessionGate />

        </AuthProvider>
    );
}
