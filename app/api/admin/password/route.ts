import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../lib/admin-auth";
import {
  findAdminById,
  updateAdminPassword,
  verifyPasswordHash,
} from "../../../../lib/db";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: { currentPassword?: string; newPassword?: string };
  try {
    body = (await request.json()) as { currentPassword?: string; newPassword?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  const currentPassword = body.currentPassword ?? "";
  const newPassword = body.newPassword ?? "";

  if (!currentPassword || !newPassword) {
    return NextResponse.json(
      { ok: false, error: "Please enter both your current password and a new password." },
      { status: 400 }
    );
  }

  if (newPassword.length < 6 || newPassword.length > 128) {
    return NextResponse.json(
      { ok: false, error: "New password must be between 6 and 128 characters." },
      { status: 400 }
    );
  }

  const admin = findAdminById(session.id);
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Admin account not found." }, { status: 404 });
  }

  if (!verifyPasswordHash(currentPassword, admin.password_hash)) {
    return NextResponse.json(
      { ok: false, error: "Current password is incorrect." },
      { status: 400 }
    );
  }

  updateAdminPassword(admin.id, newPassword);
  return NextResponse.json({ ok: true });
}
