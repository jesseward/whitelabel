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
    <div className="p-5 space-y-5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[var(--ink)]">
        <h3 className="font-['Anton'] text-2xl uppercase tracking-wide text-[var(--ink)]">
          AI FX LAB
        </h3>
        <span className="bg-[var(--riso-red)] text-white border-2 border-[var(--ink)] px-2 py-0.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase">
          FX
        </span>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="ai-mixtape-title"
            className="block font-['JetBrains_Mono'] text-[11px] font-extrabold text-[var(--ink-muted)] uppercase tracking-widest"
          >
            Mix Tape Title
          </label>
          <input
            id="ai-mixtape-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Sofa Syndicate Vol. 1"
            className="w-full border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] placeholder:text-[var(--ink-muted)] font-['JetBrains_Mono'] text-sm font-bold p-3 focus:outline-none focus:ring-2 focus:ring-[var(--riso-red)]"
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
          className="border-2 border-[var(--ink)] bg-[var(--riso-red)] text-white p-2.5 font-['JetBrains_Mono'] text-xs font-bold"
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
        className={`w-full py-3.5 border-[2.5px] border-[var(--ink)] font-['JetBrains_Mono'] font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 ${
          !selectedStyle || isProcessing || !hasKey
            ? "bg-[var(--paper-sunk)] text-[var(--ink-muted)] shadow-none cursor-not-allowed opacity-70"
            : "bg-[var(--riso-red)] hover:bg-[var(--riso-red-hover)] text-white zine-shadow zine-press cursor-pointer"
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
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            ENHANCE & ADD TITLE
          </>
        )}
      </button>

      {!hasKey && (
        <p className="font-['JetBrains_Mono'] text-[11px] text-center text-[var(--riso-red)] font-extrabold uppercase tracking-wider">
          API Key Missing
        </p>
      )}

      <p className="font-['JetBrains_Mono'] text-[10px] text-center uppercase tracking-widest text-[var(--ink-muted)]">
        POWERED BY GEMINI IMAGE LAB
      </p>
    </div>
  );
};
