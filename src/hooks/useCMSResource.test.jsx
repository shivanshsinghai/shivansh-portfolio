import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import {
    act,
    renderHook,
    waitFor,
} from "@testing-library/react";

import { useAuth } from "./useAuth";
import { useCMSResource } from "./useCMSResource";

vi.mock("./useAuth", () => ({
    useAuth: vi.fn(),
}));

describe("useCMSResource", () => {
    beforeEach(() => {
        vi.mocked(useAuth).mockReturnValue({
            user: { id: "admin-1" },
            canAccessAdmin: true,
        });
    });

    it("loads data for an authorized administrator", async () => {
        const fetcher = vi.fn().mockResolvedValue(["record"]);

        const { result } = renderHook(() =>
            useCMSResource(fetcher)
        );

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
            expect(result.current.data).toEqual(["record"]);
        });
    });

    it("does not fetch without administrator access", () => {
        vi.mocked(useAuth).mockReturnValue({
            user: null,
            canAccessAdmin: false,
        });

        const fetcher = vi.fn();

        const { result } = renderHook(() =>
            useCMSResource(fetcher)
        );

        expect(fetcher).not.toHaveBeenCalled();
        expect(result.current.data).toBeNull();
        expect(result.current.loading).toBe(false);
    });

    it("clears data without leaving loading active", async () => {
        const fetcher = vi.fn().mockResolvedValue(["record"]);

        const { result } = renderHook(() =>
            useCMSResource(fetcher)
        );

        await waitFor(() => {
            expect(result.current.data).toEqual(["record"]);
        });

        act(() => {
            result.current.clear();
        });

        expect(result.current.data).toBeNull();
        expect(result.current.loading).toBe(false);
        expect(result.current.refreshing).toBe(false);
        expect(result.current.error).toBeNull();
    });

    it("retains loaded data after a network failure", async () => {
        const fetcher = vi.fn().mockResolvedValue(["record"]);

        const { result } = renderHook(() =>
            useCMSResource(fetcher)
        );

        await waitFor(() => {
            expect(result.current.data).toEqual(["record"]);
        });

        fetcher.mockRejectedValue(
            new Error("Failed to fetch")
        );

        await act(async () => {
            await result.current.refresh();
        });

        expect(result.current.data).toEqual(["record"]);
        expect(result.current.error.code).toBe("NETWORK_ERROR");
        expect(result.current.refreshing).toBe(false);
    });

    it("clears private data after an authorization failure", async () => {
        const fetcher = vi.fn().mockResolvedValue(["private"]);

        const { result } = renderHook(() =>
            useCMSResource(fetcher)
        );

        await waitFor(() => {
            expect(result.current.data).toEqual(["private"]);
        });

        fetcher.mockRejectedValue({ status: 403 });

        await act(async () => {
            await result.current.refresh();
        });

        expect(result.current.data).toBeNull();
        expect(result.current.error.code)
            .toBe("PERMISSION_DENIED");
    });

    it("hides private data when access is revoked", async () => {
        const fetcher = vi.fn().mockResolvedValue(["private"]);

        const { result, rerender } = renderHook(() =>
            useCMSResource(fetcher)
        );

        await waitFor(() => {
            expect(result.current.data).toEqual(["private"]);
        });

        vi.mocked(useAuth).mockReturnValue({
            user: null,
            canAccessAdmin: false,
        });

        rerender();

        expect(result.current.data).toBeNull();
        expect(result.current.enabled).toBe(false);
        expect(result.current.loading).toBe(false);
    });

    it("aborts an outstanding request on unmount", () => {
        const fetcher = vi.fn(
            () => new Promise(() => {})
        );

        const { unmount } = renderHook(() =>
            useCMSResource(fetcher)
        );

        const signal = fetcher.mock.calls[0][0].signal;

        expect(signal.aborted).toBe(false);

        unmount();

        expect(signal.aborted).toBe(true);
    });

    it("prevents an old request from replacing newer data", async () => {
        let resolveOld;

        const fetcher = vi.fn()
            .mockImplementationOnce(() =>
                new Promise((resolve) => {
                    resolveOld = resolve;
                })
            )
            .mockResolvedValueOnce(["new"]);

        const { result } = renderHook(() =>
            useCMSResource(fetcher)
        );

        await act(async () => {
            await result.current.refresh();
        });

        await act(async () => {
            resolveOld(["old"]);
        });

        expect(result.current.data).toEqual(["new"]);
    });
});
