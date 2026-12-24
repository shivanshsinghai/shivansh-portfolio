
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
    getMessages,
    getMessageById,
    markAsRead,
    markAsUnread,
    markAsReplied,
    archiveMessage,
    updateAdminNotes,
    deleteMessage,
    getMessageStats,
} from "./messagesService";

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

const id = "123e4567-e89b-42d3-a456-426614174000";
const timestamp = "2026-12-23T10:00:00.000Z";

const options = {
    expectedUpdatedAt: timestamp,
};

const record = {
    id,
    sender_name: "Test User",
    sender_email: "test@example.com",
    subject: "Inquiry",
    message: "Hello",
    status: "unread",
    admin_notes: null,
    read_at: null,
    replied_at: null,
    created_at: timestamp,
    updated_at: timestamp,
};

function createQuery(data, count = null, error = null) {
    const response = { data, count, error };

    const query = {};

    for (const method of [
        "select",
        "eq",
        "order",
        "range",
        "update",
        "delete",
        "abortSignal",
    ]) {
        query[method] = vi.fn().mockReturnValue(query);
    }

    query.maybeSingle = vi.fn().mockResolvedValue(response);

    query.then = (resolve, reject) =>
        Promise.resolve(response).then(resolve, reject);

    return query;
}

function prepareUpdate(current = record) {
    const readQuery = createQuery(current);
    const writeQuery = createQuery(current);

    supabase.from
        .mockReturnValueOnce(readQuery)
        .mockReturnValueOnce(writeQuery);

    return writeQuery;
}

