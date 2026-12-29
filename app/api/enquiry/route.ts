import { NextResponse } from "next/server";
import {
  DuplicatePhoneError,
  findEnquiryByPhone,
  insertEnquiry,
  updateEnquiryWhatsAppStatus,
} from "../../../lib/db";

type EnquiryPayload = {
  name?: string;
  phone?: string;
  email?: string;
  course?: string;
  message?: string;
  btb_trap_field?: string; // honeypot
};

const ALLOWED_COURSES = new Set([
  "Microsoft Azure Cloud Computing",
  "AZ-900 · Azure Fundamentals",
  "AZ-104 · Azure Administrator",
]);

// Best-effort in-memory rate limit (single server instance)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 6;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT) {
    return true;
  }
  entry.count += 1;
  return false;
}

// Meta template body parameters reject newlines, tabs, and >4 consecutive spaces
function sanitizeParam(value: string, fallback = "Not provided", max = 300): string {
  const cleaned = value.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, max);
}

export async function POST(request: Request) {
  let body: EnquiryPayload;
  try {
    body = (await request.json()) as EnquiryPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Silently accept honeypot bot submissions
  if (body.btb_trap_field && body.btb_trap_field.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        error: "Too many enquiries sent recently. Please try again in a few minutes or chat on WhatsApp directly.",
      },
      { status: 429 }
    );
  }

  const name = (body.name ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const email = (body.email ?? "").trim();
  const rawCourse = (body.course ?? "").trim();
  const message = (body.message ?? "").trim();

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid full name." },
      { status: 400 }
    );
  }

  const phoneDigits = phone.replace(/\D/g, "");
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid phone number." },
      { status: 400 }
    );
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (message.length > 1000) {
    return NextResponse.json(
      { ok: false, error: "Message is too long (maximum 1000 characters)." },
      { status: 400 }
    );
  }

  const course = ALLOWED_COURSES.has(rawCourse)
    ? rawCourse
    : "Microsoft Azure Cloud Computing";

  // 1. Check if this mobile number was already used for an enquiry
  try {
    const existing = findEnquiryByPhone(phone);
    if (existing) {
      return NextResponse.json(
        {
          ok: false,
          code: "DUPLICATE_PHONE",
          error: `This mobile number is already used for an enquiry (#${existing.id}). Please use a different number or contact us directly on WhatsApp.`,
        },
        { status: 409 }
      );
    }
  } catch (dbError) {
    console.error("SQLite duplicate check failed:", dbError);
    return NextResponse.json(
      {
        ok: false,
        code: "DB_ERROR",
        error: "Could not verify your mobile number right now. Please try again.",
      },
      { status: 500 }
    );
  }

  // 2. Always persist enquiry to SQLite first so no lead is lost
  let enquiryId: number;
  try {
    enquiryId = insertEnquiry({
      name,
      phone,
      email: email || null,
      course,
      message: message || null,
      source: "website_contact",
    });
  } catch (dbError) {
    if (dbError instanceof DuplicatePhoneError) {
      return NextResponse.json(
        {
          ok: false,
          code: "DUPLICATE_PHONE",
          error:
            "This mobile number is already used for an enquiry. Please use a different number or contact us directly on WhatsApp.",
        },
        { status: 409 }
      );
    }
    console.error("SQLite insert failed:", dbError);
    return NextResponse.json(
      {
        ok: false,
        code: "DB_ERROR",
        error: "Could not save your enquiry right now. Please send it directly on WhatsApp.",
      },
      { status: 500 }
    );
  }

  // 2. Send automated WhatsApp alert if Meta Cloud API credentials are configured
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const adminNumber = (process.env.ADMIN_WHATSAPP_NUMBER ?? "919611215099").replace(/\D/g, "");
  const apiVersion = (process.env.WHATSAPP_API_VERSION ?? "v22.0").trim();
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
  const templateLang = (process.env.WHATSAPP_TEMPLATE_LANG ?? "en_US").trim();

  if (!accessToken || !phoneNumberId || !adminNumber) {
    updateEnquiryWhatsAppStatus(enquiryId, {
      whatsappStatus: "skipped",
      whatsappError: "Meta WhatsApp Cloud API credentials not configured.",
    });

    return NextResponse.json({
      ok: true,
      id: enquiryId,
      saved: true,
      whatsappStatus: "skipped",
    });
  }

  const endpoint = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

  const payload = templateName
    ? {
        messaging_product: "whatsapp",
        to: adminNumber,
        type: "template",
        template: {
          name: templateName,
          language: { code: templateLang },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: sanitizeParam(name, "Not provided", 100) },
                { type: "text", text: sanitizeParam(phone, "Not provided", 25) },
                { type: "text", text: sanitizeParam(email, "Not provided", 120) },
                { type: "text", text: sanitizeParam(course, "Microsoft Azure Cloud Computing", 100) },
                { type: "text", text: sanitizeParam(message, "No message provided", 400) },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: "whatsapp",
        to: adminNumber,
        type: "text",
        text: {
          preview_url: false,
          body: [
            `New ByteTheBasics Enquiry (#${enquiryId})`,
            `Name: ${name}`,
            `Phone: ${phone}`,
            `Email: ${email || "Not provided"}`,
            `Course: ${course}`,
            `Message: ${message || "No message provided"}`,
          ].join("\n"),
        },
      };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => null)) as
      | { error?: { message?: string; code?: number }; messages?: Array<{ id?: string }> }
      | null;

    if (!response.ok) {
      const errText = data?.error?.message || `Meta API HTTP ${response.status}`;
      console.error("Meta WhatsApp API error:", response.status, data);
      updateEnquiryWhatsAppStatus(enquiryId, {
        whatsappStatus: "failed",
        whatsappError: errText,
      });

      return NextResponse.json({
        ok: true,
        id: enquiryId,
        saved: true,
        whatsappStatus: "failed",
      });
    }

    const messageId = data?.messages?.[0]?.id ?? null;
    updateEnquiryWhatsAppStatus(enquiryId, {
      whatsappStatus: "sent",
      whatsappMessageId: messageId,
    });

    return NextResponse.json({
      ok: true,
      id: enquiryId,
      saved: true,
      whatsappStatus: "sent",
      messageId,
    });
  } catch (error) {
    const errText = error instanceof Error ? error.message : "Network error reaching Meta API.";
    console.error("WhatsApp enquiry request failed:", error);
    updateEnquiryWhatsAppStatus(enquiryId, {
      whatsappStatus: "failed",
      whatsappError: errText,
    });

    return NextResponse.json({
      ok: true,
      id: enquiryId,
      saved: true,
      whatsappStatus: "failed",
    });
  }
}
