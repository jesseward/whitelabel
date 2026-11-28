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
      <div className="flex-1 flex flex-col items-center gap-4 w-full max-w-2xl">
        <div className="zine-halftone border-[2.5px] border-[var(--ink)] zine-shadow p-5 md:p-6 w-full aspect-[3/2] flex items-center justify-center relative overflow-hidden">
          {isLoading && (
            <div className="flex flex-col items-center gap-4 bg-[var(--paper-raised)] border-2 border-[var(--ink)] p-6 zine-shadow-sm">
              <Spinner label="Generating mixtape cover" />
              <p className="font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-widest text-[var(--ink)] animate-pulse">
                GENERATING MIXTAPE COVER...
              </p>
            </div>
          )}

          {error && !isLoading && (
            <div className="bg-[var(--paper-raised)] border-2 border-[var(--ink)] p-6 zine-shadow-sm text-center space-y-4 max-w-md">
              <p className="font-['JetBrains_Mono'] text-[var(--riso-red)] font-bold text-xs leading-relaxed">
                {error}
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setAttempt((prev) => prev + 1)}
                  className="px-4 py-2 bg-[var(--riso-red)] hover:bg-[var(--riso-red-hover)] text-white border-2 border-[var(--ink)] zine-shadow-sm zine-press font-['JetBrains_Mono'] text-xs font-extrabold uppercase cursor-pointer"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="px-4 py-2 bg-[var(--paper)] hover:bg-[var(--paper-sunk)] text-[var(--ink)] border-2 border-[var(--ink)] zine-shadow-sm zine-press font-['JetBrains_Mono'] text-xs font-extrabold uppercase cursor-pointer"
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
              className="border-2 border-[var(--ink)] zine-shadow-sm max-w-full max-h-full object-contain bg-[var(--paper)]"
            />
          )}
        </div>

        {imageUrl && !isLoading && !error && isMock && (
          <p
            role="status"
            className="w-full border-2 border-[var(--ink)] bg-[var(--riso-yellow)] text-[#111110] p-3 font-['JetBrains_Mono'] text-xs font-bold zine-shadow-sm"
          >
            Preview only: no Gemini API key is configured, so this is a
            simplified placeholder, not an AI-generated cover. Add a key in
            Settings to generate the real thing.
          </p>
        )}
      </div>

      {imageUrl && !isLoading && !error && (
        <div className="w-full lg:w-80 bg-[var(--paper-raised)] border-[2.5px] border-[var(--ink)] zine-shadow p-6 space-y-5">
          <div className="space-y-2 border-b-2 border-[var(--ink)] pb-4">
            <h3 className="font-['Anton'] text-3xl uppercase tracking-wide text-[var(--ink)] leading-none">
              MIXTAPE READY!
            </h3>
            <div className="font-['JetBrains_Mono'] text-xs text-[var(--ink-muted)] space-y-1 pt-1">
              <p>
                <span className="font-extrabold text-[var(--ink)] uppercase">
                  Style:
                </span>{" "}
                {style.name}
              </p>
              {dj && (
                <p>
                  <span className="font-extrabold text-[var(--ink)] uppercase">
                    DJ:
                  </span>{" "}
                  {dj}
                </p>
              )}
              {extra && (
                <p>
                  <span className="font-extrabold text-[var(--ink)] uppercase">
                    Info:
                  </span>{" "}
                  {extra}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleExport("png")}
              className="w-full py-3 bg-[var(--riso-red)] hover:bg-[var(--riso-red-hover)] text-white border-2 border-[var(--ink)] zine-shadow-sm zine-press font-['JetBrains_Mono'] font-extrabold text-sm uppercase tracking-wider cursor-pointer"
            >
              Export as PNG
            </button>
            <button
              type="button"
              onClick={() => handleExport("jpeg")}
              className="w-full py-3 bg-[var(--ink)] text-[var(--paper)] border-2 border-[var(--ink)] zine-shadow-sm zine-press font-['JetBrains_Mono'] font-extrabold text-sm uppercase tracking-wider cursor-pointer"
            >
              Export as JPEG
            </button>
          </div>

          {exportWarning && (
            <p
              role="status"
              className="border-2 border-[var(--ink)] bg-[var(--riso-yellow)] text-[#111110] p-3 font-['JetBrains_Mono'] text-xs font-bold zine-shadow-sm"
            >
              {exportWarning}
            </p>
          )}

          <div className="border-t-2 border-[var(--ink)] pt-4">
            <button
              type="button"
              onClick={onBack}
              className="w-full py-2.5 border-2 border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--paper-sunk)] text-[var(--ink)] font-['JetBrains_Mono'] font-bold uppercase text-xs tracking-wider zine-press cursor-pointer"
            >
              ← Create Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
