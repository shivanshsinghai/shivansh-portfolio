import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import {
    MemoryRouter,
    Routes,
    Route,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import ProtectedRoute from "./ProtectedRoute";

vi.mock("../hooks/useAuth", () => ({
    useAuth: vi.fn(),
}));

vi.mock("../admin/components/LogoutPendingScreen", () => ({
    default: () => <div>Logout pending</div>,
}));

const authorized = {
    loading: false,
    isSigningIn: false,
    isSigningOut: false,
    isAuthenticated: true,
    isAdmin: true,
    isRecoveryMode: false,
    canAccessAdmin: true,
    logoutPending: false,
    isMFAVerified: true,
    requiresMFAEnrollment: false,
    requiresMFAVerification: false,
};

function renderProtected(overrides = {}) {
    vi.mocked(useAuth).mockReturnValue({
        ...authorized,
        ...overrides,
    });

    return render(
        <MemoryRouter initialEntries={["/admin/dashboard"]}>
            <Routes>
                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/admin/dashboard"
                        element={<div>Private dashboard</div>}
                    />
                </Route>

                <Route
                    path="/admin/login"
                    element={<div>Login page</div>}
                />

                <Route
                    path="/admin/unauthorized"
                    element={<div>Unauthorized page</div>}
                />

                <Route
                    path="/admin/reset-password"
                    element={<div>Recovery page</div>}
                />

                <Route
                    path="/admin/mfa/setup"
                    element={<div>MFA enrollment page</div>}
                />

                <Route
                    path="/admin/mfa/verify"
                    element={<div>MFA verification page</div>}
                />
            </Routes>
        </MemoryRouter>
    );
}

describe("Protected administrator routes", () => {
    it("allows a verified administrator", () => {
        renderProtected();

        expect(screen.getByText("Private dashboard"))
            .toBeInTheDocument();
    });

    it.each([
        [
            { isAuthenticated: false },
            "Login page",
        ],
        [
            { isAdmin: false },
            "Unauthorized page",
        ],
        [
            { isRecoveryMode: true },
            "Recovery page",
        ],
        [
            {
                requiresMFAEnrollment: true,
                isMFAVerified: false,
            },
            "MFA enrollment page",
        ],
        [
            {
                requiresMFAVerification: true,
                isMFAVerified: false,
            },
            "MFA verification page",
        ],
        [
            { isMFAVerified: false },
            "Unauthorized page",
        ],
        [
            { canAccessAdmin: false },
            "Unauthorized page",
        ],
        [
            { logoutPending: true },
            "Logout pending",
        ],
        [
            { loading: true },
            "Verifying your session...",
        ],
    ])("blocks private content for %j", (state, destination) => {
        renderProtected(state);

        expect(screen.getByText(destination))
            .toBeInTheDocument();

        expect(screen.queryByText("Private dashboard"))
            .not.toBeInTheDocument();
    });
});
