import type { AlbumArt, SearchResult, SearchParams } from "../types";
import { BaseProvider } from "./baseProvider";
import { resolveApiKey } from "../store/useSettingsStore";

export interface LastFmImage {
  "#text": string;
  size: string;
}

export interface LastFmAlbumMatch {
  mbid: string;
  url: string;
  artist: string;
  name: string;
  image: LastFmImage[];
}

export interface LastFmSearchResponse {
  // Last.fm reports errors (bad key, rate limit) as HTTP 200 with these fields
  error?: number;
  message?: string;
  results?: {
    "opensearch:totalResults": string;
    albummatches?: {
      album?: LastFmAlbumMatch[];
    };
  };
}

export const mapLastFmAlbums = (data: LastFmSearchResponse): AlbumArt[] => {
  const albumList = data.results?.albummatches?.album;
  return (Array.isArray(albumList) ? albumList : []).map(
    (album): AlbumArt => ({
      id: `lastfm-${album.mbid || album.url}`,
      url:
        album.image?.find((img) => img.size === "extralarge")?.["#text"] ||
        album.image?.[0]?.["#text"] ||
        "",
      artist: album.artist,
      album: album.name,
      provider: "lastfm",
    }),
  );
};

export class LastFmProvider extends BaseProvider {
  name = "lastfm" as const;
  rateLimit = { limit: 5, interval: 1000 };
  protected baseUrl = "https://ws.audioscrobbler.com/2.0/";

  async search(params: SearchParams, page = 1): Promise<SearchResult> {
    const apiKey = resolveApiKey("lastfm");
    if (!apiKey) return { albums: [], totalResults: 0, page };

    const searchTerm = params.album || params.query;
    const queryParams = new URLSearchParams({
      method: "album.search",
      album: searchTerm,
      api_key: apiKey,
      format: "json",
      page: page.toString(),
      limit: "30",
    });

    const data = await this.fetchJson<LastFmSearchResponse>(
      `${this.baseUrl}?${queryParams.toString()}`,
    );

    if (data.error || !data.results) {
      throw new Error(
        `${this.name} API error: ${data.message ?? "unexpected response"}${
          data.error ? ` (${data.error})` : ""
        }`,
      );
    }

    return {
      albums: mapLastFmAlbums(data),
      totalResults: parseInt(data.results["opensearch:totalResults"], 10) || 0,
      page,
    };
  }
}
