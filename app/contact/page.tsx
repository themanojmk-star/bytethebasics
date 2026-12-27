"use client";

import Image from "next/image";
import { FormEvent } from "react";

export default function ContactPage() {
  function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = `Name: ${data.get("name")}\nPhone: ${data.get("phone")}\nEmail: ${data.get("email")}\nCourse: ${data.get("course")}\nMessage: ${data.get("message")}`;
    window.location.href = `https://wa.me/919611215099?text=${encodeURIComponent(message)}`;
  }

  return <>
    <section className="contact-hero">
      <div className="container contact-hero-grid">
        <div>
          <div className="eyebrow">Contact Us</div>
          <h1>Let&apos;s start your Azure journey.</h1>
          <p>Ask about the next batch, course format or enrollment process.</p>
        </div>
        <div className="contact-cloud">
          <Image
            src="/bytethebasics-contact-banner-transparent.png"
            alt="ByteTheBasics — Learn. Visualize. Implement. Excel."
            fill
            sizes="(max-width: 760px) 100vw, 40vw"
            priority
            style={{ objectFit: "contain" }}
          />
        </div>
      </div>
    </section>
    <section className="section contact-section">
      <div className="container contact-layout">
        <aside className="contact-box">
          <div className="contact-box-heading">
            <span className="eyebrow">Talk to us</span>
            <h2>Contact details</h2>
          </div>
          <div className="contact-detail">
            <span>01</span>
            <p><strong>Phone</strong><a href="tel:+919611215099">+91 96112 15099</a></p>
          </div>
          <div className="contact-detail">
            <span>02</span>
            <p><strong>Email</strong><a href="mailto:bytethebasics@gmail.com">bytethebasics@gmail.com</a></p>
          </div>
          <div className="contact-detail">
            <span>03</span>
            <p><strong>Training</strong><span>Online &amp; offline · Salem &amp; Namakkal</span></p>
          </div>
          <div className="contact-detail">
            <span>04</span>
            <p><strong>Salem location</strong><span>No: 17, Ramanujar Nagar, Erumapalayam, Near Seelanaickenpatti Bypass, Salem - 636015</span></p>
          </div>
        </aside>
        <form className="contact-form" onSubmit={submitEnquiry}>
          <h2>Enquiry form</h2>
          <div className="form-row">
            <input name="name" placeholder="Full name" aria-label="Full name" required />
            <input name="phone" placeholder="Phone number" aria-label="Phone number" required />
          </div>
          <input name="email" type="email" placeholder="Email address" aria-label="Email address" />
          <select name="course" aria-label="Course">
            <option>Microsoft Azure Cloud Computing</option>
            <option>AZ-900</option>
            <option>AZ-104</option>
          </select>
          <textarea name="message" placeholder="Tell us what you need" aria-label="Message"></textarea>
          <button className="btn btn-primary" type="submit">Send via WhatsApp</button>
        </form>
      </div>
    </section>
  </>;
}
