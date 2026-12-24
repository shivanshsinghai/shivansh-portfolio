import { useState, useRef } from "react";
import { useCMSResource } from "../../../hooks/useCMSResource";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";
import { useAuth } from "../../../hooks/useAuth";
import { messagesService as service, MESSAGE_STATUSES } from "../../../services/cms/messagesService";
import {
    CMS_ERROR_CODES,
    getCMSErrorDetails,
    isCMSAuthError,
} from "../../../utils/cmsErrors";
import PageHeader from "../../components/common/PageHeader";

const button = "rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800 disabled:opacity-50";
const panel = "rounded-xl border border-slate-800 bg-[#0D1424] p-5";
const pageSize = 50;

function Inbox() {
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState(null);
    const [notes, setNotes] = useState("");
    const [busy, setBusy] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [blocked, setBlocked] = useState(false);
    const lock = useRef(false);
    const inbox = useCMSResource(({ signal }) => service.getMessages({ signal, status: status || undefined, page, pageSize }), { resourceKey: `messages:${status}:${page}` });
    const stats = useCMSResource(service.getMessageStats, { resourceKey: "message-stats" });
    const dirty = selected !== null && notes !== (selected.admin_notes ?? "");
    useUnsavedChanges(dirty, busy);
    const loading = inbox.loading || inbox.refreshing;
    const authFailure = blocked || isCMSAuthError(inbox.error) || isCMSAuthError(stats.error);
    const disabled = busy || loading || Boolean(inbox.error);
    function discardAllowed() { return !lock.current && (!dirty || window.confirm("Discard unsaved notes?")); }
    function select(record) { if (!discardAllowed()) return; setSelected(record); setNotes(record?.admin_notes ?? ""); setFeedback(null); }
    function changeFilter(value, nextPage = 1) { if (!discardAllowed()) return; setSelected(null); setNotes(""); setFeedback(null); setStatus(value); setPage(nextPage); }
    async function refresh() { if (!discardAllowed()) return; setSelected(null); setNotes(""); setFeedback(null); await Promise.all([inbox.refresh(), stats.refresh()]); }
async function mutate(
    action,
    remove = false,
    savingNotes = false
) {
    if (
        !selected ||
        lock.current ||
        disabled ||
        (dirty && !savingNotes)
    ) {
        return;
    }

    if (
        remove &&
        !window.confirm("Permanently delete this message?")
    ) {
        return;
    }

    lock.current = true;
    setBusy(true);
    setFeedback(null);

    let shouldRefresh = false;

    try {
        await action(selected.id, {
            expectedUpdatedAt: selected.updated_at,
        });

        setSelected(null);
        setNotes("");
        shouldRefresh = true;

        setFeedback({
            ok: true,
            message: remove
                ? "Message deleted."
                : "Message updated.",
        });

    } catch (error) {
        const details = getCMSErrorDetails(error);

        if (isCMSAuthError(error)) {
            setBlocked(true);
            setSelected(null);
            setNotes("");

        } else if (
            details.code === CMS_ERROR_CODES.NOT_FOUND
        ) {
            setSelected(null);
            setNotes("");
            shouldRefresh = true;

        } else if (details.mutationCommitted) {
            setSelected(null);
            setNotes("");
            shouldRefresh = true;
        }

        setFeedback({
            ok: false,
            message: details.mutationCommitted
                ? "Change committed; refresh to verify."
                : details.outcomeUncertain
                    ? "Outcome uncertain. Verify the stored message before retrying. Copy any unsaved notes before refreshing."
                    : details.code === CMS_ERROR_CODES.CONFLICT
                        ? "Message changed. Copy your unsaved notes before refreshing."
                        : details.message,
        });

    } finally {
        try {
            if (shouldRefresh) {
                await Promise.allSettled([
                    inbox.refresh(),
                    stats.refresh(),
                ]);
            }
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }
}
    if (!inbox.enabled || authFailure) return <p role="alert">Administrator access required. Sign in again if necessary.</p>;
    const records = inbox.data?.records ?? [];
    const total = inbox.data?.total ?? 0;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    return <div className="space-y-6">
        <PageHeader title="Messages" description="Manage private visitor messages."><button className={button} disabled={busy || loading} onClick={() => void refresh()}>Refresh</button></PageHeader>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">{["total", ...MESSAGE_STATUSES].map(key => <div key={key} className={panel}><p className="capitalize text-sm text-slate-400">{key}</p><p className="text-2xl font-semibold">{stats.error ? "—" : stats.data?.[key] ?? "—"}</p></div>)}</div>
        {stats.error && <p role="alert">Message statistics unavailable.</p>}
        <label className="flex items-center gap-3">Status <select className="rounded-lg bg-[#0D1424] p-2 border border-slate-700" value={status} disabled={busy} onChange={e => changeFilter(e.target.value)}><option value="">All messages</option>{MESSAGE_STATUSES.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
        {feedback && <p role="status" className={feedback.ok ? "text-emerald-400" : "text-amber-400"}>{feedback.message}</p>}
        {inbox.error && <p role="alert">{inbox.error.message}</p>}
        {loading && <p role="status">Loading messages...</p>}
        <div className="grid gap-5 xl:grid-cols-2">
            <div className="space-y-3">
                {!loading && !inbox.error && records.length === 0 && <p className={panel}>No messages on this page.</p>}
                {!inbox.error && records.map(record => <button key={record.id} type="button" disabled={disabled} onClick={() => select(record)} aria-pressed={selected?.id === record.id} className={`${panel} block w-full text-left break-words hover:border-cyan-400/50`}><span className="float-right text-xs text-cyan-400">{record.status}</span><p className="font-semibold">{record.sender_name}</p><p className="text-sm text-slate-400">{record.subject || "No subject"}</p><p className="text-xs text-slate-500">{new Date(record.created_at).toLocaleString()}</p></button>)}
                <div className="flex items-center justify-between gap-2"><button className={button} disabled={disabled || page <= 1} onClick={() => changeFilter(status, page - 1)}>Previous</button><span>Page {page} / {pages}</span><button className={button} disabled={disabled || page >= pages} onClick={() => changeFilter(status, page + 1)}>Next</button></div>
            </div>
            {selected && !inbox.error && <section className={`${panel} space-y-4 min-w-0`}><h2 className="text-xl font-semibold break-words">{selected.subject || "No subject"}</h2><p className="break-all text-sm text-slate-400">{selected.sender_name} · {selected.sender_email}</p><p className="whitespace-pre-wrap break-words">{selected.message}</p><p className="text-xs text-slate-400">Read: {selected.read_at ? new Date(selected.read_at).toLocaleString() : "—"} · Replied: {selected.replied_at ? new Date(selected.replied_at).toLocaleString() : "—"}</p>
                <div className="flex flex-wrap gap-2">{[["Mark read", service.markAsRead], ["Mark unread", service.markAsUnread], ["Mark replied", service.markAsReplied], ["Archive", service.archiveMessage]].map(([label, action]) => <button key={label} className={button} disabled={disabled || dirty} onClick={() => void mutate(action)}>{label}</button>)}<button className={`${button} text-red-400`} disabled={disabled || dirty} onClick={() => void mutate(service.deleteMessage, true)}>Delete</button></div>
                <p className="text-xs text-slate-400">Reply using your email application, then mark the message as replied. This action does not send email.</p>
                <label className="block text-sm">Private administrator notes<textarea className="mt-2 w-full rounded-lg border border-slate-700 bg-[#080D18] p-3" rows={5} maxLength={5000} value={notes} disabled={disabled} onChange={e => setNotes(e.target.value)} /></label>
                <button className={button} disabled={disabled || !dirty} onClick={() => void mutate((id, options) => service.updateAdminNotes(id, notes, options), false, true)}>Save notes</button>
            </section>}
        </div>
    </div>;
}
export default function MessagesManagement() {
    const { user, canAccessAdmin } = useAuth();
    return canAccessAdmin && user?.id ? <Inbox key={user.id} /> : null;
}
