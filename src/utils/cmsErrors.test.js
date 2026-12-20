import { describe, expect, it } from "vitest";

import {
    normalizeCMSError,
    getCMSErrorDetails,
    unwrapCMSResponse,
    isCMSAuthError,
    isCMSCancelledError,
} from "./cmsErrors";

describe("CMS error handling", () => {
    it.each([
        [401, "SESSION_EXPIRED"],
        [403, "PERMISSION_DENIED"],
        [404, "NOT_FOUND"],
        [409, "CONFLICT"],
        [429, "RATE_LIMITED"],
        [503, "SERVICE_UNAVAILABLE"],
    ])("normalizes HTTP %s", (status, code) => {
        expect(normalizeCMSError(null, {
            status,
            operation: "read",
        }).code).toBe(code);
    });

    it("normalizes duplicate records", () => {
        expect(normalizeCMSError({
            code: "23505",
        }).code).toBe("DUPLICATE_RECORD");
    });

    it("normalizes foreign key violations", () => {
        expect(normalizeCMSError({
            code: "23503",
        }).code).toBe("FOREIGN_KEY_VIOLATION");
    });

    it("does not expose raw internal error messages", () => {
        const secret = "internal-secret-database-detail";

        const details = getCMSErrorDetails(
            new Error(secret)
        );

        expect(details.message).not.toContain(secret);
        expect(details.code).toBe("UNEXPECTED_ERROR");
    });

    it("recognizes authentication failures", () => {
        const error = normalizeCMSError(null, {
            status: 401,
        });

        expect(isCMSAuthError(error)).toBe(true);
    });

    it("recognizes cancelled requests", () => {
        expect(isCMSCancelledError({
            name: "AbortError",
        })).toBe(true);
    });

    it("preserves successful response data", () => {
        const response = {
            data: [{ id: 1 }],
            error: null,
            status: 200,
        };

        expect(unwrapCMSResponse(response))
            .toEqual(response);
    });

    it("rejects missing mutation results", () => {
        expect(() => unwrapCMSResponse({
            data: null,
            error: null,
        }, {
            operation: "update",
            requireData: true,
        })).toThrow();
    });

    it("rejects malformed responses", () => {
        expect(() => unwrapCMSResponse(null))
            .toThrow();
    });

    it("marks failed network mutations as uncertain", () => {
        const details = getCMSErrorDetails(
            new Error("Failed to fetch"),
            { operation: "update" }
        );

        expect(details.code).toBe("NETWORK_ERROR");
        expect(details.outcomeUncertain).toBe(true);
    });
});
