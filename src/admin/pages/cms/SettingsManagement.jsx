import { useEffect, useRef, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { getSettings, updateSettings } from "../../../services/cms/settingsService";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";
import { isCMSAuthError } from "../../../utils/cmsErrors";
import { useAuth } from "../../../hooks/useAuth";

const fields = [["site_name", "Site name", 100], ["site_title", "Site title", 200], ["site_description", "Site description", 1000], ["site_url", "Site URL", 2048], ["footer_text", "Footer text", 500]];
const flags = [["contact_enabled", "Accept contact messages"], ["github_sync_enabled", "Enable GitHub synchronization"], ["maintenance_mode", "Maintenance mode"]];
const button = "rounded-xl border border-slate-700 px-4 py-2 text-sm disabled:opacity-50";

function SettingsEditor() {
    const [original, setOriginal] = useState(null);
    const [draft, setDraft] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [notice, setNotice] = useState("");
    const [reload, setReload] = useState(0);
    const [blocked, setBlocked] = useState(false);
    const lock = useRef(false);
    const dirty = Boolean(
    draft &&
    original &&
    (
        fields.some(
            ([key]) =>
                (draft[key] ?? "") !== (original[key] ?? "")
        ) ||
        flags.some(
            ([key]) =>
                draft[key] !== original[key]
        )
    )
);
    useUnsavedChanges(dirty, saving);
    useEffect(() => {
        const controller = new AbortController();
        getSettings({ signal: controller.signal }).then((record) => {
            if (controller.signal.aborted) return;
            setOriginal(record); setDraft(record); setBlocked(false);
        }).catch((err) => {
            if (!controller.signal.aborted) { setError(err); setOriginal(null); setDraft(null); }
        }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [reload]);
    function refresh() {
        if (lock.current || (dirty && !window.confirm("Discard unsaved settings and refresh?"))) return;
        setLoading(true); setError(null); setNotice(""); setReload((n) => n + 1);
    }
    async function save(event) {
        event.preventDefault();
        if (lock.current || !dirty || blocked || loading) return;
        if (draft.maintenance_mode && !original.maintenance_mode && !window.confirm("Enable maintenance mode? The public interface will be restricted after public settings integration.")) return;
        lock.current = true; setSaving(true); setError(null); setNotice("");
        try {
            const record = await updateSettings(draft, { expectedUpdatedAt: original.updated_at });
            setOriginal(record); setDraft(record); setNotice("Settings saved successfully.");
        } catch (err) {
            setError(err);
            if (err.outcomeUncertain || err.mutationCommitted || err.code === "CONFLICT" || isCMSAuthError(err)) setBlocked(true);
            if (isCMSAuthError(err)) { setDraft(null); setOriginal(null); }
        } finally { lock.current = false; setSaving(false); }
    }
    return <div className="max-w-4xl space-y-6">
        <PageHeader title="Site Settings" description="Manage portfolio branding and feature controls.">
            <button type="button" className={button} disabled={loading || saving} onClick={refresh}>Refresh</button>
        </PageHeader>
        {error && <p role="alert" className="text-red-400">{error.message}</p>}
        {notice && <p role="status" className="text-emerald-400">{notice}</p>}
        {loading ? <p role="status">Loading settings...</p> : draft && <form onSubmit={save} className="space-y-6">
            <fieldset disabled={saving || blocked} className="space-y-5 rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
                <legend className="font-semibold">General settings</legend>
                {fields.map(([key, label, max]) => <label key={key} className="block space-y-2 text-sm">
                    <span>{label}</span>
                    <input className="block w-full rounded-lg border border-slate-700 bg-[#080D18] p-3" required={key === "site_name"} maxLength={max} value={draft[key] ?? ""} onChange={(e) => setDraft((old) => ({ ...old, [key]: e.target.value }))}/>
                    {error?.fieldErrors?.[key] && <span className="text-red-400">{error.fieldErrors[key]}</span>}
                </label>)}
            </fieldset>
            <fieldset disabled={saving || blocked} className="space-y-4 rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
                <legend className="font-semibold">Feature controls</legend>
                {flags.map(([key, label]) => <label key={key} className="flex items-center justify-between gap-4"><span>{label}</span><input type="checkbox" checked={draft[key]} onChange={(e) => setDraft((old) => ({ ...old, [key]: e.target.checked }))}/></label>)}
                <p className="text-xs text-slate-400">Maintenance mode is a public interface control, not a database access restriction.</p>
            </fieldset>
            {blocked && <p role="alert">Refresh and verify the stored settings before saving again.</p>}
            <div className="flex gap-3"><button type="submit" disabled={!dirty || saving || blocked} className="rounded-xl bg-cyan-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50">{saving ? "Saving..." : "Save settings"}</button><button type="button" className={button} disabled={!dirty || saving || blocked} onClick={() => { setDraft(original); setError(null); setNotice(""); }}>Discard changes</button></div>
        </form>}
    </div>;
}

export default function SettingsManagement() {
    const { user, canAccessAdmin } = useAuth();

    return canAccessAdmin && user?.id
        ? <SettingsEditor key={user.id} />
        : null;
}