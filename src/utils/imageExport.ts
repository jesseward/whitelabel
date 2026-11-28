import piexif from "piexifjs";

export type ExportFormat = "png" | "jpeg";

export const DEFAULT_JPEG_QUALITY = 0.9;

const MAX_ASCII_COMMENT_CHARS = 60000;
// "UNICODE\0" is 8 bytes; 29,996 UTF-16 code units = 59,992 bytes -> 60,000 bytes total,
// keeping well below the 64KB EXIF APP1 segment limit.
const MAX_UNICODE_COMMENT_CHARS = 29996;

export interface ExportImageOptions {
  dataUrl: string;
  format: ExportFormat;
  quality?: number;
  filename: string;
  exif?: {
    software: string;
    comment: string;
  };
}

const truncateWithEllipsis = (text: string, maxChars: number): string => {
  if (text.length <= maxChars) return text;
  if (maxChars <= 3) return text.slice(0, Math.max(0, maxChars));
  return `${text.slice(0, maxChars - 3)}...`;
};

export function encodeExifUserComment(text: string, maxChars = 2000): string {
  const trimmed = truncateWithEllipsis(text, maxChars);

  if (/^[\x20-\x7E]*$/.test(trimmed)) {
    const safeAscii = truncateWithEllipsis(trimmed, MAX_ASCII_COMMENT_CHARS);
    return `ASCII\0\0\0${safeAscii}`;
  }

  const safeUnicode = truncateWithEllipsis(trimmed, MAX_UNICODE_COMMENT_CHARS);
  let encoded = "UNICODE\0";
  for (let i = 0; i < safeUnicode.length; i++) {
    const code = safeUnicode.charCodeAt(i);
    encoded += String.fromCharCode((code >> 8) & 0xff, code & 0xff);
  }
  return encoded;
}

const hasMatchingMime = (dataUrl: string, targetFormat: ExportFormat): boolean => {
  if (targetFormat === "png") {
    return /^data:image\/png(?:[;,]|$)/i.test(dataUrl);
  }
  return /^data:image\/jpe?g(?:[;,]|$)/i.test(dataUrl);
};

export async function ensureImageFormat(
  dataUrl: string,
  targetFormat: ExportFormat,
  quality = DEFAULT_JPEG_QUALITY,
): Promise<string> {
  if (hasMatchingMime(dataUrl, targetFormat)) {
    return dataUrl;
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error("Failed to load image for format conversion"));
    image.src = dataUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }

  if (targetFormat === "jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(img, 0, 0);

  return canvas.toDataURL(
    `image/${targetFormat}`,
    targetFormat === "jpeg" ? quality : undefined,
  );
}

export function injectJpegExif(
  jpegDataUrl: string,
  metadata: { software: string; comment: string },
): { dataUrl: string; warning?: string } {
  try {
    const zeroth: Record<number, string> = {};
    const exif: Record<number, string> = {};
    const gps: Record<number, string> = {};

    zeroth[piexif.ImageIFD.Software] = metadata.software;
    exif[piexif.ExifIFD.UserComment] = encodeExifUserComment(metadata.comment);

    const exifObj = { "0th": zeroth, Exif: exif, GPS: gps };
    const exifBytes = piexif.dump(exifObj);
    return { dataUrl: piexif.insert(exifBytes, jpegDataUrl) };
  } catch (error) {
    console.error("Failed to inject metadata:", error);
    return {
      dataUrl: jpegDataUrl,
      warning: "Exported image without EXIF metadata.",
    };
  }
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportImageDataUrl(
  options: ExportImageOptions,
): Promise<{ warning?: string }> {
  const formattedDataUrl = await ensureImageFormat(
    options.dataUrl,
    options.format,
    options.quality,
  );

  let finalDataUrl = formattedDataUrl;
  let warning: string | undefined;

  if (options.format === "jpeg" && options.exif) {
    const result = injectJpegExif(formattedDataUrl, options.exif);
    finalDataUrl = result.dataUrl;
    warning = result.warning;
  }

  downloadDataUrl(finalDataUrl, options.filename);
  return { warning };
}
