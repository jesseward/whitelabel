import { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { AlbumArt } from "../types";
import { getProxiedUrl } from "../utils/imageProxy";

interface SortableAlbumItemProps {
  album: AlbumArt;
  index?: number;
  onRemove: (id: string) => void;
}

export const SortableAlbumItem = memo(
  ({ album, index, onRemove }: SortableAlbumItemProps) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: album.id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      zIndex: isDragging ? 50 : 1,
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        className={`flex gap-2.5 items-center group px-2.5 py-2 transition-colors ${
          isDragging
            ? "bg-[var(--riso-yellow)] text-[#111110] ring-2 ring-[var(--ink)] z-50"
            : "bg-[var(--paper-raised)]"
        }`}
      >
        {index !== undefined && (
          <span className="font-['JetBrains_Mono'] text-xs font-extrabold w-5 text-center shrink-0">
            {String(index).padStart(2, "0")}
          </span>
        )}

        <div
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${album.album} by ${album.artist}`}
          className={`cursor-grab active:cursor-grabbing p-1 hover:text-[var(--ink)] ${
            isDragging ? "text-[#111110]" : "text-[var(--ink-muted)]"
          }`}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <path d="M3 2h2v2H3V2zm4 0h2v2H7V2zM3 5h2v2H3V5zm4 0h2v2H7V5zM3 8h2v2H3V8zm4 0h2v2H7V8z" />
          </svg>
        </div>

        <img
          src={album.localUrl || getProxiedUrl(album.url, "thumb")}
          className="w-10 h-10 border-2 border-[var(--ink)] object-cover shrink-0 bg-[var(--paper-sunk)]"
          alt=""
        />

        <div className="flex-1 min-w-0">
          <p className="text-xs font-black uppercase truncate leading-tight">
            {album.album}
          </p>
          <p
            className={`font-['JetBrains_Mono'] text-[10px] truncate ${
              isDragging ? "text-[#111110]/75" : "text-[var(--ink-muted)]"
            }`}
          >
            {album.artist}
          </p>
        </div>

        <button
          type="button"
          aria-label={`Remove ${album.album} by ${album.artist}`}
          onClick={() => onRemove(album.id)}
          className="border border-transparent hover:border-[var(--ink)] hover:bg-[var(--riso-red)] hover:text-white p-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-all cursor-pointer"
        >
          <svg
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    );
  },
);
