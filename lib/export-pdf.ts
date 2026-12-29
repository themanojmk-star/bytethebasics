import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { AdminRole, EnquiryRecord } from "./db";

function toPdfSafe(value: string | null | undefined, fallback = "-"): string {
  const raw = (value ?? "").trim();
  if (!raw) return fallback;
  return raw
    .replace(/\u00b7/g, "-")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF\r\n]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatPdfDate(raw: string): string {
  const normalized = raw.includes("T") ? raw : `${raw.replace(" ", "T")}Z`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return toPdfSafe(raw);
  return toPdfSafe(
    parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}

const STATUS_DISPLAY: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  enrolled: "Enrolled",
  closed: "Closed",
};

export type PdfExportOptions = {
  role: AdminRole;
  generatedBy: string;
  filterSummary?: string;
};

export function buildEnquiriesPdf(rows: EnquiryRecord[], options: PdfExportOptions): jsPDF {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const generatedAt = toPdfSafe(
    new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  // Maroon brand header banner
  doc.setFillColor(158, 23, 50); // --maroon #9e1732
  doc.rect(0, 0, pageWidth, 24, "F");

  // Gold accent strip under header
  doc.setFillColor(253, 203, 5); // --yellow #fdcb05
  doc.rect(0, 24, pageWidth, 2, "F");

  // Header text
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  const title =
    options.role === "trainer"
      ? "ByteTheBasics - Assigned Students Report"
      : "ByteTheBasics - Student Enquiries Report";
  doc.text(title, 12, 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(255, 244, 214);
  doc.text(
    `Generated: ${generatedAt}   |   By: ${toPdfSafe(options.generatedBy)}   |   Total Records: ${rows.length}`,
    12,
    18.5
  );

  let startY = 32;
  if (options.filterSummary) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.8);
    doc.setTextColor(118, 103, 106); // --muted
    doc.text(`Filters: ${toPdfSafe(options.filterSummary)}`, 12, 31);
    startY = 35;
  }

  if (rows.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(40, 19, 24);
    doc.text("No enquiries matched the selected filters.", 12, startY + 8);
  } else {
    const head =
      options.role === "trainer"
        ? [["ID", "Student Name", "Phone", "Email", "Course", "Batch", "Status", "Notes", "Submitted"]]
        : [["ID", "Student Name", "Phone", "Email", "Course", "Assigned Trainer", "Status", "Message", "Submitted"]];

    const body = rows.map((row) =>
      options.role === "trainer"
        ? [
            `#${row.id}`,
            toPdfSafe(row.name),
            toPdfSafe(row.phone),
            toPdfSafe(row.email),
            toPdfSafe(row.course),
            toPdfSafe(row.batch_name),
            STATUS_DISPLAY[row.status] || row.status,
            toPdfSafe(row.trainer_notes || row.message),
            formatPdfDate(row.created_at),
          ]
        : [
            `#${row.id}`,
            toPdfSafe(row.name),
            toPdfSafe(row.phone),
            toPdfSafe(row.email),
            toPdfSafe(row.course),
            row.assigned_trainer_name
              ? `${toPdfSafe(row.assigned_trainer_name)} (${toPdfSafe(row.assigned_trainer_code)})`
              : "Unassigned",
            STATUS_DISPLAY[row.status] || row.status,
            toPdfSafe(row.message),
            formatPdfDate(row.created_at),
          ]
    );

    autoTable(doc, {
      startY,
      head,
      body,
      margin: { left: 10, right: 10, bottom: 14 },
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 8.5,
        cellPadding: 2.6,
        textColor: [40, 19, 24],
        lineColor: [234, 223, 220],
        lineWidth: 0.25,
        valign: "middle",
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [112, 14, 36], // --maroon-dark
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8.5,
      },
      alternateRowStyles: {
        fillColor: [255, 250, 240], // --cream
      },
      columnStyles: {
        0: { cellWidth: 12, halign: "center", fontStyle: "bold" },
        1: { cellWidth: 32 },
        2: { cellWidth: 25 },
        3: { cellWidth: 38 },
        4: { cellWidth: 42 },
        5: { cellWidth: 34 },
        6: { cellWidth: 20, halign: "center" },
        7: { cellWidth: 44 },
        8: { cellWidth: 30 },
      },
      didDrawPage: (hookData) => {
        const totalPages = doc.getNumberOfPages();
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(118, 103, 106);
        doc.text(
          "ByteTheBasics | Microsoft Azure Training | Salem & Namakkal",
          10,
          pageHeight - 6
        );
        doc.text(
          `Page ${hookData.pageNumber} of ${totalPages}`,
          pageWidth - 10,
          pageHeight - 6,
          { align: "right" }
        );
      },
    });
  }

  return doc;
}

export function generateEnquiriesPdfBuffer(
  rows: EnquiryRecord[],
  options: PdfExportOptions
): ArrayBuffer {
  return buildEnquiriesPdf(rows, options).output("arraybuffer");
}

export function downloadEnquiriesPdf(
  rows: EnquiryRecord[],
  options: PdfExportOptions
): string {
  const dateTag = new Date().toISOString().slice(0, 10);
  const prefix = options.role === "trainer" ? "btb-my-students" : "btb-enquiries";
  const filename = `${prefix}-${dateTag}.pdf`;
  buildEnquiriesPdf(rows, options).save(filename);
  return filename;
}
