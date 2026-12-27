"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  {
    tag: "Microsoft Azure training",
    title: "Learn Azure. Build real skills.",
    text: "Practical AZ-900 and AZ-104 preparation with guided labs for learners in Salem and Namakkal.",
    cta: "Explore courses",
    href: "/courses",
  },
  {
    tag: "14-week learning path",
    title: "From data center to cloud operations",
    text: "Move from infrastructure fundamentals to compute, networking, identity, cost and migration.",
    cta: "View roadmap",
    href: "/roadmap",
  },
  {
    tag: "Hands-on mentoring",
    title: "Learn with industry experience",
    text: "Training mentored by an expert with 20 years in cloud architecture and migration.",
    cta: "Meet ByteTheBasics",
    href: "/about",
  },
];

export default function HeroCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 5500);
    return () => window.clearInterval(timer);
  }, []);

  const slide = slides[active];

  return (
    <section className="training-carousel" aria-label="Featured training">
      <div className="carousel-grid">
        <div className="carousel-copy" key={active}>
          <span className="carousel-tag">{slide.tag}</span>
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
          <div className="hero-actions">
            <Link href={slide.href} className="btn btn-yellow">{slide.cta}</Link>
            <Link href="/contact" className="btn btn-outline">Apply now</Link>
          </div>
        </div>
        <div className="azure-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="azure-cloud">Azure</div>
          <div className="skill-node node-one">VM</div>
          <div className="skill-node node-two">Network</div>
          <div className="skill-node node-three">Storage</div>
          <div className="skill-node node-four">Identity</div>
        </div>
      </div>
      <div className="carousel-controls">
        {slides.map((item, index) => (
          <button
            key={item.title}
            className={index === active ? "active" : ""}
            aria-label={`Show slide ${index + 1}`}
            aria-current={index === active}
            onClick={() => setActive(index)}
          />
        ))}
      </div>
    </section>
  );
}
