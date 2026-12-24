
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
} from "@testing-library/react";

import PublicSettingsProvider from "./PublicSettingsProvider";
import usePublicSettings from "../hooks/usePublicSettings";

import {
    getPublicSiteSettings,
} from "../services/public/siteSettingsService";

vi.mock("../services/public/siteSettingsService", () => ({
    getPublicSiteSettings: vi.fn(),
}));

const settings = {
    site_name: "Shivansh Singh",
    site_title: "Shivansh Singh Portfolio",
    site_description: "AI and Data Science Portfolio",
    site_url: "https://example.com",
    maintenance_mode: false,
    contact_enabled: true,
};

function TestChild() {
    const current = usePublicSettings();

    return (
        <div>
            <h2>Portfolio Content</h2>
            <span>{current.site_name}</span>
            <span>
                {current.contact_enabled
                    ? "Contact enabled"
                    : "Contact disabled"}
            </span>
        </div>
    );
}

function renderProvider() {
    return render(
        <PublicSettingsProvider>
            <TestChild />
        </PublicSettingsProvider>
    );
}

describe("PublicSettingsProvider", () => {

    beforeEach(() => {
        vi.resetAllMocks();

        getPublicSiteSettings.mockResolvedValue({
            ...settings,
        });

        document.title = "Original Title";
    });

    afterEach(() => {
        cleanup();

        document.head
            .querySelectorAll("[data-test-seo]")
            .forEach(node => node.remove());

        document.title = "";
    });

    // LOADING STATE

    it("displays loading while settings are pending", () => {
        getPublicSiteSettings.mockReturnValue(
            new Promise(() => {})
        );

        renderProvider();

        expect(
            screen.getByRole("heading", {
                name: /loading portfolio/i,
            })
        ).toBeInTheDocument();

        expect(
            screen.queryByText("Portfolio Content")
        ).not.toBeInTheDocument();
    });

    // SUCCESSFUL LOADING

    it("renders portfolio content after loading settings", async () => {
        renderProvider();

        expect(
            await screen.findByText("Portfolio Content")
        ).toBeInTheDocument();
    });

    it("provides settings through context", async () => {
        renderProvider();

        expect(
            await screen.findByText("Shivansh Singh")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Contact enabled")
        ).toBeInTheDocument();
    });

    it("propagates disabled contact settings", async () => {
        getPublicSiteSettings.mockResolvedValue({
            ...settings,
            contact_enabled: false,
        });

        renderProvider();

        expect(
            await screen.findByText("Contact disabled")
        ).toBeInTheDocument();
    });

    // MAINTENANCE MODE

    it("displays maintenance mode", async () => {
        getPublicSiteSettings.mockResolvedValue({
            ...settings,
            maintenance_mode: true,
        });

        renderProvider();

        expect(
            await screen.findByRole("heading", {
                name: "Under maintenance",
            })
        ).toBeInTheDocument();
    });

    it("hides portfolio content during maintenance", async () => {
        getPublicSiteSettings.mockResolvedValue({
            ...settings,
            maintenance_mode: true,
        });

        renderProvider();

        await screen.findByText("Under maintenance");

        expect(
            screen.queryByText("Portfolio Content")
        ).not.toBeInTheDocument();
    });

    it("recovers when maintenance mode is disabled", async () => {
        getPublicSiteSettings
            .mockResolvedValueOnce({
                ...settings,
                maintenance_mode: true,
            })
            .mockResolvedValueOnce(settings);

        renderProvider();

        await screen.findByText("Under maintenance");

        fireEvent.click(
            screen.getByRole("button", {
                name: "Try again",
            })
        );

        expect(
            await screen.findByText("Portfolio Content")
        ).toBeInTheDocument();

        expect(
            getPublicSiteSettings
        ).toHaveBeenCalledTimes(2);
    });

    // ERROR HANDLING

    it("displays an unavailable state on request failure", async () => {
        getPublicSiteSettings.mockRejectedValue(
            new Error("Database unavailable")
        );

        renderProvider();

        expect(
            await screen.findByText(
                "Portfolio temporarily unavailable"
            )
        ).toBeInTheDocument();

        expect(
            screen.queryByText("Portfolio Content")
        ).not.toBeInTheDocument();
    });

    it("recovers after a failed settings request", async () => {
        getPublicSiteSettings
            .mockRejectedValueOnce(
                new Error("Network failure")
            )
            .mockResolvedValueOnce(settings);

        renderProvider();

        await screen.findByText(
            "Portfolio temporarily unavailable"
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "Try again",
            })
        );

        expect(
            await screen.findByText("Portfolio Content")
        ).toBeInTheDocument();

        expect(
            getPublicSiteSettings
        ).toHaveBeenCalledTimes(2);
    });

    // SEO MANAGEMENT

    it("updates the document title", async () => {
        renderProvider();

        await waitFor(() => {
            expect(document.title).toBe(
                settings.site_title
            );
        });
    });

    it("restores the document title on unmount", async () => {
        const { unmount } = renderProvider();

        await waitFor(() => {
            expect(document.title).toBe(
                settings.site_title
            );
        });

        unmount();

        expect(document.title).toBe("Original Title");
    });

    it("updates and restores the description metadata", async () => {
        const meta = document.createElement("meta");

        meta.setAttribute("name", "description");
        meta.setAttribute("content", "Original description");
        meta.setAttribute("data-test-seo", "");

        document.head.appendChild(meta);

        const { unmount } = renderProvider();

        await waitFor(() => {
            expect(meta.getAttribute("content")).toBe(
                settings.site_description
            );
        });

        unmount();

        expect(meta.getAttribute("content")).toBe(
            "Original description"
        );
    });

    it("updates the canonical URL", async () => {
        const link = document.createElement("link");

        link.setAttribute("rel", "canonical");
        link.setAttribute("href", "https://original.example/");
        link.setAttribute("data-test-seo", "");

        document.head.appendChild(link);

        const { unmount } = renderProvider();

        await waitFor(() => {
            expect(link.getAttribute("href")).toBe(
                "https://example.com/"
            );
        });

        unmount();

        expect(link.getAttribute("href")).toBe(
            "https://original.example/"
        );
    });

    it("does not apply an unsafe canonical URL", async () => {
        const link = document.createElement("link");

        link.setAttribute("rel", "canonical");
        link.setAttribute("href", "https://original.example/");
        link.setAttribute("data-test-seo", "");

        document.head.appendChild(link);

        getPublicSiteSettings.mockResolvedValue({
            ...settings,
            site_url: "javascript:alert(1)",
        });

        renderProvider();

        await screen.findByText("Portfolio Content");

        expect(link.getAttribute("href")).toBe(
            "https://original.example/"
        );
    });

    // REQUEST CANCELLATION

    it("aborts the pending request on unmount", () => {
        getPublicSiteSettings.mockReturnValue(
            new Promise(() => {})
        );

        const { unmount } = renderProvider();

        const { signal } =
            getPublicSiteSettings.mock.calls[0][0];

        expect(signal.aborted).toBe(false);

        unmount();

        expect(signal.aborted).toBe(true);
    });
});
