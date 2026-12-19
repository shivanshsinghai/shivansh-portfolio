
import {
    FolderGit2,
    Globe,
    Code2,
    Layers,
    Award,
    GraduationCap,
    BookOpen,
    Library,
    Mail,
    RefreshCw,
    UserRound,
    ArrowUpRight,
    Clock3,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useCMSResource } from "../../../hooks/useCMSResource";

import {
    getDashboardStats,
} from "../../../services/cms/dashboardService";

import {
    isCMSAuthError,
} from "../../../utils/cmsErrors";

import PageHeader from "../common/PageHeader";
import StatCard from "../common/StatCard";
import ErrorState from "../common/ErrorState";
import OperationFeedback from "../common/OperationFeedback";


// ======================================================
// DASHBOARD STATISTICS CONFIGURATION
// ======================================================

const STAT_CARDS = [

    {
        key: "totalProjects",
        title: "Total Projects",
        icon: FolderGit2,
        color: "cyan",
        description: "All projects stored in the CMS",
    },

    {
        key: "publishedProjects",
        title: "Published Projects",
        icon: Globe,
        color: "emerald",
        description: "Projects marked as published",
    },

    {
        key: "totalSkills",
        title: "Total Skills",
        icon: Code2,
        color: "violet",
        description: "All registered skills",
    },

    {
        key: "totalCategories",
        title: "Skill Categories",
        icon: Layers,
        color: "blue",
        description: "Skill classification groups",
    },

    {
        key: "totalCertifications",
        title: "Certifications",
        icon: Award,
        color: "amber",
        description: "Professional certifications",
    },

    {
        key: "totalEducation",
        title: "Education",
        icon: GraduationCap,
        color: "purple",
        description: "Academic qualifications",
    },

    {
        key: "totalTraining",
        title: "Training",
        icon: BookOpen,
        color: "cyan",
        description: "Professional training records",
    },

    {
        key: "totalPublications",
        title: "Publications",
        icon: Library,
        color: "violet",
        description: "Books and other publications",
    },

    {
        key: "unreadMessages",
        title: "Unread Messages",
        icon: Mail,
        color: "rose",
        description: "Unread visitor messages",
    },
];


// ======================================================
// QUICK ACTIONS CONFIGURATION
// ======================================================

const QUICK_ACTIONS = [

    {
        id: "profile",
        title: "Manage Profile",
        description: "Update personal information",
        icon: UserRound,
        path: "/admin/profile",
        enabled: false,
    },

    {
        id: "skills",
        title: "Manage Skills",
        description: "Organize skills and categories",
        icon: Code2,
        path: "/admin/skills",
        enabled: false,
    },

    {
        id: "education",
        title: "Manage Education",
        description: "Update education and training",
        icon: GraduationCap,
        path: "/admin/education",
        enabled: false,
    },

    {
        id: "certifications",
        title: "Manage Certifications",
        description: "Maintain professional credentials",
        icon: Award,
        path: "/admin/certifications",
        enabled: false,
    },

    {
        id: "projects",
        title: "Manage Projects",
        description: "Create and update projects",
        icon: FolderGit2,
        path: "/admin/projects",
        enabled: false,
    },

    {
        id: "publications",
        title: "Manage Publications",
        description: "Manage books and publications",
        icon: Library,
        path: "/admin/publications",
        enabled: false,
    },
];


// ======================================================
// FORMAT TIMESTAMP
// ======================================================

