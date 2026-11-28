import React, { useRef, useEffect, useState } from "react";
import type { AlbumArt } from "../types";
import { AIPanel } from "./AIPanel";
import Konva from "konva";
import { useMosaicExport } from "../hooks/useMosaicExport";
import { MosaicControls } from "./MosaicControls";
import { MosaicStage } from "./MosaicStage";

interface MosaicCanvasProps {
  albums: AlbumArt[];
}

export const MosaicCanvas: React.FC<MosaicCanvasProps> = ({ albums }) => {
  const stageRef = useRef<Konva.Stage>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState(() =>
    typeof window !== "undefined"
      ? Math.max(240, Math.min(Math.floor(window.innerWidth - 40), 800))
      : 800,
  );
  const [columns, setColumns] = useState(3);
  const [gap, setGap] = useState(2);
  const [padding, setPadding] = useState(6);
  const [bgColor, setBgColor] = useState("#0a0a0a");
  const [activeTab, setActiveTab] = useState<"settings" | "ai">("settings");
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);

  const {
    format,
    setFormat,
    handleExport,
    getCanvasBase64,
    isExporting,
    exportWarning,
  } = useMosaicExport({
    stageRef,
    albums,
    enhancedImage,
  });

  // Track actual container width so the stage fits cleanly beside the sidebar.
  useEffect(() => {
    const container = stageContainerRef.current;
    if (!container) return;

    const clampWidth = (width: number) =>
      Math.max(240, Math.min(Math.floor(width - 32), 800));

    if (typeof ResizeObserver === "undefined") {
      const handleResize = () => setStageSize(clampWidth(window.innerWidth));
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setStageSize(clampWidth(entry.contentRect.width));
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex flex-col lg:flex-row gap-8 w-full max-w-7xl items-start">
      <div className="flex-1 flex flex-col items-center gap-4 w-full">
        <div
          ref={stageContainerRef}
          className="zine-halftone border-[2.5px] border-[var(--ink)] zine-shadow p-4 md:p-6 w-full flex flex-col items-center gap-4 overflow-hidden relative"
        >
          <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[var(--paper-raised)] border-2 border-[var(--ink)] px-3 py-1.5 font-['JetBrains_Mono'] text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
            <span>
              MASTERING_DECK // {columns}×
              {Math.max(1, Math.ceil(albums.length / columns))} GRID
            </span>
            <span>
              {albums.length} SLEEVES · {format.toUpperCase()}
            </span>
          </div>

          <div
            className={
              enhancedImage
                ? "hidden"
                : "border-2 border-[var(--ink)] bg-[var(--paper-sunk)]"
            }
          >
            <MosaicStage
              stageRef={stageRef}
              albums={albums}
              columns={columns}
              gap={gap}
              padding={padding}
              bgColor={bgColor}
              stageSize={stageSize}
              isHidden={!!enhancedImage}
            />
          </div>

          {enhancedImage && (
            <div className="relative group">
              <img
                src={enhancedImage}
                alt="AI Enhanced"
                className="border-2 border-[var(--ink)] max-w-full"
              />
              <span className="absolute top-3 left-3 bg-[var(--riso-yellow)] text-[#111110] border-2 border-[var(--ink)] font-['Anton'] px-2.5 py-0.5 text-xs uppercase rotate-[-3deg] zine-shadow-sm">
                AI FX APPLIED
              </span>
              <button
                type="button"
                onClick={() => setEnhancedImage(null)}
                className="absolute top-3 right-3 bg-[var(--paper-raised)] border-2 border-[var(--ink)] px-3 py-1 font-['JetBrains_Mono'] text-xs font-extrabold uppercase text-[var(--ink)] hover:bg-[var(--paper)] zine-shadow-sm zine-press cursor-pointer"
              >
                Reset AI
              </button>
            </div>
          )}
        </div>

        {enhancedImage && (
          <div className="bg-[var(--riso-yellow)] text-[#111110] border-2 border-[var(--ink)] p-3 font-['JetBrains_Mono'] text-xs font-bold w-full text-center">
            <p className="font-extrabold uppercase tracking-wider">
              AI Enhancement Applied
            </p>
            <p className="mt-1">
              Your image has been reimagined by Nano Banana. You can still
              adjust export settings below.
            </p>
          </div>
        )}
      </div>

      <div className="w-full lg:w-80 flex flex-col gap-6">
        <div className="bg-[var(--paper-raised)] border-[2.5px] border-[var(--ink)] zine-shadow overflow-hidden">
          <div
            role="tablist"
            aria-label="Canvas editor panels"
            className="flex border-b-2 border-[var(--ink)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "settings"}
              onClick={() => setActiveTab("settings")}
              className={`flex-1 py-3.5 font-['JetBrains_Mono'] text-xs font-extrabold tracking-widest uppercase border-r-2 border-[var(--ink)] transition-colors cursor-pointer ${
                activeTab === "settings"
                  ? "bg-[var(--ink)] text-[var(--paper)]"
                  : "bg-[var(--paper-sunk)] text-[var(--ink)] hover:bg-[var(--paper)]"
              }`}
            >
              Canvas Settings
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "ai"}
              onClick={() => setActiveTab("ai")}
              className={`flex-1 py-3.5 font-['JetBrains_Mono'] text-xs font-extrabold tracking-widest uppercase transition-colors cursor-pointer ${
                activeTab === "ai"
                  ? "bg-[var(--ink)] text-[var(--paper)]"
                  : "bg-[var(--paper-sunk)] text-[var(--ink)] hover:bg-[var(--paper)]"
              }`}
            >
              AI Lab
            </button>
          </div>

          {activeTab === "settings" ? (
            <MosaicControls
              bgColor={bgColor}
              setBgColor={setBgColor}
              columns={columns}
              setColumns={setColumns}
              gap={gap}
              setGap={setGap}
              padding={padding}
              setPadding={setPadding}
              format={format}
              setFormat={setFormat}
              onExport={handleExport}
              disabled={!!enhancedImage}
              isExporting={isExporting}
              exportWarning={exportWarning}
            />
          ) : (
            <AIPanel
              onGetImageSource={getCanvasBase64}
              onEnhanced={(newImg: string) => setEnhancedImage(newImg)}
            />
          )}
        </div>
      </div>
    </div>
  );
};
