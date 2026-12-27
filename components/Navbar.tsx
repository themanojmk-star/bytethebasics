"use client";

import Link from "next/link";
import { useState } from "react";
import Logo from "./Logo";

const courses = [
  ["Microsoft Azure Cloud Computing", "/courses"],
  ["AZ-900", "/courses?course=az900"],
  ["AZ-104", "/courses?course=az104"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="utility-strip">
        <div className="utility-inner">
          <div className="utility-links">
            <Link href="/roadmap">Learning Roadmap</Link>
            <Link href="/careers">Career Paths</Link>
            <Link href="/contact">Locate Us</Link>
          </div>
          <div className="utility-actions">
            <a href="tel:+919611215099">+91 96112 15099</a>
            <a href="mailto:bytethebasics@gmail.com">bytethebasics@gmail.com</a>
          </div>
        </div>
      </div>
      <header className="site-header">
        <div className="nav-wrap">
          <Logo />
          <button className="menu-toggle" aria-expanded={open} aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
            <span />
            <span />
            <span />
          </button>
          <nav className={open ? "main-nav open" : "main-nav"} aria-label="Main navigation">
            <Link href="/" onClick={() => setOpen(false)}>Home</Link>
            <Link href="/about" onClick={() => setOpen(false)}>About Us</Link>
            <div className="nav-dropdown">
              <Link href="/courses" onClick={() => setOpen(false)}>Courses <small>⌄</small></Link>
              <div className="dropdown-menu">
                {courses.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
              </div>
            </div>
            <Link href="/roadmap" onClick={() => setOpen(false)}>Learning Roadmap</Link>
            <Link href="/careers" onClick={() => setOpen(false)}>Career Paths</Link>
            <Link href="/contact" onClick={() => setOpen(false)}>Contact Us</Link>
            <Link href="/contact" className="nav-cta" onClick={() => setOpen(false)}>Apply Now</Link>
          </nav>
        </div>
      </header>
    </>
  );
}
