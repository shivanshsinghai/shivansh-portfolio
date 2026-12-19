
import { supabase } from "../lib/supabaseClient";

// ============================================
// ADMINISTRATOR AUTHORIZATION
// ============================================

export async function checkAdminAccess() {
  const { data, error } = await supabase.rpc(
    "check_admin_access"
  );

  if (error) throw error;

  return data === true;
}

// ============================================
// ADMINISTRATOR LOGIN
// ============================================

export async function signIn(email, password) {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !password) {
    throw new Error("Email and password are required.");
  }

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

  if (error) throw error;

  try {
    if (!data.user || !data.session) {
      throw new Error("Unable to establish a session.");
    }

    const isAdmin = await checkAdminAccess();

    if (!isAdmin) {
      throw new Error(
        "Access denied. Administrator privileges required."
      );
    }

    return {
      user: data.user,
      session: data.session,
      isAdmin: true,
    };
  } catch (authorizationError) {
    try {
      await signOut();
    } catch {
      throw new Error(
        "Authorization failed and session cleanup could not be completed."
      );
    }

    throw authorizationError;
  }
}

// ============================================
// SESSION LOGOUT
// ============================================

export async function signOut(scope = "local") {
  const allowedScopes = ["local", "global"];

  if (!allowedScopes.includes(scope)) {
    throw new Error("Invalid logout scope.");
  }

  const { error } = await supabase.auth.signOut({
    scope,
  });

  if (error) throw error;

  return true;
}

// ============================================
// GET CURRENT SESSION
// ============================================

export async function getSession() {
  const { data, error } =
    await supabase.auth.getSession();

  if (error) throw error;

  return data.session ?? null;
}

// ============================================
// GET VERIFIED USER
// ============================================

export async function getCurrentUser() {
  const { data, error } =
    await supabase.auth.getUser();

  if (error) throw error;

  return data.user ?? null;
}

// ============================================
// REFRESH SESSION
// ============================================

export async function refreshSession() {
  const { data, error } =
    await supabase.auth.refreshSession();

  if (error) throw error;

  if (!data.session || !data.user) {
    throw new Error("Unable to refresh the session.");
  }

  return {
    user: data.user,
    session: data.session,
  };
}

// ============================================
// SESSION INFORMATION
// ============================================

export async function getSessionInfo() {
  const session = await getSession();

  if (!session) {
    return {
      hasSession: false,
      userId: null,
      expiresAt: null,
      expiresInSeconds: null,
      isExpired: null,
    };
  }

  const currentTime = Math.floor(Date.now() / 1000);
  const expiresAt = session.expires_at ?? null;

  const expiresInSeconds =
    expiresAt === null
      ? null
      : Math.max(0, expiresAt - currentTime);

  return {
    hasSession: true,
    userId: session.user?.id ?? null,
    expiresAt:
      expiresAt === null
        ? null
        : new Date(expiresAt * 1000).toISOString(),
    expiresInSeconds,
    isExpired:
      expiresAt === null
        ? null
        : expiresAt <= currentTime,
  };
}

// ============================================
// VERIFY ADMINISTRATOR SESSION
// ============================================

export async function verifyAdminSession() {
  const session = await getSession();

  if (!session) {
    return {
      user: null,
      session: null,
      isAdmin: false,
    };
  }

  const user = await getCurrentUser();

  if (!user || user.id !== session.user?.id) {
    throw new Error(
      "Unable to verify the authenticated user."
    );
  }

  const isAdmin = await checkAdminAccess();

  if (!isAdmin) {
    await signOut();

    return {
      user: null,
      session: null,
      isAdmin: false,
    };
  }

  return {
    user,
    session,
    isAdmin: true,
  };
}

// ============================================
// PASSWORD RECOVERY
// ============================================

export async function resetPassword(email) {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail) {
    throw new Error("Email address is required.");
  }

  const redirectTo =
    `${window.location.origin}/admin/reset-password`;

  const { error } =
    await supabase.auth.resetPasswordForEmail(
      normalizedEmail,
      { redirectTo }
    );

  if (error) throw error;

  return true;
}

// ============================================
// PASSWORD UPDATE
// ============================================

export async function updatePassword(
  newPassword,
  currentPassword
) {
  const strongPassword =
    typeof newPassword === "string" &&
    newPassword.length >= 12 &&
    /[A-Z]/.test(newPassword) &&
    /[a-z]/.test(newPassword) &&
    /[0-9]/.test(newPassword) &&
    /[^A-Za-z0-9\s]/.test(newPassword);

  if (!strongPassword) {
    throw new Error(
      "Password must contain at least 12 characters, " +
        "uppercase and lowercase letters, numbers, " +
        "and special characters."
    );
  }

  const attributes = {
    password: newPassword,
  };

  if (currentPassword) {
    attributes.current_password = currentPassword;
  }

  const { data, error } =
    await supabase.auth.updateUser(attributes);

  if (error) throw error;

  return data.user;
}

// ============================================
// AUTHENTICATION EVENT LISTENER
// ============================================

export function onAuthStateChange(callback) {
  if (typeof callback !== "function") {
    throw new Error(
      "Authentication callback must be a function."
    );
  }

  const { data } =
    supabase.auth.onAuthStateChange(
      (event, session) => {
        callback(event, session);
      }
    );

  return data.subscription;
}

// ============================================
// AUTHENTICATION SERVICE EXPORT
// ============================================

export const authService = {
  signIn,
  signOut,
  getSession,
  getCurrentUser,
  refreshSession,
  getSessionInfo,
  checkAdminAccess,
  verifyAdminSession,
  resetPassword,
  updatePassword,
  onAuthStateChange,
};
