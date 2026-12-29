import { NextResponse } from "next/server";
import { getAdminSession } from "../../../../../lib/admin-auth";
import { listEnquiries } from "../../../../../lib/db";
import { generateEnquiriesPdfBuffer } from "../../../../../lib/export-pdf";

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

  let assignedTrainerId: number | "unassigned" | undefined;
  if (session.role === "trainer") {
    assignedTrainerId = session.id;
  } else if (trainerParam === "unassigned") {
    assignedTrainerId = "unassigned";
  } else if (trainerParam && trainerParam !== "all") {
    const parsed = Number(trainerParam);
    if (Number.isInteger(parsed) && parsed > 0) {
      assignedTrainerId = parsed;
    }
  }

  const rows = listEnquiries({ search, status, course, assignedTrainerId, limit: 1000 });

  const filterParts: string[] = [];
  if (search?.trim()) filterParts.push(`Search: "${search.trim()}"`);
  if (status && status !== "all") filterParts.push(`Status: ${status}`);
  if (course && course !== "all") filterParts.push(`Course: ${course}`);
  if (session.role === "superadmin" && trainerParam && trainerParam !== "all") {
    filterParts.push(
      trainerParam === "unassigned" ? "Trainer: Unassigned" : `Trainer ID: #${trainerParam}`
    );
  }

  const pdfBuffer = generateEnquiriesPdfBuffer(rows, {
    role: session.role,
    generatedBy:
      session.role === "trainer"
        ? `${session.displayName || session.user} (${session.trainerCode || session.user})`
        : session.user,
    filterSummary: filterParts.length > 0 ? filterParts.join(" | ") : undefined,
  });

  const dateTag = new Date().toISOString().slice(0, 10);
  const prefix = session.role === "trainer" ? "btb-my-students" : "btb-enquiries";

  return new Response(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${prefix}-${dateTag}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
