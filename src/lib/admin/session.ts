import { SignJWT, jwtVerify } from "jose";

export const ADMIN_COOKIE_NAME =
  process.env.NODE_ENV === "production" ? "__Host-admin_session" : "admin_session";

export function sessionKey(authSecret: string): Uint8Array {
  return new TextEncoder().encode(`${authSecret}::admin-session::v1`);
}

export async function createSessionToken(input: {
  email: string;
  authSecret: string;
  hours: number;
  now?: Date;
}): Promise<string> {
  const now = input.now ?? new Date();
  const seconds = Math.floor(now.getTime() / 1000);
  return new SignJWT({ email: input.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("admin")
    .setIssuedAt(seconds)
    .setExpirationTime(seconds + input.hours * 3600)
    .sign(sessionKey(input.authSecret));
}

export async function verifySessionToken(
  token: string,
  authSecret: string,
  now?: Date,
): Promise<{ email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, sessionKey(authSecret), {
      algorithms: ["HS256"],
      subject: "admin",
      ...(now ? { currentDate: now } : {}),
    });
    return typeof payload.email === "string" ? { email: payload.email } : null;
  } catch {
    return null;
  }
}
