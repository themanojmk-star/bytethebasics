import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">ByteTheBasics</div>
          <p>Learn. Visualize. Implement. Excel.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <Link href="/about">About Us</Link>
          <Link href="/courses">Courses</Link>
          <Link href="/roadmap">Learning Roadmap</Link>
          <Link href="/careers">Career Paths</Link>
        </div>
        <div>
          <h3>Contact</h3>
          <a href="tel:+919611215099">+91 96112 15099</a>
          <a href="mailto:bytethebasics@gmail.com">bytethebasics@gmail.com</a>
          <p>Online & offline · Salem & Namakkal</p>
        </div>
      </div>
      <div className="container footer-bottom">© 2026 ByteTheBasics. All rights reserved.</div>
    </footer>
  );
}
