import { publicSupabase } from "../../lib/publicSupabaseClient";

export async function getPublicSiteSettings({ signal } = {}) {
  let query = publicSupabase.rpc("get_public_site_settings");
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query;
  const row = Array.isArray(data) && data.length === 1 ? data[0] : data;
  if (error || !row || typeof row.maintenance_mode !== "boolean" || typeof row.contact_enabled !== "boolean") {
    throw new Error("Unable to load site settings.");
  }
  return row;
}
