
import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";

import { AuthContext } from "./AuthContext";
import { authService } from "../services/authService";
import { mfaService } from "../services/mfaService";

// ============================================
// CONSTANTS
// ============================================

const RECOVERY_KEY = "portfolio-admin-recovery";
const LOGOUT_KEY = "portfolio-admin-logout-pending";

const EMPTY_AUTH_STATE = {
  user: null,
  session: null,
  isAdmin: false,
  assuranceLevel: null,
  nextAssuranceLevel: null,
};

// ============================================
// LOGOUT INTENT STORAGE
// ============================================

function readLogoutIntent() {
  const scope = sessionStorage.getItem(LOGOUT_KEY);

  if (scope === "local" || scope === "global") {
    return scope;
  }

  return null;
}

// ============================================
// AUTHENTICATION PROVIDER
// ============================================

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(
    EMPTY_AUTH_STATE
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [isRecoveryMode, setIsRecoveryMode] = useState(
    () => sessionStorage.getItem(RECOVERY_KEY) === "true"
  );

  const [logoutScope, setLogoutScope] =
    useState(readLogoutIntent);

  const [logoutError, setLogoutError] = useState(null);

  // ============================================
  // INTERNAL REFERENCES
  // ============================================

  const mountedRef = useRef(false);
  const requestIdRef = useRef(0);
  const operationRef = useRef(null);
  const pendingEventRef = useRef(false);
  const authStateRef = useRef(EMPTY_AUTH_STATE);
  const logoutIntentRef = useRef(logoutScope);

  // ============================================
  // AUTHENTICATION STATE HELPERS
  // ============================================

  const updateAuthState = useCallback((nextState) => {
    authStateRef.current = nextState;

    if (mountedRef.current) {
      setAuthState(nextState);
    }
  }, []);

  const clearAuthState = useCallback(() => {
    updateAuthState(EMPTY_AUTH_STATE);
  }, [updateAuthState]);

  const changeRecoveryMode = useCallback((enabled) => {
    if (enabled) {
      sessionStorage.setItem(RECOVERY_KEY, "true");
    } else {
      sessionStorage.removeItem(RECOVERY_KEY);
    }

    if (mountedRef.current) {
      setIsRecoveryMode(enabled);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ============================================
  // LOGOUT INTENT MANAGEMENT
  // ============================================

  const saveLogoutIntent = useCallback((scope) => {
    logoutIntentRef.current = scope;

    sessionStorage.setItem(LOGOUT_KEY, scope);

    if (mountedRef.current) {
      setLogoutScope(scope);
    }
  }, []);

  const clearLogoutIntent = useCallback(() => {
    sessionStorage.removeItem(LOGOUT_KEY);

    logoutIntentRef.current = null;

    if (mountedRef.current) {
      setLogoutScope(null);
      setLogoutError(null);
    }
  }, []);

  // ============================================
  // VERIFY AND RESTORE AUTHENTICATION
  // ============================================

  const refreshAuth = useCallback(
    async ({ background = false } = {}) => {
      if (!mountedRef.current) return false;

      if (logoutIntentRef.current) {
        clearAuthState();
        setLoading(false);
        setIsRefreshing(false);

        return false;
      }

      if (operationRef.current) {
        pendingEventRef.current = true;
        return false;
      }

      const requestId = ++requestIdRef.current;

      const isCurrent = () =>
        mountedRef.current &&
        requestId === requestIdRef.current &&
        !logoutIntentRef.current;

      if (background) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        const session = await authService.getSession();

        if (!isCurrent()) return false;

        if (!session) {
          clearAuthState();
          changeRecoveryMode(false);

          return false;
        }

        const user = await authService.getCurrentUser();

        if (!isCurrent()) return false;

        if (!user || user.id !== session.user?.id) {
          throw new Error(
            "Unable to verify the authenticated user."
          );
        }

        const isAdmin =
          await authService.checkAdminAccess();

        if (!isCurrent()) return false;

        const latestSession =
          await authService.getSession();

        if (!isCurrent()) return false;

        if (
          !latestSession ||
          latestSession.user?.id !== user.id
        ) {
          clearAuthState();

          return false;
        }

        const assurance = isAdmin
          ? await mfaService.getAssuranceLevel()
          : null;

        if (!isCurrent()) return false;

        updateAuthState({
          user,
          session: latestSession,
          isAdmin: isAdmin === true,
          assuranceLevel: assurance?.currentLevel ?? null,
          nextAssuranceLevel: assurance?.nextLevel ?? null,
        });

        return isAdmin === true;
      } catch (authError) {
        if (isCurrent()) {
          clearAuthState();

          setError(
            authError.message ||
              "Unable to verify authentication."
          );
        }

        return false;
      } finally {
        if (isCurrent()) {
          setLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [
      clearAuthState,
      changeRecoveryMode,
      updateAuthState,
    ]
  );

  // ============================================
  // ADMINISTRATOR LOGOUT
  // ============================================

  const signOut = useCallback(
    async (scope = "local") => {
      if (!["local", "global"].includes(scope)) {
        throw new Error("Invalid logout scope.");
      }

      if (operationRef.current) {
        throw new Error(
          "Another authentication operation is running."
        );
      }

      operationRef.current = "signOut";
      requestIdRef.current += 1;

      setIsSigningOut(true);
      setLoading(true);
      setIsRefreshing(false);
      setError(null);
      setLogoutError(null);

      clearAuthState();

      try {
        saveLogoutIntent(scope);

        await authService.signOut(scope);

        const remainingSession =
          await authService.getSession();

        if (remainingSession) {
          throw new Error(
            "A local authentication session still exists."
          );
        }

        clearAuthState();
        changeRecoveryMode(false);
        clearLogoutIntent();

        return true;
      } catch (authError) {
        clearAuthState();

        if (mountedRef.current) {
          setLogoutScope(
            logoutIntentRef.current || scope
          );

          setLogoutError(
            "Unable to confirm logout. " +
              "Administrator access remains locked. " +
              "Please reconnect and retry."
          );

          setError(
            authError.message ||
              "Unable to complete logout."
          );
        }

        throw authError;
      } finally {
        operationRef.current = null;
        pendingEventRef.current = false;

        if (mountedRef.current) {
          setIsSigningOut(false);
          setLoading(false);
        }
      }
    },
    [
      clearAuthState,
      changeRecoveryMode,
      saveLogoutIntent,
      clearLogoutIntent,
    ]
  );

  // ============================================
  // RETRY UNFINISHED LOGOUT
  // ============================================

  const retryLogout = useCallback(async () => {
    const scope = logoutIntentRef.current;

    if (!scope) {
      throw new Error("No pending logout operation.");
    }

    return signOut(scope);
  }, [signOut]);

  // ============================================
  // AUTHENTICATION EVENT SUBSCRIPTION
  // ============================================

  useEffect(() => {
    mountedRef.current = true;

    let timerId = null;

    const subscription = authService.onAuthStateChange(
      (event, session) => {
        if (!mountedRef.current) return;

        if (timerId !== null) {
          clearTimeout(timerId);
          timerId = null;
        }

        if (logoutIntentRef.current) {
          requestIdRef.current += 1;

          clearAuthState();
          setIsRefreshing(false);

          if (operationRef.current !== "signOut") {
            setLoading(false);

            setLogoutError(
              "A previous logout is unfinished. " +
                "Please retry to complete it."
            );
          }

          return;
        }

        if (event === "PASSWORD_RECOVERY") {
          changeRecoveryMode(true);
        }

        if (event === "SIGNED_OUT" || !session) {
          requestIdRef.current += 1;

          clearAuthState();
          changeRecoveryMode(false);

          setLoading(false);
          setIsRefreshing(false);

          return;
        }

        if (operationRef.current) {
          pendingEventRef.current = true;

          return;
        }

        const existingState = authStateRef.current;

        const sameUser =
          existingState.user?.id === session.user?.id;

        const background =
          sameUser &&
          existingState.isAdmin === true &&
          event !== "PASSWORD_RECOVERY";

        requestIdRef.current += 1;

        if (!background) {
          clearAuthState();
          setLoading(true);
        }

        // Execute Supabase requests outside
        // the authentication event callback.

        timerId = setTimeout(() => {
          timerId = null;

          if (mountedRef.current) {
            void refreshAuth({ background });
          }
        }, 0);
      }
    );

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;

      if (timerId !== null) {
        clearTimeout(timerId);
      }

      subscription.unsubscribe();
    };
  }, [
    refreshAuth,
    clearAuthState,
    changeRecoveryMode,
  ]);

  // ============================================
  // RECONCILE DEFERRED AUTHENTICATION EVENTS
  // ============================================

  const reconcilePendingEvents = useCallback(() => {
    if (!pendingEventRef.current) return;

    pendingEventRef.current = false;

    if (
      mountedRef.current &&
      !logoutIntentRef.current
    ) {
      void refreshAuth({
        background:
          authStateRef.current.isAdmin === true,
      });
    }
  }, [refreshAuth]);

  // ============================================
  // ADMINISTRATOR LOGIN
  // ============================================

  const signIn = useCallback(
    async (email, password) => {
      if (logoutIntentRef.current) {
        throw new Error(
          "Complete the pending logout before signing in."
        );
      }

      if (operationRef.current) {
        throw new Error(
          "Another authentication operation is running."
        );
      }

      operationRef.current = "signIn";

      const requestId = ++requestIdRef.current;

      setIsSigningIn(true);
      setIsRefreshing(false);
      setError(null);

      clearAuthState();

      try {
        const result = await authService.signIn(
          email,
          password
        );

        const user =
          await authService.getCurrentUser();

        const session =
          await authService.getSession();

        if (
          !user ||
          !session ||
          user.id !== session.user?.id ||
          user.id !== result.user?.id
        ) {
          throw new Error(
            "Unable to verify the current session."
          );
        }

        if (
          !mountedRef.current ||
          requestId !== requestIdRef.current
        ) {
          throw new Error(
            "Authentication state changed during login."
          );
        }

        const assurance =
          await mfaService.getAssuranceLevel();

        if (
          !mountedRef.current ||
          requestId !== requestIdRef.current
        ) {
          throw new Error(
            "Authentication state changed during MFA verification."
          );
        }

        changeRecoveryMode(false);

        updateAuthState({
          user,
          session,
          isAdmin: result.isAdmin === true,
          assuranceLevel: assurance.currentLevel,
          nextAssuranceLevel: assurance.nextLevel,
        });

        return result;
      } catch (authError) {
        try {
          await authService.signOut();
        } catch {
          try {
            saveLogoutIntent("local");
          } catch {
            // In-memory logout intent remains active.
          }

          if (mountedRef.current) {
            setLogoutScope("local");

            setLogoutError(
              "Session cleanup is incomplete. " +
                "Please retry logout."
            );
          }
        }

        if (mountedRef.current) {
          clearAuthState();

          setError(
            authError.message || "Unable to sign in."
          );
        }

        throw authError;
      } finally {
        operationRef.current = null;

        if (mountedRef.current) {
          setIsSigningIn(false);
          setLoading(false);

          reconcilePendingEvents();
        }
      }
    },
    [
      clearAuthState,
      changeRecoveryMode,
      updateAuthState,
      saveLogoutIntent,
      reconcilePendingEvents,
    ]
  );

  // ============================================
  // PASSWORD RECOVERY REQUEST
  // ============================================

  const resetPassword = useCallback(
    async (email) => {
      const normalizedEmail =
        typeof email === "string"
          ? email.trim().toLowerCase()
          : "";

      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
      ) {
        throw new Error(
          "Please enter a valid email address."
        );
      }

      if (logoutIntentRef.current) {
        throw new Error(
          "Complete the pending logout first."
        );
      }

      if (operationRef.current) {
        throw new Error(
          "Another authentication operation is running."
        );
      }

      if (authStateRef.current.session) {
        throw new Error(
          "Sign out before requesting password recovery."
        );
      }

      operationRef.current = "resetPassword";

      setError(null);

      try {
        await authService.resetPassword(normalizedEmail);

        return true;
      } catch (authError) {
        if (mountedRef.current) {
          setError(
            "Unable to process the recovery request."
          );
        }

        throw authError;
      } finally {
        operationRef.current = null;

        if (mountedRef.current) {
          reconcilePendingEvents();
        }
      }
    },
    [reconcilePendingEvents]
  );

  // ============================================
  // UPDATE PASSWORD
  // ============================================

  const updatePassword = useCallback(
    async (newPassword) => {
      if (logoutIntentRef.current) {
        throw new Error(
          "Complete the pending logout first."
        );
      }

      if (operationRef.current) {
        throw new Error(
          "Another authentication operation is running."
        );
      }

      if (!isRecoveryMode) {
        throw new Error(
          "A password recovery session is required."
        );
      }

      const expectedUserId =
        authStateRef.current.user?.id;

      if (
        !expectedUserId ||
        !authStateRef.current.isAdmin
      ) {
        throw new Error(
          "Invalid administrator recovery session."
        );
      }

      operationRef.current = "updatePassword";
      requestIdRef.current += 1;

      setError(null);
      setIsRefreshing(false);

      try {
        const session =
          await authService.getSession();

        const user =
          await authService.getCurrentUser();

        if (
          !session ||
          !user ||
          user.id !== expectedUserId ||
          session.user?.id !== expectedUserId
        ) {
          throw new Error(
            "Recovery session is invalid or expired."
          );
        }

        const isAdmin =
          await authService.checkAdminAccess();

        if (!isAdmin) {
          throw new Error(
            "Administrator access is required."
          );
        }

        const updatedUser =
          await authService.updatePassword(newPassword);

        if (updatedUser?.id !== expectedUserId) {
          throw new Error(
            "Unable to confirm the password update."
          );
        }
      } catch (authError) {
        if (mountedRef.current) {
          setError("Unable to update the password.");
        }

        throw authError;
      } finally {
        operationRef.current = null;
      }

      // Keep recovery mode active until logout completes.

      await signOut("global");

      return true;
    },
    [isRecoveryMode, signOut]
  );

  // ============================================
  // DERIVED AUTHENTICATION STATE
  // ============================================

  const {
    user,
    session,
    isAdmin,
    assuranceLevel,
    nextAssuranceLevel,
  } = authState;

  const isMFAVerified =
    assuranceLevel === "aal2";

  const requiresMFAEnrollment =
    isAdmin &&
    assuranceLevel === "aal1" &&
    nextAssuranceLevel === "aal1";

  const requiresMFAVerification =
    isAdmin &&
    assuranceLevel === "aal1" &&
    nextAssuranceLevel === "aal2";

  const logoutPending = Boolean(logoutScope);

  const isAuthenticated = Boolean(
    user && session
  );

  const canAccessAdmin = Boolean(
    isAuthenticated &&
      isAdmin &&
      isMFAVerified &&
      !loading &&
      !isSigningIn &&
      !isSigningOut &&
      !isRecoveryMode &&
      !logoutPending
  );

  // ============================================
  // CONTEXT VALUE
  // ============================================

  const value = useMemo(
    () => ({
      user,
      session,
      isAdmin,
      loading,
      error,

      isSigningIn,
      isSigningOut,
      isRefreshing,
      isRecoveryMode,

      isAuthenticated,
      canAccessAdmin,

      logoutPending,
      logoutError,
      logoutScope,

      signIn,
      signOut,
      retryLogout,

      resetPassword,
      updatePassword,
      refreshAuth,
      clearError,

      assuranceLevel,
      nextAssuranceLevel,
      isMFAVerified,
      requiresMFAEnrollment,
      requiresMFAVerification,
    }),
    [
      user,
      session,
      isAdmin,
      loading,
      error,

      isSigningIn,
      isSigningOut,
      isRefreshing,
      isRecoveryMode,

      isAuthenticated,
      canAccessAdmin,

      logoutPending,
      logoutError,
      logoutScope,

      signIn,
      signOut,
      retryLogout,

      resetPassword,
      updatePassword,
      refreshAuth,
      clearError,

      assuranceLevel,
      nextAssuranceLevel,
      isMFAVerified,
      requiresMFAEnrollment,
      requiresMFAVerification,
    ]
  );

  // ============================================
  // PROVIDER
  // ============================================

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