describe("messagesService", () => {

    beforeEach(() => {
        vi.resetAllMocks();
    });

    // MESSAGE RETRIEVAL

    it("retrieves messages with default pagination", async () => {
        const query = createQuery([record], 1);

        supabase.from.mockReturnValue(query);

        const result = await getMessages();

        expect(result).toEqual({
            records: [record],
            total: 1,
            page: 1,
            pageSize: 50,
        });

        expect(supabase.from).toHaveBeenCalledWith("messages");
        expect(query.range).toHaveBeenCalledWith(0, 49);
    });

    it("applies pagination and status filters", async () => {
        const query = createQuery([record], 21);

        supabase.from.mockReturnValue(query);

        await getMessages({
            page: 2,
            pageSize: 10,
            status: "unread",
        });

        expect(query.range).toHaveBeenCalledWith(10, 19);
        expect(query.eq).toHaveBeenCalledWith("status", "unread");
    });

    it.each([
        { page: 0 },
        { page: -1 },
        { page: 1.5 },
        { pageSize: 0 },
        { pageSize: 101 },
        { status: "invalid" },
    ])("rejects invalid list options: %j", async (values) => {
        await expect(
            getMessages(values)
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.INVALID_DATA,
        });

        expect(supabase.from).not.toHaveBeenCalled();
    });

    it("rejects invalid message response data", async () => {
        supabase.from.mockReturnValue(
            createQuery({}, 1)
        );

        await expect(
            getMessages()
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.INVALID_DATA,
        });
    });

    it("retrieves a message by ID", async () => {
        const query = createQuery(record);

        supabase.from.mockReturnValue(query);

        await expect(
            getMessageById(id)
        ).resolves.toEqual(record);

        expect(query.eq).toHaveBeenCalledWith("id", id);
    });

    it("rejects a missing message", async () => {
        supabase.from.mockReturnValue(
            createQuery(null)
        );

        await expect(
            getMessageById(id)
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.NOT_FOUND,
        });
    });

    // STATUS MANAGEMENT

    it("marks a message as read", async () => {
        const query = prepareUpdate();

        await markAsRead(id, options);

        expect(query.update).toHaveBeenCalledWith({
            status: "read",
            read_at: expect.any(String),
        });

        expect(query.eq).toHaveBeenCalledWith(
            "updated_at",
            timestamp
        );
    });

    it("preserves the existing read timestamp", async () => {
        const query = prepareUpdate({
            ...record,
            read_at: timestamp,
        });

        await markAsRead(id, options);

        expect(query.update).toHaveBeenCalledWith({
            status: "read",
            read_at: timestamp,
        });
    });

    it("marks a message as unread", async () => {
        const query = prepareUpdate();

        await markAsUnread(id, options);

        expect(query.update).toHaveBeenCalledWith({
            status: "unread",
            read_at: null,
        });
    });

    it("marks a message as replied", async () => {
        const query = prepareUpdate();

        await markAsReplied(id, options);

        expect(query.update).toHaveBeenCalledWith({
            status: "replied",
            read_at: expect.any(String),
            replied_at: expect.any(String),
        });
    });

    it("archives a message", async () => {
        const query = prepareUpdate();

        await archiveMessage(id, options);

        expect(query.update).toHaveBeenCalledWith({
            status: "archived",
        });
    });

    // ADMIN NOTES

    it("trims admin notes before saving", async () => {
        const query = prepareUpdate();

        await updateAdminNotes(
            id,
            "  Follow up tomorrow  ",
            options
        );

        expect(query.update).toHaveBeenCalledWith({
            admin_notes: "Follow up tomorrow",
        });
    });

    it("converts empty notes to null", async () => {
        const query = prepareUpdate();

        await updateAdminNotes(id, "   ", options);

        expect(query.update).toHaveBeenCalledWith({
            admin_notes: null,
        });
    });

    it.each([
        null,
        123,
        "a".repeat(5001),
    ])("rejects invalid admin notes", async (notes) => {
        const query = prepareUpdate();

        await expect(
            updateAdminNotes(id, notes, options)
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.INVALID_DATA,
        });

        expect(query.update).not.toHaveBeenCalled();
    });

    // CONFLICT DETECTION

    it("rejects a missing version timestamp", async () => {
        await expect(
            markAsRead(id)
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.CONFLICT,
        });

        expect(supabase.from).not.toHaveBeenCalled();
    });

    it("rejects an outdated message version", async () => {
        const query = prepareUpdate({
            ...record,
            updated_at: "2026-12-23T11:00:00.000Z",
        });

        await expect(
            markAsRead(id, options)
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.CONFLICT,
        });

        expect(query.update).not.toHaveBeenCalled();
    });

    it("detects a concurrent update conflict", async () => {
        supabase.from
            .mockReturnValueOnce(createQuery(record))
            .mockReturnValueOnce(createQuery(null));

        await expect(
            markAsRead(id, options)
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.CONFLICT,
        });
    });

    // MESSAGE DELETION

    it("deletes a message using its expected version", async () => {
        const query = createQuery({ id });

        supabase.from.mockReturnValue(query);

        await deleteMessage(id, options);

        expect(query.delete).toHaveBeenCalledTimes(1);
        expect(query.eq).toHaveBeenCalledWith("id", id);
        expect(query.eq).toHaveBeenCalledWith(
            "updated_at",
            timestamp
        );
    });

    it("detects a deletion conflict", async () => {
        supabase.from.mockReturnValue(
            createQuery(null)
        );

        await expect(
            deleteMessage(id, options)
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.CONFLICT,
        });
    });

    // MESSAGE STATISTICS

    it("calculates status counts and total messages", async () => {
        supabase.from
            .mockReturnValueOnce(createQuery(null, 5))
            .mockReturnValueOnce(createQuery(null, 3))
            .mockReturnValueOnce(createQuery(null, 2))
            .mockReturnValueOnce(createQuery(null, 1));

        await expect(
            getMessageStats()
        ).resolves.toEqual({
            unread: 5,
            read: 3,
            replied: 2,
            archived: 1,
            total: 11,
        });

        expect(supabase.from).toHaveBeenCalledTimes(4);
    });

    it("rejects invalid statistics counts", async () => {
        supabase.from.mockReturnValue(
            createQuery(null, -1)
        );

        await expect(
            getMessageStats()
        ).rejects.toMatchObject({
            code: CMS_ERROR_CODES.INVALID_DATA,
        });
    });
});
