export type ImageMeta = {
  name: string;
  width: number;
  height: number;
  size: number;
  format: string;
};

export type OpId = "crop" | "resize" | "compress";

export function cropRect(width: number, height: number) {
  const size = Math.min(width, height);
  const x0 = Math.round((width - size) / 2);
  const y0 = Math.round((height - size) / 2);
  return { x0, y0, size, x1: x0 + size, y1: y0 + size };
}

export function cropRemovalText(width: number, height: number): string {
  const size = Math.min(width, height);
  if (width === height) return "The source is already square, so the crop keeps every pixel.";
  if (width > height) {
    return `removes ${Math.round((width - size) / 2)} px from the left and right`;
  }
  return `removes ${Math.round((height - size) / 2)} px from the top and bottom`;
}

export const MAX_FILE_BYTES = 5 * 1024 * 1024;

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateFile(file: File): string | null {
  if (!ACCEPTED_TYPES.has(file.type)) {
    return "This file could not be opened. Try a JPG, PNG, or WebP.";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "That file is larger than 5 MiB. Choose an image under 5 MiB.";
  }
  return null;
}

export async function decodeImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

export async function transformImage(
  img: HTMLImageElement,
  op: OpId,
): Promise<{ blob: Blob; width: number; height: number; mime: string }> {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable in this browser.");

  let targetMime = "image/png";
  let quality: number | undefined;

  if (op === "crop") {
    const size = Math.min(img.naturalWidth, img.naturalHeight);
    canvas.width = size;
    canvas.height = size;
    ctx.drawImage(
      img,
      (img.naturalWidth - size) / 2,
      (img.naturalHeight - size) / 2,
      size,
      size,
      0,
      0,
      size,
      size,
    );
    targetMime = "image/png";
  } else if (op === "resize") {
    const scale = 800 / Math.max(img.naturalWidth, img.naturalHeight);
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    targetMime = "image/png";
  } else {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0);
    const webp = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.6),
    );
    if (webp) {
      return { blob: webp, width: canvas.width, height: canvas.height, mime: webp.type };
    }
    targetMime = "image/jpeg";
    quality = 0.6;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, targetMime, quality),
  );
  if (!blob) throw new Error("The image could not be encoded.");
  return { blob, width: canvas.width, height: canvas.height, mime: blob.type };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

export function formatMime(mime: string): string {
  return mime.replace("image/", "").toUpperCase();
}

export function sizeDelta(current: number, baseline: number): string {
  if (baseline <= 0) return "";
  const change = Math.round(((current - baseline) / baseline) * 100);
  if (change === 0) return "same size";
  return change < 0 ? `${Math.abs(change)}% smaller` : `${change}% larger`;
}