function formatTimestamp(value) {

    if (!value) return "Not yet updated";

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
// QUICK ACTION CARD
// ======================================================

function QuickActionCard({ action }) {

    const Icon = action.icon;

    const content = (

        <>

            <div className="
                flex h-11 w-11 shrink-0 items-center
                justify-center rounded-xl
                bg-cyan-500/10 text-cyan-400
            ">

                <Icon size={21} aria-hidden="true" />

            </div>

            <div className="min-w-0 flex-1">

                <h3 className="text-sm font-semibold text-slate-200">

                    {action.title}

                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">

                    {action.description}

                </p>

                {!action.enabled && (

                    <p className="mt-2 text-xs font-medium text-amber-400">

                        Coming soon

                    </p>

                )}

            </div>

            {action.enabled ? (

                <ArrowUpRight
                    size={17}
                    aria-hidden="true"
                    className="shrink-0 text-slate-500"
                />

            ) : (

                <Clock3
                    size={17}
                    aria-hidden="true"
                    className="shrink-0 text-slate-600"
                />

            )}

        </>
    );

    const baseClassName = `
        flex items-start gap-3 rounded-xl
        border border-slate-800 bg-[#0D1424]
        p-4 transition-colors
    `;

    if (!action.enabled) {

        return (

            <div
                aria-disabled="true"
                className={`${baseClassName} opacity-70`}
            >

                {content}

            </div>

        );
    }

    return (

        <Link
            to={action.path}
            className={`
                ${baseClassName}
                hover:border-cyan-500/30
                hover:bg-cyan-500/5
                focus-visible:outline-2
                focus-visible:outline-cyan-400
            `}
        >

            {content}

        </Link>

    );
}


// ======================================================
// DASHBOARD OVERVIEW
// ======================================================

export default function DashboardOverview() {

    const {
        data,
        loading,
        refreshing,
        error,
        refresh,
        enabled,
    } = useCMSResource(getDashboardStats, {

        resourceKey: "admin-dashboard-statistics",

    });

    const busy = loading || refreshing;

    const authError = error && isCMSAuthError(error);

    const stats = data?.stats ?? {};

    const errors = data?.errors ?? {};

    const partialFailure = data?.status === "partial";

    const totalFailure = data?.status === "error";

    const failedQueries = data?.failedQueries ?? 0;

    const successfulQueries = data?.successfulQueries ?? 0;

    const canRetry = enabled && !busy && !authError;

    const showStatistics = !authError && !totalFailure && (
        loading || Boolean(data)
    );

    const lastUpdated = data?.fetchedAt;

    if (!enabled) {
        return null;
    }

    return (

        <div className="space-y-8">

            {/* CONTENT STATISTICS */}

            <section
                aria-label="Portfolio statistics"
                aria-busy={busy}
                className="space-y-5"
            >

                <PageHeader
                    title="Portfolio Overview"
                    description="Live content statistics from your portfolio database."
                >

                    <button
                        type="button"
                        onClick={() => void refresh()}
                        disabled={!canRetry}
                        className="
                            inline-flex items-center justify-center
                            gap-2 rounded-xl border border-slate-700
                            bg-[#0D1424] px-4 py-2.5
                            text-sm font-medium text-slate-300
                            transition-colors hover:bg-slate-800
                            hover:text-white
                            focus-visible:outline-2
                            focus-visible:outline-cyan-400
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >

                        <RefreshCw
                            size={17}
                            aria-hidden="true"
                            className={
                                busy
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />

                        {busy ? "Updating..." : "Refresh"}

                    </button>

                </PageHeader>


                {/* AUTHENTICATION ERROR */}

                {authError && (

                    <ErrorState
                        title="Administrator access required"
                        message="Your administrator access could not be verified. Please sign in again if your session has expired."
                    />

                )}


                {/* INITIAL REQUEST ERROR */}

                {!authError && error && !data && (

                    <ErrorState
                        title="Unable to load dashboard statistics"
                        message={
                            error.message ??
                            "Please try again."
                        }
                        onRetry={
                            canRetry
                                ? () => void refresh()
                                : undefined
                        }
                        retrying={busy}
                    />

                )}


                {/* COMPLETE QUERY FAILURE */}

                {!authError && totalFailure && (

                    <ErrorState
                        title="Statistics unavailable"
                        message="None of the dashboard statistics could be retrieved."
                        onRetry={
                            canRetry
                                ? () => void refresh()
                                : undefined
                        }
                        retrying={busy}
                    />

                )}


                {/* PARTIAL QUERY FAILURE */}

                {!authError && partialFailure && (

                    <OperationFeedback
                        type="warning"
                        title="Some statistics are unavailable"
                        message={
                            `${successfulQueries} of 9 statistics loaded successfully. ` +
                            `${failedQueries} could not be retrieved. ` +
                            "Refresh to try again."
                        }
                    />

                )}


                {/* REFRESH FAILURE WITH PREVIOUS DATA */}

                {!authError && error && data && !totalFailure && (

                    <OperationFeedback
                        type="warning"
                        title="Refresh unsuccessful"
                        message="Previously loaded statistics are displayed. They may no longer be current."
                    />

                )}


                {/* DYNAMIC STATISTIC CARDS */}

                {showStatistics && (

                    <div className="
                        grid grid-cols-1 gap-4
                        sm:grid-cols-2 xl:grid-cols-3
                    ">

                        {STAT_CARDS.map((card) => (

                            <StatCard
                                key={card.key}
                                title={card.title}
                                value={stats[card.key] ?? null}
                                icon={card.icon}
                                color={card.color}
                                description={card.description}
                                loading={loading}
                                error={errors[card.key] ?? null}
                            />

                        ))}

                    </div>

                )}


                {/* UPDATE TIMESTAMP */}

                {!authError && data && !totalFailure && (

                    <div
                        role="status"
                        className="
                            flex flex-wrap items-center
                            justify-between gap-2
                            text-xs text-slate-500
                        "
                    >

                        <span className="inline-flex items-center gap-2">

                            <Clock3
                                size={14}
                                aria-hidden="true"
                            />

                            Last fetched: {formatTimestamp(lastUpdated)}

                        </span>

                        <span>

                            {refreshing
                                ? "Refreshing statistics..."
                                : `${successfulQueries}/9 statistics available`}

                        </span>

                    </div>

                )}

                <p className="text-xs leading-relaxed text-slate-500">

                    Statistics reflect records stored in the CMS database.
                    Published records may not appear on the public portfolio
                    until dynamic content integration is completed.

                </p>

            </section>


            {/* QUICK ACTIONS */}

            {!authError && (

                <section
                    aria-label="Content management quick actions"
                    className="space-y-4"
                >

                    <div>

                        <h2 className="text-xl font-semibold text-white">

                            Quick Actions

                        </h2>

                        <p className="mt-1 text-sm text-slate-400">

                            Access portfolio content management modules.

                        </p>

                    </div>

                    <div className="
                        grid grid-cols-1 gap-3
                        sm:grid-cols-2 xl:grid-cols-3
                    ">

                        {QUICK_ACTIONS.map((action) => (

                            <QuickActionCard
                                key={action.id}
                                action={action}
                            />

                        ))}

                    </div>

                </section>

            )}

        </div>

    );
}
