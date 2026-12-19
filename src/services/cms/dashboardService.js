
/**
 * Digital Portfolio 2.0
 * Phase 5.3.3 — Dashboard Service
 *
 * Responsibilities:
 * - Retrieve administrative dashboard statistics.
 * - Execute efficient count-only database queries.
 * - Verify administrator authorization and MFA.
 * - Handle independent query failures.
 * - Prevent unavailable counts from appearing as zero.
 */

import { supabase } from "../../lib/supabaseClient";

import {
    getSession,
    getCurrentUser,
    checkAdminAccess,
} from "../authService";

import {
    getAssuranceLevel,
} from "../mfaService";

import {
    CMSError,
    CMS_ERROR_CODES,
    normalizeCMSError,
    unwrapCMSResponse,
    getCMSErrorDetails,
} from "../../utils/cmsErrors";


// ============================================================
// 1. DASHBOARD STATISTIC DEFINITIONS
// ============================================================

const DASHBOARD_QUERIES = Object.freeze([

    {
        key: "totalProjects",
        table: "projects",
    },

    {
        key: "publishedProjects",
        table: "projects",
        filter: {
            column: "is_published",
            value: true,
        },
    },

    {
        key: "totalSkills",
        table: "skills",
    },

    {
        key: "totalCategories",
        table: "skill_categories",
    },

    {
        key: "totalCertifications",
        table: "certifications",
    },

    {
        key: "totalEducation",
        table: "education",
    },

    {
        key: "totalTraining",
        table: "training",
    },

    {
        key: "totalPublications",
        table: "publications",
    },

    {
        key: "unreadMessages",
        table: "messages",
        filter: {
            column: "status",
            value: "unread",
        },
    },

]);


// ============================================================
// 2. EMPTY DASHBOARD STATISTICS
// ============================================================

export function createEmptyDashboardStats() {

    return Object.fromEntries(

        DASHBOARD_QUERIES.map(
            ({ key }) => [key, null]
        )

    );
}


// ============================================================
// 3. REQUEST CANCELLATION
// ============================================================

function ensureRequestActive(signal) {

    if (signal?.aborted) {

        throw new CMSError(
            CMS_ERROR_CODES.REQUEST_CANCELLED,
            {
                operation: "read",
            }
        );
    }
}


// ============================================================
// 4. ADMINISTRATOR ACCESS VERIFICATION
// ============================================================

async function verifyDashboardAccess(signal) {

    ensureRequestActive(signal);

    const session = await getSession();

    if (!session?.user?.id) {

        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            {
                operation: "read",
            }
        );
    }

    const user = await getCurrentUser();

    ensureRequestActive(signal);

    if (!user || user.id !== session.user.id) {

        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            {
                operation: "read",
            }
        );
    }

    const isAdmin = await checkAdminAccess();

    ensureRequestActive(signal);

    if (isAdmin !== true) {

        throw new CMSError(
            CMS_ERROR_CODES.PERMISSION_DENIED,
            {
                operation: "read",
            }
        );
    }

    const assurance = await getAssuranceLevel();

    ensureRequestActive(signal);

    if (
        assurance.currentLevel !== "aal2" ||
        assurance.isVerified !== true
    ) {

        throw new CMSError(
            CMS_ERROR_CODES.MFA_REQUIRED,
            {
                operation: "read",
            }
        );
    }

    // Recheck the session after authorization requests.

    const latestSession = await getSession();

    ensureRequestActive(signal);

    if (
        !latestSession ||
        latestSession.user?.id !== user.id
    ) {

        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            {
                operation: "read",
            }
        );
    }

    return {
        userId: user.id,
        accessToken: latestSession.access_token,
    };
}


// ============================================================
// 5. DATABASE COUNT QUERY
// ============================================================

