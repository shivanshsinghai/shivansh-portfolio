
import { Navigate, Outlet } from "react-router-dom";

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
// MFA ROUTE GUARD
// ============================================

export default function MFARoute({ mode }) {

  const {
    loading,
    isSigningIn,
    isSigningOut,
    isAuthenticated,
    isAdmin,
    isRecoveryMode,
    isMFAVerified,
    requiresMFAEnrollment,
    requiresMFAVerification,
    logoutPending,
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

  if (isSigningIn || loading) {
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
      />
    );
  }

  // ==========================================
  // STEP 4: HANDLE PASSWORD RECOVERY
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
  // STEP 6: REDIRECT VERIFIED ADMINISTRATORS
  // ==========================================

  if (isMFAVerified) {
    return (
      <Navigate
        to="/admin/dashboard"
        replace
      />
    );
  }

  // ==========================================
  // STEP 7: HANDLE MFA ENROLLMENT
  // ==========================================

  if (requiresMFAEnrollment) {

    if (mode === "setup") {
      return <Outlet />;
    }

    return (
      <Navigate
        to="/admin/mfa/setup"
        replace
      />
    );
  }

  // ==========================================
  // STEP 8: HANDLE MFA VERIFICATION
  // ==========================================

  if (requiresMFAVerification) {

    if (mode === "verify") {
      return <Outlet />;
    }

    return (
      <Navigate
        to="/admin/mfa/verify"
        replace
      />
    );
  }

  // ==========================================
  // STEP 9: DENY UNKNOWN AUTHENTICATION STATES
  // ==========================================

  return (
    <Navigate
      to="/admin/unauthorized"
      replace
    />
  );
}
