"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";

export function HomeGsapIntro({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        "[data-gsap-intro]",
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.1, ease: "power3.out", clearProps: "all" },
      );
    }, element);

    return () => context.revert();
  }, []);

  return <div ref={root}>{children}</div>;
}
