import { crc32, deflateSync } from "zlib";
import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const width = 1280;
const height = 720;
const rowSize = width * 4 + 1;
const raw = Buffer.alloc(height * rowSize);
const pixels = Buffer.alloc(width * height * 4);

const hex = (value) => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
];

const SKY_TOP = hex("#10152A");
const SKY_MID = hex("#1A2140");
const SKY_HORIZON = hex("#33305F");
const ACCENT = hex("#A098FF");
const ACCENT_SOFT = hex("#C4BDFF");
const TEXT = hex("#F1F3FA");
const MUTED = hex("#A7AEC2");
const RIDGE = hex("#232B52");
const RIDGE_FAR = hex("#1B2140");
const FIELD = hex("#171D36");
const DANGER = hex("#FF8A7A");

const blendPixel = (x, y, [r, g, b], alpha = 1) => {
  if (x < 0 || x >= width || y < 0 || y >= height) return;
  const i = (y * width + x) * 4;
  pixels[i] = Math.round(pixels[i] * (1 - alpha) + r * alpha);
  pixels[i + 1] = Math.round(pixels[i + 1] * (1 - alpha) + g * alpha);
  pixels[i + 2] = Math.round(pixels[i + 2] * (1 - alpha) + b * alpha);
  pixels[i + 3] = 255;
};

const fillRect = (x0, y0, w, h, color) => {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) blendPixel(x, y, color);
  }
};

const fillCircle = (cx, cy, radius, color) => {
  for (let y = Math.floor(cy - radius); y <= cy + radius; y++) {
    for (let x = Math.floor(cx - radius); x <= cx + radius; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= radius) blendPixel(x, y, color, Math.min(1, radius - d + 0.5));
    }
  }
};

const fillTriangle = (p1, p2, p3, color) => {
  const minX = Math.floor(Math.min(p1[0], p2[0], p3[0]));
  const maxX = Math.ceil(Math.max(p1[0], p2[0], p3[0]));
  const minY = Math.floor(Math.min(p1[1], p2[1], p3[1]));
  const maxY = Math.ceil(Math.max(p1[1], p2[1], p3[1]));
  const sign = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const d1 = sign(p1, p2, [x, y]);
      const d2 = sign(p2, p3, [x, y]);
      const d3 = sign(p3, p1, [x, y]);
      const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
      const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
      if (!(hasNeg && hasPos)) blendPixel(x, y, color);
    }
  }
};

const drawLine = (x0, y0, x1, y1, color, thickness = 1) => {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) + 1;
  const half = Math.floor(thickness / 2);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    for (let oy = -half; oy <= half; oy++) {
      for (let ox = -half; ox <= half; ox++) blendPixel(x + ox, y + oy, color);
    }
  }
};

const drawRidge = (points, color, thickness = 2, fillTo) => {
  for (let i = 0; i < points.length - 1; i++) {
    drawLine(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], color, thickness);
  }
  if (fillTo !== undefined) {
    const ordered = [...points].sort((a, b) => a[0] - b[0]);
    for (let x = ordered[0][0]; x <= ordered[ordered.length - 1][0]; x++) {
      let j = 0;
      while (j < ordered.length - 2 && x > ordered[j + 1][0]) j++;
      const [x0, y0] = ordered[j];
      const [x1, y1] = ordered[j + 1];
      const top = y0 + ((y1 - y0) * (x - x0)) / Math.max(1, x1 - x0);
      for (let y = Math.round(top); y < fillTo; y++) blendPixel(x, y, color, 0.85);
    }
  }
};

for (let y = 0; y < height; y++) {
  const t = y / height;
  const from = t < 0.55 ? SKY_TOP : SKY_MID;
  const to = t < 0.55 ? SKY_MID : SKY_HORIZON;
  const local = t < 0.55 ? t / 0.55 : (t - 0.55) / 0.45;
  for (let x = 0; x < width; x++) {
    blendPixel(x, y, [
      Math.round(from[0] + (to[0] - from[0]) * local),
      Math.round(from[1] + (to[1] - from[1]) * local),
      Math.round(from[2] + (to[2] - from[2]) * local),
    ]);
  }
}

const stars = [
  [140, 60], [220, 130], [330, 50], [420, 110], [560, 40], [640, 90],
  [760, 60], [860, 120], [940, 45], [1080, 70], [1180, 40], [1240, 130],
  [180, 200], [300, 240], [500, 180], [700, 210], [900, 170], [1100, 230],
];
for (const [x, y] of stars) {
  fillRect(x, y, 2, 2, TEXT);
  blendPixel(x + 2, y, MUTED, 0.5);
  blendPixel(x - 1, y + 1, MUTED, 0.4);
}

