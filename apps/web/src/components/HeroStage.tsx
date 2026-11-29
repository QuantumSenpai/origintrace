"use client";

import ParticleCanvas from "@/components/ParticleCanvas";

export default function HeroStage() {
  return (
    <div
      className="relative aspect-[16/11] overflow-hidden rounded-lg border border-line bg-inset"
      role="img"
      aria-label="Animated artwork: dots flowing from a source image frame into a fingerprint pattern"
    >
      <ParticleCanvas />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-5 pb-4">
        <span className="font-meta text-secondary/80">fig. 01</span>
        <span className="font-meta text-secondary/80">source image to fingerprint</span>
      </div>
    </div>
  );
}
