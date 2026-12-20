import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

import {
    useUnsavedChanges,
    confirmAdminNavigation,
    guardAdminLink,
} from "./useUnsavedChanges";

describe("Unsaved changes protection", () => {
    it("allows navigation when the form is clean", () => {
        renderHook(() => useUnsavedChanges(false));

        expect(confirmAdminNavigation()).toBe(true);
    });

    it("blocks navigation when discard is cancelled", () => {
        vi.spyOn(window, "confirm").mockReturnValue(false);

        renderHook(() => useUnsavedChanges(true));

        expect(confirmAdminNavigation()).toBe(false);
    });

    it("allows navigation when discard is confirmed", () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);

        renderHook(() => useUnsavedChanges(true));

        expect(confirmAdminNavigation()).toBe(true);
    });

    it("blocks navigation during a mutation", () => {
        const alert = vi.spyOn(window, "alert")
            .mockImplementation(() => {});

        renderHook(() => useUnsavedChanges(false, true));

        expect(confirmAdminNavigation()).toBe(false);
        expect(alert).toHaveBeenCalledOnce();
    });

    it("removes the guard when the component unmounts", () => {
        const { unmount } = renderHook(() =>
            useUnsavedChanges(true)
        );

        unmount();

        expect(confirmAdminNavigation()).toBe(true);
    });

    it("prevents an ordinary link click when discard is cancelled", () => {
        vi.spyOn(window, "confirm").mockReturnValue(false);

        renderHook(() => useUnsavedChanges(true));

        const event = {
            button: 0,
            currentTarget: {
                href: "/admin/dashboard",
            },
            preventDefault: vi.fn(),
        };

        expect(guardAdminLink(event)).toBe(false);
        expect(event.preventDefault).toHaveBeenCalledOnce();
    });

    it("allows modified clicks without blocking the current page", () => {
        const confirm = vi.spyOn(window, "confirm")
            .mockReturnValue(false);

        renderHook(() => useUnsavedChanges(true));

        expect(guardAdminLink({
            button: 0,
            ctrlKey: true,
        })).toBe(true);

        expect(confirm).not.toHaveBeenCalled();
    });
});
