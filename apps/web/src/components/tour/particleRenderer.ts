import { morphDuration, particleEdgeOpacity, particleInk, particleInks, sculptureContour, sculptureDensity, sculptureHeight, sculpturePoints, sculptureWidth, smooth } from "./sculpture";

// Pointer influence in CSS px, converted to sculpture units on resize.
const pointerRadius = 150;
const pointerPush = 32;
const engageTime = 38;
const releaseTime = 85;
const driftBands = 16;
const hold = 3550;
const shineStart = 1270;
const shineDuration = 740;
const turn = Math.PI * 2;
const streams = [
  { speed: 38, phase: .08 },
  { speed: 50, phase: .43 },
  { speed: 58, phase: .76 },
] as const;

function streamParticles(shapes: ReturnType<typeof sculpturePoints>[], mobile: boolean) {
  const perStream = mobile ? 18 : 24;
  // Borrow the dimmest points across the three shapes so animation does not
  // increase the draw budget or make holes in a legible outline.
  const pool = shapes[0].map((point, index) => ({
    index,
    opacity: Math.max(point.opacity, shapes[1][index].opacity, shapes[2][index].opacity),
  })).sort((a, b) => a.opacity - b.opacity);
  return pool.slice(0, perStream * streams.length).map(({ index }, slot) => {
    const rank = (slot % perStream) / (perStream - 1);
    const spread = (Math.sin(slot * 2.39996) * 3.5 + Math.cos(slot * 4.314) * 2.1) * (.7 + rank);
    return {
      index,
      stream: Math.floor(slot / perStream),
      tail: rank * 39,
      spread,
      size: 1.15 + (1 - rank) * (slot % 5 === 0 ? 1.6 : .9),
      alpha: .45 + (1 - rank) * .55,
    };
  });
}

function driftParameters(count: number) {
  const phases = new Float32Array(count * 2);
  const amplitudes = new Float32Array(count);
  const haloAmplitudes = new Float32Array(count);
  const bands = new Uint8Array(count);
  const scatter = new Float32Array(count);
  let seed = 7613;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let index = 0; index < count; index++) {
    const phase = random() * turn;
    phases[index * 2] = Math.cos(phase);
    phases[index * 2 + 1] = Math.sin(phase);
    amplitudes[index] = 2 + random() * 2;
    if (index % 4 === 0) haloAmplitudes[index] = 8 + random() * 10;
    bands[index] = Math.floor(random() * driftBands);
    if (index % 7 < 2) scatter[index] = 19 + random() * 25;
  }
  return { phases, amplitudes, haloAmplitudes, bands, scatter };
}

// Zero under the cursor, peaking near a sixth of the radius, easing to zero at
// the edge. The peak is 0.88 for these constants, so dividing by it makes
// pointerPush the true maximum displacement.
const pushProfile = (t: number) => smooth(t / 0.18) * (1 - smooth(t)) ** 1.5 / 0.88;

