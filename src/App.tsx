import { useState, useEffect, useMemo, lazy, Suspense } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { SearchBar } from "./components/SearchBar";
import { AlbumGrid } from "./components/AlbumGrid";
import { Crate } from "./components/Crate";
import { SettingsDialog } from "./components/SettingsDialog";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { ModeTabs } from "./components/ModeTabs";
import { MixtapeForm, type MixtapeConfig } from "./components/MixtapeForm";
import { Spinner } from "./components/Spinner";
import { SearchService } from "./services/searchService";
import { PROVIDER_LIST, PROVIDERS } from "./constants/providers";
import { useCrateStore } from "./store/useCrateStore";
import { useThemeStore } from "./store/useThemeStore";
import {
  isProviderAvailable,
  useSettingsStore,
} from "./store/useSettingsStore";
import type { AlbumArt, AppRoute } from "./types";

const HelpView = lazy(() =>
  import("./components/HelpView").then((module) => ({
    default: module.HelpView,
  })),
);

const MosaicCanvas = lazy(() =>
  import("./components/MosaicCanvas").then((module) => ({
    default: module.MosaicCanvas,
  })),
);

const MixtapePreview = lazy(() =>
  import("./components/MixtapePreview").then((module) => ({
    default: module.MixtapePreview,
  })),
);

const LazyFallback = () => (
  <div className="flex items-center justify-center h-96">
    <Spinner sizeClass="h-12 w-12" />
  </div>
);

