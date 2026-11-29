"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { gsap, initSmoothScroll } from "@/lib/motion";

export default function MotionProvider({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return undefined;

    const destroyScroll = initSmoothScroll();

    const context = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      targets.forEach((target) => {
        gsap.from(target, {
          opacity: 0,
          y: 24,
          duration: 0.44,
          ease: "power2.out",
          scrollTrigger: {
            trigger: target,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, rootRef);

    return () => {
      context.revert();
      destroyScroll();
    };
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="contents">
      {children}
    </div>
  );
}
