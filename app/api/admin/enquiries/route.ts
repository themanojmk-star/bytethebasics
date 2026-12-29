import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../lib/admin-auth";
import { getEnquiryStats, listEnquiries } from "../../../../lib/db";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const search = url.searchParams.get("search") ?? undefined;
  const status = url.searchParams.get("status") ?? undefined;
  const course = url.searchParams.get("course") ?? undefined;
  const trainerParam = url.searchParams.get("trainer");

  // Trainers can ONLY ever view enquiries assigned to them
  if (session.role === "trainer") {
    const enquiries = listEnquiries({
      search,
      status,
      course,
      assignedTrainerId: session.id,
      limit: 500,
    });
    const stats = getEnquiryStats(session.id);
    return NextResponse.json({ ok: true, enquiries, stats });
  }

  let assignedTrainerId: number | "unassigned" | undefined;
  if (trainerParam === "unassigned") {
    assignedTrainerId = "unassigned";
  } else if (trainerParam && trainerParam !== "all") {
    const parsed = Number(trainerParam);
    if (Number.isInteger(parsed) && parsed > 0) {
      assignedTrainerId = parsed;
    }
  }

  const enquiries = listEnquiries({
    search,
    status,
    course,
    assignedTrainerId,
    limit: 500,
  });
  const stats = getEnquiryStats();

  return NextResponse.json({ ok: true, enquiries, stats });
}
