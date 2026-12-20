import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import { supabase } from "../../lib/supabaseClient";

import {
    getSession,
    getCurrentUser,
    checkAdminAccess,
} from "../authService";

import { getAssuranceLevel } from "../mfaService";

import {
    verifyCMSAccess,
    createCMSResource,
    deleteCategory,
} from "./skillsService";

vi.mock("../../lib/supabaseClient", () => ({
    supabase: {
        from: vi.fn(),
    },
}));

vi.mock("../authService", () => ({
    getSession: vi.fn(),
    getCurrentUser: vi.fn(),
    checkAdminAccess: vi.fn(),
}));

vi.mock("../mfaService", () => ({
    getAssuranceLevel: vi.fn(),
}));

const id = "123e4567-e89b-42d3-a456-426614174000";

const version = "2026-12-20T10:00:00.000Z";

const record = {
    id,
    name: "Test record",
    updated_at: version,
};

const session = {
    user: { id },
    access_token: "mock-test-token",
};

function mockRead() {
    const query = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        maybeSingle: vi.fn().mockResolvedValue({
            data: record,
            error: null,
        }),
    };

    vi.mocked(supabase.from).mockReturnValueOnce(query);

    return query;
}

describe("CMS authorization and concurrency", () => {
    let resource;

    beforeEach(() => {
        vi.resetAllMocks();

        vi.mocked(getSession).mockResolvedValue(session);

        vi.mocked(getCurrentUser).mockResolvedValue({ id });

        vi.mocked(checkAdminAccess).mockResolvedValue(true);

        vi.mocked(getAssuranceLevel).mockResolvedValue({
            currentLevel: "aal2",
            isVerified: true,
        });

        resource = createCMSResource(
            "test_records",
            "id,name,updated_at",
            (data) => data
        );
    });

    it("accepts a verified administrator session", async () => {
        await expect(verifyCMSAccess()).resolves.toEqual({
            userId: id,
            accessToken: session.access_token,
        });
    });

    it("rejects missing sessions", async () => {
        vi.mocked(getSession).mockResolvedValue(null);

        await expect(verifyCMSAccess()).rejects.toMatchObject({
            code: "SESSION_EXPIRED",
        });
    });

    it("rejects non-administrators", async () => {
        vi.mocked(checkAdminAccess).mockResolvedValue(false);

        await expect(verifyCMSAccess()).rejects.toMatchObject({
            code: "PERMISSION_DENIED",
        });
    });

    it("rejects sessions without verified MFA", async () => {
        vi.mocked(getAssuranceLevel).mockResolvedValue({
            currentLevel: "aal1",
            isVerified: false,
        });

        await expect(verifyCMSAccess()).rejects.toMatchObject({
            code: "MFA_REQUIRED",
        });
    });

    it.each([
        undefined,
        null,
        "invalid-timestamp",
        "2026-12-19T10:00:00.000Z",
    ])("rejects update with invalid or stale version: %s", async (expectedUpdatedAt) => {
        mockRead();

        await expect(resource.update(
            id,
            { name: "Changed" },
            { expectedUpdatedAt }
        )).rejects.toMatchObject({
            code: "CONFLICT",
        });

        expect(supabase.from).toHaveBeenCalledTimes(1);
    });

    it.each([
        undefined,
        null,
        "2026-12-19T10:00:00.000Z",
    ])("rejects deletion with invalid or stale version: %s", async (expectedUpdatedAt) => {
        mockRead();

        await expect(resource.remove(
            id,
            undefined,
            { expectedUpdatedAt }
        )).rejects.toMatchObject({
            code: "CONFLICT",
        });

        expect(supabase.from).toHaveBeenCalledTimes(1);
    });

    it("includes the expected version in the update query", async () => {
        mockRead();

        const updated = {
            ...record,
            name: "Changed",
        };

        const query = {
            update: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            select: vi.fn().mockReturnThis(),
            maybeSingle: vi.fn().mockResolvedValue({
                data: updated,
                error: null,
            }),
        };

        vi.mocked(supabase.from).mockReturnValueOnce(query);

        await expect(resource.update(
            id,
            { name: "Changed" },
            { expectedUpdatedAt: version }
        )).resolves.toEqual(updated);

        expect(query.eq).toHaveBeenCalledWith("id", id);

        expect(query.eq).toHaveBeenCalledWith(
            "updated_at",
            version
        );
    });

    it("blocks deletion of a category containing skills", async () => {
        mockRead();

        const query = {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockResolvedValue({
                data: null,
                error: null,
                count: 1,
            }),
        };

        vi.mocked(supabase.from).mockReturnValueOnce(query);

        await expect(deleteCategory(
            id,
            { expectedUpdatedAt: version }
        )).rejects.toMatchObject({
            code: "FOREIGN_KEY_VIOLATION",
            message: "This category contains skills. Remove or reassign its skills first.",
        });

        expect(supabase.from).toHaveBeenCalledTimes(2);
    });
});
