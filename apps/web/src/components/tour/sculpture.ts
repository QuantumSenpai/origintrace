type Vertex = readonly [number, number];
type Trace = { vertices: readonly Vertex[]; weight: number; spread: number };

const line = (weight: number, spread: number, ...vertices: Vertex[]): Trace => ({ weight, spread, vertices });

export const sculptureWidth = 780;
export const sculptureHeight = 520;
export const morphDuration = 920;

export const tourSteps = [
  { title: "Original", caption: "Start with your source file.", symbol: "A source file inside four registration corners" },
  { title: "Compare", caption: "Compare the original with another version.", symbol: "Two offset image frames with a marked crop edge" },
  { title: "Evidence", caption: "Inspect changes and file details.", symbol: "An evidence sheet with three lines and the OriginTrace mark" },
] as const;

// The strokes are sampled as volumes of points, with wider clouds on the folds
// and frames and slimmer traces on the details.
const shapes: Trace[][] = [
  [
    line(1.15, 2.5, [85, 154], [85, 75], [166, 75]),
    line(1.15, 2.5, [474, 75], [555, 75], [555, 154]),
    line(1.15, 2.5, [85, 366], [85, 445], [166, 445]),
    line(1.15, 2.5, [474, 445], [555, 445], [555, 366]),
    line(2.5, 4.4, [198, 102], [370, 102], [440, 174], [440, 412], [198, 412], [198, 102]),
    line(1.8, 3.6, [370, 102], [370, 174], [440, 174]),
    line(1.1, 2.4, [231, 212], [408, 212], [408, 345], [231, 345], [231, 212]),
    line(1.15, 2.4, [231, 319], [279, 266], [337, 326], [370, 289], [408, 326]),
    line(1.2, 2.6, [348, 250], [355, 243], [365, 244], [372, 252], [369, 262], [359, 266], [350, 262], [348, 250]),
    line(.75, 2, [231, 374], [325, 374]),
  ],
  [
    line(1.8, 4, [427, 176], [427, 105], [77, 105], [77, 335], [189, 335]),
    line(.9, 2.8, [77, 300], [158, 223], [240, 308]),
    line(2.25, 4.4, [202, 183], [551, 183], [551, 414], [202, 414], [202, 183]),
    line(1.08, 2.8, [202, 354], [291, 261], [397, 367], [448, 314], [551, 407]),
    line(1.1, 2.6, [408, 251], [414, 240], [427, 236], [440, 240], [445, 251], [440, 263], [427, 267], [414, 263], [408, 251]),
    line(2.1, 2.6, [493, 162], [493, 434]),
    line(1.8, 2.1, [478, 162], [507, 162]),
    line(1.8, 2.1, [478, 434], [507, 434]),
  ],
  [
    line(1.18, 3.1, [164, 403], [164, 111], [413, 111]),
    line(2.35, 4.6, [192, 86], [413, 86], [473, 148], [473, 433], [192, 433], [192, 86]),
    line(1.65, 3.2, [413, 86], [413, 148], [473, 148]),
    line(2, 4.2, [233, 232], [431, 232]),
    line(2, 4.2, [233, 288], [411, 288]),
    line(2, 4.2, [233, 344], [387, 344]),
    line(2.1, 2.1, [235, 174], [235, 150], [261, 150]),
    line(2.1, 2.1, [253, 190], [277, 190], [277, 166]),
    line(2.35, 1.8, [257, 166], [260, 167], [261.4, 170], [260, 173], [257, 174.4], [254, 173], [252.6, 170], [254, 167], [257, 166]),
  ],
];

const contourTrace = [4, 2, 1] as const;
const contourSamples = 256;
const shapeX = (x: number) => sculptureWidth / 2 + (x - 320) * 1.17;

// A distance-spaced table keeps the streams at a constant screen-space speed
// through curves and corners. The table also carries a normal for each mote.
export function sculptureContour(stage: number) {
  let length = 0;
  const vertices = shapes[stage][contourTrace[stage]].vertices;
  const segments = vertices.slice(1).map(([right, bottom], index) => {
    const [left, top] = vertices[index];
    const dx = shapeX(right) - shapeX(left);
    const dy = bottom - top;
    const distance = Math.hypot(dx, dy);
    const start = length;
    length += distance;
    return { x: shapeX(left), y: top, dx, dy, distance, start, end: length };
  });
  const samples = new Float32Array(contourSamples * 4);
  let segmentIndex = 0;
  for (let index = 0; index < contourSamples; index++) {
    const distance = length * index / contourSamples;
    while (segments[segmentIndex].end <= distance) segmentIndex++;
    const segment = segments[segmentIndex];
    const t = (distance - segment.start) / segment.distance;
    const offset = index * 4;
    samples[offset] = segment.x + segment.dx * t;
    samples[offset + 1] = segment.y + segment.dy * t;
    samples[offset + 2] = -segment.dy / segment.distance;
    samples[offset + 3] = segment.dx / segment.distance;
  }
  return { samples, length, count: contourSamples };
}

