
import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach,
} from "vitest";

import {
    render,
    screen,
    fireEvent,
    waitFor,
    cleanup,
    act,
} from "@testing-library/react";

import MessagesManagement from "./MessagesManagement";

import { useAuth } from "../../../hooks/useAuth";
import { useCMSResource } from "../../../hooks/useCMSResource";

import {
    messagesService,
} from "../../../services/cms/messagesService";

import {
    CMSError,
    CMS_ERROR_CODES,
} from "../../../utils/cmsErrors";

vi.mock("../../../hooks/useAuth", () => ({
    useAuth: vi.fn(),
}));

vi.mock("../../../hooks/useCMSResource", () => ({
    useCMSResource: vi.fn(),
}));

vi.mock("../../../hooks/useUnsavedChanges", () => ({
    useUnsavedChanges: vi.fn(),
}));

vi.mock("../../../services/cms/messagesService", () => ({
    MESSAGE_STATUSES: [
        "unread",
        "read",
        "replied",
        "archived",
    ],

    messagesService: {
        getMessages: vi.fn(),
        getMessageStats: vi.fn(),
        markAsRead: vi.fn(),
        markAsUnread: vi.fn(),
        markAsReplied: vi.fn(),
        archiveMessage: vi.fn(),
        updateAdminNotes: vi.fn(),
        deleteMessage: vi.fn(),
    },
}));

const message = {
    id: "123e4567-e89b-42d3-a456-426614174000",
    sender_name: "Test Visitor",
    sender_email: "visitor@example.com",
    subject: "Project Inquiry",
    message: "I would like to discuss a project.",
    status: "unread",
    admin_notes: null,
    read_at: null,
    replied_at: null,
    created_at: "2026-12-23T09:00:00.000Z",
    updated_at: "2026-12-23T10:00:00.000Z",
};

const secondMessage = {
    ...message,
    id: "123e4567-e89b-42d3-a456-426614174001",
    sender_name: "Second Visitor",
    subject: "Job Opportunity",
};

const options = {
    expectedUpdatedAt: message.updated_at,
};

let inbox;
let stats;

function selectMessage() {
    fireEvent.click(
        screen.getByRole("button", {
            name: /test visitor/i,
        })
    );
}

function actionButton(name) {
    return screen.getByRole("button", { name });
}

function notesField() {
    return screen.getByLabelText(
        "Private administrator notes"
    );
}

function changeNotes(value = "Follow up tomorrow.") {
    fireEvent.change(notesField(), {
        target: { value },
    });
}

