import pThrottle from "p-throttle";
import type {
  SearchProvider,
  AlbumArt,
  SearchParams,
  Provider,
  ProviderSearchError,
  AggregatedSearchResult,
} from "../types";
import { LastFmProvider } from "./lastfmProvider";
import { DiscogsProvider } from "./discogsProvider";
import { MusicBrainzProvider } from "./musicbrainzProvider";
import { ITunesProvider } from "./itunesProvider";
import { SEARCH_CONFIG } from "../constants/searchConfig";

const providerInstances = [
  new ITunesProvider(),
  new LastFmProvider(),
  new DiscogsProvider(),
  new MusicBrainzProvider(),
];

const createProviders = (): {
  provider: SearchProvider;
  throttle: ReturnType<typeof pThrottle>;
}[] =>
  providerInstances.map((provider) => ({
    provider,
    throttle: pThrottle(provider.rateLimit),
  }));

let providers = createProviders();

/** Test helper: reset provider rate-limiters between test cases. */
export const resetSearchThrottles = (): void => {
  providers = createProviders();
};

// Lowercase and replace punctuation with spaces so that a query like
// `Say "Hi"` matches a result titled `Say Hi` (and vice versa).
const normalizeForMatch = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** True when every word of the query appears somewhere in the haystack. */
export const matchesAllWords = (haystack: string, query: string): boolean => {
  const normalizedHaystack = normalizeForMatch(haystack);
  return normalizeForMatch(query)
    .split(" ")
    .filter((word) => word.length > 0)
    .every((word) => normalizedHaystack.includes(word));
};

export const SearchService = {
  parseQuery(rawQuery: string): SearchParams {
    const params: SearchParams = { query: rawQuery };
    let remaining = rawQuery;

    const artistMatch = remaining.match(SEARCH_CONFIG.REGEX.ARTIST);
    if (artistMatch) {
      params.artist = (
        artistMatch[1] ||
        artistMatch[2] ||
        artistMatch[3]
      ).trim();
      remaining = remaining.replace(artistMatch[0], " ");
    }

    const albumMatch = remaining.match(SEARCH_CONFIG.REGEX.ALBUM);
    if (albumMatch) {
      params.album = (albumMatch[1] || albumMatch[2] || albumMatch[3]).trim();
      remaining = remaining.replace(albumMatch[0], " ");
    }

    remaining = remaining.replace(/\s+/g, " ").trim();
    params.freeText = remaining || undefined;
    // Use extracted field as primary query when no free-text words remain.
    params.query = remaining || params.artist || params.album || "";

    return params;
  },

  searchAll: async (
    rawQuery: string,
    page = 1,
    enabledProviders?: Record<Provider, boolean>,
  ): Promise<AggregatedSearchResult> => {
    const trimmedQuery = rawQuery.trim();
    if (!trimmedQuery) {
      return { albums: [], page, hasMore: false, errors: [] };
    }

    const searchParams = SearchService.parseQuery(trimmedQuery);

    const activeProviders = providers.filter(
      ({ provider }) => !enabledProviders || enabledProviders[provider.name],
    );

    const results = await Promise.allSettled(
      activeProviders.map(({ provider, throttle }) =>
        throttle(() => provider.search(searchParams, page))(),
      ),
    );

    const allAlbums: AlbumArt[] = [];
    const errors: ProviderSearchError[] = [];
    let hasMore = false;

    results.forEach((result, index) => {
      const provider = activeProviders[index].provider;
      if (result.status === "fulfilled") {
        allAlbums.push(...result.value.albums);
        if (
          result.value.albums.length > 0 &&
          page * 30 < result.value.totalResults
        ) {
          hasMore = true;
        }
      } else {
        const reason = result.reason;
        console.error(`${provider.name} search failed:`, reason);
        errors.push({
          provider: provider.name,
          message: reason instanceof Error ? reason.message : String(reason),
        });
      }
    });

    const filteredAlbums = allAlbums.filter((album) => {
      if (!album.url) return false;

      if (
        SEARCH_CONFIG.PLACEHOLDERS.some((p) =>
          album.url.toLowerCase().includes(p),
        )
      ) {
        return false;
      }

      if (
        searchParams.artist &&
        !normalizeForMatch(album.artist).includes(
          normalizeForMatch(searchParams.artist),
        )
      ) {
        return false;
      }

      if (
        searchParams.album &&
        !normalizeForMatch(album.album).includes(
          normalizeForMatch(searchParams.album),
        )
      ) {
        return false;
      }

      if (
        searchParams.freeText &&
        !matchesAllWords(`${album.artist} ${album.album}`, searchParams.freeText)
      ) {
        return false;
      }

      if (
        !searchParams.artist &&
        !searchParams.album &&
        !searchParams.freeText &&
        !matchesAllWords(`${album.artist} ${album.album}`, searchParams.query)
      ) {
        return false;
      }

      return true;
    });

    const seen = new Set<string>();
    const albums = filteredAlbums.filter((album) => {
      const key = `${album.artist.toLowerCase()}-${album.album.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return { albums, page, hasMore, errors };
  },

  resolveTracklist: async (
    tracks: string[],
    enabledProviders?: Record<Provider, boolean>,
  ): Promise<AlbumArt[]> => {
    const queries = tracks
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .slice(0, 50);

    const BATCH_SIZE = 5;
    const resolved: AlbumArt[] = [];
    const seenIds = new Set<string>();

    for (let i = 0; i < queries.length; i += BATCH_SIZE) {
      const batch = queries.slice(i, i + BATCH_SIZE);
      const batchResults = await Promise.all(
        batch.map(async (query) => {
          try {
            const { albums } = await SearchService.searchAll(
              query,
              1,
              enabledProviders,
            );
            return albums[0] ?? null;
          } catch (err) {
            console.warn(`Failed to resolve track "${query}":`, err);
            return null;
          }
        }),
      );

      for (const album of batchResults) {
        if (album && !seenIds.has(album.id)) {
          seenIds.add(album.id);
          resolved.push(album);
        }
      }
    }

    return resolved;
  },
};
