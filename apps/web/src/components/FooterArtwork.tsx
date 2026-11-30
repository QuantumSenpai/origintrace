"use client";

import { useEffect, useRef } from "react";
import { useMotionPreference } from "@/components/motion/MotionPreference";
import { footerHandsData, type HandSprite } from "./footerHandsData";
import styles from "./Footer.module.css";

interface DecodedSprite {
  width: number;
  height: number;
  mask: Uint8Array;
  lum: Uint8Array;
}

interface Cell {
  x: number;
  y: number;
  size: number;
  ink: number;
  lum: number;
  u: number;
  glyph: number;
  isSquare: boolean;
  phase: number;
}

// Restrained cool slate-to-ice inks matching OriginTrace's near-black surface,
// plus cool blue, violet, and pale white for the local pointer spectral ripple.
const baseInks = ["#1d2438", "#27314c", "#344163", "#495a87", "#6779a8", "#90a0c8", "#c2cde8"] as const;
const spectralInks = ["#4a68ff", "#6f86ff", "#937eff", "#b39eff", "#d4dfff", "#eef3ff"] as const;
const glyphs = "01+·:;=()[]/\\";

let cachedSprites: readonly [DecodedSprite, DecodedSprite] | null = null;

function decodeSprite(sprite: HandSprite): DecodedSprite {
  const total = sprite.width * sprite.height;
  const mask = new Uint8Array(total);
  const lum = new Uint8Array(total);
  const raw = atob(sprite.rleBase64);
  let out = 0;
  for (let i = 0; i + 1 < raw.length && out < total; i += 2) {
    const a = raw.charCodeAt(i);
    const b = raw.charCodeAt(i + 1);
    if (a === 0) {
      out += b;
    } else {
      mask[out] = a;
      lum[out] = b;
      out++;
    }
  }
  return { width: sprite.width, height: sprite.height, mask, lum };
}

function getSprites(): readonly [DecodedSprite, DecodedSprite] {
  if (!cachedSprites) {
    cachedSprites = [decodeSprite(footerHandsData[0]), decodeSprite(footerHandsData[1])];
  }
  return cachedSprites;
}

