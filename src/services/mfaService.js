
import { supabase } from "../lib/supabaseClient";

// ============================================
// PORTFOLIO 2.0 - MFA SERVICE
// ============================================

// 1. GET AUTHENTICATION ASSURANCE LEVEL

export async function getAssuranceLevel() {
  const { data, error } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

  if (error) throw error;

  if (!["aal1", "aal2"].includes(data?.currentLevel)) {
    throw new Error("Unable to verify authentication level.");
  }

  return {
    currentLevel: data.currentLevel,
    nextLevel: data.nextLevel,
    isVerified: data.currentLevel === "aal2",
  };
}

// 2. LIST MFA FACTORS

export async function listFactors() {
  const { data, error } =
    await supabase.auth.mfa.listFactors();

  if (error) throw error;

  return data;
}

// 3. GET VERIFIED TOTP FACTORS

export async function getVerifiedFactors() {
  const factors = await listFactors();

  return (factors.totp ?? []).filter(
    (factor) => factor.status === "verified"
  );
}

// 4. ENROLL AUTHENTICATOR

export async function enrollTOTP() {
  const { data, error } =
    await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Portfolio Administrator",
    });

  if (error) throw error;

  if (!data?.id || !data?.totp?.qr_code) {
    throw new Error("Unable to initialize MFA enrollment.");
  }

  return {
    factorId: data.id,
    qrCode: data.totp.qr_code,
    secret: data.totp.secret,
  };
}

// 5. CREATE MFA CHALLENGE

export async function createChallenge(factorId) {
  if (!factorId) {
    throw new Error("MFA factor ID is required.");
  }

  const { data, error } =
    await supabase.auth.mfa.challenge({
      factorId,
    });

  if (error) throw error;

  return data.id;
}

// 6. VERIFY MFA CODE

export async function verifyCode(
  factorId,
  challengeId,
  code
) {
  const normalizedCode = String(code).trim();

  if (!factorId || !challengeId) {
    throw new Error("Invalid MFA challenge.");
  }

  if (!/^\d{6}$/.test(normalizedCode)) {
    throw new Error("Enter a valid six-digit code.");
  }

  const { error } =
    await supabase.auth.mfa.verify({
      factorId,
      challengeId,
      code: normalizedCode,
    });

  if (error) throw error;

  const assurance = await getAssuranceLevel();

  if (!assurance.isVerified) {
    throw new Error("Unable to confirm MFA verification.");
  }

  return true;
}

// 7. CHALLENGE AND VERIFY

export async function challengeAndVerify(
  factorId,
  code
) {
  const normalizedCode = String(code).trim();

  if (!/^\d{6}$/.test(normalizedCode)) {
    throw new Error("Enter a valid six-digit code.");
  }

  const challengeId =
    await createChallenge(factorId);

  return verifyCode(
    factorId,
    challengeId,
    normalizedCode
  );
}

// 8. REMOVE MFA FACTOR

export async function unenrollFactor(factorId) {
  if (!factorId) {
    throw new Error("MFA factor ID is required.");
  }

  const { error } =
    await supabase.auth.mfa.unenroll({
      factorId,
    });

  if (error) throw error;

  return true;
}

// 9. EXPORT MFA SERVICE

export const mfaService = {
  getAssuranceLevel,
  listFactors,
  getVerifiedFactors,
  enrollTOTP,
  createChallenge,
  verifyCode,
  challengeAndVerify,
  unenrollFactor,
};
