"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ChevronDownIcon } from "./Icons";

const TILT_SELECTOR =
  ".course-card, .future-card, .career-role-card, .approach-card, .benefit-item, .road-stage, .trainer-panel, .why-card, .highlight-card";

export default function MotionEnhancements() {
  const pathname = usePathname();

  useEffect(() => {
    const progress = document.querySelector<HTMLElement>(".scroll-progress");
    const cue = document.querySelector<HTMLElement>(".hero-scroll-cue");

    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
      if (progress) progress.style.transform = `scaleX(${amount})`;
      if (window.scrollY > 12) {
        document.documentElement.setAttribute("data-scrolled", "true");
      } else {
        document.documentElement.removeAttribute("data-scrolled");
      }
      if (cue) {
        cue.style.opacity = amount > 0.85 || scrollable < 160 ? "0" : "1";
        cue.style.transform = amount > 0.85 || scrollable < 160 ? "translateY(10px)" : "translateY(0)";
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const cleanups: Array<() => void> = [];
    const cards = Array.from(document.querySelectorAll<HTMLElement>(TILT_SELECTOR));

    cards.forEach((card) => {
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const rect = card.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 7.5;
        const ry = (px - 0.5) * 9;
        card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      };

      const onLeave = () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      };

      card.addEventListener("pointermove", onMove, { passive: true });
      card.addEventListener("pointerleave", onLeave, { passive: true });
      cleanups.push(() => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
        card.style.removeProperty("--gx");
        card.style.removeProperty("--gy");
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <div className="hero-scroll-cue" aria-hidden="true">
        <ChevronDownIcon size={16} strokeWidth={2.5} />
      </div>
    </>
  );
}
