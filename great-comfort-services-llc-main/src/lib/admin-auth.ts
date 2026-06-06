import { createHmac, pbkdf2Sync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const ADMIN_SESSION_COOKIE = "gcs_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

type AdminSessionPayload = {
  email: string;
  expiresAt: number;
};

function getAdminConfig() {
  return {
    email: process.env.ADMIN_EMAIL,
    passwordHash: process.env.ADMIN_PASSWORD_HASH,
    sessionSecret: process.env.ADMIN_SESSION_SECRET,
  };
}

function base64UrlJson(payload: AdminSessionPayload) {
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function sign(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function safeCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function verifyPassword(password: string, storedHash: string) {
  const [scheme, iterationsValue, salt, hash] = storedHash.split("$");
  const iterations = Number(iterationsValue);

  if (scheme !== "pbkdf2_sha256" || !Number.isInteger(iterations) || !salt || !hash) {
    return false;
  }

  const expected = Buffer.from(hash, "base64url");
  const actual = pbkdf2Sync(password, salt, iterations, expected.length, "sha256");

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function isAdminAuthConfigured() {
  const config = getAdminConfig();
  return Boolean(config.email && config.passwordHash && config.sessionSecret);
}

export async function authenticateAdmin(email: string, password: string) {
  const config = getAdminConfig();

  if (!config.email || !config.passwordHash) return false;
  if (email.trim().toLowerCase() !== config.email.trim().toLowerCase()) return false;

  return verifyPassword(password, config.passwordHash);
}

export async function createAdminSession(email: string) {
  const { sessionSecret } = getAdminConfig();
  if (!sessionSecret) throw new Error("ADMIN_SESSION_SECRET is not configured.");

  const payload = base64UrlJson({
    email,
    expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000,
  });
  const signature = sign(payload, sessionSecret);
  const cookieStore = await cookies();

  cookieStore.set(ADMIN_SESSION_COOKIE, `${payload}.${signature}`, {
    httpOnly: true,
    maxAge: SESSION_TTL_SECONDS,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}

export async function getAdminSession() {
  const { email, sessionSecret } = getAdminConfig();
  if (!email || !sessionSecret) return null;

  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!value) return null;

  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;

  const expectedSignature = sign(payload, sessionSecret);
  if (!safeCompare(signature, expectedSignature)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AdminSessionPayload;
    if (parsed.email !== email) return null;
    if (parsed.expiresAt < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function requireAdminSession() {
  const session = await getAdminSession();
  if (!session) throw new Error("Admin login is required.");
  return session;
}
