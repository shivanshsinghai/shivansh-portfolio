
import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
} from "vitest";

import { supabase } from "../../lib/supabaseClient";

import {
    CMSError,
    CMS_ERROR_CODES,
} from "../../utils/cmsErrors";

import {
    getSettings,
    updateSettings,
} from "./settingsService";

vi.mock("../../lib/supabaseClient", () => ({
    supabase: {
        from: vi.fn(),
    },
}));

vi.mock("./skillsService", () => ({
    runCMSRead: async (callback) => callback(),

    runCMSMutation: async (operation, callback) =>
        callback(async (query) => {
            const { data, error } = await query;

            if (error) throw error;

            if (!data) {
                throw new CMSError(
                    CMS_ERROR_CODES.NOT_FOUND,
                    { operation }
                );
            }

            return data;
        }),
}));

const timestamp = "2026-12-23T10:00:00.000Z";

const options = {
    expectedUpdatedAt: timestamp,
};

const validSettings = {
    site_name: "Shivansh Singh",
    site_title: "AI and Data Science Portfolio",
    site_description: "Professional portfolio",
    site_url: "https://example.com",
    footer_text: "All rights reserved.",
    contact_enabled: true,
    github_sync_enabled: true,
    maintenance_mode: false,
};

const record = {
    id: "123e4567-e89b-42d3-a456-426614174000",
    ...validSettings,
    updated_at: timestamp,
};

function createQuery(data = record, error = null) {
    const query = {};

    for (const method of [
        "select",
        "eq",
        "update",
        "abortSignal",
    ]) {
        query[method] = vi.fn().mockReturnValue(query);
    }

    query.single = vi.fn().mockResolvedValue({
        data,
        error,
    });

    return query;
}

