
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
    cleanup,
    act,
} from "@testing-library/react";

import SettingsManagement from "./SettingsManagement";

import {
    getSettings,
    updateSettings,
} from "../../../services/cms/settingsService";

import { useAuth } from "../../../hooks/useAuth";

vi.mock("../../../services/cms/settingsService", () => ({
    getSettings: vi.fn(),
    updateSettings: vi.fn(),
}));

vi.mock("../../../hooks/useAuth", () => ({
    useAuth: vi.fn(),
}));

vi.mock("../../../hooks/useUnsavedChanges", () => ({
    useUnsavedChanges: vi.fn(),
}));

const record = {
    id: "123e4567-e89b-42d3-a456-426614174000",
    site_name: "Shivansh Singh",
    site_title: "Professional Portfolio",
    site_description: "AI and Data Science",
    site_url: "https://example.com",
    footer_text: null,
    contact_enabled: true,
    github_sync_enabled: true,
    maintenance_mode: false,
    updated_at: "2026-12-23T10:00:00.000Z",
};

async function renderSettings() {
    const result = render(<SettingsManagement />);

    await screen.findByLabelText("Site name");

    return result;
}

function saveButton() {
    return screen.getByRole("button", {
        name: "Save settings",
    });
}

function changeName(value = "Updated Portfolio") {
    fireEvent.change(
        screen.getByLabelText("Site name"),
        { target: { value } }
    );
}

