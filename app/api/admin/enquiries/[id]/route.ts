import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../../lib/admin-auth";
import {
  deleteEnquiry,
  EnquiryStatus,
  findEnquiryById,
  getEnquiryStats,
  updateEnquiry,
  VALID_ENQUIRY_STATUSES,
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

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ ok: false, error: "Invalid enquiry ID." }, { status: 400 });
  }

  const existing = findEnquiryById(id);
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Enquiry not found." }, { status: 404 });
  }

  if (session.role === "trainer" && existing.assigned_trainer_id !== session.id) {
    return NextResponse.json(
      { ok: false, error: "You can only update students assigned to you." },
      { status: 403 }
    );
  }

  let body: {
    status?: string;
    assignedTrainerId?: number | null;
    trainerNotes?: string | null;
    batchName?: string | null;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  const patch: {
    status?: EnquiryStatus;
    assignedTrainerId?: number | null;
    trainerNotes?: string | null;
    batchName?: string | null;
  } = {};

  if (body.status !== undefined) {
    const status = body.status.trim() as EnquiryStatus;
    if (!VALID_ENQUIRY_STATUSES.has(status)) {
      return NextResponse.json({ ok: false, error: "Invalid status value." }, { status: 400 });
    }
    patch.status = status;
  }

  if (body.assignedTrainerId !== undefined) {
    if (session.role !== "superadmin") {
      return NextResponse.json(
        { ok: false, error: "Only the Super Admin can assign trainers." },
        { status: 403 }
      );
    }
    if (body.assignedTrainerId !== null) {
      const tId = Number(body.assignedTrainerId);
      if (!Number.isInteger(tId) || tId <= 0) {
        return NextResponse.json({ ok: false, error: "Invalid trainer ID." }, { status: 400 });
      }
      patch.assignedTrainerId = tId;
    } else {
      patch.assignedTrainerId = null;
    }
  }

  if (body.trainerNotes !== undefined) {
    const notes = typeof body.trainerNotes === "string" ? body.trainerNotes.trim().slice(0, 1500) : "";
    patch.trainerNotes = notes || null;
  }

  if (body.batchName !== undefined) {
    const batch = typeof body.batchName === "string" ? body.batchName.trim().slice(0, 80) : "";
    patch.batchName = batch || null;
  }

  const updated = updateEnquiry(id, patch);
  if (!updated) {
    return NextResponse.json(
      { ok: false, error: "Could not update enquiry (invalid trainer or no changes)." },
      { status: 400 }
    );
  }

  const refreshed = findEnquiryById(id);
  const stats =
    session.role === "trainer" ? getEnquiryStats(session.id) : getEnquiryStats();

  return NextResponse.json({ ok: true, enquiry: refreshed, stats });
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
      { ok: false, error: "Only the Super Admin can delete enquiries." },
      { status: 403 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ ok: false, error: "Invalid enquiry ID." }, { status: 400 });
  }

  const deleted = deleteEnquiry(id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: "Enquiry not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, id, stats: getEnquiryStats() });
}