describe("settingsService", () => {

    beforeEach(() => {
        vi.resetAllMocks();
    });

    // SETTINGS RETRIEVAL

    it("retrieves singleton site settings", async () => {
        const query = createQuery();

        supabase.from.mockReturnValue(query);

        await expect(
            getSettings()
        ).resolves.toEqual(record);

        expect(supabase.from).toHaveBeenCalledWith(
            "site_settings"
        );

        expect(query.eq).toHaveBeenCalledWith(
            "singleton",
            true
        );

        expect(query.single).toHaveBeenCalledTimes(1);
    });

    it("forwards AbortSignal during retrieval", async () => {
        const query = createQuery();
        const controller = new AbortController();

        supabase.from.mockReturnValue(query);

        await getSettings({
            signal: controller.signal,
        });

        expect(query.abortSignal).toHaveBeenCalledWith(
            controller.signal
        );
    });

    it("rejects a missing settings record", async () => {
        supabase.from.mockReturnValue(
            createQuery(null)
        );

        await expect(getSettings()).rejects.toThrow();
    });

    it("rejects database retrieval errors", async () => {
        supabase.from.mockReturnValue(
            createQuery(null, {
                code: "42501",
                message: "Permission denied",
            })
        );

        await expect(getSettings()).rejects.toThrow();
    });

    // SETTINGS UPDATES

    it("updates valid settings", async () => {
        const query = createQuery();

        supabase.from.mockReturnValue(query);

        await expect(
            updateSettings(validSettings, options)
        ).resolves.toEqual(record);

        expect(query.update).toHaveBeenCalledWith(
            validSettings
        );

        expect(query.eq).toHaveBeenCalledWith(
            "singleton",
            true
        );

        expect(query.eq).toHaveBeenCalledWith(
            "updated_at",
            timestamp
        );
    });

    it("trims text fields before updating", async () => {
        const query = createQuery();

        supabase.from.mockReturnValue(query);

        await updateSettings({
            ...validSettings,
            site_name: "  Shivansh Singh  ",
            footer_text: "  Copyright  ",
        }, options);

        expect(query.update).toHaveBeenCalledWith(
            expect.objectContaining({
                site_name: "Shivansh Singh",
                footer_text: "Copyright",
            })
        );
    });

    it("converts empty optional fields to null", async () => {
        const query = createQuery();

        supabase.from.mockReturnValue(query);

        await updateSettings({
            ...validSettings,
            site_title: "",
            site_description: "   ",
            site_url: null,
            footer_text: "",
        }, options);

        expect(query.update).toHaveBeenCalledWith(
            expect.objectContaining({
                site_title: null,
                site_description: null,
                site_url: null,
                footer_text: null,
            })
        );
    });

    it("updates boolean settings correctly", async () => {
        const query = createQuery();

        supabase.from.mockReturnValue(query);

        await updateSettings({
            ...validSettings,
            contact_enabled: false,
            github_sync_enabled: false,
            maintenance_mode: true,
        }, options);

        expect(query.update).toHaveBeenCalledWith(
            expect.objectContaining({
                contact_enabled: false,
                github_sync_enabled: false,
                maintenance_mode: true,
            })
        );
    });

    it("excludes unknown fields from the update payload", async () => {
        const query = createQuery();

        supabase.from.mockReturnValue(query);

        await updateSettings({
            ...validSettings,
            singleton: false,
            unauthorized_field: "unexpected",
        }, options);

        expect(query.update).toHaveBeenCalledWith(
            validSettings
        );
    });

    // FIELD VALIDATION

    it.each([
        ["site_name", ""],
        ["site_name", null],
        ["site_name", "a".repeat(101)],
        ["site_title", "a".repeat(201)],
        ["site_description", "a".repeat(1001)],
        ["site_url", "a".repeat(2049)],
        ["footer_text", "a".repeat(501)],
        ["site_title", 123],
        ["contact_enabled", "true"],
        ["github_sync_enabled", 1],
        ["maintenance_mode", null],
    ])("rejects invalid field: %s", async (field, value) => {

        await expect(
            updateSettings({
                ...validSettings,
                [field]: value,
            }, options)
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.VALIDATION_ERROR,
            fieldErrors: expect.objectContaining({
                [field]: expect.any(String),
            }),
        });

        expect(supabase.from).not.toHaveBeenCalled();
    });

    // URL VALIDATION

    it.each([
        "javascript:alert(1)",
        "ftp://example.com",
        "not-a-url",
        "https://user:password@example.com",
        "https://example.com/my page",
        "https://example.com\\path",
    ])("rejects unsafe or invalid URL: %s", async (site_url) => {

        await expect(
            updateSettings({
                ...validSettings,
                site_url,
            }, options)
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.VALIDATION_ERROR,
            fieldErrors: expect.objectContaining({
                site_url: expect.any(String),
            }),
        });

        expect(supabase.from).not.toHaveBeenCalled();
    });

    it.each([
        "https://example.com",
        "http://example.com",
    ])("accepts valid URL: %s", async (site_url) => {
        const query = createQuery();

        supabase.from.mockReturnValue(query);

        await updateSettings({
            ...validSettings,
            site_url,
        }, options);

        expect(query.update).toHaveBeenCalledWith(
            expect.objectContaining({
                site_url,
            })
        );
    });

    // VERSION PROTECTION

    it.each([
        undefined,
        null,
        "",
        "invalid-date",
    ])("rejects invalid update timestamp: %s", async (
        expectedUpdatedAt
    ) => {
        await expect(
            updateSettings(validSettings, {
                expectedUpdatedAt,
            })
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.CONFLICT,
        });

        expect(supabase.from).not.toHaveBeenCalled();
    });

    // MUTATION ERROR HANDLING

    it("rejects unsuccessful database updates", async () => {
        supabase.from.mockReturnValue(
            createQuery(null, {
                code: "42501",
                message: "Permission denied",
            })
        );

        await expect(
            updateSettings(validSettings, options)
        ).rejects.toMatchObject({
            code: "42501",
        });
    });

    it("rejects an update without a returned record", async () => {
        supabase.from.mockReturnValue(
            createQuery(null)
        );

        await expect(
            updateSettings(validSettings, options)
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.NOT_FOUND,
        });
    });
});
