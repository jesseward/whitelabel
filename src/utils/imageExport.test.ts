import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import piexif from "piexifjs";
import {
  DEFAULT_JPEG_QUALITY,
  encodeExifUserComment,
  ensureImageFormat,
  exportImageDataUrl,
  injectJpegExif,
} from "./imageExport";

describe("encodeExifUserComment", () => {
  it("encodes printable ASCII with the ASCII prefix", () => {
    expect(encodeExifUserComment("Artist - Album")).toBe(
      "ASCII\0\0\0Artist - Album",
    );
  });

  it("encodes non-ASCII text as UTF-16BE with the UNICODE prefix", () => {
    const encoded = encodeExifUserComment("Björk");
    expect(encoded.startsWith("UNICODE\0")).toBe(true);

    const payload = encoded.slice("UNICODE\0".length);
    // "Björk" has 5 UTF-16 code units -> 10 bytes big-endian
    expect(payload).toHaveLength(10);
    // 'B' = 0x0042, 'j' = 0x006A, 'ö' = 0x00F6, 'r' = 0x0072, 'k' = 0x006B
    expect(payload.charCodeAt(4)).toBe(0x00);
    expect(payload.charCodeAt(5)).toBe(0xf6);
  });

  it("truncates text exceeding maxChars with an ellipsis suffix", () => {
    const result = encodeExifUserComment("abcdefghij", 7);
    expect(result).toBe("ASCII\0\0\0abcd...");
  });

  it("keeps UTF-16BE comments under the 64KB EXIF APP1 limit", () => {
    const huge = "ö".repeat(40000);
    const encoded = encodeExifUserComment(huge, 40000);
    expect(encoded.length).toBeLessThan(65535);
    expect(encoded.startsWith("UNICODE\0")).toBe(true);
  });
});

describe("ensureImageFormat", () => {
  const originalCreateElement = document.createElement.bind(document);

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns dataUrl unchanged when MIME already matches targetFormat", async () => {
    const pngUrl = "data:image/png;base64,AAA";
    const jpegUrl = "data:image/jpeg;base64,BBB";
    const jpgUrl = "data:image/jpg;base64,CCC";

    await expect(ensureImageFormat(pngUrl, "png")).resolves.toBe(pngUrl);
    await expect(ensureImageFormat(jpegUrl, "jpeg")).resolves.toBe(jpegUrl);
    await expect(ensureImageFormat(jpgUrl, "jpeg")).resolves.toBe(jpgUrl);
  });

  it("transcodes PNG to JPEG with white background fill via canvas", async () => {
    vi.stubGlobal(
      "Image",
      class {
        naturalWidth = 400;
        naturalHeight = 300;
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        set src(_: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );

    const ctx = {
      fillStyle: "",
      fillRect: vi.fn(),
      drawImage: vi.fn(),
    };
    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ctx),
      toDataURL: vi.fn(() => "data:image/jpeg;base64,converted"),
    };

    vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
      if (tag === "canvas") {
        return canvas as unknown as HTMLCanvasElement;
      }
      return originalCreateElement(tag);
    });

    const result = await ensureImageFormat(
      "data:image/png;base64,source",
      "jpeg",
      0.85,
    );

    expect(canvas.width).toBe(400);
    expect(canvas.height).toBe(300);
    expect(ctx.fillStyle).toBe("#ffffff");
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 400, 300);
    expect(ctx.drawImage).toHaveBeenCalledTimes(1);
    expect(canvas.toDataURL).toHaveBeenCalledWith("image/jpeg", 0.85);
    expect(result).toBe("data:image/jpeg;base64,converted");
  });

  it("rejects when image loading fails during conversion", async () => {
    vi.stubGlobal(
      "Image",
      class {
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        set src(_: string) {
          queueMicrotask(() => this.onerror?.());
        }
      },
    );

    await expect(
      ensureImageFormat("data:image/png;base64,bad", "jpeg"),
    ).rejects.toThrow("Failed to load image for format conversion");
  });
});

describe("injectJpegExif", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("dumps and inserts Software and UserComment EXIF tags", () => {
    const dumpSpy = vi.spyOn(piexif, "dump");
    const insertSpy = vi
      .spyOn(piexif, "insert")
      .mockReturnValue("data:image/jpeg;base64,with-exif");

    const result = injectJpegExif("data:image/jpeg;base64,raw", {
      software: "WhiteLabel Album Art Creator",
      comment: "Artist - Album",
    });

    expect(dumpSpy).toHaveBeenCalledWith({
      "0th": { [piexif.ImageIFD.Software]: "WhiteLabel Album Art Creator" },
      Exif: { [piexif.ExifIFD.UserComment]: "ASCII\0\0\0Artist - Album" },
      GPS: {},
    });
    expect(insertSpy).toHaveBeenCalledWith(
      expect.any(String),
      "data:image/jpeg;base64,raw",
    );
    expect(result).toEqual({ dataUrl: "data:image/jpeg;base64,with-exif" });
  });

  it("returns original dataUrl with warning when EXIF injection fails", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = injectJpegExif("data:image/jpeg;base64,not-a-valid-jpeg", {
      software: "WhiteLabel Album Art Creator",
      comment: "Artist - Album",
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(result).toEqual({
      dataUrl: "data:image/jpeg;base64,not-a-valid-jpeg",
      warning: "Exported image without EXIF metadata.",
    });
  });
});

describe("exportImageDataUrl", () => {
  const originalCreateElement = document.createElement.bind(document);

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("downloads PNG without EXIF injection", async () => {
    const insertSpy = vi.spyOn(piexif, "insert");
    const click = vi.fn();
    const anchor = {
      download: "",
      href: "",
      click,
    } as unknown as HTMLAnchorElement;

    vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
      if (tag === "a") return anchor;
      return originalCreateElement(tag);
    });
    vi.spyOn(document.body, "appendChild").mockImplementation(() => anchor);
    vi.spyOn(document.body, "removeChild").mockImplementation(() => anchor);

    const result = await exportImageDataUrl({
      dataUrl: "data:image/png;base64,pngdata",
      format: "png",
      filename: "mosaic.png",
      exif: { software: "WhiteLabel", comment: "Ignored for PNG" },
    });

    expect(insertSpy).not.toHaveBeenCalled();
    expect(anchor.download).toBe("mosaic.png");
    expect(anchor.href).toBe("data:image/png;base64,pngdata");
    expect(click).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ warning: undefined });
  });

  it("injects EXIF on JPEG export and propagates warning on failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const click = vi.fn();
    const anchor = {
      download: "",
      href: "",
      click,
    } as unknown as HTMLAnchorElement;

    vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
      if (tag === "a") return anchor;
      return originalCreateElement(tag);
    });
    vi.spyOn(document.body, "appendChild").mockImplementation(() => anchor);
    vi.spyOn(document.body, "removeChild").mockImplementation(() => anchor);

    const result = await exportImageDataUrl({
      dataUrl: "data:image/jpeg;base64,invalid-jpeg",
      format: "jpeg",
      quality: DEFAULT_JPEG_QUALITY,
      filename: "mosaic.jpg",
      exif: { software: "WhiteLabel", comment: "Artist - Album" },
    });

    expect(anchor.download).toBe("mosaic.jpg");
    expect(anchor.href).toBe("data:image/jpeg;base64,invalid-jpeg");
    expect(click).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ warning: "Exported image without EXIF metadata." });
  });
});
