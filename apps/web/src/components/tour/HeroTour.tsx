"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionPreference } from "@/components/motion/MotionPreference";
import { createParticleRenderer } from "./particleRenderer";
import { tourSteps } from "./sculpture";

export default function HeroTour({ still }: { still: ReactNode }) {
  const [selection, setSelection] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const { still: reduced } = useMotionPreference();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<typeof createParticleRenderer>>(null);
  const step = tourSteps[selection];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = createParticleRenderer(canvas, () => setDrawn(true), setSelection);
    rendererRef.current = renderer;
    const resize = new ResizeObserver(([entry]) => {
      renderer?.resize(entry.contentRect.width, entry.contentRect.height);
    });
    resize.observe(canvas);

    let intersects = false;
    function updateVisibility() {
      renderer?.setVisible(intersects && !document.hidden);
    }
    const intersection = new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting;
      updateVisibility();
    });
    intersection.observe(canvas);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      intersection.disconnect();
      resize.disconnect();
      renderer?.destroy();
      rendererRef.current = null;
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    rendererRef.current?.setReduced(reduced);
  }, [reduced]);

  return (
    <>
      <div className="hero-sculpture" role="img" aria-label={step.symbol} data-step={step.title}>
        {!drawn && still}
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
      <div className="hero-tour">
        <div key={step.title} className="tour-copy">
          <p className="tour-title">{step.title}</p>
          <p className="tour-caption">{step.caption}</p>
        </div>
      </div>
    </>
  );
}
