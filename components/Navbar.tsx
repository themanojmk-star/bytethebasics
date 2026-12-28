"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRightIcon, ChevronDownIcon } from "./Icons";
import Logo from "./Logo";

const courseLinks = [
  { label: "Microsoft Azure Cloud Computing", sub: "14-week complete track", href: "/courses" },
  { label: "AZ-900 · Azure Fundamentals", sub: "Cloud concepts & governance", href: "/courses?course=az900" },
  { label: "AZ-104 · Azure Administrator", sub: "Identity, compute & ops", href: "/courses?course=az104" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Logo />

        <button
          className={open ? "menu-toggle is-open" : "menu-toggle"}
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={open ? "main-nav open" : "main-nav"} aria-label="Main navigation">
          <Link
            href="/"
            className={isActive("/") ? "nav-link active" : "nav-link"}
            onClick={() => setOpen(false)}
          >
            Home
          </Link>
          <Link
            href="/about"
            className={isActive("/about") ? "nav-link active" : "nav-link"}
            onClick={() => setOpen(false)}
          >
            About Us
          </Link>
          <div className="nav-dropdown">
            <Link
              href="/courses"
              className={isActive("/courses") ? "nav-link nav-dropdown-trigger active" : "nav-link nav-dropdown-trigger"}
              onClick={() => setOpen(false)}
            >
              <span>Courses</span>
              <ChevronDownIcon size={15} strokeWidth={2.5} />
            </Link>
            <div className="dropdown-menu">
              {courseLinks.map((item) => (
                <Link key={item.label} href={item.href} onClick={() => setOpen(false)}>
                  <strong>{item.label}</strong>
                  <small>{item.sub}</small>
                </Link>
              ))}
            </div>
          </div>
          <Link
            href="/roadmap"
            className={isActive("/roadmap") ? "nav-link active" : "nav-link"}
            onClick={() => setOpen(false)}
          >
            Learning Roadmap
          </Link>
          <Link
            href="/careers"
            className={isActive("/careers") ? "nav-link active" : "nav-link"}
            onClick={() => setOpen(false)}
          >
            Career Paths
          </Link>
          <Link
            href="/contact"
            className={isActive("/contact") ? "nav-link active" : "nav-link"}
            onClick={() => setOpen(false)}
          >
            Contact Us
          </Link>
          <Link href="/contact" className="nav-cta" onClick={() => setOpen(false)}>
            <span>Apply Now</span>
            <ArrowRightIcon size={16} strokeWidth={2.4} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
