
import { Suspense, useEffect } from "react";

import {
    Routes,
    Route,
    Navigate,
    Outlet,
    Link,
    useLocation,
} from "react-router-dom";

import PublicPortfolio from "../PublicPortfolio";

import { AuthProvider } from "../context/AuthProvider";
import { useAuth } from "../hooks/useAuth";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import MFARoute from "./MFARoute";

import AdminLayout from "../admin/layouts/AdminLayout";

import LogoutPendingScreen from
    "../admin/components/LogoutPendingScreen";

import AdminLogin from "../admin/pages/AdminLogin";
import { ADMIN_ROUTES } from "../admin/config/adminRoutes";
import { DEFAULT_ADMIN_PATH } from "../admin/config/adminNavigation";
import AdminPageBoundary from "../admin/components/common/AdminPageBoundary";
import AdminPageLoader from "../admin/components/common/AdminPageLoader";
import Unauthorized from "../admin/pages/Unauthorized";
import ResetPassword from "../admin/pages/ResetPassword";

import MFASetup from "../admin/pages/MFASetup";
import MFAVerify from "../admin/pages/MFAVerify";


// ============================================
// PUBLIC PORTFOLIO ROUTE
// ============================================

function PublicPortfolioRoute() {

    const { hash } = useLocation();

    useEffect(() => {

        if (!hash) {

            window.scrollTo(0, 0);

            return;
        }

        const timer = setTimeout(() => {

            const element =
                document.getElementById(hash.slice(1));

            element?.scrollIntoView({
                behavior: "auto",
            });

        }, 100);

        return () => clearTimeout(timer);

    }, [hash]);

    return <PublicPortfolio />;
}


// ============================================
// CENTRALIZED ADMIN SESSION GATE
// ============================================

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

function AdminScope() {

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


// ============================================
// NOT FOUND PAGE
// ============================================

function NotFound() {

    return (

        <main
            className="
                min-h-screen flex flex-col
                items-center justify-center
                bg-[#050810] text-white
                px-6 text-center
            "
        >

            <p
                className="
                    text-7xl font-bold
                    bg-gradient-to-r
                    from-cyan-400 to-violet-500
                    bg-clip-text text-transparent
                "
            >
                404
            </p>

            <h1 className="mt-5 text-2xl font-semibold">
                Page Not Found
            </h1>

            <p className="mt-3 text-slate-400">
                The requested page does not exist.
            </p>

            <Link
                to="/"
                className="
                    mt-7 rounded-xl
                    border border-cyan-400/30
                    px-6 py-3 text-cyan-400
                    hover:bg-cyan-400/10
                "
            >
                Return to portfolio
            </Link>

        </main>
    );
}


// ============================================
// APPLICATION ROUTES
// ============================================

export default function AppRoutes() {

    return (

        <Routes>

            {/* PUBLIC PORTFOLIO */}

            <Route
                path="/"
                element={<PublicPortfolioRoute />}
            />


            {/* ADMINISTRATOR PORTAL */}

            <Route
                path="/admin"
                element={<AdminScope />}
            >

                {/* DEFAULT ADMINISTRATOR ROUTE */}

                <Route
                    index
                    element={
                        <Navigate
                            to={DEFAULT_ADMIN_PATH}
                            replace
                        />
                    }
                />


                {/* GUEST ROUTES */}

                <Route element={<GuestRoute />}>

                    <Route
                        path="login"
                        element={<AdminLogin />}
                    />

                </Route>


                {/* MFA ENROLLMENT ROUTE */}

                <Route element={<MFARoute mode="setup" />}>

                    <Route
                        path="mfa/setup"
                        element={<MFASetup />}
                    />

                </Route>


                {/* MFA VERIFICATION ROUTE */}

                <Route element={<MFARoute mode="verify" />}>

                    <Route
                        path="mfa/verify"
                        element={<MFAVerify />}
                    />

                </Route>


                {/* PROTECTED ADMINISTRATOR ROUTES */}

                <Route element={<ProtectedRoute />}>

                    <Route element={<AdminLayout />}>

                        {ADMIN_ROUTES.map(({ id, route, name, Component }) => (
                            <Route
                                key={id}
                                path={route}
                                element={
                                    <AdminPageBoundary
                                        key={id}
                                        moduleId={id}
                                    >
                                        <Suspense
                                            fallback={
                                                <AdminPageLoader
                                                    pageName={name}
                                                />
                                            }
                                        >
                                            <Component />
                                        </Suspense>
                                    </AdminPageBoundary>
                                }
                            />
                        ))}

                    </Route>

                </Route>


                {/* INDEPENDENT AUTHENTICATION ROUTES */}

                <Route
                    path="unauthorized"
                    element={<Unauthorized />}
                />

                <Route
                    path="reset-password"
                    element={<ResetPassword />}
                />


                {/* UNKNOWN ADMINISTRATOR ROUTES */}

                <Route
                    path="*"
                    element={<NotFound />}
                />

            </Route>


            {/* UNKNOWN PUBLIC ROUTES */}

            <Route
                path="*"
                element={<NotFound />}
            />

        </Routes>
    );
}