function randomGenerator(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A spatial sort pairs points in roughly the same part of the scene so the
// cloud reforms locally instead of collapsing into one knot during a morph.
function spatialKey(x: number, y: number) {
  const gridX = Math.max(0, Math.min(255, Math.floor(x / sculptureWidth * 256)));
  const gridY = Math.max(0, Math.min(255, Math.floor(y / sculptureHeight * 256)));
  let key = 0;
  for (let bit = 0; bit < 8; bit++) {
    key |= ((gridX >> bit) & 1) << (2 * bit);
    key |= ((gridY >> bit) & 1) << (2 * bit + 1);
  }
  return key;
}

export function sculpturePoints(stage: number, count: number) {
  let total = 0;
  const segments = shapes[stage].flatMap(({ vertices, weight, spread }) =>
    vertices.slice(1).map(([x, y], index) => {
      const [left, top] = vertices[index];
      const dx = x - left;
      const dy = y - top;
      const length = Math.hypot(dx, dy);
      total += length * weight;
      return { left, top, dx, dy, end: total, spread };
    }),
  );
  const random = randomGenerator(4021 + stage);
  return Array.from({ length: count }, () => {
    const distance = random() * total;
    const segment = segments.find(({ end }) => distance < end) ?? segments[segments.length - 1];
    const along = random();
    const angle = random() * Math.PI * 2;
    const body = random();
    let radius: number;
    let opacity: number;
    let reachX = 1.2;
    let reachY = 1;
    if (body < haloShare.core) {
      radius = Math.sqrt(-2 * Math.log(Math.max(0.001, random()))) * segment.spread * (body < haloShare.crisp ? 0.42 : 1.7);
      opacity = 1 / (1 + (radius / 10) ** 1.65);
    } else if (body < haloShare.loose) {
      radius = 10 + random() ** 1.5 * 150;
      opacity = 1 / (1 + (radius / 12) ** 1.4);
    } else {
      radius = 60 + random() ** 1.1 * 260;
      opacity = 0.05 + random() * 0.15;
      reachX = 1.45;
      reachY = 0.8;
    }
    const sourceX = segment.left + segment.dx * along;
    const x = fold(shapeX(sourceX) + Math.cos(angle) * radius * reachX, sculptureWidth);
    const y = fold(segment.top + segment.dy * along + Math.sin(angle) * radius * reachY, sculptureHeight);
    return { x, y, opacity, halo: body >= haloShare.core, key: spatialKey(x, y) };
  }).sort((a, b) => a.key - b.key);
}

// Reflects a coordinate back into [0, max] so the halo never piles up on an edge.
function fold(value: number, max: number) {
  const wrapped = Math.abs(value) % (2 * max);
  return wrapped > max ? 2 * max - wrapped : wrapped;
}

// Share of particles by role, as cumulative thresholds of one random draw:
// a crisp core, a softer body, loosened outer points, then a sparse halo.
const haloShare = { crisp: 0.45, core: 0.8, loose: 0.91 } as const;

// The outer share of the drawing area on each side that fades into the page.
const edgeFade = { x: 0.18, y: 0.15 } as const;

export function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export function particleEdgeOpacity(x: number, y: number) {
  return smooth(Math.min(x, sculptureWidth - x) / (sculptureWidth * edgeFade.x))
    * smooth(Math.min(y, sculptureHeight - y) / (sculptureHeight * edgeFade.y));
}

// The same appearance is shared by the initial SVG and the canvas.
export const particleInks = [
  { fill: "#58659D", opacity: .42, size: 1.05 },
  { fill: "#7686CF", opacity: .6, size: 1.18 },
  { fill: "#B3BFF7", opacity: .76, size: 1.33 },
  { fill: "#EEF0F7", opacity: .9, size: 1.43 },
  { fill: "#A3B2FF", opacity: 1, size: 1.65 },
];

export const sculptureDensity = { desktop: 3300, mobile: 2150 } as const;

export function particleInk(index: number) {
  return (Math.imul(index + 31, 2654435761) >>> 0) % particleInks.length;
}
