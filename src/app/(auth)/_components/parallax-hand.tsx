"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const MAX_SHIFT = 12; // px (Figma → Documentation → Login background)

/** The hand with the brush moves a little after the mouse. No movement with reduced motion. */
export function ParallaxHand() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    let frame = 0;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5) * 2 * MAX_SHIFT;
        const y = (e.clientY / window.innerHeight - 0.5) * 2 * MAX_SHIFT;
        if (ref.current) ref.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute -bottom-3 -right-[206px] hidden h-[520px] w-[648px] transition-transform duration-300 ease-out md:block">
      <Image src="/images/login-hand.png" alt="" fill sizes="648px" className="object-contain" priority />
    </div>
  );
}
