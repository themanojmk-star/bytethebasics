import Link from "next/link";
import { ArrowRightIcon, MailFilledIcon, MapPinFilledIcon, PhoneFilledIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-wave-gold" aria-hidden="true" />
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <div className="footer-brand">
            ByteThe<span>Basics</span>
          </div>
          <p className="footer-tagline">Learn. Visualize. Implement. Excel.</p>
          <p className="footer-desc">
            Hands-on Microsoft Azure training focused on practical labs, architecture clarity, and job-ready cloud operations skills.
          </p>
          <Link href="/contact" className="footer-cta-pill">
            <span>Enroll for next batch</span>
            <ArrowRightIcon size={15} strokeWidth={2.4} />
          </Link>
        </div>

        <div className="footer-col">
          <h3>Explore</h3>
          <div className="footer-links">
            <Link href="/">Home</Link>
            <Link href="/about">About Us</Link>
            <Link href="/courses">Courses</Link>
            <Link href="/roadmap">Learning Roadmap</Link>
            <Link href="/careers">Career Paths</Link>
            <Link href="/contact">Contact Us</Link>
          </div>
        </div>

        <div className="footer-col">
          <h3>Training Programs</h3>
          <div className="footer-links">
            <Link href="/courses">Microsoft Azure Cloud</Link>
            <Link href="/courses?course=az900">AZ-900 Fundamentals</Link>
            <Link href="/courses?course=az104">AZ-104 Administrator</Link>
          </div>
        </div>

        <div className="footer-col">
          <h3>Get in Touch</h3>
          <div className="footer-contact-list">
            <a href="tel:+919611215099" className="footer-contact-item">
              <span className="footer-icon-badge"><PhoneFilledIcon size={15} /></span>
              <span>+91 96112 15099</span>
            </a>
            <a href="mailto:bytethebasics@gmail.com" className="footer-contact-item">
              <span className="footer-icon-badge"><MailFilledIcon size={15} /></span>
              <span>bytethebasics@gmail.com</span>
            </a>
            <div className="footer-contact-item">
              <span className="footer-icon-badge"><MapPinFilledIcon size={15} /></span>
              <span>Online &amp; offline · Salem &amp; Namakkal</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© 2026 ByteTheBasics. All rights reserved.</span>
        <span>Microsoft Azure Training · Salem, Tamil Nadu</span>
      </div>
    </footer>
  );
}
