
import { supabase } from "../../lib/supabaseClient";

import {
    getSession,
    getCurrentUser,
    checkAdminAccess,
} from "../authService";

import { getAssuranceLevel } from "../mfaService";

import {
    validateUUID,
    validateBoolean,
    validateSkillCategory,
    validateSkill,
} from "../../utils/cmsValidation";

import {
    CMSError,
    CMS_ERROR_CODES,
    normalizeCMSError,
    unwrapCMSResponse,
    createNotFoundError,
} from "../../utils/cmsErrors";


// ============================================================
// SHARED CMS DATABASE HELPERS
// ============================================================

export async function verifyCMSAccess(operation = "read") {

    const session = await getSession();

    if (!session?.user?.id || !session.access_token) {
        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            { operation }
        );
    }

    const user = await getCurrentUser();

    if (user?.id !== session.user.id) {
        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            { operation }
        );
    }

    if (!(await checkAdminAccess())) {
        throw new CMSError(
            CMS_ERROR_CODES.PERMISSION_DENIED,
            { operation }
        );
    }

    const assurance = await getAssuranceLevel();

    if (
        assurance?.currentLevel !== "aal2" ||
        assurance?.isVerified !== true
    ) {
        throw new CMSError(
            CMS_ERROR_CODES.MFA_REQUIRED,
            { operation }
        );
    }

    const latest = await getSession();

    if (
        latest?.user?.id !== user.id ||
        !latest.access_token
    ) {
        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            { operation }
        );
    }

    if (session.access_token !== latest.access_token) {
        throw new CMSError(
            CMS_ERROR_CODES.CONFLICT,
            { operation }
        );
    }

    return {
        userId: user.id,
        accessToken: latest.access_token,
    };
}


export function ensureCMSRequestActive(signal) {

    if (signal?.aborted) {
        throw new CMSError(
            CMS_ERROR_CODES.REQUEST_CANCELLED,
            { operation: "read" }
        );
    }
}


async function verifySessionConsistency(initial, operation) {

    const latest = await verifyCMSAccess(operation);

    if (latest.userId !== initial.userId) {
        throw new CMSError(
            CMS_ERROR_CODES.SESSION_EXPIRED,
            { operation }
        );
    }

    if (latest.accessToken !== initial.accessToken) {
        throw new CMSError(
            CMS_ERROR_CODES.CONFLICT,
            { operation }
        );
    }
}


export async function runCMSRead(callback, signal) {

    try {

        ensureCMSRequestActive(signal);

        const access = await verifyCMSAccess("read");

        ensureCMSRequestActive(signal);

        const result = await callback();

        ensureCMSRequestActive(signal);

        await verifySessionConsistency(access, "read");

        ensureCMSRequestActive(signal);

        return result;

    } catch (error) {

        throw normalizeCMSError(error, {
            operation: "read",
        });
    }
}


export async function runCMSMutation(operation, callback) {

    let started = false;
    let confirmed = false;

    try {

        const access = await verifyCMSAccess(operation);

        const execute = async (query) => {

            await verifySessionConsistency(
                access,
                operation
            );

            started = true;

            const response = await query;

            const result = unwrapCMSResponse(response, {
                operation,
                requireData: true,
            });

            confirmed = true;

            return result.data;
        };

        const result = await callback(execute);

        await verifySessionConsistency(
            access,
            operation
        );

        return result;

    } catch (error) {

        const normalized = normalizeCMSError(error, {
            operation,
        });

        if (confirmed) {

            normalized.mutationCommitted = true;
            normalized.outcomeUncertain = false;
            normalized.retryable = false;

            normalized.message =
                "The database change was confirmed, " +
                "but access could not be reverified. " +
                "Restore access and refresh the records.";

        } else if (!started) {

            normalized.outcomeUncertain = false;

            if (
                [
                    CMS_ERROR_CODES.NETWORK_ERROR,
                    CMS_ERROR_CODES.REQUEST_TIMEOUT,
                    CMS_ERROR_CODES.SERVICE_UNAVAILABLE,
                    CMS_ERROR_CODES.UNEXPECTED_ERROR,
                ].includes(normalized.code)
            ) {
                normalized.message =
                    "The operation could not be started.";
            }
        }

        throw normalized;
    }
}


