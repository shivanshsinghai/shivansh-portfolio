import { supabase } from "../../lib/supabaseClient";
import { runCMSRead, runCMSMutation } from "./skillsService";
import { CMSError, CMS_ERROR_CODES, unwrapCMSResponse } from "../../utils/cmsErrors";

const textFields = { site_name: 100, site_title: 200, site_description: 1000, site_url: 2048, footer_text: 500 };
const flags = ["contact_enabled", "github_sync_enabled", "maintenance_mode"];
const columns = ["id", ...Object.keys(textFields), ...flags, "updated_at"].join(",");

export function getSettings({ signal } = {}) {
    return runCMSRead(async () => {
        let query = supabase.from("site_settings").select(columns).eq("singleton", true);
        if (signal) query = query.abortSignal(signal);
        return unwrapCMSResponse(await query.single(), { operation: "read", requireData: true }).data;
    }, signal);
}

export function updateSettings(values, { expectedUpdatedAt } = {}) {
    return runCMSMutation("update", async (execute) => {
        const payload = {};
        const fieldErrors = {};
        for (const [key, max] of Object.entries(textFields)) {
            const value = typeof values[key] === "string" ? values[key].trim() : values[key] === null ? "" : null;
            if (value === null || value.length > max || (key === "site_name" && !value)) {
                fieldErrors[key] = `Enter a valid value (maximum ${max} characters).`;
            } else payload[key] = value || null;
        }
        if (payload.site_url) {
            try {
                const url = new URL(payload.site_url);
                if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || /[\s\\]/.test(payload.site_url)) throw new Error();
            } catch { fieldErrors.site_url = "Enter a valid HTTP or HTTPS URL."; }
        }
        for (const key of flags) {
            if (typeof values[key] !== "boolean") fieldErrors[key] = "Choose a valid setting.";
            else payload[key] = values[key];
        }
        if (Object.keys(fieldErrors).length) throw new CMSError(CMS_ERROR_CODES.VALIDATION_ERROR, { operation: "update", fieldErrors });
        if (typeof expectedUpdatedAt !== "string" || !Number.isFinite(Date.parse(expectedUpdatedAt))) throw new CMSError(CMS_ERROR_CODES.CONFLICT, { operation: "update" });
        return execute(supabase.from("site_settings").update(payload).eq("singleton", true).eq("updated_at", expectedUpdatedAt).select(columns).single());
    });
}
export const settingsService = Object.freeze({ getSettings, updateSettings });