function App() {
  const [route, setRoute] = useState<AppRoute>({
    kind: "mosaic",
    step: "search",
  });
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [mixtapeConfig, setMixtapeConfig] = useState<MixtapeConfig | null>(
    null,
  );

  const selectedAlbums = useCrateStore((state) => state.selectedAlbums);
  const addAlbum = useCrateStore((state) => state.addAlbum);
  const hydrate = useCrateStore((state) => state.hydrate);
  const isHydrated = useCrateStore((state) => state.isHydrated);

  const { theme } = useThemeStore();
  const { enabledProviders, apiKeys } = useSettingsStore();
  const hasActiveProviders = PROVIDER_LIST.some(
    (p) => enabledProviders[p.id] && isProviderAvailable(p.id, apiKeys),
  );

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
  }, [theme]);

  const {
    data,
    isLoading,
    isError,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["albums", searchQuery, enabledProviders],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      SearchService.searchAll(searchQuery, pageParam, enabledProviders),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    enabled: searchQuery.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  const handleSearch = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    setSearchInput(rawQuery);
    if (trimmed && trimmed === searchQuery) {
      void refetch();
    } else {
      setSearchQuery(trimmed);
    }
  };

  const albums = useMemo(() => {
    if (!data) return [];
    const seenIds = new Set<string>();
    const seenKeys = new Set<string>();
    const combined: AlbumArt[] = [];

    for (const page of data.pages) {
      for (const album of page.albums) {
        const key = `${album.artist.toLowerCase()}-${album.album.toLowerCase()}`;
        if (seenIds.has(album.id) || seenKeys.has(key)) continue;
        seenIds.add(album.id);
        seenKeys.add(key);
        combined.push(album);
      }
    }

    return combined;
  }, [data]);

  const providerErrors = data?.pages[data.pages.length - 1]?.errors ?? [];

  if (!isHydrated) {
    return (
      <div className="min-h-screen zine-paper bg-[var(--paper)] text-[var(--ink)] flex items-center justify-center">
        <Spinner sizeClass="h-12 w-12" label="Loading application" />
      </div>
    );
  }

  return (
    <div className="min-h-screen zine-paper bg-[var(--paper)] text-[var(--ink)] selection:bg-[var(--riso-yellow)] selection:text-[#111110] transition-colors duration-200 flex flex-col">
      <div className="border-b-[3px] border-[var(--ink)] bg-[var(--paper)]">
        <div className="max-w-7xl mx-auto w-full px-4 md:px-8">
          <Header
            route={route}
            onNavigateHome={() => setRoute({ kind: "mosaic", step: "search" })}
            onOpenHelp={() =>
              setRoute((prev) =>
                prev.kind === "help" ? prev : { kind: "help", previous: prev },
              )
            }
            onBack={() =>
              setRoute((prev) =>
                prev.kind === "help"
                  ? prev.previous
                  : { kind: "mosaic", step: "search" },
              )
            }
            onOpenSettings={() => setIsSettingsOpen(true)}
          />

          {route.kind !== "help" && (
            <ModeTabs
              activeMode={route.kind}
              onSelectMode={(mode) =>
                setRoute(
                  mode === "mosaic"
                    ? { kind: "mosaic", step: "search" }
                    : { kind: "mixtape", step: "form" },
                )
              }
            />
          )}
        </div>
      </div>

      <SettingsDialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <main className="max-w-7xl mx-auto flex-grow w-full">
        {route.kind === "mosaic" && route.step === "search" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-full">
            <div className="lg:col-span-8 p-4 md:p-8">
              <SearchBar
                value={searchInput}
                onChange={setSearchInput}
                onSearch={handleSearch}
              />

              {isError && (
                <div
                  role="alert"
                  className="bg-[var(--riso-red)] text-white border-2 border-[var(--ink)] zine-shadow-sm p-4 mb-6 font-['JetBrains_Mono'] text-xs font-bold"
                >
                  ERROR SEARCHING FOR ALBUMS:{" "}
                  {error instanceof Error ? error.message : String(error)}
                </div>
              )}

              {providerErrors.length > 0 && (
                <p
                  role="status"
                  className="text-xs font-['JetBrains_Mono'] font-bold text-[#111110] bg-[var(--riso-yellow)] border-2 border-[var(--ink)] zine-shadow-sm p-3 mb-6"
                >
                  Some providers failed:{" "}
                  {providerErrors
                    .map(
                      (err) =>
                        `${PROVIDERS[err.provider]?.name ?? err.provider} (${err.message})`,
                    )
                    .join(", ")}
                </p>
              )}

              <AlbumGrid
                albums={albums}
                onSelect={addAlbum}
                isLoading={isLoading}
                hasSearched={searchQuery.length > 0}
                hasActiveProviders={hasActiveProviders}
                hasMore={hasNextPage}
                isLoadingMore={isFetchingNextPage}
                onLoadMore={() => fetchNextPage()}
                onQuickSearch={handleSearch}
              />
            </div>

            <div className="lg:col-span-4">
              <Crate
                onGenerate={() =>
                  setRoute({ kind: "mosaic", step: "canvas" })
                }
              />
            </div>
          </div>
        ) : (
          <div className="px-4 md:px-8 py-6 md:py-8">
            {route.kind === "help" && (
              <Suspense fallback={<LazyFallback />}>
                <HelpView />
              </Suspense>
            )}

            {route.kind === "mosaic" && route.step === "canvas" && (
              <div className="flex flex-col items-center">
                <div className="w-full flex flex-wrap items-baseline justify-between gap-2 mb-6 pb-3 border-b-2 border-[var(--ink)]">
                  <h2 className="font-['Anton'] text-3xl md:text-4xl uppercase tracking-wide text-[var(--ink)]">
                    PREVIEW YOUR ARTWORK
                  </h2>
                  <span className="font-['JetBrains_Mono'] text-xs font-bold uppercase text-[var(--ink-muted)]">
                    // {selectedAlbums.length} SLEEVES LOADED
                  </span>
                </div>
                <Suspense fallback={<LazyFallback />}>
                  <MosaicCanvas albums={selectedAlbums} />
                </Suspense>
              </div>
            )}

            {route.kind === "mixtape" && route.step === "form" && (
              <MixtapeForm
                initialValues={mixtapeConfig ?? undefined}
                onGenerate={(config) => {
                  setMixtapeConfig(config);
                  setRoute({ kind: "mixtape", step: "preview" });
                }}
              />
            )}

            {route.kind === "mixtape" &&
              route.step === "preview" &&
              mixtapeConfig && (
                <div className="flex flex-col items-center w-full">
                  <Suspense fallback={<LazyFallback />}>
                    <MixtapePreview
                      title={mixtapeConfig.title}
                      dj={mixtapeConfig.dj}
                      extra={mixtapeConfig.extra}
                      style={mixtapeConfig.style}
                      onBack={() =>
                        setRoute({ kind: "mixtape", step: "form" })
                      }
                    />
                  </Suspense>
                </div>
              )}
          </div>
        )}
      </main>

      <div className="px-4 md:px-8">
        <Footer />
      </div>
    </div>
  );
}

export default App;