// ============================================================
// GENERIC CRUD OPERATIONS
// ============================================================

const PAGE_SIZE = 500;

function resolveExpectedVersion(current, expectedUpdatedAt, operation) {

    if (
        typeof expectedUpdatedAt !== "string" ||
        !Number.isFinite(Date.parse(expectedUpdatedAt)) ||
        current.updated_at !== expectedUpdatedAt
    ) {
        const error = new CMSError(
            CMS_ERROR_CODES.CONFLICT,
            { operation }
        );

        error.message =
            "This record has changed since it was opened. " +
            "Refresh the records before continuing.";

        throw error;
    }

    return expectedUpdatedAt;
}

export function createCMSResource(
    table,
    columns,
    validator
) {

    async function fetchById(id, signal) {

        let query = supabase
            .from(table)
            .select(columns)
            .eq("id", validateUUID(id));

        if (signal) {
            query = query.abortSignal(signal);
        }

        const response = await query.maybeSingle();

        const { data } = unwrapCMSResponse(response, {
            operation: "read",
        });

        if (!data) {
            throw createNotFoundError("read");
        }

        return data;
    }


    async function list(
        {
            signal,
            filters = {},
        } = {}
    ) {

        return runCMSRead(async () => {

            const records = [];

            let offset = 0;

            while (true) {

                ensureCMSRequestActive(signal);

                let query = supabase
                    .from(table)
                    .select(columns, { count: "exact" })
                    .order("display_order", {
                        ascending: true,
                    })
                    .order("id", {
                        ascending: true,
                    })
                    .range(
                        offset,
                        offset + PAGE_SIZE - 1
                    );

                for (const [column, value] of
                    Object.entries(filters)) {

                    if (value !== undefined && value !== null) {
                        query = query.eq(column, value);
                    }
                }

                if (signal) {
                    query = query.abortSignal(signal);
                }

                const result = unwrapCMSResponse(
                    await query,
                    { operation: "read" }
                );

                if (
                    !Array.isArray(result.data) ||
                    !Number.isSafeInteger(result.count) ||
                    result.count < 0
                ) {
                    throw new CMSError(
                        CMS_ERROR_CODES.UNEXPECTED_ERROR,
                        { operation: "read" }
                    );
                }

                records.push(...result.data);

                offset += result.data.length;

                if (offset >= result.count) {
                    break;
                }

                if (result.data.length === 0) {
                    throw new CMSError(
                        CMS_ERROR_CODES.CONFLICT,
                        { operation: "read" }
                    );
                }
            }

            return records;

        }, signal);
    }


    async function getById(id, { signal } = {}) {

        return runCMSRead(
            () => fetchById(id, signal),
            signal
        );
    }


    async function create(data) {

        return runCMSMutation(
            "create",
            async (execute) => {

                const payload = validator(data, {
                    mode: "create",
                });

                return execute(
                    supabase
                        .from(table)
                        .insert(payload)
                        .select(columns)
                        .maybeSingle()
                );
            }
        );
    }


    async function update(id, data, { expectedUpdatedAt } = {}) {

        return runCMSMutation(
            "update",
            async (execute) => {

                const recordId = validateUUID(id);

                const current = await fetchById(recordId);

                const version = resolveExpectedVersion(
                    current,
                    expectedUpdatedAt,
                    "update"
                );

                const payload = validator(data, {
                    mode: "update",
                    current,
                });

                return execute(
                    supabase
                        .from(table)
                        .update(payload)
                        .eq("id", recordId)
                        .eq("updated_at", version)
                        .select(columns)
                        .maybeSingle()
                );
            }
        );
    }


    async function remove(id, beforeDelete, { expectedUpdatedAt } = {}) {

        return runCMSMutation(
            "delete",
            async (execute) => {

                const recordId = validateUUID(id);

                const current = await fetchById(recordId);

                const version = resolveExpectedVersion(
                    current,
                    expectedUpdatedAt,
                    "delete"
                );

                if (beforeDelete) {
                    await beforeDelete(current);
                }

                const deleted = await execute(
                    supabase
                        .from(table)
                        .delete()
                        .eq("id", recordId)
                        .eq("updated_at", version)
                        .select("id")
                        .maybeSingle()
                );

                return deleted.id;
            }
        );
    }

    return Object.freeze({
        list,
        getById,
        create,
        update,
        remove,
    });
}


