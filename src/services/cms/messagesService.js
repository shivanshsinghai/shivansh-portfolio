import { supabase } from "../../lib/supabaseClient";
import { validateUUID } from "../../utils/cmsValidation";
import { CMSError, CMS_ERROR_CODES, unwrapCMSResponse } from "../../utils/cmsErrors";
import { runCMSRead, runCMSMutation } from "./skillsService";

const TABLE = "messages";
const COLUMNS = "id,sender_name,sender_email,subject,message,status,admin_notes,read_at,replied_at,created_at,updated_at";
export const MESSAGE_STATUSES = Object.freeze(["unread", "read", "replied", "archived"]);

function invalid(operation = "read") {
    return new CMSError(CMS_ERROR_CODES.INVALID_DATA, { operation });
}

function conflict(operation) {
    const error = new CMSError(CMS_ERROR_CODES.CONFLICT, { operation });
    error.message = "Refresh the message before making further changes.";
    return error;
}

function version(value, operation) {
    if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) {
        throw conflict(operation);
    }
    return value;
}

export async function getMessages({ signal, status, page = 1, pageSize = 50 } = {}) {
    return runCMSRead(async () => {
        if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100 || !Number.isSafeInteger(page * pageSize)) throw invalid();
        if (status != null && !MESSAGE_STATUSES.includes(status)) throw invalid();
        let query = supabase.from(TABLE).select(COLUMNS, { count: "exact" })
            .order("created_at", { ascending: false }).order("id", { ascending: false })
            .range((page - 1) * pageSize, page * pageSize - 1);
        if (status != null) query = query.eq("status", status);
        if (signal) query = query.abortSignal(signal);
        const { data, count } = unwrapCMSResponse(await query, { operation: "read" });
        if (!Array.isArray(data) || !Number.isSafeInteger(count) || count < 0) throw invalid();
        return { records: data, total: count, page, pageSize };
    }, signal);
}

async function fetchMessage(id, signal) {
    let query = supabase.from(TABLE).select(COLUMNS).eq("id", validateUUID(id));
    if (signal) query = query.abortSignal(signal);
    const { data } = unwrapCMSResponse(await query.maybeSingle(), { operation: "read" });
    if (!data) throw new CMSError(CMS_ERROR_CODES.NOT_FOUND, { operation: "read" });
    return data;
}

export function getMessageById(id, { signal } = {}) {
    return runCMSRead(() => fetchMessage(id, signal), signal);
}

function updateMessage(id, makePayload, { expectedUpdatedAt } = {}) {
    return runCMSMutation("update", async (execute) => {
        const recordId = validateUUID(id);
        const expected = version(expectedUpdatedAt, "update");
        const current = await fetchMessage(recordId);
        if (current.updated_at !== expected) throw conflict("update");
        const payload = makePayload(current);
        try {
            return await execute(supabase.from(TABLE).update(payload)
                .eq("id", recordId).eq("updated_at", expected).select(COLUMNS).maybeSingle());
        } catch (error) {
            if (error.code === CMS_ERROR_CODES.NOT_FOUND) throw conflict("update");
            throw error;
        }
    });
}

export function markAsRead(id, options) {
    return updateMessage(id, current => ({ status: "read", read_at: current.read_at ?? new Date().toISOString() }), options);
}
export function markAsUnread(id, options) {
    return updateMessage(id, () => ({ status: "unread", read_at: null }), options);
}
export function markAsReplied(id, options) {
    return updateMessage(id, current => {
        const now = new Date().toISOString();
        return { status: "replied", read_at: current.read_at ?? now, replied_at: now };
    }, options);
}
export function archiveMessage(id, options) {
    return updateMessage(id, () => ({ status: "archived" }), options);
}
export function updateAdminNotes(id, notes, options) {
    return updateMessage(id, () => {
        if (typeof notes !== "string" || notes.length > 5000) throw invalid("update");
        return { admin_notes: notes.trim() || null };
    }, options);
}
export function deleteMessage(id, { expectedUpdatedAt } = {}) {
    return runCMSMutation("delete", async (execute) => {
        const recordId = validateUUID(id);
        const expected = version(expectedUpdatedAt, "delete");
        try {
            return await execute(supabase.from(TABLE).delete().eq("id", recordId)
                .eq("updated_at", expected).select("id").maybeSingle());
        } catch (error) {
            if (error.code === CMS_ERROR_CODES.NOT_FOUND) throw conflict("delete");
            throw error;
        }
    });
}
export function getMessageStats({ signal } = {}) {
    return runCMSRead(async () => {
        const entries = await Promise.all(MESSAGE_STATUSES.map(async status => {
            let query = supabase.from(TABLE).select("id", { count: "exact", head: true }).eq("status", status);
            if (signal) query = query.abortSignal(signal);
            const { count } = unwrapCMSResponse(await query, { operation: "read" });
            if (!Number.isSafeInteger(count) || count < 0) throw invalid();
            return [status, count];
        }));
        return { ...Object.fromEntries(entries), total: entries.reduce((sum, [, count]) => sum + count, 0) };
    }, signal);
}
export const messagesService = Object.freeze({ getMessages, getMessageById, markAsRead, markAsUnread, markAsReplied, archiveMessage, updateAdminNotes, deleteMessage, getMessageStats });
