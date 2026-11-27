import React, { useState } from "react";
import { resolveApiKey, useSettingsStore } from "../store/useSettingsStore";
import { AIService } from "../services/aiService";
import {
  FONT_OPTIONS,
  LAYOUT_OPTIONS,
  MOSAIC_STYLES,
  type AIStyle,
  type FontOption,
  type LayoutOption,
} from "../constants/aiStyles";
import { OptionCardGroup } from "./OptionCardGroup";
import { Spinner } from "./Spinner";

interface AIPanelProps {
  onGetImageSource: () => string;
  onEnhanced: (newImage: string) => void;
}

export const AIPanel: React.FC<AIPanelProps> = ({
  onGetImageSource,
  onEnhanced,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<AIStyle | null>(null);
  const [selectedFontStyle, setSelectedFontStyle] = useState<FontOption | null>(
    null,
  );
  const [selectedLayout, setSelectedLayout] = useState<LayoutOption | null>(
    null,
  );
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { apiKeys } = useSettingsStore();

  const hasKey = Boolean(resolveApiKey("gemini", apiKeys));

  const availableLayouts = selectedStyle?.supportedLayouts
    ? LAYOUT_OPTIONS.filter((layout) =>
        selectedStyle.supportedLayouts?.includes(layout.id),
      )
    : [];

  const handleEnhance = async () => {
    if (!selectedStyle) return;

    setIsProcessing(true);
    setError(null);

    try {
      const imageSource = onGetImageSource();
      const result = await AIService.enhanceMosaic(imageSource, selectedStyle, {
        title,
        fontStyle: title && selectedFontStyle ? selectedFontStyle : undefined,
        layout: title && selectedLayout ? selectedLayout : undefined,
      });
      onEnhanced(result);
    } catch (err) {
      setError("AI Enhancement failed. Check your API key or connection.");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <div className="bg-indigo-500 p-1.5 rounded-lg text-white">
          <svg
            width="16"
            height="16"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
          </svg>
        </div>
        <h3 className="text-xl font-black">AI Lab</h3>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="ai-mixtape-title"
            className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest"
          >
            Mix Tape Title
          </label>
          <input
            id="ai-mixtape-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Sofa Syndicate Vol. 1"
            className="w-full p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        <OptionCardGroup
          label="Select Style"
          options={MOSAIC_STYLES}
          selectedId={selectedStyle?.id ?? null}
          onSelect={(style) => {
            setSelectedStyle(style);
            if (
              selectedLayout &&
              (!style.supportedLayouts ||
                !style.supportedLayouts.includes(selectedLayout.id))
            ) {
              setSelectedLayout(null);
            }
          }}
          accent="indigo"
        />

        {title && (
          <>
            {availableLayouts.length > 0 && (
              <OptionCardGroup
                label="Vinyl Label Layout (Optional)"
                options={availableLayouts}
                selectedId={selectedLayout?.id ?? null}
                onSelect={(layout) =>
                  setSelectedLayout(
                    selectedLayout?.id === layout.id ? null : layout,
                  )
                }
                accent="orange"
                showSelectedBadge
              />
            )}

            <OptionCardGroup
              label="Font Stylist (Optional)"
              options={FONT_OPTIONS}
              selectedId={selectedFontStyle?.id ?? null}
              onSelect={(font) =>
                setSelectedFontStyle(
                  selectedFontStyle?.id === font.id ? null : font,
                )
              }
              accent="blue"
              showSelectedBadge
            />
          </>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="text-[10px] text-red-500 font-bold bg-red-50 dark:bg-red-500/10 p-2 rounded-lg border border-red-200 dark:border-red-900/50"
        >
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleEnhance}
        disabled={!selectedStyle || isProcessing || !hasKey}
        aria-busy={isProcessing}
        aria-label={
          isProcessing ? "Processing AI enhancement" : "Enhance and add title"
        }
        title={!hasKey ? "Gemini API Key required. Configure in Settings." : ""}
        className={`w-full py-4 font-black rounded-xl transition-all flex items-center justify-center gap-3 shadow-lg active:scale-[0.98] ${
          !selectedStyle || isProcessing || !hasKey
            ? "bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed"
            : "bg-gradient-to-r from-indigo-600 to-blue-600 text-white hover:from-indigo-700 hover:to-blue-700 shadow-indigo-500/20"
        }`}
      >
        {isProcessing ? (
          <>
            <Spinner
              label="Processing AI enhancement"
              sizeClass="h-4 w-4"
              colorClass="border-2 border-white/30 border-t-white"
            />
            PROCESSING...
          </>
        ) : (
          <>
            <svg
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            ENHANCE & ADD TITLE
          </>
        )}
      </button>

      {!hasKey && (
        <p className="text-[10px] text-center text-red-500 font-bold">
          API Key Missing
        </p>
      )}

      <p className="text-[9px] text-center text-gray-400 dark:text-gray-600 uppercase font-black tracking-widest">
        Powered by Gemini Nano Banana
      </p>
    </div>
  );
};
