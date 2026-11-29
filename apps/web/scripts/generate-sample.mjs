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

const PAGE = hex("#090B13");
const SURFACE = hex("#121625");
const GRID = hex("#1B2237");
const HORIZON = hex("#2A3350");
const ACCENT = hex("#A098FF");
const TEXT = hex("#F1F3FA");
const MUTED = hex("#A7AEC2");
const DANGER = hex("#FF8A7A");
const SUCCESS = hex("#7FD8A4");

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
      if (d <= radius) blendPixel(x, y, color, Math.min(1, radius - d));
    }
  }
};

const strokeCircle = (cx, cy, radius, color, thickness = 2) => {
  for (let y = Math.floor(cy - radius - 1); y <= cy + radius + 1; y++) {
    for (let x = Math.floor(cx - radius - 1); x <= cx + radius + 1; x++) {
      const d = Math.abs(Math.hypot(x - cx, y - cy) - radius);
      if (d <= thickness / 2) blendPixel(x, y, color, Math.min(1, thickness / 2 - d + 0.5));
    }
  }
};

const drawLine = (x0, y0, x1, y1, color) => {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = x0;
  let y = y0;
  for (;;) {
    blendPixel(x, y, color);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
};

for (let i = 0; i < pixels.length; i += 4) {
  pixels[i] = SURFACE[0];
  pixels[i + 1] = SURFACE[1];
  pixels[i + 2] = SURFACE[2];
  pixels[i + 3] = 255;
}

for (let x = 64; x < width; x += 64) {
  for (let y = 0; y < height; y++) blendPixel(x, y, GRID);
}
for (let y = 64; y < height; y += 64) {
  for (let x = 0; x < width; x++) blendPixel(x, y, GRID);
}

drawLine(0, 560, width - 1, 560, HORIZON);
drawLine(0, 561, width - 1, 561, PAGE);

fillCircle(300, 468, 92, ACCENT);
fillCircle(300, 468, 78, hex("#B5ADFF"));

const rings = [40, 80, 120, 160, 200];
rings.forEach((r) => strokeCircle(860, 330, r, ACCENT, 2.5));
fillCircle(860, 330, 26, TEXT);
strokeCircle(860, 330, 230, MUTED, 1.5);

fillCircle(1020, 468, 12, SUCCESS);
fillCircle(1090, 468, 12, DANGER);
drawLine(1010, 500, 1100, 436, ACCENT);
drawLine(1010, 436, 1100, 500, ACCENT);

const swatches = [ACCENT, TEXT, MUTED, DANGER, SUCCESS];
swatches.forEach((color, index) => {
  fillRect(96 + index * 96, 600, 72, 72, color);
});

fillRect(0, 0, 24, height, ACCENT);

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
