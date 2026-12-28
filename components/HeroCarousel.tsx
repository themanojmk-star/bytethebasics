"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRightIcon,
  AzureMarkIcon,
  CpuIcon,
  LayersIcon,
  NetworkIcon,
  ShieldLockIcon,
} from "./Icons";
import Scene3DStage from "./Scene3DStage";

const slides = [
  {
    tag: "Microsoft Azure training",
    titleBefore: "Learn ",
    titleHighlight: "Azure.",
    titleAfter: " Build real skills.",
    text: "Practical AZ-900 and AZ-104 preparation with guided labs for learners in Salem and Namakkal.",
    cta: "Explore courses",
    href: "/courses",
  },
  {
    tag: "14-week learning path",
    titleBefore: "From data center to ",
    titleHighlight: "cloud ops.",
    titleAfter: "",
    text: "Move from infrastructure fundamentals to compute, networking, identity, cost and migration.",
    cta: "View roadmap",
    href: "/roadmap",
  },
  {
    tag: "Hands-on mentoring",
    titleBefore: "Learn with ",
    titleHighlight: "20 years",
    titleAfter: " experience.",
    text: "Training mentored by a Microsoft Azure Solution Architect and Cloud Migration Strategist.",
    cta: "Meet ByteTheBasics",
    href: "/about",
  },
];

export default function HeroCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % slides.length),
      5500
    );
    return () => window.clearInterval(timer);
  }, []);

  const slide = slides[active];

  return (
    <section className="training-carousel" aria-label="Featured training">
      <div className="training-carousel-wave-red" aria-hidden="true" />
      <div className="training-carousel-wave-gold" aria-hidden="true" />

      <div className="carousel-grid">
        <div className="carousel-copy" key={active}>
          <span className="carousel-tag">{slide.tag}</span>
          <h1>
            {slide.titleBefore}
            <span>{slide.titleHighlight}</span>
            {slide.titleAfter}
          </h1>
          <p>{slide.text}</p>
          <div className="hero-actions">
            <Link href={slide.href} className="btn btn-yellow">
              <span>{slide.cta}</span>
              <ArrowRightIcon size={16} strokeWidth={2.4} />
            </Link>
            <Link href="/contact" className="btn btn-outline">
              Apply now
            </Link>
          </div>
        </div>

        <Scene3DStage variant="hero">
          <div className="gyro-ring gyro-ring-hero-a" />
          <div className="gyro-ring gyro-ring-hero-b" />
          <div className="gyro-sat sat-one"><span /></div>
          <div className="gyro-sat sat-two"><span /></div>

          <div className="orbit" />
          <div className="orbit orbit-two" />

          <div className="hero-cloud-card">
            <svg viewBox="0 0 220 140" className="cloud-bg cloud-depth-back" fill="none">
              <path
                d="M54 128h116c23.2 0 42-17.8 42-39.8 0-19.6-14.9-35.8-34.5-39.1C172.3 22.8 148.5 4 120 4 93.8 4 71.7 20.4 63.7 43.3 60.6 42.6 57.3 42.2 54 42.2 28.6 42.2 8 61.5 8 85.1S28.6 128 54 128Z"
                fill="rgba(255, 220, 226, 0.72)"
              />
            </svg>
            <svg viewBox="0 0 220 140" className="cloud-bg cloud-depth-front" fill="none">
              <path
                d="M54 128h116c23.2 0 42-17.8 42-39.8 0-19.6-14.9-35.8-34.5-39.1C172.3 22.8 148.5 4 120 4 93.8 4 71.7 20.4 63.7 43.3 60.6 42.6 57.3 42.2 54 42.2 28.6 42.2 8 61.5 8 85.1S28.6 128 54 128Z"
                fill="#FFFFFF"
              />
            </svg>
            <div className="hero-cloud-inner">
              <AzureMarkIcon size={80} />
            </div>
          </div>

          <div className="skill-node node-one">
            <CpuIcon size={16} strokeWidth={2.2} />
            <span>VM &amp; Compute</span>
          </div>
          <div className="skill-node node-two">
            <NetworkIcon size={16} strokeWidth={2.2} />
            <span>Network</span>
          </div>
          <div className="skill-node node-three">
            <LayersIcon size={16} strokeWidth={2.2} />
            <span>Storage</span>
          </div>
          <div className="skill-node node-four">
            <ShieldLockIcon size={16} strokeWidth={2.2} />
            <span>Identity</span>
          </div>
        </Scene3DStage>
      </div>

      <div className="carousel-controls">
        {slides.map((item, index) => (
          <button
            key={item.tag}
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
