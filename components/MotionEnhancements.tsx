"use client";

import { useEffect } from "react";

export default function MotionEnhancements() {
  useEffect(() => {
    const progress = document.querySelector<HTMLElement>(".scroll-progress");
    const header = document.querySelector<HTMLElement>(".site-header");

    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
      if (progress) progress.style.transform = `scaleX(${amount})`;
      header?.classList.toggle("is-scrolled", window.scrollY > 12);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <div className="hero-scroll-cue" aria-hidden="true"><span>↓</span></div>
    </>
  );
}
