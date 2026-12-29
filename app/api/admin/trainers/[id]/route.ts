import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../../lib/admin-auth";
import {
  deleteTrainer,
  DuplicateUsernameError,
  getEnquiryStats,
  listTrainers,
  updateTrainerAccount,
} from "../../../../../lib/db";

function parseId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "superadmin") {
    return NextResponse.json(
      { ok: false, error: "Only the Super Admin can manage trainers." },
      { status: 403 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ ok: false, error: "Invalid trainer ID." }, { status: 400 });
  }

  let body: {
    displayName?: string;
    email?: string | null;
    phone?: string | null;
    specialization?: string | null;
    trainerCode?: string;
    isActive?: boolean;
    newPassword?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  if (body.displayName !== undefined) {
    const clean = body.displayName.trim();
    if (clean.length < 2 || clean.length > 80) {
      return NextResponse.json(
        { ok: false, error: "Trainer name must be between 2 and 80 characters." },
        { status: 400 }
      );
    }
  }

  if (body.email !== undefined && body.email !== null && body.email.trim() !== "") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid trainer email address." },
        { status: 400 }
      );
    }
  }

  if (body.trainerCode !== undefined) {
    const code = body.trainerCode.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,24}$/.test(code)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Trainer code must be 3–24 characters (letters, numbers, hyphen, or underscore).",
        },
        { status: 400 }
      );
    }
  }

  if (body.newPassword !== undefined && body.newPassword !== "") {
    if (body.newPassword.length < 6 || body.newPassword.length > 128) {
      return NextResponse.json(
        { ok: false, error: "New password must be between 6 and 128 characters." },
        { status: 400 }
      );
    }
  }

  try {
    const updated = updateTrainerAccount(id, {
      displayName: body.displayName,
      email: body.email,
      phone: body.phone,
      specialization: body.specialization,
      trainerCode: body.trainerCode,
      isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
      newPassword: body.newPassword,
    });

    if (!updated) {
      return NextResponse.json({ ok: false, error: "Trainer not found." }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      trainer: updated,
      trainers: listTrainers(),
      stats: getEnquiryStats(),
    });
  } catch (error) {
    if (error instanceof DuplicateUsernameError) {
      return NextResponse.json(
        { ok: false, error: "This trainer code is already used by another trainer." },
        { status: 409 }
      );
    }
    console.error("Update trainer failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not update trainer account." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "superadmin") {
    return NextResponse.json(
      { ok: false, error: "Only the Super Admin can remove trainers." },
      { status: 403 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ ok: false, error: "Invalid trainer ID." }, { status: 400 });
  }

  const deleted = deleteTrainer(id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: "Trainer not found." }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    id,
    trainers: listTrainers(),
    stats: getEnquiryStats(),
  });
}
