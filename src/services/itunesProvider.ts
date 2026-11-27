import type { AlbumArt, SearchResult, SearchParams } from "../types";
import { BaseProvider } from "./baseProvider";

export interface ITunesResult {
  collectionId?: number;
  artistName?: string;
  collectionName?: string;
  artworkUrl100?: string;
}

export interface ITunesSearchResponse {
  resultCount?: number;
  results?: ITunesResult[];
}

export const mapITunesAlbums = (results: ITunesResult[]): AlbumArt[] => {
  if (!Array.isArray(results)) return [];

  const seenCollectionIds = new Set<number>();
  const albums: AlbumArt[] = [];

  for (const result of results) {
    if (
      result.collectionId === undefined ||
      !result.artistName ||
      !result.collectionName ||
      seenCollectionIds.has(result.collectionId)
    ) {
      continue;
    }
    seenCollectionIds.add(result.collectionId);
    albums.push({
      id: `itunes-${result.collectionId}`,
      url: result.artworkUrl100?.replace("100x100bb", "600x600bb") ?? "",
      artist: result.artistName,
      album: result.collectionName,
      provider: "itunes",
    });
  }

  return albums;
};

export class ITunesProvider extends BaseProvider {
  name = "itunes" as const;
  // Apple limits unauthenticated Search API traffic to ~20 requests/minute.
  rateLimit = { limit: 1, interval: 3000 };
  protected baseUrl = "https://itunes.apple.com/search";

  async search(params: SearchParams, page = 1): Promise<SearchResult> {
    // Apple's Search API ignores `offset`, so page > 1 would only repeat page 1.
    if (page > 1) {
      return { albums: [], totalResults: 0, page };
    }

    const term =
      [params.artist, params.album, params.freeText]
        .filter(Boolean)
        .join(" ") || params.query;

    const queryParams = new URLSearchParams({
      term,
      media: "music",
      // Query both albums and songs in one request: Apple's album index omits
      // many releases that surface reliably via song collection metadata.
      entity: "album,song",
      limit: "50",
    });

    const data = await this.fetchJson<ITunesSearchResponse>(
      `${this.baseUrl}?${queryParams.toString()}`,
    );
    const results = Array.isArray(data.results) ? data.results : [];
    const albums = mapITunesAlbums(results);

    return {
      albums,
      totalResults: albums.length,
      page,
    };
  }
}
