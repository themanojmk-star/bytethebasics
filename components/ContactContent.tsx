"use client";

import { useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import {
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

function resolveCourseLabel(param: string | null) {
  const key = param?.toLowerCase();
  if (key === "az900") return "AZ-900 · Azure Fundamentals";
  if (key === "az104") return "AZ-104 · Azure Administrator";
  return "Microsoft Azure Cloud Computing";
}

export default function ContactContent() {
  const searchParams = useSearchParams();
  const initialCourse = resolveCourseLabel(searchParams.get("course"));
  const [course, setCourse] = useState(initialCourse);
  const [copied, setCopied] = useState(false);

  function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const lines = [
      `Name: ${data.get("name") || ""}`,
      `Phone: ${data.get("phone") || ""}`,
      `Email: ${data.get("email") || ""}`,
      `Course: ${data.get("course") || ""}`,
      `Message: ${data.get("message") || ""}`,
    ];
    window.open(
      `https://wa.me/919611215099?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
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

          <form className="contact-form" onSubmit={submitEnquiry}>
            <div className="contact-form-header">
              <h2 className="title-accent">Enquiry form</h2>
              <p className="contact-form-note">
                Fill in your details and send your enquiry directly to our team on WhatsApp.
              </p>
            </div>

            <div className="form-row">
              <div className="input-field">
                <span className="input-field-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.42 0-8 2.24-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.76-3.58-5-8-5z" />
                  </svg>
                </span>
                <input name="name" placeholder="Full name" aria-label="Full name" required />
              </div>

              <div className="input-field">
                <span className="input-field-icon">
                  <PhoneFilledIcon size={18} />
                </span>
                <input name="phone" type="tel" placeholder="Phone number" aria-label="Phone number" required />
              </div>
            </div>

            <div className="input-field">
              <span className="input-field-icon">
                <MailIcon size={18} strokeWidth={2} />
              </span>
              <input name="email" type="email" placeholder="Email address" aria-label="Email address" />
            </div>

            <div className="input-field">
              <span className="input-field-icon">
                <MicrosoftIcon size={17} />
              </span>
              <select
                name="course"
                aria-label="Course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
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
                placeholder="Tell us what you need"
                aria-label="Tell us what you need"
              />
            </div>

            <button className="whatsapp-button" type="submit">
              <WhatsAppIcon size={21} />
              <span>Send via WhatsApp</span>
            </button>
          </form>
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
