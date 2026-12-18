import { cookies } from "next/headers";
import { SESSION_COOKIE, verifyToken, createSession } from "./session";
import { getSessionVersion } from "./account";

// Server-only: valid signature AND matching session version, or null.
export async function getSession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  const payload = await verifyToken(token);
  if (!payload) return null;
  if ((payload.sv ?? 0) !== (await getSessionVersion())) return null;
  return payload;
}

// Issues a cookie tied to the current session version.
export async function startSession(email) {
  await createSession(email, await getSessionVersion());
}