describe("MessagesManagement", () => {

    beforeEach(() => {
        vi.resetAllMocks();

        useAuth.mockReturnValue({
            user: { id: "admin-1" },
            canAccessAdmin: true,
        });

        inbox = {
            enabled: true,
            loading: false,
            refreshing: false,
            error: null,
            data: {
                records: [message, secondMessage],
                total: 2,
            },
            refresh: vi.fn().mockResolvedValue(undefined),
        };

        stats = {
            enabled: true,
            loading: false,
            refreshing: false,
            error: null,
            data: {
                total: 2,
                unread: 2,
                read: 0,
                replied: 0,
                archived: 0,
            },
            refresh: vi.fn().mockResolvedValue(undefined),
        };

        useCMSResource.mockImplementation(
            (_loader, config) =>
                config.resourceKey === "message-stats"
                    ? stats
                    : inbox
        );

        for (const method of [
            "markAsRead",
            "markAsUnread",
            "markAsReplied",
            "archiveMessage",
            "updateAdminNotes",
            "deleteMessage",
        ]) {
            messagesService[method]
                .mockResolvedValue(message);
        }

        vi.spyOn(window, "confirm")
            .mockReturnValue(true);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    // INBOX RENDERING

    it("renders the message inbox", () => {
        render(<MessagesManagement />);

        expect(
            screen.getByRole("heading", {
                name: "Messages",
            })
        ).toBeInTheDocument();

        expect(
            screen.getByText("Test Visitor")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Second Visitor")
        ).toBeInTheDocument();
    });

    it("displays the loading state", () => {
        inbox.loading = true;
        inbox.data = null;

        render(<MessagesManagement />);

        expect(
            screen.getByText("Loading messages...")
        ).toBeInTheDocument();
    });

    it("displays an empty inbox state", () => {
        inbox.data = {
            records: [],
            total: 0,
        };

        render(<MessagesManagement />);

        expect(
            screen.getByText(
                "No messages on this page."
            )
        ).toBeInTheDocument();
    });

    it("displays inbox retrieval errors", () => {
        inbox.error = new Error(
            "Unable to load messages."
        );

        render(<MessagesManagement />);

        expect(
            screen.getByRole("alert")
        ).toHaveTextContent(
            "Unable to load messages."
        );
    });

    it("displays statistics errors", () => {
        stats.error = new Error("Statistics failed");

        render(<MessagesManagement />);

        expect(
            screen.getByText(
                "Message statistics unavailable."
            )
        ).toBeInTheDocument();
    });

    // MESSAGE SELECTION

    it("displays selected message details", () => {
        render(<MessagesManagement />);

        selectMessage();

        expect(
            screen.getByText(message.message)
        ).toBeInTheDocument();

        expect(
            screen.getByText(/visitor@example.com/i)
        ).toBeInTheDocument();

        expect(notesField()).toHaveValue("");
    });

    it("loads existing administrator notes", () => {
        inbox.data.records = [{
            ...message,
            admin_notes: "Existing private note",
        }];

        render(<MessagesManagement />);

        selectMessage();

        expect(notesField()).toHaveValue(
            "Existing private note"
        );
    });

    it("protects unsaved notes when selection changes", () => {
        render(<MessagesManagement />);

        selectMessage();
        changeNotes();

        window.confirm.mockReturnValue(false);

        fireEvent.click(
            screen.getByRole("button", {
                name: /second visitor/i,
            })
        );

        expect(window.confirm).toHaveBeenCalled();

        expect(notesField()).toHaveValue(
            "Follow up tomorrow."
        );
    });

    // FILTERING AND PAGINATION

    it("changes the message status filter", () => {
        render(<MessagesManagement />);

        fireEvent.change(
            screen.getByLabelText("Status"),
            { target: { value: "read" } }
        );

        expect(useCMSResource).toHaveBeenCalledWith(
            expect.any(Function),
            expect.objectContaining({
                resourceKey: "messages:read:1",
            })
        );
    });

    it("disables pagination at the boundaries", () => {
        render(<MessagesManagement />);

        expect(
            actionButton("Previous")
        ).toBeDisabled();

        expect(
            actionButton("Next")
        ).toBeDisabled();
    });

    it("navigates to the next page", () => {
        inbox.data.total = 100;

        render(<MessagesManagement />);

        fireEvent.click(actionButton("Next"));

        expect(
            screen.getByText("Page 2 / 2")
        ).toBeInTheDocument();

        expect(useCMSResource).toHaveBeenCalledWith(
            expect.any(Function),
            expect.objectContaining({
                resourceKey: "messages::2",
            })
        );
    });

    // STATUS MUTATIONS

    it.each([
        ["Mark read", "markAsRead"],
        ["Mark unread", "markAsUnread"],
        ["Mark replied", "markAsReplied"],
        ["Archive", "archiveMessage"],
    ])("handles action: %s", async (label, method) => {
        render(<MessagesManagement />);

        selectMessage();

        fireEvent.click(actionButton(label));

        await screen.findByText("Message updated.");

        expect(
            messagesService[method]
        ).toHaveBeenCalledWith(
            message.id,
            options
        );

        await waitFor(() => {
            expect(inbox.refresh)
                .toHaveBeenCalled();

            expect(stats.refresh)
                .toHaveBeenCalled();
        });
    });

    // DELETION

    it("requests confirmation before deletion", async () => {
        render(<MessagesManagement />);

        selectMessage();

        fireEvent.click(actionButton("Delete"));

        await screen.findByText("Message deleted.");

        expect(window.confirm).toHaveBeenCalledWith(
            "Permanently delete this message?"
        );

        expect(
            messagesService.deleteMessage
        ).toHaveBeenCalledWith(
            message.id,
            options
        );
    });

    it("cancels deletion when confirmation is declined", () => {
        window.confirm.mockReturnValue(false);

        render(<MessagesManagement />);

        selectMessage();

        fireEvent.click(actionButton("Delete"));

        expect(
            messagesService.deleteMessage
        ).not.toHaveBeenCalled();

        expect(notesField()).toBeInTheDocument();
    });

    // PRIVATE ADMINISTRATOR NOTES

    it("disables saving unchanged notes", () => {
        render(<MessagesManagement />);

        selectMessage();

        expect(
            actionButton("Save notes")
        ).toBeDisabled();
    });

    it("enables saving after notes are changed", () => {
        render(<MessagesManagement />);

        selectMessage();
        changeNotes();

        expect(
            actionButton("Save notes")
        ).toBeEnabled();
    });

    it("disables status actions while notes are unsaved", () => {
        render(<MessagesManagement />);

        selectMessage();
        changeNotes();

        for (const label of [
            "Mark read",
            "Mark unread",
            "Mark replied",
            "Archive",
            "Delete",
        ]) {
            expect(
                actionButton(label)
            ).toBeDisabled();
        }
    });

    it("saves administrator notes with version protection", async () => {
        render(<MessagesManagement />);

        selectMessage();
        changeNotes();

        fireEvent.click(
            actionButton("Save notes")
        );

        await screen.findByText("Message updated.");

        expect(
            messagesService.updateAdminNotes
        ).toHaveBeenCalledWith(
            message.id,
            "Follow up tomorrow.",
            options
        );
    });

    // MUTATION FAILURE RECOVERY

    it("preserves unsaved notes after a failed mutation", async () => {
        messagesService.updateAdminNotes
            .mockRejectedValue(
                new Error("Network failure")
            );

        render(<MessagesManagement />);

        selectMessage();
        changeNotes();

        fireEvent.click(
            actionButton("Save notes")
        );

        await screen.findByRole("status");

        expect(notesField()).toHaveValue(
            "Follow up tomorrow."
        );

        expect(
            actionButton("Save notes")
        ).toBeEnabled();
    });

    it("preserves notes when a version conflict occurs", async () => {
        messagesService.updateAdminNotes
            .mockRejectedValue(
                new CMSError(
                    CMS_ERROR_CODES.CONFLICT,
                    { operation: "update" }
                )
            );

        render(<MessagesManagement />);

        selectMessage();
        changeNotes();

        fireEvent.click(
            actionButton("Save notes")
        );

        expect(
            await screen.findByText(
                /message changed/i
            )
        ).toBeInTheDocument();

        expect(notesField()).toHaveValue(
            "Follow up tomorrow."
        );
    });

    it("clears selection when a message no longer exists", async () => {
        messagesService.markAsRead
            .mockRejectedValue(
                new CMSError(
                    CMS_ERROR_CODES.NOT_FOUND,
                    { operation: "update" }
                )
            );

        render(<MessagesManagement />);

        selectMessage();

        fireEvent.click(actionButton("Mark read"));

        await waitFor(() => {
            expect(
                screen.queryByLabelText(
                    "Private administrator notes"
                )
            ).not.toBeInTheDocument();
        });
    });

    // MUTATION LOCK

    it("disables actions while a mutation is pending", async () => {
        let resolveMutation;

        messagesService.markAsRead.mockReturnValue(
            new Promise(resolve => {
                resolveMutation = resolve;
            })
        );

        render(<MessagesManagement />);

        selectMessage();

        fireEvent.click(actionButton("Mark read"));

        expect(
            actionButton("Mark read")
        ).toBeDisabled();

        expect(
            actionButton("Delete")
        ).toBeDisabled();

        expect(notesField()).toBeDisabled();

        await act(async () => {
            resolveMutation(message);
        });

        expect(
            messagesService.markAsRead
        ).toHaveBeenCalledTimes(1);
    });

    // AUTHORIZATION

    it("does not render the inbox without administrator access", () => {
        useAuth.mockReturnValue({
            user: { id: "visitor" },
            canAccessAdmin: false,
        });

        render(<MessagesManagement />);

        expect(
            useCMSResource
        ).not.toHaveBeenCalled();

        expect(
            screen.queryByText("Test Visitor")
        ).not.toBeInTheDocument();
    });

    it("removes private message details when access is revoked", () => {
        const { rerender } = render(
            <MessagesManagement />
        );

        selectMessage();

        useAuth.mockReturnValue({
            user: null,
            canAccessAdmin: false,
        });

        rerender(<MessagesManagement />);

        expect(
            screen.queryByText(message.message)
        ).not.toBeInTheDocument();

        expect(
            screen.queryByLabelText(
                "Private administrator notes"
            )
        ).not.toBeInTheDocument();
    });

    it("clears selected message state when the administrator changes", () => {
        const { rerender } = render(
            <MessagesManagement />
        );

        selectMessage();
        changeNotes();

        useAuth.mockReturnValue({
            user: { id: "admin-2" },
            canAccessAdmin: true,
        });

        rerender(<MessagesManagement />);

        expect(
            screen.queryByLabelText(
                "Private administrator notes"
            )
        ).not.toBeInTheDocument();
    });
});
