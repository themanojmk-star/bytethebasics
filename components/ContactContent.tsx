"use client";

import { useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CopyIcon,
  ExternalLinkIcon,
  GlobeIcon,
  MailFilledIcon,
  MailIcon,
  MapPinFilledIcon,
  MapPinTargetIcon,
  MessageBubbleIcon,
  MicrosoftIcon,
  PhoneFilledIcon,
  UsersIcon,
  WhatsAppIcon,
} from "./Icons";

const ADDRESS =
  "No. 17, Ramanujar Nagar, Erumapalayam, Near Seelanaickenpatti Bypass, Salem - 636015";

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;
const ADMIN_PHONE = "919611215099";

type FormValues = {
  name: string;
  phone: string;
  email: string;
  course: string;
  message: string;
  btb_trap_field: string; // honeypot
};

function resolveCourseLabel(param: string | null) {
  const key = param?.toLowerCase();
  if (key === "az900") return "AZ-900 · Azure Fundamentals";
  if (key === "az104") return "AZ-104 · Azure Administrator";
  return "Microsoft Azure Cloud Computing";
}

function buildWhatsAppUrl(values: Pick<FormValues, "name" | "phone" | "email" | "course" | "message">) {
  const lines = [
    `Name: ${values.name || ""}`,
    `Phone: ${values.phone || ""}`,
    `Email: ${values.email || ""}`,
    `Course: ${values.course || ""}`,
    `Message: ${values.message || ""}`,
  ];
  return `https://wa.me/${ADMIN_PHONE}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export default function ContactContent() {
  const searchParams = useSearchParams();
  const initialCourse = resolveCourseLabel(searchParams.get("course"));

  const [values, setValues] = useState<FormValues>({
    name: "",
    phone: "",
    email: "",
    course: initialCourse,
    message: "",
    btb_trap_field: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [savedId, setSavedId] = useState<number | null>(null);
  const [whatsappStatus, setWhatsappStatus] = useState<"sent" | "skipped" | "failed" | null>(null);
  const [copied, setCopied] = useState(false);

  const directWhatsAppUrl = buildWhatsAppUrl(values);

  function updateField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  }

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            id?: number;
            whatsappStatus?: "sent" | "skipped" | "failed";
            error?: string;
          }
        | null;

      if (!response.ok || !data?.ok) {
        setStatus("error");
        setErrorMessage(
          data?.error ||
            "Could not send your enquiry automatically. Please use the direct WhatsApp link below."
        );
        return;
      }

      setSavedId(data.id ?? null);
      setWhatsappStatus(data.whatsappStatus ?? null);
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMessage(
        "Network error while submitting. Please check your connection or send via WhatsApp directly."
      );
    }
  }

  function resetForm() {
    setValues({
      name: "",
      phone: "",
      email: "",
      course: initialCourse,
      message: "",
      btb_trap_field: "",
    });
    setStatus("idle");
    setErrorMessage("");
    setSavedId(null);
    setWhatsappStatus(null);
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(ADDRESS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="contact-section">
      <div className="container">
        <div className="contact-layout">
          <aside className="contact-box corner-wave">
            <div className="contact-box-heading">
              <h2>Contact details</h2>
            </div>

            <div className="contact-detail-list">
              <div className="contact-detail">
                <span className="contact-icon" aria-hidden="true">
                  <PhoneFilledIcon size={21} />
                </span>
                <div className="contact-detail-body">
                  <span className="contact-detail-label">Phone</span>
                  <a href="tel:+919611215099" className="contact-detail-value">
                    +91 96112 15099
                  </a>
                </div>
              </div>

              <div className="contact-detail">
                <span className="contact-icon" aria-hidden="true">
                  <MailFilledIcon size={21} />
                </span>
                <div className="contact-detail-body">
                  <span className="contact-detail-label">Email</span>
                  <a href="mailto:bytethebasics@gmail.com" className="contact-detail-value">
                    bytethebasics@gmail.com
                  </a>
                </div>
              </div>

              <div className="contact-detail">
                <span className="contact-icon" aria-hidden="true">
                  <MapPinFilledIcon size={21} />
                </span>
                <div className="contact-detail-body">
                  <span className="contact-detail-label">Training</span>
                  <span className="contact-detail-value">
                    Online &amp; offline · Salem &amp; Namakkal
                  </span>
                </div>
              </div>

              <div className="contact-detail">
                <span className="contact-icon" aria-hidden="true">
                  <MapPinTargetIcon size={22} strokeWidth={2.1} />
                </span>
                <div className="contact-detail-body">
                  <span className="contact-detail-label">Salem Location</span>
                  <span className="contact-detail-text">{ADDRESS}</span>
                  <div className="contact-detail-actions">
                    <a
                      href={MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mini-link-pill"
                    >
                      <ExternalLinkIcon size={12} strokeWidth={2.4} />
                      <span>Open in Maps</span>
                    </a>
                    <button type="button" onClick={copyAddress} className="mini-link-pill">
                      {copied ? (
                        <>
                          <CheckIcon size={12} strokeWidth={2.6} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <CopyIcon size={12} strokeWidth={2.2} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {status === "success" ? (
            <div className="contact-form enquiry-success-card" role="status" aria-live="polite">
              <span className="enquiry-success-badge" aria-hidden="true">
                <CheckIcon size={30} strokeWidth={2.8} />
              </span>
              <h2>
                {whatsappStatus === "sent"
                  ? "Enquiry sent successfully!"
                  : "Enquiry saved successfully!"}
              </h2>
              <p className="enquiry-success-text">
                Thank you, <strong>{values.name}</strong>! Your enquiry
                {savedId ? ` (#${savedId})` : ""} for <strong>{values.course}</strong> has been
                saved
                {whatsappStatus === "sent"
                  ? " and sent to our team on WhatsApp"
                  : ""}
                . We will reach out to <strong>{values.phone}</strong> shortly.
              </p>
              <div className="enquiry-success-actions">
                <button type="button" onClick={resetForm} className="btn btn-primary">
                  <span>Send another enquiry</span>
                  <ArrowRightIcon size={15} strokeWidth={2.4} />
                </button>
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-dark"
                >
                  <WhatsAppIcon size={17} />
                  <span>
                    {whatsappStatus === "sent"
                      ? "Open WhatsApp chat"
                      : "Send on WhatsApp too"}
                  </span>
                </a>
              </div>
            </div>
          ) : (
            <form className="contact-form" onSubmit={submitEnquiry}>
              <div className="contact-form-header">
                <h2 className="title-accent">Enquiry form</h2>
                <p className="contact-form-note">
                  Submit your details and our team receives your enquiry instantly on WhatsApp.
                </p>
              </div>

              {/* Hidden honeypot anti-spam field */}
              <input
                type="text"
                name="btb_trap_field"
                value={values.btb_trap_field}
                onChange={(e) => updateField("btb_trap_field", e.target.value)}
                tabIndex={-1}
                autoComplete="new-password"
                data-lpignore="true"
                data-form-type="other"
                aria-hidden="true"
                className="hp-field"
              />

              <div className="form-row">
                <div className="input-field">
                  <span className="input-field-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.42 0-8 2.24-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.76-3.58-5-8-5z" />
                    </svg>
                  </span>
                  <input
                    name="name"
                    value={values.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Full name"
                    aria-label="Full name"
                    required
                  />
                </div>

                <div className="input-field">
                  <span className="input-field-icon">
                    <PhoneFilledIcon size={18} />
                  </span>
                  <input
                    name="phone"
                    type="tel"
                    value={values.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="Phone number"
                    aria-label="Phone number"
                    required
                  />
                </div>
              </div>

              <div className="input-field">
                <span className="input-field-icon">
                  <MailIcon size={18} strokeWidth={2} />
                </span>
                <input
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="Email address"
                  aria-label="Email address"
                />
              </div>

              <div className="input-field">
                <span className="input-field-icon">
                  <MicrosoftIcon size={17} />
                </span>
                <select
                  name="course"
                  aria-label="Course"
                  value={values.course}
                  onChange={(e) => updateField("course", e.target.value)}
                >
                  <option value="Microsoft Azure Cloud Computing">Microsoft Azure Cloud Computing</option>
                  <option value="AZ-900 · Azure Fundamentals">AZ-900 · Azure Fundamentals</option>
                  <option value="AZ-104 · Azure Administrator">AZ-104 · Azure Administrator</option>
                </select>
                <span className="select-chevron">
                  <ChevronDownIcon size={18} strokeWidth={2.3} />
                </span>
              </div>

              <div className="input-field">
                <span className="input-field-icon top">
                  <MessageBubbleIcon size={18} strokeWidth={2} />
                </span>
                <textarea
                  name="message"
                  value={values.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  placeholder="Tell us what you need"
                  aria-label="Tell us what you need"
                />
              </div>

              {status === "error" ? (
                <div className="enquiry-error-box" role="alert">
                  <p>{errorMessage}</p>
                  <a
                    href={directWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="enquiry-error-link"
                  >
                    <WhatsAppIcon size={15} />
                    <span>Send this enquiry directly on WhatsApp</span>
                    <ArrowRightIcon size={13} strokeWidth={2.5} />
                  </a>
                </div>
              ) : null}

              <button
                className="whatsapp-button"
                type="submit"
                disabled={status === "submitting"}
              >
                {status === "submitting" ? (
                  <>
                    <span className="btn-spinner" aria-hidden="true" />
                    <span>Sending enquiry...</span>
                  </>
                ) : (
                  <>
                    <WhatsAppIcon size={21} />
                    <span>Send via WhatsApp</span>
                  </>
                )}
              </button>

              <p className="direct-wa-hint">
                Prefer chatting immediately?{" "}
                <a href={directWhatsAppUrl} target="_blank" rel="noopener noreferrer">
                  Open WhatsApp directly →
                </a>
              </p>
            </form>
          )}
        </div>

        <div className="contact-highlights">
          <div className="highlight-card">
            <span className="rose-icon">
              <ClockIcon size={21} strokeWidth={2.1} />
            </span>
            <div>
              <h3>Quick Response</h3>
              <p>Get batch timings, fee structure and syllabus details directly on WhatsApp.</p>
            </div>
          </div>

          <div className="highlight-card">
            <span className="rose-icon">
              <GlobeIcon size={21} strokeWidth={2.1} />
            </span>
            <div>
              <h3>Online &amp; Offline</h3>
              <p>Attend live interactive sessions online or join classroom labs in Salem &amp; Namakkal.</p>
            </div>
          </div>

          <div className="highlight-card">
            <span className="rose-icon">
              <UsersIcon size={21} strokeWidth={2.1} />
            </span>
            <div>
              <h3>Free Guidance Call</h3>
              <p>Unsure between AZ-900 and AZ-104? Ask our trainer which track suits your background.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