async function getTableCount(
    {
        table,
        filter,
    },
    signal
) {

    try {

        ensureRequestActive(signal);

        let query = supabase

            .from(table)

            .select("id", {

                count: "exact",

                head: true,

            });

        // Apply optional query filters.

        if (filter) {

            query = query.eq(
                filter.column,
                filter.value
            );
        }

        // Allow pending queries to be cancelled.

        if (signal) {

            query = query.abortSignal(signal);
        }

        const response = await query;

        ensureRequestActive(signal);

        const result = unwrapCMSResponse(
            response,
            {
                operation: "read",
                requireData: false,
            }
        );

        const count = result.count;

        // Missing counts must never be treated as zero.

        if (
            !Number.isSafeInteger(count) ||
            count < 0
        ) {

            throw new CMSError(
                CMS_ERROR_CODES.UNEXPECTED_ERROR,
                {
                    operation: "read",
                }
            );
        }

        return count;

    } catch (error) {

        throw normalizeCMSError(error, {

            operation: "read",

        });
    }
}


// ============================================================
// 6. RETRIEVE DASHBOARD STATISTICS
// ============================================================

export async function getDashboardStats(
    {
        signal,
    } = {}
) {

    try {

        // Verify access before requesting private statistics.

        const initialAccess =
            await verifyDashboardAccess(signal);

        ensureRequestActive(signal);

        // Execute all count queries concurrently.

        const results = await Promise.allSettled(

            DASHBOARD_QUERIES.map(
                (definition) =>

                    getTableCount(
                        definition,
                        signal
                    )
            )

        );

        ensureRequestActive(signal);

        // Revalidate access before returning private data.

        const finalAccess =
            await verifyDashboardAccess(signal);

        if (
            initialAccess.userId !== finalAccess.userId
        ) {

            throw new CMSError(
                CMS_ERROR_CODES.SESSION_EXPIRED,
                {
                    operation: "read",
                }
            );
        }

        // Discard results if the access token changed
        // while the statistics were being retrieved.

        if (
            initialAccess.accessToken !==
            finalAccess.accessToken
        ) {

            throw new CMSError(
                CMS_ERROR_CODES.CONFLICT,
                {
                    operation: "read",
                }
            );
        }

        const stats = createEmptyDashboardStats();

        const errors = {};

        let successfulQueries = 0;

        let failedQueries = 0;

        // Process each independent query result.

        results.forEach((result, index) => {

            const { key } =
                DASHBOARD_QUERIES[index];

            if (result.status === "fulfilled") {

                stats[key] = result.value;

                successfulQueries += 1;

            } else {

                const error = normalizeCMSError(
                    result.reason,
                    {
                        operation: "read",
                    }
                );

                // Authentication failures invalidate
                // the entire dashboard result.

                if (
                    error.code ===
                        CMS_ERROR_CODES.SESSION_EXPIRED ||

                    error.code ===
                        CMS_ERROR_CODES.MFA_REQUIRED ||

                    error.code ===
                        CMS_ERROR_CODES.PERMISSION_DENIED ||

                    error.code ===
                        CMS_ERROR_CODES.REQUEST_CANCELLED
                ) {

                    throw error;
                }

                stats[key] = null;

                errors[key] = getCMSErrorDetails(
                    error,
                    {
                        operation: "read",
                    }
                );

                failedQueries += 1;
            }

        });

        ensureRequestActive(signal);

        // Determine the overall result status.

        let status = "success";

        if (failedQueries === results.length) {

            status = "error";

        } else if (failedQueries > 0) {

            status = "partial";
        }

        return {

            stats,

            errors,

            status,

            successfulQueries,

            failedQueries,

            totalQueries: DASHBOARD_QUERIES.length,

            fetchedAt: new Date().toISOString(),

        };

    } catch (error) {

        throw normalizeCMSError(error, {

            operation: "read",

        });
    }
}


// ============================================================
// 7. SERVICE EXPORT
// ============================================================

export const dashboardService = Object.freeze({

    getDashboardStats,

    createEmptyDashboardStats,

});
