
/**
 * Digital Portfolio 2.0
 * Phase 5.3.2 — CMS Error Handling Layer
 *
 * Responsibilities:
 * - Normalize validation and database errors.
 * - Provide safe, user-friendly error messages.
 * - Handle authentication and authorization failures.
 * - Identify recoverable request failures.
 * - Prevent accidental exposure of backend details.
 */

import { CMSValidationError } from "./cmsValidation";


// ============================================================
// 1. STANDARD ERROR CODES
// ============================================================

export const CMS_ERROR_CODES = Object.freeze({

    VALIDATION_ERROR: "VALIDATION_ERROR",

    DUPLICATE_RECORD: "DUPLICATE_RECORD",

    FOREIGN_KEY_VIOLATION: "FOREIGN_KEY_VIOLATION",

    CONSTRAINT_VIOLATION: "CONSTRAINT_VIOLATION",

    REQUIRED_FIELD: "REQUIRED_FIELD",

    INVALID_DATA: "INVALID_DATA",

    PERMISSION_DENIED: "PERMISSION_DENIED",

    SESSION_EXPIRED: "SESSION_EXPIRED",

    MFA_REQUIRED: "MFA_REQUIRED",

    NOT_FOUND: "NOT_FOUND",

    CONFLICT: "CONFLICT",

    NETWORK_ERROR: "NETWORK_ERROR",

    REQUEST_TIMEOUT: "REQUEST_TIMEOUT",

    RATE_LIMITED: "RATE_LIMITED",

    SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",

    REQUEST_CANCELLED: "REQUEST_CANCELLED",

    UNEXPECTED_ERROR: "UNEXPECTED_ERROR",
});


// ============================================================
// 2. STANDARD ERROR MESSAGES
// ============================================================

const ERROR_MESSAGES = Object.freeze({

    VALIDATION_ERROR:
        "Please correct the highlighted fields.",

    DUPLICATE_RECORD:
        "A record with the same unique information already exists.",

    FOREIGN_KEY_VIOLATION:
        "This operation conflicts with a related record. Check the associated records and try again.",

    CONSTRAINT_VIOLATION:
        "The supplied information does not satisfy the database requirements.",

    REQUIRED_FIELD:
        "One or more required fields are missing.",

    INVALID_DATA:
        "One or more values have an invalid format or range.",

    PERMISSION_DENIED:
        "You do not have permission to perform this operation.",

    SESSION_EXPIRED:
        "Your session is no longer valid. Please sign in again.",

    MFA_REQUIRED:
        "Multi-factor authentication verification is required.",

    NOT_FOUND:
        "The requested record could not be found or is no longer accessible.",

    CONFLICT:
        "The operation conflicts with the current database state. Refresh the data and try again.",

    NETWORK_ERROR:
        "Unable to connect to the server. Check your internet connection.",

    REQUEST_TIMEOUT:
        "The request took too long to complete.",

    RATE_LIMITED:
        "Too many requests. Please wait before trying again.",

    SERVICE_UNAVAILABLE:
        "The service is temporarily unavailable. Please try again later.",

    REQUEST_CANCELLED:
        "The request was cancelled.",

    UNEXPECTED_ERROR:
        "Something went wrong. Please try again.",
});


// ============================================================
// 3. DATABASE ERROR CODE MAPPING
// ============================================================

const DATABASE_ERROR_MAP = Object.freeze({

    // PostgreSQL constraint violations.

    "23505": CMS_ERROR_CODES.DUPLICATE_RECORD,

    "23503": CMS_ERROR_CODES.FOREIGN_KEY_VIOLATION,

    "23514": CMS_ERROR_CODES.CONSTRAINT_VIOLATION,

    "23502": CMS_ERROR_CODES.REQUIRED_FIELD,

    // Invalid database values.

    "22P02": CMS_ERROR_CODES.INVALID_DATA,

    "22001": CMS_ERROR_CODES.INVALID_DATA,

    "22003": CMS_ERROR_CODES.INVALID_DATA,

    "22007": CMS_ERROR_CODES.INVALID_DATA,

    "22008": CMS_ERROR_CODES.INVALID_DATA,

    // Authorization failures.

    "42501": CMS_ERROR_CODES.PERMISSION_DENIED,

    // Concurrent database operations.

    "40001": CMS_ERROR_CODES.CONFLICT,

    "40P01": CMS_ERROR_CODES.CONFLICT,

    // Database connection failures.

    "08000": CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

    "08001": CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

    "08003": CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

    "08006": CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

    "53300": CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

    "57P01": CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

    // PostgREST authentication and connectivity.

    PGRST301: CMS_ERROR_CODES.SESSION_EXPIRED,

    PGRST303: CMS_ERROR_CODES.SESSION_EXPIRED,

    PGRST000: CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

    PGRST001: CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

    PGRST002: CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

    PGRST003: CMS_ERROR_CODES.SERVICE_UNAVAILABLE,
});