fillCircle(1040, 200, 150, ACCENT_SOFT);
fillCircle(1040, 200, 118, ACCENT);
fillCircle(1040, 200, 96, ACCENT_SOFT);

drawRidge(
  [
    [0, 420], [120, 360], [260, 430], [400, 340], [560, 440],
    [720, 350], [880, 440], [1040, 380], [1180, 450], [1279, 410],
  ],
  RIDGE_FAR,
  2,
  560,
);

drawRidge(
  [
    [0, 500], [100, 440], [240, 520], [380, 430], [520, 510],
    [660, 440], [800, 520], [960, 450], [1120, 530], [1279, 470],
  ],
  RIDGE,
  2,
  600,
);

fillRect(0, 596, width, 124, FIELD);
drawLine(0, 596, width, 596, ACCENT, 1);
for (let y = 616; y < 720; y += 26) {
  const wobble = Math.sin(y * 0.4) * 30;
  drawLine(80 + wobble, y, 620 + wobble * 1.4, y, hex("#3A4270"), 1);
  drawLine(700 - wobble, y + 10, 1200 - wobble * 1.2, y + 10, hex("#313860"), 1);
}

const towerX = 84;
const towerW = 34;
for (let y = 250; y < 596; y++) {
  const t = (y - 250) / 346;
  const w = Math.round(towerW * (1 - t * 0.35));
  const x0 = towerX - Math.round(w / 2);
  const isStripe = Math.floor((y - 250) / 44) % 2 === 0;
  for (let x = x0; x < x0 + w; x++) blendPixel(x, y, isStripe ? TEXT : DANGER);
}
fillRect(towerX - 26, 226, 52, 26, RIDGE);
fillCircle(towerX, 216, 10, ACCENT_SOFT);
for (let i = 0; i < 5; i++) {
  const spread = 30 + i * 26;
  drawLine(towerX + 8, 216, towerX + 8 + spread, 150 - i * 8, ACCENT_SOFT, 1);
  drawLine(towerX + 8, 216, towerX + 8 + spread, 240 + i * 6, ACCENT_SOFT, 1);
}
drawLine(towerX - 17, 596, towerX + 17, 596, ACCENT, 1);

const boatX = 1196;
fillTriangle([boatX - 40, 596], [boatX + 44, 596], [boatX + 20, 566], RIDGE);
fillTriangle([boatX + 2, 560], [boatX + 2, 470], [boatX + 42, 560], TEXT);
fillTriangle([boatX - 4, 560], [boatX - 4, 486], [boatX - 34, 560], MUTED);
drawLine(boatX + 2, 470, boatX + 2, 560, ACCENT, 1);
drawLine(boatX - 40, 596, boatX + 44, 596, ACCENT, 1);

const houses = [
  { x: 470, y: 596, w: 88, h: 74 },
  { x: 600, y: 596, w: 110, h: 58 },
  { x: 748, y: 596, w: 76, h: 66 },
];
for (const house of houses) {
  fillRect(house.x, house.y - house.h, house.w, house.h, hex("#1C2444"));
  fillTriangle(
    [house.x - 8, house.y - house.h],
    [house.x + house.w + 8, house.y - house.h],
    [house.x + house.w / 2, house.y - house.h - 34],
    hex("#28305A"),
  );
  fillRect(house.x + 12, house.y - house.h + 14, 14, 18, ACCENT_SOFT);
  fillRect(house.x + house.w - 26, house.y - house.h + 14, 14, 18, ACCENT);
  drawLine(house.x, house.y, house.x + house.w, house.y, ACCENT, 1);
}

for (const [x, y] of [[520, 640], [640, 656], [760, 636]]) {
  fillCircle(x, y, 3, ACCENT_SOFT);
  blendPixel(x + 6, y + 6, ACCENT_SOFT, 0.4);
}

for (let y = 0; y < height; y++) {
  raw[y * rowSize] = 0;
  pixels.copy(raw, y * rowSize + 1, y * width * 4, y * width * 4 + width * 4);
}

const compressed = deflateSync(raw, { level: 9 });

const chunk = (type, data) => {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
};

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(width, 0);
ihdr.writeUInt32BE(height, 4);
ihdr[8] = 8;
ihdr[9] = 6;

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", compressed),
  chunk("IEND", Buffer.alloc(0)),
]);

const target = join(__dirname, "..", "public", "images", "sample.png");
writeFileSync(target, png);
console.log("Sample written:", target, `${(png.length / 1024).toFixed(1)} KiB`);
