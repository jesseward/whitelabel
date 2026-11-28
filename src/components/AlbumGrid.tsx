import { useState, useCallback, useMemo, memo } from "react";
import type { AlbumArt, Provider } from "../types";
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
  onQuickSearch?: (query: string) => void;
}

const PROVIDER_BADGE: Record<Provider, string> = {
  itunes: "ITUNES",
  musicbrainz: "MBZ",
  discogs: "DCG",
  lastfm: "LFM",
};

const QUICK_DIG_CHIPS = [
  "A Tribe Called Quest",
  "Aphex Twin",
  "Boards of Canada",
  "MF DOOM",
  "DJ Shadow",
  "Portishead",
];

const WELCOME_STEPS = [
  {
    code: "01 // DIG RELEASES",
    copy: "Query iTunes, MusicBrainz, Discogs, or Last.fm.",
  },
  {
    code: "02 // STACK YOUR CRATE",
    copy: "Click sleeves to stamp them into your working crate.",
  },
  {
    code: "03 // PRESS COVER OR TAPE",
    copy: "Print a hi-res collage grid or cassette J-card.",
  },
];

const AlbumCard = memo(
  ({
    album,
    index,
    onSelect,
    onBroken,
    isSelected,
  }: {
    album: AlbumArt;
    index: number;
    onSelect: (album: AlbumArt) => void;
    onBroken: (albumId: string) => void;
    isSelected: boolean;
  }) => {
    const [hasError, setHasError] = useState(false);
    const thumbnailUrl = getProxiedUrl(album.url, "thumb");

    const stampTone =
      index % 2 === 0
        ? "bg-[var(--riso-yellow)] text-[#111110]"
        : "bg-[var(--riso-red)] text-white";

    return (
      <div
        className="border-[2.5px] border-[var(--ink)] bg-[var(--paper-raised)] zine-shadow-sm relative cursor-pointer flex flex-col hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--ink)] transition-transform duration-150"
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
        {isSelected && (
          <span
            className={`absolute top-2.5 -right-2 rotate-[12deg] border-2 border-[var(--ink)] px-2 py-0.5 font-['Anton'] tracking-wider text-xs uppercase zine-shadow-sm z-10 pointer-events-none ${stampTone}`}
          >
            IN CRATE!
          </span>
        )}

        <div className="relative aspect-square w-full border-b-2 border-[var(--ink)] bg-[var(--paper-sunk)] overflow-hidden">
          {hasError ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
              <svg
                className="w-8 h-8 text-[var(--ink-muted)] mb-2"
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
              <span className="font-['JetBrains_Mono'] text-[10px] font-bold text-[var(--ink-muted)] uppercase tracking-wider">
                No Artwork
              </span>
            </div>
          ) : (
            <img
              src={thumbnailUrl}
              alt={`${album.artist} - ${album.album}`}
              className="w-full h-full object-cover"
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
        </div>

        <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5 bg-[var(--paper-raised)]">
          <p className="font-extrabold text-xs uppercase leading-tight line-clamp-1 text-[var(--ink)]">
            {album.album}
          </p>
          <div className="flex items-center justify-between gap-2">
            <p className="font-['JetBrains_Mono'] text-[11px] text-[var(--ink-muted)] truncate">
              {album.artist}
            </p>
            <span className="font-['JetBrains_Mono'] text-[9px] font-bold px-1 border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] shrink-0">
              {PROVIDER_BADGE[album.provider]}
            </span>
          </div>
        </div>
      </div>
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
  onQuickSearch,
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
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="aspect-square w-full border-2 border-[var(--ink)] bg-[var(--paper-sunk)] animate-pulse"
          />
        ))}
      </div>
    );
  }

  const visibleAlbums = albums.filter((album) => !brokenIds.has(album.id));

  if (!hasSearched && visibleAlbums.length === 0) {
    return (
      <div className="border-[2.5px] border-[var(--ink)] bg-[var(--paper-raised)] zine-shadow p-6 md:p-8 space-y-6">
        <div className="space-y-1">
          <p className="font-['JetBrains_Mono'] text-[11px] font-bold uppercase tracking-widest text-[var(--riso-red)]">
            // ISSUE_01 // ARCHIVE_SEARCH
          </p>
          <h2 className="font-['Anton'] text-3xl uppercase tracking-wide text-[var(--ink)]">
            START DIGGING THE CRATES
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WELCOME_STEPS.map((step) => (
            <div
              key={step.code}
              className="border-2 border-[var(--ink)] bg-[var(--paper)] p-3.5 space-y-1"
            >
              <p className="font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]">
                {step.code}
              </p>
              <p className="font-['JetBrains_Mono'] text-xs text-[var(--ink-muted)]">
                {step.copy}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2.5">
          <p className="font-['JetBrains_Mono'] text-[11px] font-extrabold uppercase tracking-widest text-[var(--ink-muted)]">
            Quick-Dig Stamps:
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {QUICK_DIG_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onQuickSearch?.(chip)}
                className="border-2 border-[var(--ink)] bg-[var(--riso-yellow)] text-[#111110] font-['JetBrains_Mono'] text-xs font-bold px-3 py-1.5 zine-shadow-sm zine-press cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (hasSearched && visibleAlbums.length === 0) {
    return (
      <div
        role="status"
        className="border-[2.5px] border-dashed border-[var(--ink)] bg-[var(--paper-raised)] p-10 text-center space-y-2"
      >
        <p className="font-['JetBrains_Mono'] text-sm font-extrabold uppercase tracking-wide text-[var(--ink)]">
          {hasActiveProviders
            ? "No matching albums found."
            : "No active search providers are enabled."}
        </p>
        <p className="font-['JetBrains_Mono'] text-xs text-[var(--ink-muted)]">
          {hasActiveProviders
            ? 'Try fewer words, or filter explicitly with artist:"..." album:"...".'
            : "Enable MusicBrainz or Apple iTunes above, or add API keys in Settings."}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
        {visibleAlbums.map((album, index) => (
          <AlbumCard
            key={album.id}
            album={album}
            index={index}
            onSelect={onSelect}
            onBroken={markBroken}
            isSelected={selectedIds.has(album.id)}
          />
        ))}
      </div>

      {hasMore && onLoadMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className="px-6 py-3 border-2 border-[var(--ink)] bg-[var(--paper-raised)] hover:bg-[var(--riso-yellow)] hover:text-[#111110] text-[var(--ink)] font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-widest zine-shadow zine-press cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoadingMore ? "Loading More..." : "Load More Results"}
          </button>
        </div>
      )}
    </>
  );
};