// ============================================================
// 4. INTERNAL HELPERS
// ============================================================

function hasOwn(object, key) {

    return Object.prototype.hasOwnProperty.call(
        object,
        key
    );
}


function isKnownErrorCode(code) {

    return (
        typeof code === "string" &&
        hasOwn(ERROR_MESSAGES, code)
    );
}


function normalizeFieldErrors(fieldErrors) {

    if (
        !fieldErrors ||
        typeof fieldErrors !== "object" ||
        Array.isArray(fieldErrors)
    ) {

        return {};
    }

    return Object.fromEntries(

        Object.entries(fieldErrors).filter(
            ([field, message]) =>

                /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(field) &&

                ![
                    "__proto__",
                    "constructor",
                    "prototype",
                ].includes(field) &&

                typeof message === "string" &&

                message.trim() !== ""
        )
    );
}


function normalizeOperation(operation) {

    return ["read", "create", "update", "delete"].includes(
        operation
    )
        ? operation
        : "unknown";
}


function isMutation(operation) {

    return ["create", "update", "delete"].includes(
        operation
    );
}


function isRetryableError(code, operation) {

    // Only read operations may be classified as retryable.
    // Mutations must never be automatically repeated.

    if (operation !== "read") {
        return false;
    }

    return [

        CMS_ERROR_CODES.NETWORK_ERROR,

        CMS_ERROR_CODES.REQUEST_TIMEOUT,

        CMS_ERROR_CODES.RATE_LIMITED,

        CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

        CMS_ERROR_CODES.CONFLICT,

    ].includes(code);
}


function isUncertainMutation(code, operation) {

    if (!isMutation(operation)) {
        return false;
    }

    return [

        CMS_ERROR_CODES.NETWORK_ERROR,

        CMS_ERROR_CODES.REQUEST_TIMEOUT,

        CMS_ERROR_CODES.SERVICE_UNAVAILABLE,

        CMS_ERROR_CODES.REQUEST_CANCELLED,

        CMS_ERROR_CODES.UNEXPECTED_ERROR,

    ].includes(code);
}


function getSafeMessage(code, operation) {

    if (isUncertainMutation(code, operation)) {

        return (
            "The operation could not be confirmed. " +
            "Refresh the records and verify the result " +
            "before trying again."
        );
    }

    return ERROR_MESSAGES[code];
}


// ============================================================
// 5. STANDARD CMS ERROR CLASS
// ============================================================

export class CMSError extends Error {

    constructor(
        code = CMS_ERROR_CODES.UNEXPECTED_ERROR,
        {
            fieldErrors = {},
            operation = "unknown",
        } = {}
    ) {

        const safeCode = isKnownErrorCode(code)

            ? code

            : CMS_ERROR_CODES.UNEXPECTED_ERROR;

        const safeOperation =
            normalizeOperation(operation);

        super(
            getSafeMessage(safeCode, safeOperation)
        );

        this.name = "CMSError";

        this.code = safeCode;

        this.fieldErrors =
            normalizeFieldErrors(fieldErrors);

        this.operation = safeOperation;

        this.retryable = isRetryableError(
            safeCode,
            safeOperation
        );

        this.outcomeUncertain = isUncertainMutation(
            safeCode,
            safeOperation
        );
    }
}


// ============================================================
// 6. AUTHENTICATION ERROR DETECTION
// ============================================================

