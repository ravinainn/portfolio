import bcrypt from "bcryptjs";
import { getPasswordHash } from "./account";

// The database hash (set via change/reset) wins over the bootstrap env hash.
async function currentHash() {
  return (await getPasswordHash()) || process.env.ADMIN_PASSWORD_HASH || null;
}

export async function verifyPassword(password) {
  const hash = await currentHash();
  if (!hash || !password) return false;
  return bcrypt.compare(String(password), hash);
}

// Single admin account; the email is configured through env.
export async function verifyCredentials(email, password) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail || !email || !password) return false;

  const emailOk =
    String(email).trim().toLowerCase() === adminEmail.trim().toLowerCase();
  // Always compare the password so timing does not reveal a valid email
  const passOk = await verifyPassword(password);
  return emailOk && passOk;
}
