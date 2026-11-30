"use client";

import { Code2, Crop, FileImage, Laptop, Minimize2, Ruler, Scaling, SplitSquareHorizontal, TvMinimal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/components/motion/MotionPreference";

const items = [
  [FileImage, "Original files"],
  [SplitSquareHorizontal, "Side-by-side review"],
  [Crop, "Crop"],
  [Scaling, "Resize"],
  [Minimize2, "Compress"],
  [Ruler, "File dimensions"],
  [TvMinimal, "Thumbnail framing"],
  [Code2, "Code sample"],
  [Laptop, "Local processing"],
] as const;

const itemsMobile = [
  [FileImage, "Original files"],
  [SplitSquareHorizontal, "Side-by-side"],
  [Crop, "Crop"],
  [Scaling, "Resize"],
  [Minimize2, "Compress"],
  [Ruler, "Dimensions"],
  [TvMinimal, "Thumbnail"],
  [Code2, "Code sample"],
  [Laptop, "Local"],
] as const;

export default function CapabilityStrip() {
  const { still } = useMotionPreference();
  const strip = useRef<HTMLDivElement>(null);
  const firstTrack = useRef<HTMLUListElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 740);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const region = strip.current;
    const track = firstTrack.current;
    if (still || !region || !track) return;

    function measure() {
      if (!region || !track) return;
      region.style.setProperty("--strip-duration", `${track.getBoundingClientRect().width / 30}s`);
      region.dataset.measured = "true";
    }

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    const observer = new IntersectionObserver(([entry]) => {
      region.dataset.visible = String(entry.isIntersecting);
    });
    observer.observe(region);

    return () => {
      resize.disconnect();
      observer.disconnect();
      delete region.dataset.measured;
      delete region.dataset.visible;
    };
  }, [still]);

  return (
    <div ref={strip} className="capability-strip" role="region" aria-label="Comparison capabilities" tabIndex={0}>
      <div className="strip-track">
        {[false, true].map((duplicate) => (
          <ul
            key={String(duplicate)}
            ref={duplicate ? undefined : firstTrack}
            className="strip-run"
            aria-hidden={duplicate || undefined}
          >
            {(isMobile ? itemsMobile : items).map(([Icon, label]) => (
              <li key={label}><Icon size={21} strokeWidth={1.65} aria-hidden="true" />{label}</li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
