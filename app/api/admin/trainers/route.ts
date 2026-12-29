import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../lib/admin-auth";
import {
  createTrainer,
  DuplicateUsernameError,
  getEnquiryStats,
  listTrainers,
} from "../../../../lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "superadmin") {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ ok: true, trainers: listTrainers() });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "superadmin") {
    return NextResponse.json(
      { ok: false, error: "Only the Super Admin can add trainers." },
      { status: 403 }
    );
  }

  let body: {
    displayName?: string;
    email?: string;
    phone?: string;
    specialization?: string;
    trainerCode?: string;
    password?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  const displayName = (body.displayName ?? "").trim();
  const email = (body.email ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const specialization = (body.specialization ?? "").trim();
  const trainerCode = (body.trainerCode ?? "").trim().toUpperCase();
  const password = body.password ?? "";

  if (displayName.length < 2 || displayName.length > 80) {
    return NextResponse.json(
      { ok: false, error: "Please enter the trainer's full name (2–80 characters)." },
      { status: 400 }
    );
  }

  if (trainerCode && !/^[A-Z0-9_-]{3,24}$/.test(trainerCode)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Trainer code must be 3–24 characters (letters, numbers, hyphen, or underscore).",
      },
      { status: 400 }
    );
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid trainer email address." },
      { status: 400 }
    );
  }

  if (password.length < 6 || password.length > 128) {
    return NextResponse.json(
      { ok: false, error: "Password must be between 6 and 128 characters." },
      { status: 400 }
    );
  }

  try {
    const trainer = createTrainer({
      displayName,
      email: email || null,
      phone: phone || null,
      specialization: specialization || null,
      trainerCode: trainerCode || null,
      password,
    });
    return NextResponse.json(
      {
        ok: true,
        trainer,
        trainers: listTrainers(),
        stats: getEnquiryStats(),
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof DuplicateUsernameError) {
      return NextResponse.json(
        { ok: false, error: "This trainer code is already in use. Choose another or leave blank to auto-generate." },
        { status: 409 }
      );
    }
    console.error("Create trainer failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not create trainer account." },
      { status: 500 }
    );
  }
}
