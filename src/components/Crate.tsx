import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useCrateStore } from "../store/useCrateStore";
import { useSettingsStore } from "../store/useSettingsStore";
import { useTracklistStore } from "../store/useTracklistStore";
import { SortableAlbumItem } from "./SortableAlbumItem";
import { SearchService } from "../services/searchService";

interface CrateProps {
  onGenerate: () => void;
}

const getGridStamp = (count: number): string => {
  if (count === 0) return "00 // EMPTY";
  if (count === 1) return "01 // 1×1 READY";
  const sqrt = Math.sqrt(count);
  if (sqrt % 1 === 0) {
    return `${String(count).padStart(2, "0")} // ${sqrt}×${sqrt} READY`;
  }
  const nextSide = Math.ceil(sqrt);
  const needed = nextSide * nextSide - count;
  return `${String(count).padStart(2, "0")} // +${needed} FOR ${nextSide}×${nextSide}`;
};

export const Crate: React.FC<CrateProps> = ({ onGenerate }) => {
  const {
    selectedAlbums,
    removeAlbum,
    reorderAlbums,
    clearCrate,
    shuffleAlbums,
    replaceCrate,
  } = useCrateStore();
  const enabledProviders = useSettingsStore((state) => state.enabledProviders);
  const { tracks } = useTracklistStore();
  const [isLoadingTracks, setIsLoadingTracks] = useState(false);

  const gridStamp = getGridStamp(selectedAlbums.length);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = selectedAlbums.findIndex((a) => a.id === active.id);
      const newIndex = selectedAlbums.findIndex((a) => a.id === over.id);
      reorderAlbums(oldIndex, newIndex);
    }
  };

  const handleLoadTracklist = async () => {
    setIsLoadingTracks(true);
    try {
      const matches = await SearchService.resolveTracklist(
        tracks,
        enabledProviders,
      );
      if (matches.length > 0) {
        await replaceCrate(matches);
      }
    } finally {
      setIsLoadingTracks(false);
    }
  };

  const showUtilityActions = tracks.length > 0 || selectedAlbums.length > 0;

  return (
    <aside className="zine-halftone p-4 md:p-6 border-t-[3px] lg:border-t-0 lg:border-l-[3px] border-[var(--ink)] min-h-full">
      <div className="bg-[var(--paper-raised)] border-[2.5px] border-[var(--ink)] zine-shadow p-5 sticky top-6">
        <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b-2 border-[var(--ink)]">
          <h2 className="font-['Anton'] text-3xl uppercase tracking-wide text-[var(--ink)] leading-none">
            YOUR CRATE
          </h2>
          <span className="rotate-[2deg] border-2 border-[var(--ink)] bg-[var(--paper)] px-2.5 py-1 font-['JetBrains_Mono'] text-[11px] font-extrabold uppercase tracking-tight zine-shadow-sm shrink-0">
            {gridStamp}
          </span>
        </div>

        {showUtilityActions && (
          <div className="flex flex-wrap gap-2 mb-4">
            {tracks.length > 0 && (
              <button
                type="button"
                onClick={handleLoadTracklist}
                disabled={isLoadingTracks}
                className={`border-2 border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--riso-yellow)] hover:text-[#111110] px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-wait ${isLoadingTracks ? "animate-pulse" : ""}`}
                title="Load Albums from Tracklist"
              >
                {isLoadingTracks ? (
                  "Loading Tracks..."
                ) : (
                  <>
                    <svg
                      width="12"
                      height="12"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="3"
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                    Load Tracklist ({tracks.length})
                  </>
                )}
              </button>
            )}

            {selectedAlbums.length > 1 && (
              <button
                type="button"
                onClick={shuffleAlbums}
                className="border-2 border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--riso-yellow)] hover:text-[#111110] px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1.5"
                title="Shuffle Crate"
              >
                <svg
                  width="12"
                  height="12"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                    d="M4 4h7m-7 8h3m10-8h-7l-3.5 10M16 12h5m-5 8h5"
                  />
                </svg>
                Shuffle
              </button>
            )}

            {selectedAlbums.length > 0 && (
              <button
                type="button"
                onClick={clearCrate}
                className="border-2 border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--riso-red)] hover:text-white px-2.5 py-1 font-['JetBrains_Mono'] text-[10px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {selectedAlbums.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-10 px-4 text-center border-2 border-dashed border-[var(--ink)] bg-[var(--paper)] font-['JetBrains_Mono'] text-xs text-[var(--ink-muted)]"
          >
            ADD SLEEVES FROM THE GRID TO BUILD YOUR MOSAIC.
          </motion.div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={selectedAlbums.map((a) => a.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="border-2 border-[var(--ink)] divide-y-2 divide-[var(--ink)] bg-[var(--paper)] max-h-[52vh] overflow-y-auto zine-scrollbar">
                <AnimatePresence mode="popLayout">
                  {selectedAlbums.map((album, idx) => (
                    <motion.div
                      key={album.id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    >
                      <SortableAlbumItem
                        album={album}
                        index={idx + 1}
                        onRemove={removeAlbum}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </SortableContext>
          </DndContext>
        )}

        {selectedAlbums.length > 0 && (
          <button
            type="button"
            onClick={onGenerate}
            className="w-full mt-5 py-3.5 bg-[var(--riso-red)] hover:bg-[var(--riso-red-hover)] text-white border-[2.5px] border-[var(--ink)] font-['JetBrains_Mono'] font-extrabold text-sm uppercase tracking-widest zine-shadow zine-press flex items-center justify-center gap-2 cursor-pointer"
          >
            PRESS COVER →
          </button>
        )}
      </div>
    </aside>
  );
};
