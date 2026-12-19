
import {
    ShieldCheck,
    UserCheck,
    Activity,
    Monitor,
    UserRound,
    Database,
    Clock3,
    Construction,
    CheckCircle2,
    LockKeyhole,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import DashboardOverview from "../components/dashboard/DashboardOverview";

// ======================================================
// PORTFOLIO 2.0 - ADMINISTRATOR DASHBOARD
// ======================================================


// ======================================================
// REUSABLE STATUS CARD
// ======================================================

function StatusCard({
    icon: Icon,
    label,
    value,
    description,
    color,
}) {

    return (

        <div
            className="
                rounded-2xl
                border border-slate-800
                bg-[#0D1424]
                p-5
                transition-colors
                hover:border-slate-700
            "
        >

            <div
                className={`
                    mb-4 h-11 w-11 rounded-xl
                    flex items-center justify-center
                    ${color}
                `}
            >

                <Icon size={22} />

            </div>

            <p className="text-sm text-slate-400">
                {label}
            </p>

            <h3 className="mt-2 text-xl font-semibold text-white">
                {value}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
                {description}
            </p>

        </div>
    );
}


// ======================================================
// REUSABLE INFORMATION ROW
// ======================================================

function InformationRow({ label, value }) {

    return (

        <div
            className="
                flex flex-col sm:flex-row
                sm:items-center sm:justify-between
                gap-2 py-4
                border-b border-slate-800
                last:border-b-0
            "
        >

            <span className="text-sm text-slate-400">
                {label}
            </span>

            <span
                className="
                    text-sm font-medium
                    text-slate-200 break-all
                    sm:text-right
                "
            >
                {value}
            </span>

        </div>
    );
}


// ======================================================
// FORMAT DATE
// ======================================================

function formatDate(value) {

    if (!value) return "Unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unavailable";
    }

    return date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}


// ======================================================
// MAIN DASHBOARD
// ======================================================

export default function AdminDashboard() {

    const {
        user,
        session,
        isAdmin,
        isAuthenticated,
        canAccessAdmin,
        assuranceLevel,
        isMFAVerified,
    } = useAuth();


    // ==================================================
    // ENVIRONMENT INFORMATION
    // ==================================================

    const environment = import.meta.env.DEV
        ? "Development"
        : "Production build";


    const sessionExpiry = session?.expires_at
        ? formatDate(session.expires_at * 1000)
        : "Unavailable";


    // ==================================================
    // AUTHENTICATION STATUS CARDS
    // ==================================================

    const statusCards = [

        {
            icon: ShieldCheck,
            label: "Authentication",
            value: isAuthenticated ? "Verified" : "Unverified",
            description: "Supabase user identity",
            color: "bg-emerald-500/10 text-emerald-400",
        },

        {
            icon: UserCheck,
            label: "Administrator",
            value: isAdmin ? "Authorized" : "Unauthorized",
            description: "PostgreSQL authorization",
            color: "bg-cyan-500/10 text-cyan-400",
        },

        {
            icon: Activity,
            label: "Session",
            value: session ? "Present" : "Unavailable",
            description: "Current authentication session",
            color: "bg-violet-500/10 text-violet-400",
        },

        {
            icon: Monitor,
            label: "Environment",
            value: environment,
            description: "Current application build mode",
            color: "bg-blue-500/10 text-blue-400",
        },

    ];


    // ==================================================
    // DASHBOARD UI
    // ==================================================

    return (

        <div className="max-w-7xl mx-auto space-y-8">


            {/* WELCOME SECTION */}

            <section
                className="
                    relative overflow-hidden
                    rounded-3xl
                    border border-cyan-400/15
                    bg-[#0D1424]
                    p-6 sm:p-8
                "
            >

                <div
                    aria-hidden="true"
                    className="
                        absolute -top-24 -right-24
                        h-64 w-64 rounded-full
                        bg-cyan-500/10 blur-[90px]
                        pointer-events-none
                    "
                />

                <div className="relative">

                    <p
                        className="
                            mb-3 text-xs font-mono
                            tracking-[0.2em] text-cyan-400
                        "
                    >
                        ADMINISTRATOR / OVERVIEW
                    </p>

                    <h1
                        className="
                            text-3xl sm:text-4xl
                            font-bold tracking-tight text-white
                        "
                    >
                        Welcome, Shivansh!
                    </h1>

                    <p className="mt-3 text-sm sm:text-base text-slate-400">
                        Manage your digital portfolio from one place.
                    </p>

                    <div
                        className="
                            mt-5 inline-flex items-center gap-2
                            rounded-full px-3 py-1.5
                            border border-emerald-500/20
                            bg-emerald-500/10
                            text-xs text-emerald-400
                        "
                    >

                        <ShieldCheck size={15} />

                        {canAccessAdmin
                            ? "Administrator access verified"
                            : "Access verification required"}

                    </div>

                </div>

            </section>


            {/* AUTHENTICATION STATUS CARDS */}

            <section
                aria-label="Authentication status"
                className="
                    grid grid-cols-1 sm:grid-cols-2
                    xl:grid-cols-4 gap-4
                "
            >

                {statusCards.map((card) => (

                    <StatusCard
                        key={card.label}
                        {...card}
                    />

                ))}

            </section>


            {/* ==========================================
                PHASE 5.5 - DYNAMIC DASHBOARD OVERVIEW
            ========================================== */}

            <DashboardOverview />


            {/* ACCOUNT AND SESSION INFORMATION */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">


                {/* ADMINISTRATOR INFORMATION */}

                <section
                    className="
                        rounded-2xl border border-slate-800
                        bg-[#0D1424] p-6
                    "
                >

                    <div className="flex items-center gap-3 mb-3">

                        <UserRound
                            size={22}
                            className="text-cyan-400"
                        />

                        <h2 className="text-lg font-semibold">
                            Administrator Information
                        </h2>

                    </div>

                    <InformationRow
                        label="Account owner"
                        value="Shivansh Singh"
                    />

                    <InformationRow
                        label="Email address"
                        value={user?.email || "Unavailable"}
                    />

                    <InformationRow
                        label="User ID"
                        value={user?.id || "Unavailable"}
                    />

                    <InformationRow
                        label="Application role"
                        value={isAdmin ? "Administrator" : "Guest"}
                    />

                    <InformationRow
                        label="Email verification"
                        value={
                            user?.email_confirmed_at
                                ? "Confirmed"
                                : "Not confirmed"
                        }
                    />

                    <InformationRow
                        label="Authentication provider"
                        value={
                            user?.app_metadata?.provider ||
                            "Unavailable"
                        }
                    />

                </section>


                {/* SESSION INFORMATION */}

                <section
                    className="
                        rounded-2xl border border-slate-800
                        bg-[#0D1424] p-6
                    "
                >

                    <div className="flex items-center gap-3 mb-3">

                        <Clock3
                            size={22}
                            className="text-violet-400"
                        />

                        <h2 className="text-lg font-semibold">
                            Session Information
                        </h2>

                    </div>

                    <InformationRow
                        label="Session status"
                        value={session ? "Present" : "Unavailable"}
                    />

                    <InformationRow
                        label="Last sign-in"
                        value={formatDate(user?.last_sign_in_at)}
                    />

                    <InformationRow
                        label="Access token expiry"
                        value={sessionExpiry}
                    />

                    <InformationRow
                        label="Account created"
                        value={formatDate(user?.created_at)}
                    />

                    <InformationRow
                        label="Authentication system"
                        value="Supabase Auth"
                    />

                    <InformationRow
                        label="Administrator access"
                        value={canAccessAdmin ? "Granted" : "Denied"}
                    />

                </section>

            </div>


            {/* SECURITY OVERVIEW */}

            <section
                className="
                    rounded-2xl border border-slate-800
                    bg-[#0D1424] p-6
                "
            >

                <div className="flex items-center gap-3 mb-5">

                    <LockKeyhole
                        size={22}
                        className="text-emerald-400"
                    />

                    <h2 className="text-lg font-semibold">
                        Security Overview
                    </h2>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">


                    {/* IDENTITY VERIFICATION */}

                    <div
                        className="
                            flex items-start gap-3
                            rounded-xl border border-slate-800
                            bg-[#080D18] p-4
                        "
                    >

                        <CheckCircle2
                            size={20}
                            className="shrink-0 text-emerald-400"
                        />

                        <div>

                            <p className="text-sm font-medium">
                                Identity Verification
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                User identity verified through
                                Supabase Authentication.
                            </p>

                        </div>

                    </div>


                    {/* DATABASE AUTHORIZATION */}

                    <div
                        className="
                            flex items-start gap-3
                            rounded-xl border border-slate-800
                            bg-[#080D18] p-4
                        "
                    >

                        <Database
                            size={20}
                            className="shrink-0 text-cyan-400"
                        />

                        <div>

                            <p className="text-sm font-medium">
                                Database Authorization
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                Administrator authorization is
                                checked through PostgreSQL.
                            </p>

                        </div>

                    </div>


                    {/* PROTECTED ROUTES */}

                    <div
                        className="
                            flex items-start gap-3
                            rounded-xl border border-slate-800
                            bg-[#080D18] p-4
                        "
                    >

                        <ShieldCheck
                            size={20}
                            className="shrink-0 text-violet-400"
                        />

                        <div>

                            <p className="text-sm font-medium">
                                Protected Administrator Routes
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                Dashboard access requires
                                administrator authorization.
                            </p>

                        </div>

                    </div>


                    {/* MULTI-FACTOR AUTHENTICATION */}

                    <div
                        className="
                            flex items-start gap-3
                            rounded-xl border border-slate-800
                            bg-[#080D18] p-4
                        "
                    >

                        <ShieldCheck
                            size={20}
                            className={`shrink-0 ${
                                isMFAVerified
                                    ? "text-emerald-400"
                                    : "text-amber-400"
                            }`}
                        />

                        <div>

                            <p className="text-sm font-medium">
                                Multi-Factor Authentication
                            </p>

                            <p
                                className={`mt-1 text-xs font-medium ${
                                    isMFAVerified
                                        ? "text-emerald-400"
                                        : "text-amber-400"
                                }`}
                            >
                                {isMFAVerified
                                    ? "MFA Verified"
                                    : "MFA Verification Required"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                Authentication assurance level:{" "}
                                {assuranceLevel?.toUpperCase() || "Unknown"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                Administrative database operations require AAL2.
                            </p>

                        </div>

                    </div>

                </div>

            </section>


            {/* PHASE 5 DEVELOPMENT NOTICE */}

            <section
                className="
                    flex flex-col sm:flex-row
                    items-start gap-4
                    rounded-2xl
                    border border-violet-500/20
                    bg-violet-500/5 p-6
                "
            >

                <div
                    className="
                        h-12 w-12 shrink-0 rounded-xl
                        flex items-center justify-center
                        bg-violet-500/10
                    "
                >

                    <Construction
                        size={24}
                        className="text-violet-400"
                    />

                </div>

                <div>

                    <h2 className="font-semibold text-white">
                        Content Management System
                    </h2>

                    <p
                        className="
                            mt-2 text-sm leading-relaxed
                            text-slate-400
                        "
                    >
                        Live portfolio statistics are now connected to the
                        Supabase database. Content management modules will
                        become available as their implementation and
                        verification are completed.
                    </p>

                    <p className="mt-3 text-xs font-mono text-violet-400">
                        PORTFOLIO 2.0 &mdash; PHASE 5
                    </p>

                </div>

            </section>


            {/* FOOTER */}

            <footer className="py-4 text-center text-xs text-slate-600">

                &copy; {new Date().getFullYear()} Shivansh Singh.
                Portfolio Management System.

            </footer>

        </div>
    );
}
