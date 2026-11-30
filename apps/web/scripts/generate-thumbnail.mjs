import { crc32, deflateSync } from "zlib";
import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const width = 1280;
const height = 720;

const hex = (value) => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
];

const SKY_TOP = hex("#10152A");
const SKY_MID = hex("#1B2440");
const SKY_LOW = hex("#2A3055");
const TEXT = hex("#F3F5FC");
const MUTED = hex("#B0B8CE");
const ACCENT = hex("#A69AFF");
const ACCENT_SOFT = hex("#C7BFFF");
const SUCCESS = hex("#75D8BB");
const BUILDING_A = hex("#1A2138");
const BUILDING_B = hex("#161C30");
const WATER = hex("#12182B");

function makePixels(w, h, color) {
  const px = Buffer.alloc(w * h * 4);
  for (let i = 0; i < px.length; i += 4) {
    px[i] = color[0];
    px[i + 1] = color[1];
    px[i + 2] = color[2];
    px[i + 3] = 255;
  }
  return px;
}

function blendPixel(px, w, h, x, y, [r, g, b], alpha = 1) {
  if (x < 0 || x >= w || y < 0 || y >= h) return;
  const i = (y * w + x) * 4;
  px[i] = Math.round(px[i] * (1 - alpha) + r * alpha);
  px[i + 1] = Math.round(px[i + 1] * (1 - alpha) + g * alpha);
  px[i + 2] = Math.round(px[i + 2] * (1 - alpha) + b * alpha);
  px[i + 3] = 255;
}

function fillRect(px, w, h, x0, y0, rw, rh, color, alpha = 1) {
  for (let y = y0; y < y0 + rh; y++) {
    for (let x = x0; x < x0 + rw; x++) blendPixel(px, w, h, x, y, color, alpha);
  }
}

function fillCircle(px, w, h, cx, cy, radius, color) {
  for (let y = Math.floor(cy - radius); y <= cy + radius; y++) {
    for (let x = Math.floor(cx - radius); x <= cx + radius; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= radius) blendPixel(px, w, h, x, y, color, Math.min(1, radius - d + 0.5));
    }
  }
}

function drawLine(px, w, h, x0, y0, x1, y1, color, thickness = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) + 1;
  const half = Math.floor(thickness / 2);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    for (let oy = -half; oy <= half; oy++) {
      for (let ox = -half; ox <= half; ox++) blendPixel(px, w, h, x + ox, y + oy, color);
    }
  }
}

const FONT = {
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

function drawGlyph(px, w, h, char, x, y, scale, color) {
  const glyph = FONT[char];
  if (!glyph) return;
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 5; col++) {
      if (glyph[row][col] === "1") {
        fillRect(px, w, h, x + col * scale, y + row * scale, scale, scale, color);
      }
    }
  }
}

function drawText(px, w, h, text, x, y, scale, color) {
  let cursor = x;
  for (const char of text) {
    drawGlyph(px, w, h, char, cursor, y, scale, color);
    cursor += 6 * scale;
  }
}

function textWidth(text, scale) {
  return text.length * 6 * scale - scale;
}