function identifyAuthError(error) {

    const code =
        typeof error?.code === "string"

            ? error.code.toLowerCase()

            : "";

    const name = error?.name;

    if (code === "insufficient_aal") {

        return CMS_ERROR_CODES.MFA_REQUIRED;
    }

    if (

        name === "AuthSessionMissingError" ||

        [
            "session_not_found",
            "session_expired",
            "refresh_token_not_found",
            "refresh_token_already_used",
            "bad_jwt",
            "no_authorization",
            "user_not_found",
        ].includes(code)

    ) {

        return CMS_ERROR_CODES.SESSION_EXPIRED;
    }

    return null;
}


// ============================================================
// 7. REQUEST FAILURE DETECTION
// ============================================================

function identifyRequestError(error) {

    const name = error?.name;

    const message =

        typeof error === "string"

            ? error.toLowerCase()

            : typeof error?.message === "string"

                ? error.message.toLowerCase()

                : "";

    // Cancellation must be distinguished from timeout.

    if (

        name === "AbortError" ||

        message.includes("aborterror") ||

        message.includes("the operation was aborted")

    ) {

        return CMS_ERROR_CODES.REQUEST_CANCELLED;
    }

    if (

        name === "TimeoutError" ||

        message.includes("timeouterror") ||

        message.includes("request timed out") ||

        message.includes("request timeout")

    ) {

        return CMS_ERROR_CODES.REQUEST_TIMEOUT;
    }

    if (

        name === "AuthRetryableFetchError" ||

        message.includes("failed to fetch") ||

        message.includes("fetch failed") ||

        message.includes("networkerror") ||

        message.includes("network request failed") ||

        message.includes("network error") ||

        message.includes("load failed") ||

        message.includes("err_internet_disconnected")

    ) {

        return CMS_ERROR_CODES.NETWORK_ERROR;
    }

    return null;
}


// ============================================================
// 8. HTTP STATUS ERROR MAPPING
// ============================================================

function identifyHttpError(status) {

    switch (status) {

        case 400:
        case 422:

            return CMS_ERROR_CODES.INVALID_DATA;

        case 401:

            return CMS_ERROR_CODES.SESSION_EXPIRED;

        case 403:

            return CMS_ERROR_CODES.PERMISSION_DENIED;

        case 404:

            return CMS_ERROR_CODES.NOT_FOUND;

        case 408:
        case 504:

            return CMS_ERROR_CODES.REQUEST_TIMEOUT;

        case 409:

            return CMS_ERROR_CODES.CONFLICT;

        case 429:

            return CMS_ERROR_CODES.RATE_LIMITED;

        case 502:
        case 503:

            return CMS_ERROR_CODES.SERVICE_UNAVAILABLE;

        default:

            return null;
    }
}


// ============================================================
// 9. CENTRAL ERROR NORMALIZATION
// ============================================================

export function normalizeCMSError(
    error,
    {
        operation,
        status,
    } = {}
) {

    const effectiveOperation = normalizeOperation(

        operation ??

        (
            error instanceof CMSError

                ? error.operation

                : "unknown"
        )
    );

    // Preserve trusted, previously normalized errors.

    if (error instanceof CMSError) {

        if (error.operation === effectiveOperation) {

            return error;
        }

        return new CMSError(error.code, {

            fieldErrors: error.fieldErrors,

            operation: effectiveOperation,
        });
    }

    // Preserve field-specific errors from our validator.

    if (error instanceof CMSValidationError) {

        return new CMSError(
            CMS_ERROR_CODES.VALIDATION_ERROR,
            {
                fieldErrors: error.fieldErrors,
                operation: effectiveOperation,
            }
        );
    }

    const rawCode =

        typeof error?.code === "string"

            ? error.code

            : "";

    const httpStatus = status ?? error?.status;

let normalizedCode = identifyAuthError(error);

    // PostgreSQL and PostgREST error codes.

    if (
        !normalizedCode &&
        hasOwn(DATABASE_ERROR_MAP, rawCode)
    ) {

        normalizedCode = DATABASE_ERROR_MAP[rawCode];
    }

    // PGRST116 may mean zero or multiple returned rows.
    // Do not automatically classify it as NOT_FOUND.

    if (!normalizedCode && rawCode === "PGRST116") {

        normalizedCode = CMS_ERROR_CODES.CONFLICT;
    }

    // Explicit HTTP status takes priority over message
    // heuristics, unless no usable status is available.

    if (!normalizedCode) {

        normalizedCode = identifyHttpError(httpStatus);
    }

    // Network, timeout and cancellation detection.

    if (!normalizedCode) {

        normalizedCode = identifyRequestError(error);
    }

    // Unknown failures receive a generic safe message.

    if (!normalizedCode) {

        normalizedCode = CMS_ERROR_CODES.UNEXPECTED_ERROR;
    }

    return new CMSError(normalizedCode, {

        operation: effectiveOperation,
    });
}


