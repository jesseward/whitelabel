import { useState, useCallback, useMemo, memo } from "react";
import { motion, AnimatePresence, useMotionValue } from "framer-motion";
import type { AlbumArt } from "../types";
import { useCrateStore } from "../store/useCrateStore";
import { getProxiedUrl } from "../utils/imageProxy";

interface AlbumGridProps {
  albums: AlbumArt[];
  onSelect: (album: AlbumArt) => void;
  isLoading: boolean;
  hasSearched?: boolean;
  hasActiveProviders?: boolean;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
}

const AlbumCard = memo(
  ({
    album,
    onSelect,
    onBroken,
    isSelected,
  }: {
    album: AlbumArt;
    onSelect: (album: AlbumArt) => void;
    onBroken: (albumId: string) => void;
    isSelected: boolean;
  }) => {
    const [hasError, setHasError] = useState(false);
    const tiltX = useMotionValue(0);
    const tiltY = useMotionValue(0);

    const thumbnailUrl = getProxiedUrl(album.url, "thumb");

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (isSelected) return;
      const card = e.currentTarget;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      tiltX.set((y - centerY) / 10);
      tiltY.set((centerX - x) / 10);
    };

    const handleMouseLeave = () => {
      tiltX.set(0);
      tiltY.set(0);
    };

    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{
          opacity: 1,
          y: 0,
          scale: isSelected ? 0.95 : 1,
        }}
        whileHover={!isSelected ? { scale: 1.05, zIndex: 10 } : {}}
        whileTap={!isSelected ? { scale: 0.98 } : {}}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`group relative cursor-pointer overflow-hidden rounded-xl bg-white dark:bg-gray-800 transition-shadow duration-300 shadow-sm hover:shadow-2xl ring-1 ${
          isSelected
            ? "ring-blue-500 opacity-75 shadow-inner"
            : "ring-gray-200 dark:ring-gray-800"
        }`}
        style={{
          perspective: "1000px",
          transformStyle: "preserve-3d",
          rotateX: tiltX,
          rotateY: tiltY,
        }}
        role="button"
        tabIndex={0}
        aria-pressed={isSelected}
        aria-label={`Select ${album.album} by ${album.artist}`}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isSelected) {
            e.preventDefault();
            onSelect(album);
          }
        }}
        onClick={() => !isSelected && onSelect(album)}
      >
        {hasError ? (
          <div className="aspect-square w-full bg-gray-100 dark:bg-gray-800/50 flex flex-col items-center justify-center p-4 text-center border-b border-gray-200 dark:border-gray-700">
            <svg
              className="w-8 h-8 text-gray-400 mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              No Artwork
            </span>
          </div>
        ) : (
          <img
            src={thumbnailUrl}
            alt={`${album.artist} - ${album.album}`}
            className={`aspect-square w-full object-cover transition-all duration-500 ${isSelected ? "grayscale-[0.5] blur-[1px]" : ""}`}
            loading="lazy"
            onError={() => {
              // Cover Art Archive 404s are definitive and common, so drop
              // those tiles. Other providers keep a "No Artwork" placeholder
              // since a failure there may be transient.
              if (album.provider === "musicbrainz") onBroken(album.id);
              else setHasError(true);
            }}
          />
        )}

        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute inset-0 flex items-center justify-center bg-blue-600/20 backdrop-blur-[1px]"
            >
              <div className="bg-blue-600 text-white p-2 rounded-full shadow-lg">
                <svg
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="4"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className={`absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/95 via-black/40 to-transparent p-4 transition-opacity duration-300 ${isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
        >
          <p className="font-bold text-sm text-white truncate leading-tight">
            {album.album}
          </p>
          <p className="text-xs text-gray-300 truncate mt-0.5">
            {album.artist}
          </p>
          <div className="flex justify-between items-center mt-2">
            <span className="text-[9px] text-blue-400 font-black uppercase tracking-widest bg-blue-400/10 px-1.5 py-0.5 rounded">
              {album.provider}
            </span>
            {!isSelected && (
              <span className="bg-white/20 text-white p-1 rounded-full backdrop-blur-md">
                <svg
                  width="10"
                  height="10"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              </span>
            )}
          </div>
        </div>
      </motion.div>
    );
  },
);

export const AlbumGrid: React.FC<AlbumGridProps> = ({
  albums,
  onSelect,
  isLoading,
  hasSearched = false,
  hasActiveProviders = true,
  hasMore,
  isLoadingMore,
  onLoadMore,
}) => {
  const selectedAlbums = useCrateStore((state) => state.selectedAlbums);
  const selectedIds = useMemo(
    () => new Set(selectedAlbums.map((a) => a.id)),
    [selectedAlbums],
  );
  const [brokenIds, setBrokenIds] = useState<Set<string>>(new Set());
  const markBroken = useCallback(
    (id: string) => setBrokenIds((prev) => new Set(prev).add(id)),
    [],
  );

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="aspect-square w-full rounded-xl bg-gray-100 dark:bg-gray-900 animate-pulse border border-gray-200 dark:border-gray-800"
          />
        ))}
      </div>
    );
  }

  const visibleAlbums = albums.filter((album) => !brokenIds.has(album.id));

  if (hasSearched && visibleAlbums.length === 0) {
    return (
      <div
        role="status"
        className="py-12 px-6 text-center rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 space-y-2"
      >
        <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
          {hasActiveProviders
            ? "No matching albums found."
            : "No active search providers are enabled."}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {hasActiveProviders
            ? 'Try fewer words, or filter explicitly with artist:"..." album:"...".'
            : "Enable MusicBrainz or Apple iTunes above, or add API keys in Settings."}
        </p>
      </div>
    );
  }

  return (
    <>
      <motion.div
        layout
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {visibleAlbums.map((album) => (
            <AlbumCard
              key={album.id}
              album={album}
              onSelect={onSelect}
              onBroken={markBroken}
              isSelected={selectedIds.has(album.id)}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {hasMore && onLoadMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className="px-6 py-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-sm font-bold text-gray-700 dark:text-gray-200 hover:border-blue-500 dark:hover:border-blue-500 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoadingMore ? "Loading More..." : "Load More Results"}
          </button>
        </div>
      )}
    </>
  );
};
