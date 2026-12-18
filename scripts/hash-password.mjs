// Usage: npm run hash-password -- "your password"
// Prints a bcrypt hash for ADMIN_PASSWORD_HASH in .env.local.
import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password || password.length < 8) {
  console.error('Usage: npm run hash-password -- "your password (8+ chars)"');
  process.exit(1);
}
const hash = await bcrypt.hash(password, 12);
// Next.js expands $VAR in .env files, so each $ in the hash must be escaped
console.log(`ADMIN_PASSWORD_HASH=${hash.replace(/\$/g, "\\$")}`);
