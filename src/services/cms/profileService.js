
import { supabase } from "../../lib/supabaseClient";

import {
    getSession,
    getCurrentUser,
    checkAdminAccess,
} from "../authService";

import { getAssuranceLevel } from "../mfaService";

import { validateProfile } from "../../utils/cmsValidation";

import {
    CMSError,
    CMS_ERROR_CODES,
    normalizeCMSError,
    unwrapCMSResponse,
    createNotFoundError,
} from "../../utils/cmsErrors";


// ============================================================
// 1. DATABASE CONFIGURATION
// ============================================================

const TABLE_NAME = "profile";

const PROFILE_COLUMNS = [
    "id",
    "full_name",
    "short_name",
    "title",
    "roles",
    "tagline",
    "location",
    "email",
    "profile_image_url",
    "resume_url",
    "resume_storage_path",
    "github_url",
    "github_username",
    "linkedin_url",
    "availability",
    "about",
    "interests",
    "is_published",
    "created_at",
    "updated_at",
].join(",");


// ============================================================
// 2. REQUEST CANCELLATION
// ============================================================

function ensureRequestActive(signal) {

    if (signal?.aborted) {

        throw new CMSError(
            CMS_ERROR_CODES.REQUEST_CANCELLED,
            { operation: "read" }
        );
    }
}


// ============================================================
// 3. ADMINISTRATOR ACCESS VERIFICATION
// ============================================================

async function verifyProfileAccess(
    operation = "read",
    signal
) {

    ensureRequestActive(signal);

    const session = await getSession();

    if (!session?.user?.id) {

        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            { operation }
        );
    }

    const user = await getCurrentUser();

    ensureRequestActive(signal);

    if (!user || user.id !== session.user.id) {

        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            { operation }
        );
    }

    const isAdmin = await checkAdminAccess();

    ensureRequestActive(signal);

    if (isAdmin !== true) {

        throw new CMSError(
            CMS_ERROR_CODES.PERMISSION_DENIED,
            { operation }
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
            { operation }
        );
    }

    const latestSession = await getSession();

    ensureRequestActive(signal);

    if (
        !latestSession?.access_token ||
        latestSession.user?.id !== user.id
    ) {

        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            { operation }
        );
    }

    if (
        session.access_token !==
        latestSession.access_token
    ) {

        throw new CMSError(
            CMS_ERROR_CODES.CONFLICT,
            { operation }
        );
    }

    return {
        userId: user.id,
        accessToken: latestSession.access_token,
    };
}


// ============================================================
// 4. SESSION CONSISTENCY
// ============================================================

function verifySessionConsistency(
    initialAccess,
    finalAccess,
    operation
) {

    if (
        initialAccess.userId !== finalAccess.userId
    ) {

        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            { operation }
        );
    }

    if (
        initialAccess.accessToken !==
        finalAccess.accessToken
    ) {

        throw new CMSError(
            CMS_ERROR_CODES.CONFLICT,
            { operation }
        );
    }
}


// ============================================================
// 5. PROFILE VERSION VALIDATION
// ============================================================

function validateProfileVersion(expectedUpdatedAt) {

    if (
        typeof expectedUpdatedAt !== "string" ||
        expectedUpdatedAt.trim() === "" ||
        !Number.isFinite(Date.parse(expectedUpdatedAt))
    ) {

        const error = new CMSError(
            CMS_ERROR_CODES.CONFLICT,
            { operation: "update" }
        );

        error.message =
            "The profile version is unavailable or invalid. " +
            "Refresh the profile before saving changes.";

        throw error;
    }

    // Preserve the original PostgreSQL timestamp precision.
    // Do not convert it using new Date().toISOString().

    return expectedUpdatedAt;
}


// ============================================================
// 6. GET PROFILE
// ============================================================

export async function getProfile(
    { signal } = {}
) {

    try {

        const initialAccess =
            await verifyProfileAccess(
                "read",
                signal
            );

        ensureRequestActive(signal);

        let query = supabase
            .from(TABLE_NAME)
            .select(PROFILE_COLUMNS)
            .eq("singleton", true);

        if (signal) {

            query = query.abortSignal(signal);
        }

        const response = await query.maybeSingle();

        ensureRequestActive(signal);

        const result = unwrapCMSResponse(
            response,
            { operation: "read" }
        );

        if (!result.data) {

            throw createNotFoundError("read");
        }

        const finalAccess =
            await verifyProfileAccess(
                "read",
                signal
            );

        verifySessionConsistency(
            initialAccess,
            finalAccess,
            "read"
        );

        ensureRequestActive(signal);

        return result.data;

    } catch (error) {

        throw normalizeCMSError(error, {
            operation: "read",
        });
    }
}


// ============================================================
// 7. UPDATE PROFILE
// ============================================================

export async function updateProfile(
    profileData,
    { expectedUpdatedAt } = {}
) {

    let mutationStarted = false;

    let mutationConfirmed = false;

    try {

        const payload = validateProfile(profileData);

        const version = validateProfileVersion(
            expectedUpdatedAt
        );

        const initialAccess =
            await verifyProfileAccess("update");

        // Update only when the stored version matches
        // the version originally loaded by the editor.

        mutationStarted = true;

        const response = await supabase
            .from(TABLE_NAME)
            .update(payload)
            .eq("singleton", true)
            .eq("updated_at", version)
            .select(PROFILE_COLUMNS)
            .maybeSingle();

        const result = unwrapCMSResponse(
            response,
            { operation: "update" }
        );

        if (result.data) {

            mutationConfirmed = true;
        }

        const finalAccess =
            await verifyProfileAccess("update");

        verifySessionConsistency(
            initialAccess,
            finalAccess,
            "update"
        );

        // No returned row may indicate a stale version,
        // a missing profile or a database access restriction.

        if (!result.data) {

            const conflict = new CMSError(
                CMS_ERROR_CODES.CONFLICT,
                { operation: "update" }
            );

            conflict.message =
                "The profile could not be updated using " +
                "the loaded version. Refresh the profile " +
                "and verify the latest information.";

            throw conflict;
        }

        return result.data;

    } catch (error) {

        const normalized = normalizeCMSError(
            error,
            { operation: "update" }
        );

        if (mutationConfirmed) {

            normalized.mutationCommitted = true;
            normalized.retryable = false;
            normalized.outcomeUncertain = false;

            normalized.message =
                "The profile update was confirmed, but " +
                "the current session could not be verified. " +
                "Restore access and refresh the profile.";

        } else if (!mutationStarted) {

            normalized.outcomeUncertain = false;

            if (
                normalized.code ===
                    CMS_ERROR_CODES.NETWORK_ERROR ||

                normalized.code ===
                    CMS_ERROR_CODES.REQUEST_TIMEOUT ||

                normalized.code ===
                    CMS_ERROR_CODES.SERVICE_UNAVAILABLE ||

                normalized.code ===
                    CMS_ERROR_CODES.UNEXPECTED_ERROR
            ) {

                normalized.message =
                    "Unable to start the profile update. " +
                    "Check your connection and access.";
            }
        }

        throw normalized;
    }
}


// ============================================================
// 8. SERVICE EXPORT
// ============================================================

export const profileService = Object.freeze({
    getProfile,
    updateProfile,
});
