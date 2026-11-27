import React, { useEffect, useState } from "react";
import { AIService, isMockMode, MODEL_NAME } from "../services/aiService";
import type { AIStyle } from "../constants/aiStyles";
import { exportImageDataUrl, type ExportFormat } from "../utils/imageExport";
import { Spinner } from "./Spinner";

interface MixtapePreviewProps {
  title: string;
  dj?: string;
  extra?: string;
  style: AIStyle;
  onBack: () => void;
}

export const MixtapePreview: React.FC<MixtapePreviewProps> = ({
  title,
  dj,
  extra,
  style,
  onBack,
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportWarning, setExportWarning] = useState<string | null>(null);
  const [isMock, setIsMock] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const generateImage = async () => {
      setIsLoading(true);
      setError(null);
      setExportWarning(null);
      setIsMock(isMockMode());
      try {
        const result = await AIService.generateMixtape(
          style,
          {
            title,
            dj: dj || undefined,
            extra: extra || undefined,
          },
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setImageUrl(result);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Failed to generate mixtape cover:", err);
        setError(
          `Failed to generate mixtape cover. This feature requires access to the Gemini image-to-image model (${MODEL_NAME}). Please verify your API key and model permissions in Settings.`,
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    // Defer one tick: StrictMode mounts, cleans up and re-mounts synchronously,
    // so the first (throwaway) run never reaches the paid API.
    const timer = setTimeout(generateImage, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [title, dj, extra, style, attempt]);

  const handleExport = async (format: ExportFormat) => {
    if (!imageUrl) return;
    setExportWarning(null);

    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "cover";

    let comment = title;
    if (dj) comment += ` by ${dj}`;
    if (extra) comment += ` (${extra})`;

    const { warning } = await exportImageDataUrl({
      dataUrl: imageUrl,
      format,
      filename: `mixtape-${slug}-${Date.now()}.${format}`,
      exif: {
        software: "WhiteLabel Mixtape Creator",
        comment,
      },
    });

    if (warning) {
      setExportWarning(warning);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 w-full max-w-7xl items-start justify-center">
      <div className="flex-1 flex flex-col items-center gap-6 w-full max-w-2xl">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 w-full aspect-[3/2] flex items-center justify-center relative overflow-hidden">
          {isLoading && (
            <div className="flex flex-col items-center gap-4">
              <Spinner label="Generating mixtape cover" />
              <p className="text-sm font-bold text-gray-500 dark:text-gray-400 animate-pulse">
                GENERATING MIXTAPE COVER...
              </p>
            </div>
          )}

          {error && !isLoading && (
            <div className="text-center p-6 space-y-4">
              <p className="text-red-500 font-bold text-sm">{error}</p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setAttempt((prev) => prev + 1)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl text-xs font-bold transition-all"
                >
                  Go Back
                </button>
              </div>
            </div>
          )}

          {imageUrl && !isLoading && !error && (
            <img
              src={imageUrl}
              alt="Generated Mixtape Cover"
              className="rounded-lg shadow-2xl max-w-full max-h-full object-contain"
            />
          )}
        </div>
        {imageUrl && !isLoading && !error && isMock && (
          <p
            role="status"
            className="w-full text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl p-3"
          >
            Preview only: no Gemini API key is configured, so this is a
            simplified placeholder, not an AI-generated cover. Add a key in
            Settings to generate the real thing.
          </p>
        )}
      </div>

      {imageUrl && !isLoading && !error && (
        <div className="w-full lg:w-80 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 space-y-6">
          <div>
            <h3 className="text-lg font-black mb-1">Mixtape Ready!</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Style: {style.name}
            </p>
            {dj && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                DJ: {dj}
              </p>
            )}
            {extra && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Info: {extra}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleExport("png")}
              className="w-full py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-black rounded-xl hover:bg-gray-800 dark:hover:bg-gray-100 transition-all text-sm uppercase tracking-wider"
            >
              Export as PNG
            </button>
            <button
              type="button"
              onClick={() => handleExport("jpeg")}
              className="w-full py-3 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white font-black rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all text-sm uppercase tracking-wider"
            >
              Export as JPEG
            </button>
          </div>

          {exportWarning && (
            <p
              role="status"
              className="text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl p-3"
            >
              {exportWarning}
            </p>
          )}

          <hr className="border-gray-100 dark:border-gray-800" />

          <button
            type="button"
            onClick={onBack}
            className="w-full py-3 border border-gray-100 dark:border-gray-800 text-gray-500 dark:text-gray-400 font-bold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all text-xs uppercase tracking-wider"
          >
            ← Create Another
          </button>
        </div>
      )}
    </div>
  );
};
