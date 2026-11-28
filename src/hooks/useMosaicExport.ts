import { useState, useCallback, useRef } from "react";
import type { AlbumArt } from "../types";
import Konva from "konva";
import { upgradeNodesForExport } from "../utils/hiResExport";
import {
  DEFAULT_JPEG_QUALITY,
  exportImageDataUrl,
  type ExportFormat,
} from "../utils/imageExport";

const PREVIEW_PIXEL_RATIO = 2; // Lower ratio for faster preview generation
const EXPORT_PIXEL_RATIO = 3; // Higher ratio for high-quality export

interface UseMosaicExportProps {
  stageRef: React.RefObject<Konva.Stage | null>;
  albums: AlbumArt[];
  enhancedImage?: string | null;
}

export const useMosaicExport = ({
  stageRef,
  albums,
  enhancedImage,
}: UseMosaicExportProps) => {
  const [format, setFormat] = useState<ExportFormat>("png");
  const [isExporting, setIsExporting] = useState(false);
  const [exportWarning, setExportWarning] = useState<string | null>(null);
  const exportingRef = useRef(false);

  const getCanvasBase64 = useCallback(() => {
    if (!stageRef.current) return "";
    return stageRef.current.toDataURL({ pixelRatio: PREVIEW_PIXEL_RATIO });
  }, [stageRef]);

  const handleExport = useCallback(async () => {
    if (exportingRef.current) return;
    if (!stageRef.current && !enhancedImage) return;

    exportingRef.current = true;
    setIsExporting(true);
    setExportWarning(null);

    try {
      let dataURL = "";

      if (enhancedImage) {
        dataURL = enhancedImage;
      } else if (stageRef.current) {
        const stage = stageRef.current;
        const restore = await upgradeNodesForExport(
          stage.find<Konva.Image>("Image"),
          albums,
        );
        try {
          dataURL = stage.toDataURL({
            pixelRatio: EXPORT_PIXEL_RATIO,
            mimeType: `image/${format}`,
            quality: format === "jpeg" ? DEFAULT_JPEG_QUALITY : undefined,
          });
        } finally {
          restore();
        }
      }

      if (!dataURL) return;

      const comment = albums
        .map((a) => `${a.artist} - ${a.album}`)
        .join(", ");

      const { warning } = await exportImageDataUrl({
        dataUrl: dataURL,
        format,
        quality: DEFAULT_JPEG_QUALITY,
        filename: `whitelabel-${Date.now()}.${format}`,
        exif:
          format === "jpeg"
            ? {
                software: "WhiteLabel Album Art Creator",
                comment,
              }
            : undefined,
      });

      if (warning) {
        setExportWarning(warning);
      }
    } finally {
      exportingRef.current = false;
      setIsExporting(false);
    }
  }, [stageRef, format, albums, enhancedImage]);

  return {
    format,
    setFormat,
    handleExport,
    getCanvasBase64,
    isExporting,
    exportWarning,
  };
};
