export type AppRoute =
  | { kind: "mosaic"; step: "search" | "canvas" }
  | { kind: "mixtape"; step: "form" | "preview" }
  | { kind: "help"; previous: Exclude<AppRoute, { kind: "help" }> };

export type Provider = "lastfm" | "discogs" | "musicbrainz" | "itunes";

export type ApiKeyService = "lastfm" | "discogs" | "gemini";

export interface AlbumArt {
  id: string;
  url: string;
  localUrl?: string;
  artist: string;
  album: string;
  provider: Provider;
}

export interface SearchResult {
  albums: AlbumArt[];
  totalResults: number;
  page: number;
}

export interface ProviderSearchError {
  provider: Provider;
  message: string;
}

export interface AggregatedSearchResult {
  albums: AlbumArt[];
  page: number;
  hasMore: boolean;
  errors: ProviderSearchError[];
}

export interface SearchParams {
  query: string;
  artist?: string;
  album?: string;
  freeText?: string;
}

export interface SearchProvider {
  name: Provider;
  search(params: SearchParams, page?: number): Promise<SearchResult>;
  rateLimit: {
    limit: number;
    interval: number;
  };
}
