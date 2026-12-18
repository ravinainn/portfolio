import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { getAdminCollection } from "../db/mongo";

const ID = "admin";
const RESET_TTL_MS = 30 * 60 * 1000;

export const MIN_PASSWORD_LENGTH = 8;

async function getDoc() {
  try {
    const col = await getAdminCollection();
    if (!col) return null;
    return await col.findOne({ _id: ID });
  } catch (err) {
    console.error("[auth] could not read admin account:", err.message);
    return null;
  }
}

// Hash saved in the database, or null if the password was never changed in the admin.
export async function getPasswordHash() {
  const doc = await getDoc();
  return doc?.passwordHash || null;
}

export async function getSessionVersion() {
  const doc = await getDoc();
  return doc?.sessionVersion ?? 0;
}

export const MAX_FAILED_ATTEMPTS = 3;

export async function isLocked() {
  const doc = await getDoc();
  return doc?.locked === true;
}

// Counts one wrong password. On the 3rd consecutive failure the account is
// locked and every session is signed out (sessionVersion bump).
// Returns { locked, remaining }. Only a password reset clears the lock.
export async function recordFailedLogin() {
  try {
    const col = await getAdminCollection();
    if (!col) return { locked: false, remaining: MAX_FAILED_ATTEMPTS };

    const doc = await col.findOneAndUpdate(
      { _id: ID },
      { $inc: { failedAttempts: 1 } },
      { upsert: true, returnDocument: "after" }
    );
    const failed = doc?.failedAttempts ?? 1;
    if (failed >= MAX_FAILED_ATTEMPTS) {
      await col.updateOne(
        { _id: ID },
        {
          $set: { locked: true, lockedAt: new Date() },
          $inc: { sessionVersion: 1 },
        }
      );
      return { locked: true, remaining: 0 };
    }
    return { locked: false, remaining: MAX_FAILED_ATTEMPTS - failed };
  } catch (err) {
    console.error("[auth] could not record failed login:", err.message);
    return { locked: false, remaining: MAX_FAILED_ATTEMPTS };
  }
}

// A successful sign in clears the running count (not a lock).
export async function clearFailedLogins() {
  try {
    const col = await getAdminCollection();
    if (!col) return;
    await col.updateOne(
      { _id: ID, failedAttempts: { $gt: 0 }, locked: { $ne: true } },
      { $set: { failedAttempts: 0 } }
    );
  } catch (err) {
    console.error("[auth] could not clear failed logins:", err.message);
  }
}

// Saves a new password, signs out every other session, clears any reset token
// and unlocks the account. Returns the new session version.
export async function setPassword(newPassword) {
  const col = await getAdminCollection();
  if (!col) throw new Error("Database is not configured");
  const passwordHash = await bcrypt.hash(newPassword, 12);
  await col.updateOne(
    { _id: ID },
    {
      $set: { passwordHash, updatedAt: new Date(), failedAttempts: 0 },
      $inc: { sessionVersion: 1 },
      $unset: {
        resetTokenHash: "",
        resetExpiresAt: "",
        locked: "",
        lockedAt: "",
      },
    },
    { upsert: true }
  );
  return getSessionVersion();
}

const sha256 = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");

// Returns the plain token to put in the email link. Only its hash is stored.
export async function createResetToken() {
  const col = await getAdminCollection();
  if (!col) throw new Error("Database is not configured");
  const token = crypto.randomBytes(32).toString("hex");
  await col.updateOne(
    { _id: ID },
    {
      $set: {
        resetTokenHash: sha256(token),
        resetExpiresAt: new Date(Date.now() + RESET_TTL_MS),
      },
    },
    { upsert: true }
  );
  return token;
}

// Single use: the update only matches an unexpired, unused token.
export async function consumeResetToken(token) {
  if (typeof token !== "string" || token.length < 32) return false;
  const col = await getAdminCollection();
  if (!col) return false;
  const result = await col.updateOne(
    {
      _id: ID,
      resetTokenHash: sha256(token),
      resetExpiresAt: { $gt: new Date() },
    },
    { $unset: { resetTokenHash: "", resetExpiresAt: "" } }
  );
  return result.modifiedCount === 1;
}
