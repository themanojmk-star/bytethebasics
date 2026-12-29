import crypto from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import {
  AdminRole,
  findAdminById,
  findAdminByIdentifier,
  verifyPasswordHash,
} from "./db";

export const ADMIN_COOKIE_NAME = "btb_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export type SessionPayload = {
  id: number;
  user: string;
  displayName: string | null;
  trainerCode: string | null;
  role: AdminRole;
  exp: number;
};

function getSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured) return configured;
  return crypto
    .createHash("sha256")
    .update(`btb-session:${process.env.ADMIN_PASSWORD || "local-dev-secret"}`)
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signPayload(encoded: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
}

export function createSessionToken(admin: {
  id: number;
  username: string;
  displayName: string | null;
  trainerCode: string | null;
  role: AdminRole;
}): string {
  const secret = getSecret();
  const payload: SessionPayload = {
    id: admin.id,
    user: admin.username,
    displayName: admin.displayName,
    trainerCode: admin.trainerCode,
    role: admin.role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded, secret);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const secret = getSecret();

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = signPayload(encoded, secret);
  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.id || !payload.user || typeof payload.exp !== "number") return null;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function verifyRoleLogin(
  identifierInput: string,
  passwordInput: string,
  expectedRole?: AdminRole
):
  | {
      ok: true;
      admin: {
        id: number;
        username: string;
        displayName: string | null;
        trainerCode: string | null;
        role: AdminRole;
      };
    }
  | { ok: false; reason: "invalid" | "inactive" | "wrong_role"; actualRole?: AdminRole } {
  const account = findAdminByIdentifier(identifierInput.trim());
  if (!account) return { ok: false, reason: "invalid" };
  if (!verifyPasswordHash(passwordInput, account.password_hash)) {
    return { ok: false, reason: "invalid" };
  }
  if (!account.is_active) {
    return { ok: false, reason: "inactive" };
  }
  if (expectedRole && account.role !== expectedRole) {
    return { ok: false, reason: "wrong_role", actualRole: account.role };
  }
  return {
    ok: true,
    admin: {
      id: account.id,
      username: account.username,
      displayName: account.display_name,
      trainerCode: account.trainer_code,
      role: account.role,
    },
  };
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  await io();
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  // Ensure the account still exists and is active in SQLite
  const existing = findAdminById(payload.id);
  if (!existing || !existing.is_active) return null;

  return {
    id: existing.id,
    user: existing.username,
    displayName: existing.display_name,
    trainerCode: existing.trainer_code,
    role: existing.role,
    exp: payload.exp,
  };
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
