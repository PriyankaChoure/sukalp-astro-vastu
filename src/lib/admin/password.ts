import "server-only";
import bcrypt from "bcryptjs";

export function decodePasswordHash(value: string): string {
  if (!value) return value;
  try {
    const decoded = Buffer.from(value, "base64").toString("utf8");
    return decoded.startsWith("$2") ? decoded : value;
  } catch {
    return value;
  }
}

const DUMMY_HASH = bcrypt.hashSync("fixed-dummy-password-for-timing", 12);

export async function verifyAdminCredentials(input: {
  email: string;
  password: string;
}): Promise<boolean> {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim();
  const configuredHash = process.env.ADMIN_PASSWORD_HASH;
  const emailMatches =
    Boolean(configuredEmail) && input.email.trim().toLowerCase() === configuredEmail!.toLowerCase();
  const hash = configuredHash ? decodePasswordHash(configuredHash) : DUMMY_HASH;
  const passwordMatches = await bcrypt.compare(input.password, emailMatches ? hash : DUMMY_HASH);
  return emailMatches && Boolean(configuredHash) && passwordMatches;
}
