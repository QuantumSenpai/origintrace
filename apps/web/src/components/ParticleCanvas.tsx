"use client";

import { useEffect, useRef } from "react";
import { particleColors } from "@/lib/theme";

const MAX_PARTICLES = 640;
const DPR_CAP = 2;
const RESTORE = 0.045;
const FRICTION = 0.9;
const INTRO_MS = 900;
const ALPHA_BUCKETS = [0.28, 0.4, 0.52];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pattern = {
  restX: Float32Array;
  restY: Float32Array;
  size: Float32Array;
  bucket: Uint8Array;
  count: number;
};

function bucketFor(alpha: number) {
  if (alpha >= ALPHA_BUCKETS[2]) return 2;
  if (alpha >= ALPHA_BUCKETS[1]) return 1;
  return 0;
}

function buildPattern(width: number, height: number): Pattern {
  const random = mulberry32(20260412);
  const xs: number[] = [];
  const ys: number[] = [];
  const alphas: number[] = [];

  const addDot = (x: number, y: number, alpha: number) => {
    if (x < 4 || x > width - 4 || y < 4 || y > height - 4) return;
    xs.push(x);
    ys.push(y);
    alphas.push(alpha);
  };

  const fx = width * 0.08;
  const fy = height * 0.3;
  const fw = width * 0.17;
  const fh = height * 0.4;
  for (let x = fx; x <= fx + fw; x += 9) {
    addDot(x, fy, 0.28);
    addDot(x, fy + fh, 0.28);
  }
  for (let y = fy; y <= fy + fh; y += 9) {
    addDot(fx, y, 0.28);
    addDot(fx + fw, y, 0.28);
  }

  const startX = fx + fw + 6;
  const endX = width * 0.6;
  const endY = height * 0.52;
  for (let lane = 0; lane < 3; lane++) {
    const fromY = fy + fh * (0.18 + lane * 0.32);
    const toY = endY + (lane - 1) * 12;
    const c1x = startX + (endX - startX) * 0.38;
    const c1y = fromY;
    const c2x = startX + (endX - startX) * 0.68;
    const c2y = toY;
    for (let t = 0; t <= 1.001; t += 1 / 22) {
      const u = 1 - t;
      const x =
        u * u * u * startX + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * endX;
      const y =
        u * u * u * fromY + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * toY;
      addDot(x + (random() - 0.5) * 2.4, y + (random() - 0.5) * 2.4, 0.4);
    }
  }

  const cx = width * 0.71;
  const cy = height * 0.52;
  const outer = Math.min(width * 0.25, height * 0.36);
  let ring = 0;
  for (let r = 10; r < outer; r += 9 + random() * 3) {
    const steps = Math.max(14, Math.floor((Math.PI * 2 * r) / 7));
    const bright = ring % 3 === 0 ? 0.52 : 0.38;
    for (let k = 0; k < steps; k++) {
      const a = (k / steps) * Math.PI * 2 + ring * 0.13;
      const wobble = Math.sin(a * 3 + r * 0.05) * 3.5 + Math.sin(a * 8 - r * 0.11) * 2;
      const rr = r + wobble;
      addDot(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92, bright);
    }
    ring++;
  }

  let count = xs.length;
  if (count > MAX_PARTICLES) {
    const stride = Math.ceil(count / MAX_PARTICLES);
    const fx2: number[] = [];
    const fy2: number[] = [];
    const fa2: number[] = [];
    for (let i = 0; i < count; i += stride) {
      fx2.push(xs[i]);
      fy2.push(ys[i]);
      fa2.push(alphas[i]);
    }
    count = fx2.length;
    xs.length = 0;
    ys.length = 0;
    alphas.length = 0;
    xs.push(...fx2);
    ys.push(...fy2);
    alphas.push(...fa2);
  }

  const size = new Float32Array(count);
  const bucket = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    size[i] = 0.9 + random() * 0.7;
    bucket[i] = bucketFor(alphas[i]);
  }

  return {
    restX: new Float32Array(xs),
    restY: new Float32Array(ys),
    size,
    bucket,
    count,
  };
}

