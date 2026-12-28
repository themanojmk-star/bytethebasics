"use client";

import React, { useEffect, useRef } from "react";

type Scene3DStageProps = {
  children: React.ReactNode;
  variant?: "banner" | "hero";
};

export default function Scene3DStage({ children, variant = "banner" }: Scene3DStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const host = el.closest("section") ?? el;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const animate = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      el.style.setProperty("--tilt-x", `${currentX.toFixed(2)}deg`);
      el.style.setProperty("--tilt-y", `${currentY.toFixed(2)}deg`);
      if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(animate);
    };

    const onMove = (e: Event) => {
      const pe = e as PointerEvent;
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = (pe.clientX - rect.left) / rect.width - 0.5;
      const ny = (pe.clientY - rect.top) / rect.height - 0.5;
      targetY = nx * 22;
      targetX = -ny * 16;
      schedule();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className={variant === "hero" ? "scene3d-wrap scene3d-hero" : "scene3d-wrap scene3d-banner"}
      aria-hidden="true"
    >
      <div className="scene3d-world">{children}</div>
    </div>
  );
}
