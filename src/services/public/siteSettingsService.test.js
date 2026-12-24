
import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
} from "vitest";

import { publicSupabase } from "../../lib/publicSupabaseClient";
import { getPublicSiteSettings } from "./siteSettingsService";

vi.mock("../../lib/publicSupabaseClient", () => ({
    publicSupabase: {
        rpc: vi.fn(),
    },
}));

const validSettings = {
    maintenance_mode: false,
    contact_enabled: true,
    seo_title: "Shivansh Singh Portfolio",
    seo_description: "Data Science and AI Portfolio",
};

describe("siteSettingsService", () => {

    beforeEach(() => {
        vi.resetAllMocks();

        publicSupabase.rpc.mockResolvedValue({
            data: validSettings,
            error: null,
        });
    });

    // SUCCESSFUL RETRIEVAL

    it("retrieves public site settings", async () => {
        const result = await getPublicSiteSettings();

        expect(result).toEqual(validSettings);

        expect(publicSupabase.rpc).toHaveBeenCalledTimes(1);

        expect(publicSupabase.rpc).toHaveBeenCalledWith(
            "get_public_site_settings"
        );
    });

    it("extracts a single settings row from an array", async () => {
        publicSupabase.rpc.mockResolvedValue({
            data: [validSettings],
            error: null,
        });

        await expect(
            getPublicSiteSettings()
        ).resolves.toEqual(validSettings);
    });

    it("accepts maintenance mode being enabled", async () => {
        const settings = {
            ...validSettings,
            maintenance_mode: true,
        };

        publicSupabase.rpc.mockResolvedValue({
            data: settings,
            error: null,
        });

        await expect(
            getPublicSiteSettings()
        ).resolves.toEqual(settings);
    });

    it("accepts contact submissions being disabled", async () => {
        const settings = {
            ...validSettings,
            contact_enabled: false,
        };

        publicSupabase.rpc.mockResolvedValue({
            data: settings,
            error: null,
        });

        await expect(
            getPublicSiteSettings()
        ).resolves.toEqual(settings);
    });

    // INVALID RESPONSE HANDLING

    it.each([
        ["null response", null],
        ["undefined response", undefined],
        ["empty array", []],
        ["multiple rows", [validSettings, validSettings]],
        ["empty object", {}],
        ["missing maintenance mode", { contact_enabled: true }],
        ["missing contact flag", { maintenance_mode: false }],
        ["invalid maintenance mode", {
            ...validSettings,
            maintenance_mode: "false",
        }],
        ["invalid contact flag", {
            ...validSettings,
            contact_enabled: 1,
        }],
    ])("rejects %s", async (_label, data) => {
        publicSupabase.rpc.mockResolvedValue({
            data,
            error: null,
        });

        await expect(
            getPublicSiteSettings()
        ).rejects.toThrow("Unable to load site settings.");
    });

    // DATABASE ERROR HANDLING

    it("handles database errors safely", async () => {
        publicSupabase.rpc.mockResolvedValue({
            data: null,
            error: {
                message: "Internal database error",
            },
        });

        await expect(
            getPublicSiteSettings()
        ).rejects.toThrow(
            /^Unable to load site settings\.$/
        );
    });

    it("rejects responses containing both data and an error", async () => {
        publicSupabase.rpc.mockResolvedValue({
            data: validSettings,
            error: {
                message: "Unexpected error",
            },
        });

        await expect(
            getPublicSiteSettings()
        ).rejects.toThrow("Unable to load site settings.");
    });

    // REQUEST CANCELLATION

    it("forwards an AbortSignal to the Supabase query", async () => {
        const controller = new AbortController();

        const abortSignal = vi.fn().mockResolvedValue({
            data: validSettings,
            error: null,
        });

        publicSupabase.rpc.mockReturnValue({
            abortSignal,
        });

        const result = await getPublicSiteSettings({
            signal: controller.signal,
        });

        expect(abortSignal).toHaveBeenCalledTimes(1);

        expect(abortSignal).toHaveBeenCalledWith(
            controller.signal
        );

        expect(result).toEqual(validSettings);
    });
});
