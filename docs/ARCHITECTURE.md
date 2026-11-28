# WhiteLabel Technical Architecture

This document describes the technical architecture and data flow of the WhiteLabel application.

## Tech Stack

- **Framework**: React 19 (TypeScript)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Canvas Rendering**: React-Konva (wrapper for Konva.js), with `use-image` for loading tile images
- **Persistence**: `idb-keyval` (IndexedDB) for the crate, `localStorage` (Zustand `persist`) for settings and theme
- **Drag and drop**: `@dnd-kit` for reordering the crate
- **State Management**: Zustand
- **Data Fetching**: React Query (`@tanstack/react-query` with `useInfiniteQuery` for pagination)

## Core Architecture & Directory Structure

```
src/
├── components/     # UI Components (React)
│   ├── MixtapeForm.tsx    # Cassette style & text input form
│   ├── MixtapePreview.tsx # Mixtape preview and export
│   ├── ModeTabs.tsx       # Mosaic / Mixtape mode tablist
│   ├── OptionCardGroup.tsx# Reusable accessible card selector
│   └── Spinner.tsx        # Shared accessible loading indicator
├── services/       # External API integrations & orchestration
│   ├── aiService.ts       # Gemini API transport & prompt builder
│   └── mockCassette.ts    # Lazily loaded canvas cassette preview
├── store/          # Zustand state stores & key resolution helpers
├── hooks/          # Custom React hooks (`useMosaicExport`)
├── utils/          # Image proxy, hi-res export swap, EXIF/download export pipeline
├── types/          # TypeScript definitions (`AppRoute`, providers, search results)
└── constants/      # Shared provider metadata, AI styles (`aiStyles.ts`), search regexes
```

### 1. State Management & Routing

State is managed globally using Zustand stores located in `src/store/`:

- `useCrateStore.ts`: Manages the selected albums ("The Crate"), handles adding/removing/reordering/atomic crate replacement (`replaceCrate`), and manages IndexedDB persistence via `CrateStorageService` while caching session blob URLs.
- `useTracklistStore.ts`: Manages the imported raw tracklist (lines of text).
- `useSettingsStore.ts`: Manages active API keys and enabled providers (`localStorage`), plus canonical `resolveApiKey` / `isProviderAvailable` helpers. Keys can also come from `VITE_*` env vars in local development; those are inlined into the bundle and must not be set for public builds.
- `useThemeStore.ts`: Manages Light/Dark mode (with a pre-paint `<script>` in `index.html` to prevent flash of wrong theme).

Navigation is modeled as a single discriminated union `AppRoute` in `App.tsx` (`mosaic` -> `search | canvas`, `mixtape` -> `form | preview`, or `help` with its `previous` route). `HelpView`, `MosaicCanvas`, and `MixtapePreview` are lazy-loaded via `React.lazy` so Markdown rendering and the Gemini SDK stay out of the initial bundle.

### 2. Search & Data Providers (Services)

The search functionality is designed as a multi-provider system:

- `SearchService.ts`: Parses the search query (supporting `artist:` and `album:` filters plus remaining free-text words), queries active providers (prioritizing `itunes`, `lastfm`, `discogs` before `musicbrainz`), deduplicates results, reports per-provider errors alongside `hasMore` pagination state, and resolves imported tracklists (`resolveTracklist`).
- **Providers**: Located in `src/services/`. Every provider extends `BaseProvider` and implements `SearchProvider`:
  - `ITunesProvider`: Keyless.
  - `LastFmProvider`: Requires API key.
  - `DiscogsProvider`: Requires API key.
  - `MusicBrainzProvider`: Keyless.
- **Rate Limiting**: Providers are throttled individually using `p-throttle` to comply with API usage guidelines.

### 3. Canvas & Exporting

- **Rendering**: `MosaicStage.tsx` renders the Konva Stage, Layer, and ID-tagged Images (`MosaicCanvas` sizes the stage via `ResizeObserver`).
- **CORS & Image Proxying**: To prevent canvas tainting, `fetchImageBlobData` in `src/utils/imageProxy.ts` tries direct CORS fetch first and falls back to `wsrv.nl` (remembering proxy-only hosts). During export, `hiResExport.ts` swaps 1200px tiles onto proxy-only nodes matched by album ID.
- **Format & EXIF Export (`src/utils/imageExport.ts`)**: `exportImageDataUrl` converts mismatched source MIME types (e.g. PNG -> JPEG) before download and injects length-capped ASCII or UTF-16BE `UNICODE` EXIF `UserComment` metadata via `piexifjs`.

### 4. AI Stylist (Gemini Integration)

- Prompt styles live in `src/constants/aiStyles.ts` separated into `MOSAIC_STYLES` (used by `AIPanel`) and `MIXTAPE_STYLES` (used by `MixtapeForm`).
- `aiService.ts` integrates with Google's Generative AI SDK and expects an image-to-image model returning `inlineData`.
- **Mixtape Mode**: `AIService.generateMixtape` generates a 600×400 placeholder canvas and delegates to `enhanceMosaic` with `AbortSignal` support.
- **Mock mode**: With no valid Gemini key (including `your_*` placeholders), `enhanceMosaic` dynamically imports `mockCassette.ts` to render a placeholder cassette, and `MixtapePreview` displays a status banner.
- **Response handling**: `extractImageDataUrl` picks the first part carrying `inlineData` and reports blocked prompts and finish reasons.