function encodePng(pixels, w, h, target) {
  const rowSize = w * 4 + 1;
  const raw = Buffer.alloc(h * rowSize);
  for (let y = 0; y < h; y++) {
    raw[y * rowSize] = 0;
    pixels.copy(raw, y * rowSize + 1, y * w * 4, y * w * 4 + w * 4);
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
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", compressed),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  writeFileSync(target, png);
  console.log("Written:", target, `${(png.length / 1024).toFixed(1)} KiB`);
}

const px = makePixels(width, height, SKY_TOP);

for (let y = 0; y < height; y++) {
  const t = y / height;
  const from = t < 0.4 ? SKY_TOP : t < 0.75 ? SKY_MID : SKY_MID;
  const to = t < 0.4 ? SKY_MID : t < 0.75 ? SKY_LOW : SKY_LOW;
  const local = t < 0.4 ? t / 0.4 : t < 0.75 ? (t - 0.4) / 0.35 : 1;
  for (let x = 0; x < width; x++) {
    blendPixel(px, width, height, x, y, [
      Math.round(from[0] + (to[0] - from[0]) * local),
      Math.round(from[1] + (to[1] - from[1]) * local),
      Math.round(from[2] + (to[2] - from[2]) * local),
    ]);
  }
}

const stars = [
  [90, 210], [190, 260], [310, 220], [430, 250], [610, 230], [700, 260],
  [840, 220], [960, 250], [1060, 230], [1210, 210], [150, 300], [350, 310],
];
for (const [x, y] of stars) {
  fillRect(px, width, height, x, y, 2, 2, TEXT);
  blendPixel(px, width, height, x + 2, y, MUTED, 0.5);
}

fillCircle(px, width, height, 1120, 130, 62, ACCENT);
fillCircle(px, width, height, 1120, 130, 50, ACCENT_SOFT);

const headline = "CITY LIGHTS";
const scale = 12;
const hx = Math.round((width - textWidth(headline, scale)) / 2);
drawText(px, width, height, headline, hx, 56, scale, TEXT);
drawText(px, width, height, headline, hx + 3, 59, scale, ACCENT);

const buildings = [
  { x: 0, w: 130, top: 470, color: BUILDING_B },
  { x: 130, w: 96, top: 430, color: BUILDING_A },
  { x: 226, w: 150, top: 500, color: BUILDING_B },
  { x: 376, w: 110, top: 410, color: BUILDING_A },
  { x: 486, w: 140, top: 480, color: BUILDING_B },
  { x: 626, w: 100, top: 380, color: BUILDING_A },
  { x: 726, w: 150, top: 470, color: BUILDING_B },
  { x: 876, w: 120, top: 420, color: BUILDING_A },
  { x: 996, w: 140, top: 490, color: BUILDING_B },
  { x: 1136, w: 144, top: 440, color: BUILDING_A },
];
for (const b of buildings) {
  fillRect(px, width, height, b.x, b.top, b.w, 560 - b.top, b.color);
  let lit = 0;
  for (let y = b.top + 12; y < 548; y += 22) {
    for (let x = b.x + 10; x < b.x + b.w - 8; x += 20) {
      lit++;
      const kind = lit % 5;
      const color = kind === 0 ? ACCENT_SOFT : kind === 1 ? SUCCESS : kind === 3 ? ACCENT : null;
      if (color) fillRect(px, width, height, x, y, 6, 9, color);
    }
  }
}

fillRect(px, width, height, 0, 560, width, height - 560, WATER);
drawLine(px, width, height, 0, 560, width, 560, ACCENT, 1);
for (let y = 580; y < height; y += 24) {
  const wobble = Math.sin(y * 0.5) * 24;
  drawLine(px, width, height, 60 + wobble, y, 520 + wobble * 1.5, y, hex("#1D2540"), 1);
  drawLine(px, width, height, 640 - wobble, y + 8, 1180 - wobble, y + 8, hex("#1A2138"), 1);
}
for (const [x, y] of [[300, 600], [520, 632], [760, 608], [980, 644]]) {
  fillRect(px, width, height, x, y, 5, 8, ACCENT_SOFT);
  blendPixel(px, width, height, x + 2, y + 14, ACCENT_SOFT, 0.35);
}

encodePng(px, width, height, join(__dirname, "..", "public", "images", "thumb.png"));

const cropSize = Math.min(width, height);
const cx0 = Math.round((width - cropSize) / 2);
const cy0 = Math.round((height - cropSize) / 2);
const cropped = makePixels(cropSize, cropSize, WATER);
for (let y = 0; y < cropSize; y++) {
  px.copy(
    cropped,
    y * cropSize * 4,
    ((cy0 + y) * width + cx0) * 4,
    ((cy0 + y) * width + cx0) * 4 + cropSize * 4,
  );
}
encodePng(cropped, cropSize, cropSize, join(__dirname, "..", "public", "images", "thumb-edited.png"));
