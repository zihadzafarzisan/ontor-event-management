import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { UserRole } from "@/server/auth/rbac";
import { findUserById } from "@/server/repositories/users.repo";

export const SESSION_COOKIE_NAME = "ontor_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

const DEV_FALLBACK_AUTH_SECRET = "ontor-dev-secret-change-in-production-32chars";

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (process.env.NODE_ENV === "production") {
    if (!secret || secret.length < 32) {
      throw new Error(
        "AUTH_SECRET must be configured with at least 32 characters in production."
      );
    }
    return new TextEncoder().encode(secret);
  }
  return new TextEncoder().encode(secret || DEV_FALLBACK_AUTH_SECRET);
}

export function getSessionCookieOptions(maxAge = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge,
  };
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, 10);
}

export async function verifyPassword(
  plainPassword: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, passwordHash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    sub: payload.id,
    email: payload.email,
    fullName: payload.fullName,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  const secretKey = getSecretKey();
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });
    const id = typeof payload.sub === "string" ? payload.sub : "";
    const email = typeof payload.email === "string" ? payload.email : "";
    const fullName =
      typeof payload.fullName === "string" ? payload.fullName : "";
    const role = payload.role as UserRole | undefined;

    if (
      !id ||
      !email ||
      !role ||
      !["CLIENT", "COORDINATOR", "ADMIN", "SUPER_ADMIN"].includes(role)
    ) {
      return null;
    }

    return { id, email, fullName, role };
  } catch {
    return null;
  }
}

export async function createSessionCookie(payload: SessionPayload): Promise<{
  name: string;
  value: string;
  options: ReturnType<typeof getSessionCookieOptions>;
}> {
  const token = await signSessionToken(payload);
  const options = getSessionCookieOptions(SESSION_MAX_AGE_SECONDS);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, options);
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    options,
  };
}

export async function clearSessionCookie(): Promise<{
  name: string;
  value: string;
  options: ReturnType<typeof getSessionCookieOptions>;
}> {
  const options = getSessionCookieOptions(0);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", options);
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    options,
  };
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const user = await findUserById(session.id);
  if (!user || !user.isActive) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  };
}