export function createParticleRenderer(canvas: HTMLCanvasElement, onDraw: () => void, onStep: (step: number) => void) {
  const context = canvas.getContext("2d");
  if (!context) return null;

  let stage = 0;
  let shownStep = 0;
  let cycles = 0;
  let settledAt = 0;
  let count = 0;
  let shapes: ReturnType<typeof sculpturePoints>[] = [];
  let particles = new Float32Array();
  let starts = new Float32Array();
  let opacities = new Float32Array();
  let startOpacities = new Float32Array();
  let haloWeights = new Float32Array();
  let startHaloWeights = new Float32Array();
  let offsets = new Float32Array();
  let drift = driftParameters(0);
  const contours = [0, 1, 2].map(sculptureContour);
  let flowing: ReturnType<typeof streamParticles> = [];
  let flowIndices = new Uint8Array();
  let flowStage = 0;
  let flowOpacity = 0;
  const coreWaves = new Float32Array(driftBands * 2);
  const haloWaves = new Float32Array(driftBands * 2);
  let colorGroups: number[][] = [];
  let frame = 0;
  let startTime = 0;
  let morphing = false;
  let visible = false;
  let reduced = true;
  let mobile = false;
  let pointer: { x: number; y: number } | null = null;
  let influence = 0;
  let maxPush = 0;
  let unitsPerPixel = 1;
  let hasDrawn = false;
  let previousTime = 0;
  let motionTime = 0;

  function displace(x: number, y: number, index: number, engage: number, release: number) {
    let pushX = 0;
    let pushY = 0;
    if (pointer) {
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const squared = dx * dx + dy * dy;
      if (squared < influence * influence) {
        const distance = Math.sqrt(squared);
        const push = maxPush * pushProfile(distance / influence) / Math.max(distance, 0.001);
        pushX = dx * push;
        pushY = dy * push;
      }
    }
    const yIndex = index + 1;
    const growing = Math.abs(pushX) + Math.abs(pushY) > Math.abs(offsets[index]) + Math.abs(offsets[yIndex]);
    const blend = growing ? engage : release;
    offsets[index] += (pushX - offsets[index]) * blend;
    offsets[yIndex] += (pushY - offsets[yIndex]) * blend;
    if (Math.abs(pushX - offsets[index]) + Math.abs(pushY - offsets[yIndex]) <= 0.07) {
      offsets[index] = pushX;
      offsets[yIndex] = pushY;
    }
  }

  function paintStreams(context: CanvasRenderingContext2D, delta: number, progress: number, engage: number, release: number) {
    const target = flowStage === stage ? smooth((progress - .38) / .62) : 0;
    flowOpacity += (target - flowOpacity) * (1 - Math.exp(-delta / 75));
    if (flowOpacity < .02) flowStage = stage;
    if (flowOpacity < .01) return;

    const { samples, length, count } = contours[flowStage];
    const elapsed = motionTime / 1000;
    const shineTime = (motionTime - settledAt - shineStart) / shineDuration;
    const passes = cycles % 2 === 0 && !morphing;
    const shine = passes && shineTime > 0 && shineTime < 1 ? Math.sin(shineTime * Math.PI) ** 1.4 : 0;
    const advance = cycles % 2 === 0 ? smooth(shineTime) * 115 : 0;
    context.fillStyle = "#8295FF";
    for (const mote of flowing) {
      const { phase, speed } = streams[mote.stream];
      const sparkling = mote.stream === 0;
      const distance = ((elapsed * speed - mote.tail + (sparkling ? advance : 0)) * unitsPerPixel + length * phase) % length;
      const position = (distance < 0 ? distance + length : distance) / length * count;
      const sample = Math.floor(position);
      const t = position - sample;
      const from = sample * 4;
      const to = (sample + 1) % count * 4;
      const drift = mote.spread * unitsPerPixel;
      const x = samples[from] + (samples[to] - samples[from]) * t + (samples[from + 2] * (1 - t) + samples[to + 2] * t) * drift;
      const y = samples[from + 1] + (samples[to + 1] - samples[from + 1]) * t + (samples[from + 3] * (1 - t) + samples[to + 3] * t) * drift;
      const offset = mote.index * 2;
      displace(x, y, offset, engage, release);
      const drawX = x + offsets[offset];
      const drawY = y + offsets[offset + 1];
      const size = mote.size * unitsPerPixel;
      const highlight = sparkling ? shine : 0;
      context.fillStyle = highlight > .25 ? "#DDE5FF" : "#8295FF";
      context.globalAlpha = flowOpacity * mote.alpha * (.42 + .58 * highlight) * particleEdgeOpacity(drawX, drawY);
      context.fillRect(drawX - size / 2, drawY - size / 2, size, size);
    }
  }

  function paint(time: number) {
    frame = 0;
    if (!visible || !count || !context) return;
    const delta = previousTime ? Math.min(time - previousTime, 50) : 0;
    previousTime = time;
    if (!reduced) motionTime += delta;
    if (!reduced && !morphing && motionTime - settledAt >= hold) {
      select((stage + 1) % contours.length);
      cycles++;
    }
    const engage = 1 - Math.exp(-delta / engageTime);
    const release = 1 - Math.exp(-delta / releaseTime);
    const progress = morphing ? Math.min(1, (motionTime - startTime) / morphDuration) : 1;
    const eased = progress * progress * (3 - 2 * progress);
    const arc = Math.sin(eased * Math.PI) * 0.09;
    if (morphing && progress >= .68 && shownStep !== stage) {
      shownStep = stage;
      onStep(stage);
    }
    const goal = shapes[stage];
    const driftScale = reduced ? 0 : smooth(motionTime / 350) * unitsPerPixel;
    if (!reduced) {
      // Rotate each seeded phase with shared wave periods rather than taking
      // sine and cosine for every particle on every frame.
      for (let band = 0; band < driftBands; band++) {
        const corePhase = motionTime * turn / (5000 + band * 4000 / (driftBands - 1));
        const haloPhase = motionTime * turn / (8000 + band * 6000 / (driftBands - 1));
        coreWaves[band * 2] = Math.cos(corePhase);
        coreWaves[band * 2 + 1] = Math.sin(corePhase);
        haloWaves[band * 2] = Math.cos(haloPhase);
        haloWaves[band * 2 + 1] = Math.sin(haloPhase);
      }
    }
    context.clearRect(0, 0, sculptureWidth, sculptureHeight);

    for (let inkIndex = 0; inkIndex < colorGroups.length; inkIndex++) {
      const group = colorGroups[inkIndex];
      const ink = particleInks[inkIndex];
      context.fillStyle = ink.fill;
      const size = ink.size * (mobile ? 1.48 : 1);
      for (const index of group) {
        const xIndex = index * 2;
        const yIndex = xIndex + 1;
        const target = goal[index];
        const fromX = starts[xIndex];
        const fromY = starts[yIndex];
        const spread = drift.scatter[index];
        const delay = spread ? drift.bands[index] * .009 : 0;
        const mix = spread && morphing ? smooth((progress - delay) / (1 - delay)) : eased;
        const burst = spread && morphing ? Math.sin(mix * Math.PI) * spread : 0;
        let x = fromX + (target.x - fromX) * mix - (target.y - fromY) * arc + drift.phases[xIndex] * burst;
        let y = fromY + (target.y - fromY) * mix + (target.x - fromX) * arc + drift.phases[yIndex] * burst;
        particles[xIndex] = x;
        particles[yIndex] = y;
        const opacity = startOpacities[index] + (target.opacity - startOpacities[index]) * eased;
        opacities[index] = opacity;

        const haloWeight = startHaloWeights[index] + (Number(target.halo) - startHaloWeights[index]) * eased;
        haloWeights[index] = haloWeight;
        if (!reduced && flowIndices[index]) continue;
        if (driftScale) {
          const band = drift.bands[index] * 2;
          const cosPhase = drift.phases[xIndex];
          const sinPhase = drift.phases[yIndex];
          const haloReach = drift.haloAmplitudes[index] * haloWeight * driftScale;
          const coreReach = drift.amplitudes[index] * driftScale * (1 - (haloReach ? haloWeight : 0));
          x += (coreWaves[band] * cosPhase - coreWaves[band + 1] * sinPhase) * coreReach;
          y += (coreWaves[band + 1] * cosPhase + coreWaves[band] * sinPhase) * coreReach * .72;
          if (haloReach) {
            x += (haloWaves[band] * cosPhase - haloWaves[band + 1] * sinPhase) * haloReach;
            y += (haloWaves[band + 1] * cosPhase + haloWaves[band] * sinPhase) * haloReach * .68;
          }
        }

        displace(x, y, xIndex, engage, release);
        const drawX = x + offsets[xIndex];
        const drawY = y + offsets[yIndex];
        const alpha = opacity * ink.opacity * particleEdgeOpacity(drawX, drawY);
        if (alpha > .01) {
          context.globalAlpha = alpha;
          context.fillRect(drawX, drawY, size, size);
        }
      }
    }
    if (!reduced) paintStreams(context, delta, progress, engage, release);
    context.globalAlpha = 1;

    if (!hasDrawn) {
      hasDrawn = true;
      onDraw();
    }
    if (morphing && progress === 1) {
      morphing = false;
      settledAt = motionTime;
    }
    if (!reduced) requestPaint();
  }

  function requestPaint() {
    if (visible && count && !frame) frame = requestAnimationFrame(paint);
  }

  function resize(width: number, height: number) {
    if (!width || !height) return;
    mobile = width < 460;
    const radius = Math.min(pointerRadius, width * 0.26);
    unitsPerPixel = sculptureWidth / width;
    influence = radius * unitsPerPixel;
    maxPush = pointerPush * (radius / pointerRadius) * unitsPerPixel;
    const nextCount = mobile ? sculptureDensity.mobile : sculptureDensity.desktop;
    if (count !== nextCount) {
      count = nextCount;
      shapes = [0, 1, 2].map((step) => sculpturePoints(step, count));
      starts = new Float32Array(count * 2);
      particles = new Float32Array(count * 2);
      startOpacities = new Float32Array(count);
      opacities = new Float32Array(count);
      startHaloWeights = new Float32Array(count);
      haloWeights = new Float32Array(count);
      offsets = new Float32Array(count * 2);
      drift = driftParameters(count);
      flowing = streamParticles(shapes, mobile);
      flowIndices = new Uint8Array(count);
      for (const mote of flowing) flowIndices[mote.index] = 1;
      colorGroups = particleInks.map(() => []);
      for (let index = 0; index < count; index++) {
        colorGroups[particleInk(index)].push(index);
        starts[index * 2] = shapes[stage][index].x;
        starts[index * 2 + 1] = shapes[stage][index].y;
        startOpacities[index] = shapes[stage][index].opacity;
        startHaloWeights[index] = Number(shapes[stage][index].halo);
      }
      particles.set(starts);
      opacities.set(startOpacities);
      haloWeights.set(startHaloWeights);
      morphing = false;
      settledAt = motionTime;
      if (shownStep !== stage) {
        shownStep = stage;
        onStep(stage);
      }
    }
    const scale = Math.min(window.devicePixelRatio || 1, mobile ? 1.75 : 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context?.setTransform(canvas.width / sculptureWidth, 0, 0, canvas.height / sculptureHeight, 0, 0);
    requestPaint();
  }

  function select(next: number) {
    stage = next;
    morphing = true;
    starts.set(particles);
    startOpacities.set(opacities);
    startHaloWeights.set(haloWeights);
    startTime = motionTime;
  }

  function setReduced(next: boolean) {
    if (next === reduced) return;
    reduced = next;
    previousTime = 0;
    settledAt = motionTime;
    if (reduced) {
      stage = shownStep = 0;
      onStep(stage);
      morphing = false;
      cycles = 0;
      flowOpacity = 0;
      flowStage = 0;
      pointer = null;
      offsets.fill(0);
    }
    requestPaint();
  }

  function setVisible(next: boolean) {
    if (visible === next) return;
    visible = next;
    previousTime = 0;
    if (next) requestPaint();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
      pointer = null;
    }
  }

  function move(event: PointerEvent) {
    if (!visible || reduced || event.pointerType !== "mouse") return;
    const bounds = canvas.getBoundingClientRect();
    pointer = {
      x: (event.clientX - bounds.left) / bounds.width * sculptureWidth,
      y: (event.clientY - bounds.top) / bounds.height * sculptureHeight,
    };
    requestPaint();
  }

  function leave() {
    pointer = null;
  }

  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);

  return {
    resize, setReduced, setVisible,
    destroy() {
      setVisible(false);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    },
  };
}