function sampleSprite(sprite: DecodedSprite, sx: number, sy: number) {
  const x0 = Math.max(0, Math.min(sprite.width - 1, Math.floor(sx)));
  const y0 = Math.max(0, Math.min(sprite.height - 1, Math.floor(sy)));
  const x1 = Math.min(sprite.width - 1, x0 + 1);
  const y1 = Math.min(sprite.height - 1, y0 + 1);
  const tx = sx - x0;
  const ty = sy - y0;

  const i00 = y0 * sprite.width + x0;
  const i10 = y0 * sprite.width + x1;
  const i01 = y1 * sprite.width + x0;
  const i11 = y1 * sprite.width + x1;

  const w00 = (1 - tx) * (1 - ty);
  const w10 = tx * (1 - ty);
  const w01 = (1 - tx) * ty;
  const w11 = tx * ty;

  const mask = (sprite.mask[i00] * w00 + sprite.mask[i10] * w10 + sprite.mask[i01] * w01 + sprite.mask[i11] * w11) / 255;
  const lum = (sprite.lum[i00] * w00 + sprite.lum[i10] * w10 + sprite.lum[i01] * w01 + sprite.lum[i11] * w11) / 255;
  return { mask, lum };
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function hash2(x: number, y: number, seed: number) {
  let n = Math.imul(x + 37, 374761393) + Math.imul(y + 91, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makeField(width: number, height: number) {
  const sprites = getSprites();
  const narrow = width < 620;
  const stepX = narrow ? Math.max(3.15, width * 0.0085) : Math.max(4.6, Math.min(5.7, width * 0.0039));
  const stepY = stepX * 1.14;
  const squareSize = Math.max(1.6, stepX * 0.48);
  const fontSize = Math.max(4.4, stepY * 1.06);
  const revealReserve = narrow ? 16 : 20;
  const topPad = 4;
  const usableH = Math.max(120, height - topPad - revealReserve);
  const cells: Cell[] = [];

  const placements = sprites.map((sprite, index) => {
    if (!narrow) {
      const maxW = Math.min(width * 0.455, 740);
      const maxH = usableH * 0.96;
      const scale = Math.min(maxW / sprite.width, maxH / sprite.height);
      const drawW = sprite.width * scale;
      const drawH = sprite.height * scale;
      const x = index === 0 ? 0 : width - drawW;
      const y = topPad + (usableH - drawH) * (index === 0 ? 0.08 : 0.88);
      return { sprite, index, scale, x, y, drawW, drawH };
    }
    const maxW = width * 0.67;
    const maxH = usableH * 0.5;
    const scale = Math.min(maxW / sprite.width, maxH / sprite.height);
    const drawW = sprite.width * scale;
    const drawH = sprite.height * scale;
    const x = index === 0 ? 0 : width - drawW;
    const y = index === 0 ? topPad : topPad + usableH - drawH;
    return { sprite, index, scale, x, y, drawW, drawH };
  });

  for (const { sprite, index, scale, x: boxX, y: boxY, drawW, drawH } of placements) {
    const startCol = Math.max(0, Math.floor(boxX / stepX));
    const endCol = Math.min(Math.ceil(width / stepX), Math.ceil((boxX + drawW) / stepX));
    const startRow = Math.max(0, Math.floor(boxY / stepY));
    const endRow = Math.min(Math.ceil(height / stepY), Math.ceil((boxY + drawH) / stepY));

    for (let row = startRow; row <= endRow; row++) {
      const py = row * stepY;
      const sy = (py - boxY) / scale;
      if (sy < 0 || sy >= sprite.height - 0.5) continue;

      for (let col = startCol; col <= endCol; col++) {
        const px = col * stepX;
        const sx = (px - boxX) / scale;
        if (sx < 0 || sx >= sprite.width - 0.5) continue;

        const { mask, lum } = sampleSprite(sprite, sx, sy);
        if (mask < 0.44) continue;

        // Direction from wrist (u=0 at outer screen edge) toward fingertips (u=1).
        const u = index === 0 ? sx / sprite.width : 1 - sx / sprite.width;
        const wristFade = smoothstep(0.02, 0.34, u);
        const edgeFade = smoothstep(0.42, 0.88, mask);
        const perimeter = wristFade * edgeFade;

        const r1 = hash2(col, row, index * 17 + 3);
        const r2 = hash2(col, row, index * 31 + 11);
        const r3 = hash2(col, row, index * 53 + 23);

        if (perimeter < 0.94 && r1 > perimeter * 1.04) continue;

        // Let deep creases recede while keeping lit knuckles and fingertips crisp.
        const lumCurve = Math.pow(Math.max(0, Math.min(1, lum)), 1.15);
        const density = (0.14 + 0.86 * lumCurve) * (0.45 + 0.55 * wristFade);
        if (r2 > density + 0.04) continue;

        const tipFocus = smoothstep(0.55, 0.92, u) * lumCurve;
        const shaded = Math.min(1, lumCurve * (0.46 + 0.54 * perimeter) + tipFocus * 0.08);
        const ink = Math.max(0, Math.min(baseInks.length - 1, Math.round(shaded * (baseInks.length - 1) + (r1 - 0.5) * 0.7)));
        const isSquare = r3 > 0.92 && shaded > 0.32;
        const glyph = Math.floor(r1 * 97 + r2 * 41 + col * 3 + row * 7) % glyphs.length;
        const phase = (col * 0.19 + row * 0.11 + r3 * 1.4) % (Math.PI * 2);

        cells.push({
          x: px,
          y: py,
          size: squareSize,
          ink,
          lum: lumCurve,
          u,
          glyph,
          isSquare,
          phase,
        });
      }
    }
  }

  return { cells, fontSize, travel: revealReserve };
}

export default function FooterArtwork() {
  const artwork = useRef<HTMLCanvasElement>(null);
  const { still } = useMotionPreference();

  useEffect(() => {
    const canvas = artwork.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let field: ReturnType<typeof makeField> | undefined;
    let frame = 0;
    let visible = false;
    let previous = 0;
    let elapsed = 0;
    let strength = 0;
    let active = false;
    let targetX = 0;
    let targetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let revealProgress = 0;
    let revealInitialized = false;

    // Preallocated color-bucket lists to batch fillText and fillRect without per-frame GC churn.
    const baseGlyphBuckets: number[][] = baseInks.map(() => []);
    const baseSquareBuckets: number[][] = baseInks.map(() => []);
    const spectralGlyphBuckets: number[][] = spectralInks.map(() => []);
    const spectralSquareBuckets: number[][] = spectralInks.map(() => []);
    let glyphChars = new Uint8Array(0);
    let cellAlphas = new Float32Array(0);
    let cellDys = new Float32Array(0);

    const getTargetReveal = () => {
      if (still) return 1;
      const vh = window.innerHeight || document.documentElement.clientHeight || 1;
      const docH = document.documentElement.scrollHeight;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(0, docH - vh);
      if (maxScroll <= 0 || scrollY >= maxScroll - 2) return 1;

      const rect = canvas.getBoundingClientRect();
      const artworkTopDoc = rect.top + scrollY;
      const enterScrollY = artworkTopDoc - vh * 0.94;
      const desiredSpan = vh / 3;
      const endScrollY = Math.min(maxScroll - 2, enterScrollY + desiredSpan);
      const span = Math.max(1, endScrollY - enterScrollY);
      return Math.max(0, Math.min(1, (scrollY - enterScrollY) / span));
    };

    const paint = (time: number) => {
      frame = 0;
      if (!visible || document.hidden || !width || !height) return;
      if (!field) {
        const ratio = Math.min(devicePixelRatio || 1, 1.75);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        field = makeField(width, height);
        glyphChars = new Uint8Array(field.cells.length);
        cellAlphas = new Float32Array(field.cells.length);
        cellDys = new Float32Array(field.cells.length);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      }

      const targetReveal = getTargetReveal();
      const interval = time - previous;
      const inReveal = !still && (revealProgress < 0.999 || Math.abs(targetReveal - revealProgress) > 0.002);
      if (!still && previous && interval < (active || strength > 0.02 || inReveal ? 12 : 24)) {
        frame = requestAnimationFrame(paint);
        return;
      }

      const delta = previous ? Math.min(64, interval) : 16;
      previous = time;
      if (!still) elapsed += delta;

      if (!revealInitialized) {
        revealProgress = targetReveal;
        revealInitialized = true;
      } else if (still) {
        revealProgress = 1;
      } else {
        const diff = targetReveal - revealProgress;
        if (Math.abs(diff) < 0.001) revealProgress = targetReveal;
        else revealProgress += diff * (1 - Math.exp(-delta / 75));
      }

      const revealing = !still && revealProgress < 0.999;

      const follow = 1 - Math.exp(-delta / 95);
      pointerX += (targetX - pointerX) * follow;
      pointerY += (targetY - pointerY) * follow;
      strength += ((active ? 1 : 0) - strength) * (1 - Math.exp(-delta / (active ? 180 : 410)));

      for (const b of baseGlyphBuckets) b.length = 0;
      for (const b of baseSquareBuckets) b.length = 0;
      for (const b of spectralGlyphBuckets) b.length = 0;
      for (const b of spectralSquareBuckets) b.length = 0;

      const { cells, fontSize, travel } = field;
      const radius = Math.max(44, Math.min(102, width * 0.085));
      const radiusSq = radius * radius;
      const checkPointer = !still && strength > 0.008;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        if (revealing) {
          const cellStart = cell.u * 0.36;
          const localT = Math.max(0, Math.min(1, (revealProgress - cellStart) / 0.64));
          if (localT <= 0.005) continue;
          const inv = 1 - localT;
          cellAlphas[i] = Math.max(0.0625, Math.round((1 - Math.pow(inv, 2.2)) * 16) / 16);
          cellDys[i] = inv * inv * inv * travel;
        }

        let glyphIdx = cell.glyph;

        if (checkPointer) {
          const dx = cell.x - pointerX;
          const dy = cell.y - pointerY;
          const sq = dx * dx + dy * dy;
          if (sq < radiusSq) {
            const distNorm = Math.sqrt(sq) / radius;
            const ripple = 0.5 + 0.5 * Math.sin(distNorm * 14 - elapsed * 0.0068);
            const signal = strength * Math.pow(1 - distNorm, 1.2) * ripple;
            if (signal > 0.10) {
              const sBucket = Math.min(spectralInks.length - 1, Math.floor(signal * spectralInks.length));
              if (signal > 0.30) {
                glyphIdx = (glyphIdx + Math.floor(elapsed * 0.012 + distNorm * 4)) % glyphs.length;
              }
              glyphChars[i] = glyphIdx;
              if (cell.isSquare) spectralSquareBuckets[sBucket].push(i);
              else spectralGlyphBuckets[sBucket].push(i);
              continue;
            }
          }
        }

        let ink = cell.ink;
        if (!still) {
          // Coherent narrow band traveling from wrist (u=0) toward fingertips (u=1).
          const bandPhase = cell.u * 2.1 - elapsed * 0.00024 + cell.phase * 0.04;
          const frac = bandPhase - Math.floor(bandPhase);
          const band = Math.pow(Math.sin(frac * Math.PI), 7);
          const shadowDamp = 0.25 + 0.75 * cell.lum;
          const crest = band * shadowDamp;

          // Subtle knuckle/fingertip shimmer in lit areas, slower drift in shadows.
          const shimmer = 0.5 + 0.5 * Math.sin(cell.phase * 1.7 + elapsed * (0.0006 + cell.lum * 0.0009));
          const tipLift = cell.lum > 0.62 && cell.u > 0.45 && shimmer > 0.86 ? 1 : 0;

          if (crest > 0.36) {
            ink = Math.min(baseInks.length - 1, ink + (crest > 0.68 ? 2 : 1));
            glyphIdx = (glyphIdx + Math.floor(elapsed * 0.0055 + cell.u * 5)) % glyphs.length;
          } else if (tipLift) {
            ink = Math.min(baseInks.length - 1, ink + 1);
          }
        }

        glyphChars[i] = glyphIdx;
        if (cell.isSquare) baseSquareBuckets[ink].push(i);
        else baseGlyphBuckets[ink].push(i);
      }

      context.clearRect(0, 0, width, height);
      context.font = `500 ${fontSize.toFixed(2)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      context.textBaseline = "middle";
      context.textAlign = "center";

      const drawBuckets = (palette: readonly string[], sqBuckets: number[][], glBuckets: number[][]) => {
        let currentAlpha = 1;
        for (let b = 0; b < palette.length; b++) {
          const sqList = sqBuckets[b];
          const glList = glBuckets[b];
          if (!sqList.length && !glList.length) continue;
          context.fillStyle = palette[b];
          for (let k = 0; k < sqList.length; k++) {
            const idx = sqList[k];
            const c = cells[idx];
            if (revealing) {
              const a = cellAlphas[idx];
              if (a !== currentAlpha) {
                currentAlpha = a;
                context.globalAlpha = a;
              }
            }
            const y = revealing ? c.y + cellDys[idx] : c.y;
            context.fillRect(c.x - c.size * 0.5, y - c.size * 0.5, c.size, c.size);
          }
          for (let k = 0; k < glList.length; k++) {
            const idx = glList[k];
            const c = cells[idx];
            if (revealing) {
              const a = cellAlphas[idx];
              if (a !== currentAlpha) {
                currentAlpha = a;
                context.globalAlpha = a;
              }
            }
            const y = revealing ? c.y + cellDys[idx] : c.y;
            context.fillText(glyphs[glyphChars[idx]], c.x, y);
          }
        }
        if (currentAlpha !== 1) context.globalAlpha = 1;
      };

      drawBuckets(baseInks, baseSquareBuckets, baseGlyphBuckets);
      drawBuckets(spectralInks, spectralSquareBuckets, spectralGlyphBuckets);

      if (!still) frame = requestAnimationFrame(paint);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      active = false;
      strength = 0;
      if (!visible && !still) revealProgress = getTargetReveal();
    };
    const schedule = () => {
      if (visible && !document.hidden && !frame) frame = requestAnimationFrame(paint);
    };
    const syncVisibility = () => {
      if (visible && !document.hidden) schedule();
      else stop();
    };
    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      field = undefined;
      schedule();
    });
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        syncVisibility();
      },
      { rootMargin: "60px 0px 60px 0px" },
    );

    const move = (event: PointerEvent) => {
      if (still || event.pointerType === "touch") return;
      const bounds = canvas.getBoundingClientRect();
      targetX = event.clientX - bounds.left;
      targetY = event.clientY - bounds.top;
      if (!active && strength < 0.02) {
        pointerX = targetX;
        pointerY = targetY;
      }
      active = true;
    };
    const leave = () => {
      active = false;
    };

    resize.observe(canvas);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", syncVisibility);
    canvas.addEventListener("pointermove", move, { passive: true });
    canvas.addEventListener("pointerleave", leave);
    return () => {
      stop();
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, [still]);

  return (
    <canvas
      ref={artwork}
      className={styles.artwork}
      data-footer-artwork
      role="img"
      aria-label="Two hands reaching inward, formed from small monospace characters and cells"
    />
  );
}
