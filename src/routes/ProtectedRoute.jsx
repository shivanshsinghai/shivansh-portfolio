
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import LogoutPendingScreen from
  "../admin/components/LogoutPendingScreen";

// ============================================
// AUTHENTICATION LOADING SCREEN
// ============================================

function AuthLoadingScreen({ message }) {
  return (
    <div
      className="
        flex min-h-screen items-center
        justify-center bg-[#050810] px-6
      "
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-5">

        <div
          className="
            h-12 w-12 animate-spin rounded-full
            border-4 border-slate-800
            border-t-cyan-400
            motion-reduce:animate-none
          "
          aria-hidden="true"
        />

        <h2 className="text-lg font-semibold text-white">
          {message}
        </h2>

        <p className="text-sm text-slate-400">
          Please wait a moment.
        </p>

      </div>
    </div>
  );
}

// ============================================
// PROTECTED ADMINISTRATOR ROUTE
// ============================================

export default function ProtectedRoute() {
  const location = useLocation();

  const {
    loading,
    isSigningIn,
    isSigningOut,
    isAuthenticated,
    isAdmin,
    isRecoveryMode,
    canAccessAdmin,
    logoutPending,
    isMFAVerified,
    requiresMFAEnrollment,
    requiresMFAVerification,
  } = useAuth();

  // ==========================================
  // STEP 1: HANDLE PENDING LOGOUT
  // ==========================================

  if (logoutPending) {
    return <LogoutPendingScreen />;
  }

  // ==========================================
  // STEP 2: HANDLE ACTIVE AUTH OPERATIONS
  // ==========================================

  if (isSigningOut) {
    return (
      <AuthLoadingScreen
        message="Signing out securely..."
      />
    );
  }

  if (isSigningIn) {
    return (
      <AuthLoadingScreen
        message="Signing in..."
      />
    );
  }

  if (loading) {
    return (
      <AuthLoadingScreen
        message="Verifying your session..."
      />
    );
  }

  // ==========================================
  // STEP 3: REQUIRE AUTHENTICATION
  // ==========================================

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // ==========================================
  // STEP 4: RESTRICT RECOVERY SESSIONS
  // ==========================================

  if (isRecoveryMode) {
    return (
      <Navigate
        to="/admin/reset-password"
        replace
      />
    );
  }

  // ==========================================
  // STEP 5: REQUIRE ADMIN AUTHORIZATION
  // ==========================================

  if (!isAdmin) {
    return (
      <Navigate
        to="/admin/unauthorized"
        replace
      />
    );
  }

  // ==========================================
  // STEP 6: REQUIRE MFA ENROLLMENT
  // ==========================================

  if (requiresMFAEnrollment) {
    return (
      <Navigate
        to="/admin/mfa/setup"
        replace
      />
    );
  }

  // ==========================================
  // STEP 7: REQUIRE MFA VERIFICATION
  // ==========================================

  if (requiresMFAVerification) {
    return (
      <Navigate
        to="/admin/mfa/verify"
        replace
      />
    );
  }

  // ==========================================
  // STEP 8: FINAL SECURITY CHECK
  // ==========================================

  if (!isMFAVerified || !canAccessAdmin) {
    return (
      <Navigate
        to="/admin/unauthorized"
        replace
      />
    );
  }

  // ==========================================
  // STEP 9: GRANT ADMINISTRATOR ACCESS
  // ==========================================

  return <Outlet />;
}