// ============================================================
// 10. SUPABASE RESPONSE HANDLING
// ============================================================

export function unwrapCMSResponse(
    response,
    {
        operation = "unknown",
        requireData = false,
    } = {}
) {

    if (!response || typeof response !== "object") {

        throw new CMSError(
            CMS_ERROR_CODES.UNEXPECTED_ERROR,
            { operation }
        );
    }

    // Supabase normally returns errors as response values
    // rather than throwing JavaScript exceptions.

    if (response.error) {

        throw normalizeCMSError(
            response.error,
            {
                operation,
                status: response.status,
            }
        );
    }

    if (

        typeof response.status === "number" &&

        (
            response.status === 0 ||
            response.status >= 400
        )

    ) {

        throw normalizeCMSError(
            null,
            {
                operation,
                status: response.status,
            }
        );
    }

    if (

        !hasOwn(response, "data") &&

        !hasOwn(response, "count")

    ) {

        throw new CMSError(
            CMS_ERROR_CODES.UNEXPECTED_ERROR,
            { operation }
        );
    }

    if (
        requireData &&
        (
            response.data === null ||
            response.data === undefined ||
            (
                Array.isArray(response.data) &&
                response.data.length === 0
            )
        )
    ) {

        // A mutation without a confirmed returned row
        // must not be reported as successful.

        throw new CMSError(

            operation === "create"

                ? CMS_ERROR_CODES.UNEXPECTED_ERROR

                : CMS_ERROR_CODES.NOT_FOUND,

            { operation }
        );
    }

    // Preserve count and status for dashboard queries.

    return response;
}


// ============================================================
// 11. RECORD NOT FOUND ERROR
// ============================================================

export function createNotFoundError(
    operation = "read"
) {

    return new CMSError(
        CMS_ERROR_CODES.NOT_FOUND,
        { operation }
    );
}


// ============================================================
// 12. ERROR CLASSIFICATION HELPERS
// ============================================================

export function isCMSValidationError(error) {

    return (

        error instanceof CMSValidationError ||

        (
            error instanceof CMSError &&

            error.code === CMS_ERROR_CODES.VALIDATION_ERROR
        )
    );
}


export function isCMSAuthError(error) {

    const normalized = normalizeCMSError(error);

    return [

        CMS_ERROR_CODES.SESSION_EXPIRED,

        CMS_ERROR_CODES.PERMISSION_DENIED,

        CMS_ERROR_CODES.MFA_REQUIRED,

    ].includes(normalized.code);
}


export function isCMSRetryableError(error) {

    return normalizeCMSError(error).retryable;
}


export function isCMSCancelledError(error) {

    return (

        normalizeCMSError(error).code ===

        CMS_ERROR_CODES.REQUEST_CANCELLED
    );
}


// ============================================================
// 13. SAFE UI ERROR OBJECT
// ============================================================
export function getCMSErrorDetails(
    error,
    options = {}
) {

    const normalized = normalizeCMSError(
        error,
        options
    );

    return {

        code: normalized.code,

        message: normalized.message,

        fieldErrors: {
            ...normalized.fieldErrors,
        },

        retryable: normalized.retryable,

        outcomeUncertain: normalized.outcomeUncertain,

        mutationCommitted:
            normalized.mutationCommitted === true,
    };
}