export default function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let pattern: Pattern | null = null;
    let curX = new Float32Array(0);
    let curY = new Float32Array(0);
    let velX = new Float32Array(0);
    let velY = new Float32Array(0);
    let near = new Uint8Array(0);
    let visibleCount = 0;
    let introStart = 0;
    let inView = false;
    let running = false;
    let frameId = 0;
    const pointer = { x: 0, y: 0, active: false, radius: 110 };

    const paint = () => {
      if (!pattern) return;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = `rgb(${particleColors.base})`;
      for (let b = 0; b < ALPHA_BUCKETS.length; b++) {
        ctx.globalAlpha = ALPHA_BUCKETS[b];
        ctx.beginPath();
        for (let i = 0; i < visibleCount; i++) {
          if (near[i] || pattern.bucket[i] !== b) continue;
          const x = curX[i];
          const y = curY[i];
          const r = pattern.size[i];
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = `rgb(${particleColors.accent})`;
      ctx.beginPath();
      for (let i = 0; i < visibleCount; i++) {
        if (!near[i]) continue;
        const x = curX[i];
        const y = curY[i];
        const r = pattern.size[i];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    const step = () => {
      if (!pattern) return;
      near.fill(0);
      const vis = Math.min(visibleCount, pattern.count);
      const radiusSq = pointer.radius * pointer.radius;
      for (let i = 0; i < vis; i++) {
        let x = curX[i];
        let y = curY[i];
        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < radiusSq) {
            const d = Math.max(Math.sqrt(d2), 0.001);
            const force = (1 - d / pointer.radius) * (1 - d / pointer.radius) * 1.6;
            velX[i] += (dx / d) * force;
            velY[i] += (dy / d) * force;
            near[i] = 1;
          }
        }
        velX[i] += (pattern.restX[i] - x) * RESTORE;
        velY[i] += (pattern.restY[i] - y) * RESTORE;
        velX[i] *= FRICTION;
        velY[i] *= FRICTION;
        x += velX[i];
        y += velY[i];
        curX[i] = x;
        curY[i] = y;
      }
      paint();
    };

    const loop = (now: number) => {
      if (!pattern) return;
      if (introStart === 0) introStart = now;
      const progress = Math.min(1, (now - introStart) / INTRO_MS);
      visibleCount = Math.floor(progress * pattern.count);
      step();
      frameId = requestAnimationFrame(loop);
    };

    const drawStatic = () => {
      if (!pattern) return;
      visibleCount = pattern.count;
      near.fill(0);
      curX.set(pattern.restX);
      curY.set(pattern.restY);
      paint();
    };

    const syncRunning = () => {
      const shouldRun = inView && !document.hidden && !reduced.matches && pattern !== null;
      if (shouldRun && !running) {
        running = true;
        frameId = requestAnimationFrame(loop);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(frameId);
      }
    };

    const resizeCanvas = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(DPR_CAP, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pointer.radius = Math.min(110, width * 0.24);
      pattern = buildPattern(width, height);
      curX = new Float32Array(pattern.count);
      curY = new Float32Array(pattern.count);
      velX = new Float32Array(pattern.count);
      velY = new Float32Array(pattern.count);
      near = new Uint8Array(pattern.count);
      if (reduced.matches) drawStatic();
      else syncRunning();
    };

    resizeCanvas();

    let resizeQueued = false;
    const observer = new ResizeObserver(() => {
      if (resizeQueued) return;
      resizeQueued = true;
      requestAnimationFrame(() => {
        resizeQueued = false;
        resizeCanvas();
      });
    });
    observer.observe(parent);

    const intersection = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        syncRunning();
      },
      { threshold: 0 },
    );
    intersection.observe(canvas);

    const onVisibility = () => syncRunning();
    document.addEventListener("visibilitychange", onVisibility);

    const onReducedChange = () => {
      if (reduced.matches) {
        running = false;
        cancelAnimationFrame(frameId);
        drawStatic();
      } else {
        introStart = 0;
        visibleCount = 0;
        syncRunning();
      }
    };
    reduced.addEventListener("change", onReducedChange);

    const toLocal = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    parent.addEventListener("pointermove", toLocal);
    parent.addEventListener("pointerdown", toLocal);
    parent.addEventListener("pointerleave", onPointerLeave);

    return () => {
      running = false;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onReducedChange);
      parent.removeEventListener("pointermove", toLocal);
      parent.removeEventListener("pointerdown", toLocal);
      parent.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