// ============================================================
// SKILL CATEGORY RESOURCE
// ============================================================

const categoryResource = createCMSResource(

    "skill_categories",

    [
        "id",
        "name",
        "icon",
        "theme",
        "is_learning",
        "display_order",
        "is_published",
        "created_at",
        "updated_at",
    ].join(","),

    validateSkillCategory
);


// ============================================================
// SKILL RESOURCE
// ============================================================

const skillResource = createCMSResource(

    "skills",

    [
        "id",
        "category_id",
        "name",
        "display_order",
        "is_published",
        "created_at",
        "updated_at",
    ].join(","),

    validateSkill
);


// ============================================================
// CATEGORY OPERATIONS
// ============================================================

export function getCategories(
    {
        signal,
        isPublished,
        isLearning,
    } = {}
) {

    return categoryResource.list({
        signal,
        filters: {
            is_published:
                isPublished == null
                    ? undefined
                    : validateBoolean(isPublished),

            is_learning:
                isLearning == null
                    ? undefined
                    : validateBoolean(isLearning),
        },
    });
}


export const getCategoryById = categoryResource.getById;

export const createCategory = categoryResource.create;

export const updateCategory = (id, data, options = {}) =>
    categoryResource.update(id, data, {
        expectedUpdatedAt: options.expectedUpdatedAt ?? null,
    });



export async function deleteCategory(id, options = {}) {

    try {

        return await categoryResource.remove(
            id,
            async (category) => {

                const response = await supabase
                    .from("skills")
                    .select("id", {
                        count: "exact",
                        head: true,
                    })
                    .eq("category_id", category.id);

                const { count } = unwrapCMSResponse(
                    response,
                    { operation: "read" }
                );

                if (!Number.isSafeInteger(count) || count < 0) {
                    throw new CMSError(
                        CMS_ERROR_CODES.UNEXPECTED_ERROR,
                        { operation: "delete" }
                    );
                }

                if (count > 0) {
                    throw new CMSError(
                        CMS_ERROR_CODES.FOREIGN_KEY_VIOLATION,
                        { operation: "delete" }
                    );
                }
            },
            {
                expectedUpdatedAt:
                    options.expectedUpdatedAt ?? null,
            }
        );

    } catch (error) {

        if (
            error instanceof CMSError &&
            error.code === CMS_ERROR_CODES.FOREIGN_KEY_VIOLATION
        ) {
            error.message =
                "This category contains skills. " +
                "Remove or reassign its skills first.";
        }

        throw error;
    }
}


// ============================================================
// SKILL OPERATIONS
// ============================================================

export function getSkills(
    {
        signal,
        categoryId,
        isPublished,
    } = {}
) {

    return skillResource.list({
        signal,
        filters: {
            category_id:
                categoryId == null
                    ? undefined
                    : validateUUID(categoryId),

            is_published:
                isPublished == null
                    ? undefined
                    : validateBoolean(isPublished),
        },
    });
}


export const getSkillById = skillResource.getById;

export const createSkill = skillResource.create;

export const updateSkill = (id, data, options = {}) =>
    skillResource.update(id, data, {
        expectedUpdatedAt: options.expectedUpdatedAt ?? null,
    });

export const deleteSkill = (id, options = {}) =>
    skillResource.remove(id, undefined, {
        expectedUpdatedAt: options.expectedUpdatedAt ?? null,
    });


// ============================================================
// SERVICE EXPORT
// ============================================================

export const skillsService = Object.freeze({

    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,

    getSkills,
    getSkillById,
    createSkill,
    updateSkill,
    deleteSkill,
});
