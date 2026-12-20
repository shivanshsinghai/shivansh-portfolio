import { lazy, Suspense } from "react";

import {
    Routes,
    Route,
    Navigate,
    Link,
} from "react-router-dom";

import { ADMIN_ROUTES } from "../admin/config/adminRoutes";
import { DEFAULT_ADMIN_PATH } from "../admin/config/adminNavigation";
import AdminPageBoundary from "../admin/components/common/AdminPageBoundary";
import AdminPageLoader from "../admin/components/common/AdminPageLoader";

const PublicPortfolioRoute = lazy(
    () => import("./PublicPortfolioRoute")
);

const AdminScope = lazy(
    () => import("./AdminScope")
);

const ProtectedRoute = lazy(
    () => import("./ProtectedRoute")
);

const GuestRoute = lazy(
    () => import("./GuestRoute")
);

const MFARoute = lazy(
    () => import("./MFARoute")
);

const AdminLayout = lazy(
    () => import("../admin/layouts/AdminLayout")
);

const AdminLogin = lazy(
    () => import("../admin/pages/AdminLogin")
);

const MFASetup = lazy(
    () => import("../admin/pages/MFASetup")
);

const MFAVerify = lazy(
    () => import("../admin/pages/MFAVerify")
);

const Unauthorized = lazy(
    () => import("../admin/pages/Unauthorized")
);

const ResetPassword = lazy(
    () => import("../admin/pages/ResetPassword")
);

function RouteLoader() {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex min-h-screen items-center justify-center bg-[#050810] text-slate-100"
        >
            <div className="flex flex-col items-center gap-4">
                <div
                    aria-hidden="true"
                    className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-cyan-400 motion-reduce:animate-none"
                />
                <p className="text-sm text-slate-400">
                    Loading...
                </p>
            </div>
        </div>
    );
}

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

        <Suspense fallback={<RouteLoader />}>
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
        </Suspense>
    );
}
