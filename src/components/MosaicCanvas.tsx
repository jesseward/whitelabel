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
      <div className="flex-1 flex flex-col items-center gap-6 w-full">
        <div
          ref={stageContainerRef}
          className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 w-full overflow-hidden flex justify-center relative"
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

          {enhancedImage && (
            <div className="relative group animate-in zoom-in-95 duration-500">
              <img
                src={enhancedImage}
                alt="AI Enhanced"
                className="rounded-lg shadow-2xl max-w-full"
              />
              <button
                type="button"
                onClick={() => setEnhancedImage(null)}
                className="absolute top-4 right-4 bg-black/50 hover:bg-black text-white px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
              >
                Reset AI
              </button>
            </div>
          )}
        </div>

        {enhancedImage && (
          <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 p-4 rounded-xl text-center w-full">
            <p className="text-sm font-bold">✨ AI Enhancement Applied</p>
            <p className="text-xs">
              Your image has been reimagined by Nano Banana. You can still
              adjust export settings below.
            </p>
          </div>
        )}
      </div>

      <div className="w-full lg:w-80 flex flex-col gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          <div
            role="tablist"
            aria-label="Canvas editor panels"
            className="flex border-b border-gray-100 dark:border-gray-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "settings"}
              onClick={() => setActiveTab("settings")}
              className={`flex-1 py-4 text-xs font-black tracking-widest uppercase transition-colors ${
                activeTab === "settings"
                  ? "bg-gray-50 dark:bg-gray-800/50 text-blue-600 dark:text-blue-400 border-b-2 border-blue-500"
                  : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50"
              }`}
            >
              Canvas Settings
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "ai"}
              onClick={() => setActiveTab("ai")}
              className={`flex-1 py-4 text-xs font-black tracking-widest uppercase transition-colors ${
                activeTab === "ai"
                  ? "bg-indigo-50 dark:bg-indigo-900/10 text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500"
                  : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50"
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
