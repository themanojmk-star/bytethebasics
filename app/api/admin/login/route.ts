import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getSessionCookieOptions,
  verifyRoleLogin,
} from "../../../../lib/admin-auth";
import type { AdminRole } from "../../../../lib/db";

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 10;

function isLoginRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return true;
  }
  entry.count += 1;
  return false;
}

export async function POST(request: Request) {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";

  if (isLoginRateLimited(clientIp)) {
    return NextResponse.json(
      { ok: false, error: "Too many login attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let body: { username?: string; password?: string; role?: string };
  try {
    body = (await request.json()) as { username?: string; password?: string; role?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  const identifier = body.username ?? "";
  const password = body.password ?? "";
  const expectedRole: AdminRole | undefined =
    body.role === "superadmin" || body.role === "trainer" ? body.role : undefined;

  if (!identifier.trim() || !password) {
    return NextResponse.json(
      { ok: false, error: "Please enter your login ID and password." },
      { status: 400 }
    );
  }

  const result = verifyRoleLogin(identifier, password, expectedRole);
  if (!result.ok) {
    if (result.reason === "inactive") {
      return NextResponse.json(
        {
          ok: false,
          error: "This trainer account is deactivated. Please contact the Super Admin.",
        },
        { status: 403 }
      );
    }
    if (result.reason === "wrong_role") {
      return NextResponse.json(
        {
          ok: false,
          error:
            result.actualRole === "superadmin"
              ? "This is the Super Admin account. Switch to the Super Admin tab to sign in."
              : "This is a Trainer code. Switch to the Trainer tab to sign in.",
        },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Invalid login ID or password." },
      { status: 401 }
    );
  }

  loginAttempts.delete(clientIp);

  const token = createSessionToken(result.admin);
  const response = NextResponse.json({
    ok: true,
    user: result.admin.username,
    displayName: result.admin.displayName,
    trainerCode: result.admin.trainerCode,
    role: result.admin.role,
  });
  response.cookies.set(ADMIN_COOKIE_NAME, token, getSessionCookieOptions());
  return response;
}
