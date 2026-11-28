import type { AlbumArt, SearchResult, SearchParams } from "../types";
import { BaseProvider } from "./baseProvider";

const CAA_URL = "https://coverartarchive.org/release/";
const SCORE_THRESHOLD = 60;

export interface MusicBrainzArtistCredit {
  name: string;
}

export interface MusicBrainzRelease {
  id: string;
  title: string;
  score: string;
  "artist-credit"?: MusicBrainzArtistCredit[];
}

export interface MusicBrainzSearchResponse {
  count?: number;
  releases?: MusicBrainzRelease[];
}

// Characters with special meaning in Lucene query syntax. Inside a quoted
// phrase only `\` and `"` matter, so escape those and leave the rest literal.
const escapePhrase = (value: string): string =>
  value.replace(/[\\"]/g, "\\$&");

export const buildMusicBrainzQuery = (params: SearchParams): string => {
  const clauses: string[] = [];

  if (params.artist) {
    clauses.push(`artistname:"${escapePhrase(params.artist)}"`);
  }
  if (params.album) {
    clauses.push(`release:"${escapePhrase(params.album)}"`);
  }

  const freeText =
    params.freeText ?? (!params.artist && !params.album ? params.query : "");
  const terms = freeText
    .trim()
    .split(/\s+/)
    .filter((term) => term.length > 0);

  if (clauses.length === 0 && terms.length === 1) {
    const escaped = escapePhrase(terms[0]);
    return `artistname:"${escaped}" OR release:"${escaped}"`;
  }

  for (const term of terms) {
    const escaped = escapePhrase(term);
    clauses.push(`(artistname:"${escaped}" OR release:"${escaped}")`);
  }

  return clauses.join(" AND ");
};

export const mapMusicBrainzReleases = (
  releases: MusicBrainzRelease[],
): AlbumArt[] => {
  if (!Array.isArray(releases)) return [];
  return releases
    .filter((r) => parseInt(r.score, 10) > SCORE_THRESHOLD)
    .map(
      (release): AlbumArt => ({
        id: `musicbrainz-${release.id}`,
        url: `${CAA_URL}${release.id}/front-500`,
        artist: release["artist-credit"]?.[0]?.name || "Unknown Artist",
        album: release.title,
        provider: "musicbrainz",
      }),
    );
};

export class MusicBrainzProvider extends BaseProvider {
  name = "musicbrainz" as const;
  rateLimit = { limit: 1, interval: 1000 };
  protected baseUrl = "https://musicbrainz.org/ws/2/release/";

  async search(params: SearchParams, page = 1): Promise<SearchResult> {
    const offset = (page - 1) * 30;
    const luceneQuery = buildMusicBrainzQuery(params);

    const queryParams = new URLSearchParams({
      query: luceneQuery,
      fmt: "json",
      limit: "30",
      offset: offset.toString(),
    });

    const data = await this.fetchJson<MusicBrainzSearchResponse>(
      `${this.baseUrl}?${queryParams.toString()}`,
    );

    const releases = Array.isArray(data.releases) ? data.releases : [];

    return {
      albums: mapMusicBrainzReleases(releases),
      totalResults: data.count ?? 0,
      page,
    };
  }
}