describe("SettingsManagement", () => {

    beforeEach(() => {
        vi.resetAllMocks();

        useAuth.mockReturnValue({
            user: { id: "admin-1" },
            canAccessAdmin: true,
        });

        getSettings.mockResolvedValue({
            ...record,
        });

        updateSettings.mockImplementation(
            async values => ({
                ...values,
                updated_at: "2026-12-23T11:00:00.000Z",
            })
        );

        vi.spyOn(window, "confirm")
            .mockReturnValue(true);
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    // LOADING AND RENDERING

    it("displays the loading state", () => {
        getSettings.mockReturnValue(
            new Promise(() => {})
        );

        render(<SettingsManagement />);

        expect(
            screen.getByText("Loading settings...")
        ).toBeInTheDocument();
    });

    it("loads existing settings into the form", async () => {
        await renderSettings();

        expect(
            screen.getByLabelText("Site name")
        ).toHaveValue(record.site_name);

        expect(
            screen.getByLabelText("Site title")
        ).toHaveValue(record.site_title);

        expect(
            screen.getByLabelText("Site URL")
        ).toHaveValue(record.site_url);
    });

    it("renders existing feature controls", async () => {
        await renderSettings();

        expect(
            screen.getByLabelText("Accept contact messages")
        ).toBeChecked();

        expect(
            screen.getByLabelText(
                "Enable GitHub synchronization"
            )
        ).toBeChecked();

        expect(
            screen.getByLabelText("Maintenance mode")
        ).not.toBeChecked();
    });

    // DIRTY STATE

    it("disables saving when no changes exist", async () => {
        await renderSettings();

        expect(saveButton()).toBeDisabled();
    });

    it("enables saving after a field changes", async () => {
        await renderSettings();

        changeName();

        expect(saveButton()).toBeEnabled();
    });

    it("disables saving when original values are restored", async () => {
        await renderSettings();

        changeName();
        changeName(record.site_name);

        expect(saveButton()).toBeDisabled();
    });

    it("treats null and empty optional fields as equivalent", async () => {
        await renderSettings();

        const footer = screen.getByLabelText("Footer text");

        fireEvent.change(footer, {
            target: { value: "Temporary footer" },
        });

        fireEvent.change(footer, {
            target: { value: "" },
        });

        expect(saveButton()).toBeDisabled();
    });

    it("discards unsaved changes", async () => {
        await renderSettings();

        changeName();

        fireEvent.click(
            screen.getByRole("button", {
                name: "Discard changes",
            })
        );

        expect(
            screen.getByLabelText("Site name")
        ).toHaveValue(record.site_name);

        expect(saveButton()).toBeDisabled();
    });

    // SAVING SETTINGS

    it("saves changes using the original version timestamp", async () => {
        await renderSettings();

        changeName();

        fireEvent.click(saveButton());

        await screen.findByText(
            "Settings saved successfully."
        );

        expect(updateSettings).toHaveBeenCalledWith(
            expect.objectContaining({
                site_name: "Updated Portfolio",
            }),
            {
                expectedUpdatedAt: record.updated_at,
            }
        );
    });

    it("resets dirty state after successful saving", async () => {
        await renderSettings();

        changeName();

        fireEvent.click(saveButton());

        await screen.findByText(
            "Settings saved successfully."
        );

        expect(saveButton()).toBeDisabled();
    });

    it("disables editing while saving", async () => {
        let resolveUpdate;

        updateSettings.mockReturnValue(
            new Promise(resolve => {
                resolveUpdate = resolve;
            })
        );

        await renderSettings();

        changeName();

        fireEvent.click(saveButton());

        expect(
            screen.getByLabelText("Site name")
        ).toBeDisabled();

        expect(
            screen.getByRole("button", {
                name: "Saving...",
            })
        ).toBeDisabled();

        await act(async () => {
            resolveUpdate({
                ...record,
                site_name: "Updated Portfolio",
            });
        });
    });

    // MAINTENANCE MODE

    it("requests confirmation before enabling maintenance", async () => {
        await renderSettings();

        fireEvent.click(
            screen.getByLabelText("Maintenance mode")
        );

        fireEvent.click(saveButton());

        await screen.findByText(
            "Settings saved successfully."
        );

        expect(window.confirm).toHaveBeenCalled();

        expect(updateSettings).toHaveBeenCalledWith(
            expect.objectContaining({
                maintenance_mode: true,
            }),
            expect.any(Object)
        );
    });

    it("cancels maintenance activation when confirmation is declined", async () => {
        window.confirm.mockReturnValue(false);

        await renderSettings();

        fireEvent.click(
            screen.getByLabelText("Maintenance mode")
        );

        fireEvent.click(saveButton());

        expect(updateSettings).not.toHaveBeenCalled();
    });

    // ERROR HANDLING

    it("displays settings loading errors", async () => {
        getSettings.mockRejectedValue(
            new Error("Unable to load settings.")
        );

        render(<SettingsManagement />);

        expect(
            await screen.findByRole("alert")
        ).toHaveTextContent(
            "Unable to load settings."
        );
    });

    it("preserves unsaved values after a failed update", async () => {
        updateSettings.mockRejectedValue(
            new Error("Network failure")
        );

        await renderSettings();

        changeName();

        fireEvent.click(saveButton());

        await screen.findByText("Network failure");

        expect(
            screen.getByLabelText("Site name")
        ).toHaveValue("Updated Portfolio");

        expect(saveButton()).toBeEnabled();
    });

    it("blocks further saving after a conflict", async () => {
        updateSettings.mockRejectedValue(
            Object.assign(
                new Error("Settings changed elsewhere."),
                { code: "CONFLICT" }
            )
        );

        await renderSettings();

        changeName();

        fireEvent.click(saveButton());

        expect(
            await screen.findByText(
                "Refresh and verify the stored settings before saving again."
            )
        ).toBeInTheDocument();

        expect(saveButton()).toBeDisabled();
    });

    // REFRESH BEHAVIOUR

    it("refreshes settings from the service", async () => {
        await renderSettings();

        getSettings.mockResolvedValue({
            ...record,
            site_name: "Refreshed Portfolio",
        });

        fireEvent.click(
            screen.getByRole("button", {
                name: "Refresh",
            })
        );

        expect(
            await screen.findByDisplayValue(
                "Refreshed Portfolio"
            )
        ).toBeInTheDocument();

        expect(getSettings).toHaveBeenCalledTimes(2);
    });

    it("protects unsaved changes when refresh is cancelled", async () => {
        await renderSettings();

        changeName();

        window.confirm.mockReturnValue(false);

        fireEvent.click(
            screen.getByRole("button", {
                name: "Refresh",
            })
        );

        expect(getSettings).toHaveBeenCalledTimes(1);

        expect(
            screen.getByLabelText("Site name")
        ).toHaveValue("Updated Portfolio");
    });

    // AUTHORIZATION

    it("does not load settings without administrator access", () => {
        useAuth.mockReturnValue({
            user: { id: "visitor" },
            canAccessAdmin: false,
        });

        render(<SettingsManagement />);

        expect(getSettings).not.toHaveBeenCalled();

        expect(
            screen.queryByLabelText("Site name")
        ).not.toBeInTheDocument();
    });

    it("removes the settings editor when access is revoked", async () => {
        const { rerender } = await renderSettings();

        changeName();

        useAuth.mockReturnValue({
            user: null,
            canAccessAdmin: false,
        });

        rerender(<SettingsManagement />);

        expect(
            screen.queryByLabelText("Site name")
        ).not.toBeInTheDocument();
    });

    it("resets unsaved settings when the administrator changes", async () => {
        const { rerender } = await renderSettings();

        changeName();

        useAuth.mockReturnValue({
            user: { id: "admin-2" },
            canAccessAdmin: true,
        });

        rerender(<SettingsManagement />);

        expect(
            await screen.findByDisplayValue(
                record.site_name
            )
        ).toBeInTheDocument();

        expect(getSettings).toHaveBeenCalledTimes(2);
    });

    it("aborts a pending settings request when access is revoked", () => {
        getSettings.mockReturnValue(
            new Promise(() => {})
        );

        const { rerender } = render(
            <SettingsManagement />
        );

        const { signal } =
            getSettings.mock.calls[0][0];

        expect(signal.aborted).toBe(false);

        useAuth.mockReturnValue({
            user: null,
            canAccessAdmin: false,
        });

        rerender(<SettingsManagement />);

        expect(signal.aborted).toBe(true);
    });
});
