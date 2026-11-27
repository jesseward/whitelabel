import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  SearchService,
  matchesAllWords,
  resetSearchThrottles,
} from "./searchService";
import type { Provider } from "../types";

const jsonResponse = (body: unknown) => ({
  ok: true,
  json: () => Promise.resolve(body),
});

const onlyProviders = (
  ...enabled: Provider[]
): Record<Provider, boolean> => ({
  itunes: enabled.includes("itunes"),
  lastfm: enabled.includes("lastfm"),
  discogs: enabled.includes("discogs"),
  musicbrainz: enabled.includes("musicbrainz"),
});

describe("SearchService", () => {
  beforeEach(() => {
    resetSearchThrottles();
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe("parseQuery", () => {
    it("should parse simple queries", () => {
      const result = SearchService.parseQuery("Boards of Canada");
      expect(result.query).toBe("Boards of Canada");
      expect(result.freeText).toBe("Boards of Canada");
      expect(result.artist).toBeUndefined();
    });

    it("should parse artist prefix", () => {
      const result = SearchService.parseQuery("artist:Autechre");
      expect(result.artist).toBe("Autechre");
      expect(result.freeText).toBeUndefined();
      expect(result.query).toBe("Autechre"); // Fallback when query is empty
    });

    it("should parse quoted artist prefix", () => {
      const result = SearchService.parseQuery('artist:"Aphex Twin"');
      expect(result.artist).toBe("Aphex Twin");
      expect(result.freeText).toBeUndefined();
    });

    it("should parse combined artist and album", () => {
      const result = SearchService.parseQuery("artist:Autechre album:Amber");
      expect(result.artist).toBe("Autechre");
      expect(result.album).toBe("Amber");
      expect(result.freeText).toBeUndefined();
    });

    it("should preserve remaining query text", () => {
      const result = SearchService.parseQuery("artist:Autechre something else");
      expect(result.artist).toBe("Autechre");
      expect(result.freeText).toBe("something else");
      expect(result.query).toBe("something else");
    });
  });

  describe("searchAll", () => {
    it("returns no results for a blank or whitespace-only query", async () => {
      expect(await SearchService.searchAll("")).toEqual({
        albums: [],
        page: 1,
        hasMore: false,
        errors: [],
      });
      expect(await SearchService.searchAll("   ")).toEqual({
        albums: [],
        page: 1,
        hasMore: false,
        errors: [],
      });
    });

    it("prefers iTunes over MusicBrainz when deduplicating identical artist and album", async () => {
      vi.mocked(globalThis.fetch).mockImplementation((url) => {
        const href = String(url);
        if (href.includes("itunes.apple.com")) {
          return Promise.resolve(
            jsonResponse({
              resultCount: 1,
              results: [
                {
                  collectionId: 10,
                  artistName: "Autechre",
                  collectionName: "Amber",
                  artworkUrl100: "https://itunes.test/100x100bb.jpg",
                },
              ],
            }) as unknown as Response,
          );
        }
        return Promise.resolve(
          jsonResponse({
            count: 1,
            releases: [
              {
                id: "mb-1",
                title: "Amber",
                score: "100",
                "artist-credit": [{ name: "Autechre" }],
              },
            ],
          }) as unknown as Response,
        );
      });

      const result = await SearchService.searchAll(
        "Autechre Amber",
        1,
        onlyProviders("itunes", "musicbrainz"),
      );

      expect(result.albums).toEqual([
        {
          id: "itunes-10",
          url: "https://itunes.test/600x600bb.jpg",
          artist: "Autechre",
          album: "Amber",
          provider: "itunes",
        },
      ]);
      expect(result.errors).toEqual([]);
    });

    it("filters combined artist prefix and free-text query without ignoring freeText", async () => {
      vi.mocked(globalThis.fetch).mockResolvedValue(
        jsonResponse({
          resultCount: 2,
          results: [
            {
              collectionId: 1,
              artistName: "Autechre",
              collectionName: "Amber",
              artworkUrl100: "https://itunes.test/amber-100x100bb.jpg",
            },
            {
              collectionId: 2,
              artistName: "Autechre",
              collectionName: "Tri Repetae",
              artworkUrl100: "https://itunes.test/tri-100x100bb.jpg",
            },
          ],
        }) as unknown as Response,
      );

      const result = await SearchService.searchAll(
        "artist:Autechre Amber",
        1,
        onlyProviders("itunes"),
      );

      expect(result.albums.map((a) => a.album)).toEqual(["Amber"]);
    });

    it("reports partial provider failures in errors while returning fulfilled results", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      vi.mocked(globalThis.fetch).mockImplementation((url) => {
        const href = String(url);
        if (href.includes("itunes.apple.com")) {
          return Promise.resolve(
            jsonResponse({
              resultCount: 1,
              results: [
                {
                  collectionId: 1,
                  artistName: "Autechre",
                  collectionName: "Amber",
                  artworkUrl100: "https://itunes.test/100x100bb.jpg",
                },
              ],
            }) as unknown as Response,
          );
        }
        return Promise.resolve({
          ok: false,
          status: 503,
          statusText: "Service Unavailable",
        } as Response);
      });

      const result = await SearchService.searchAll(
        "Autechre Amber",
        1,
        onlyProviders("itunes", "musicbrainz"),
      );

      expect(result.albums).toHaveLength(1);
      expect(result.errors).toEqual([
        {
          provider: "musicbrainz",
          message: "musicbrainz API error: Service Unavailable (503)",
        },
      ]);
    });

    it("computes hasMore based on page * 30 < totalResults and non-empty provider albums", async () => {
      vi.mocked(globalThis.fetch).mockResolvedValueOnce(
        jsonResponse({
          count: 60,
          releases: [
            {
              id: "mb-1",
              title: "Amber",
              score: "100",
              "artist-credit": [{ name: "Autechre" }],
            },
          ],
        }) as unknown as Response,
      );

      const page1 = await SearchService.searchAll(
        "Amber",
        1,
        onlyProviders("musicbrainz"),
      );
      expect(page1.hasMore).toBe(true);

      vi.mocked(globalThis.fetch).mockResolvedValueOnce(
        jsonResponse({
          count: 1,
          releases: [
            {
              id: "mb-1",
              title: "Amber",
              score: "100",
              "artist-credit": [{ name: "Autechre" }],
            },
          ],
        }) as unknown as Response,
      );

      const smallResult = await SearchService.searchAll(
        "Amber",
        1,
        onlyProviders("musicbrainz"),
      );
      expect(smallResult.hasMore).toBe(false);
    });
  });

  describe("resolveTracklist", () => {
    it("passes enabledProviders, skips blanks, warns on errors, caps at 50, and deduplicates by id", async () => {
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const enabled = onlyProviders("itunes");
      const sharedAlbum = {
        id: "itunes-1",
        url: "https://itunes.test/1.jpg",
        artist: "Autechre",
        album: "Amber",
        provider: "itunes" as const,
      };

      const searchAllSpy = vi
        .spyOn(SearchService, "searchAll")
        .mockImplementation(async (query) => {
          if (query === "Track 2") {
            throw new Error("boom");
          }
          if (query === "Track 3") {
            return {
              albums: [sharedAlbum],
              page: 1,
              hasMore: false,
              errors: [],
            };
          }
          return {
            albums: [
              query === "Track 1"
                ? sharedAlbum
                : { ...sharedAlbum, id: `itunes-${query}` },
            ],
            page: 1,
            hasMore: false,
            errors: [],
          };
        });

      const tracks = [
        "  ",
        "Track 1",
        "Track 2",
        "Track 3",
        ...Array.from({ length: 55 }, (_, i) => `Extra ${i + 1}`),
      ];

      const resolved = await SearchService.resolveTracklist(tracks, enabled);

      expect(searchAllSpy).toHaveBeenCalledTimes(50);
      expect(searchAllSpy).toHaveBeenCalledWith("Track 1", 1, enabled);
      expect(warnSpy).toHaveBeenCalledTimes(1);
      // Track 1 and Track 3 share id "itunes-1", Track 2 failed -> 48 unique albums
      expect(resolved).toHaveLength(48);
      expect(resolved[0]).toEqual(sharedAlbum);
    });
  });

  describe("matchesAllWords", () => {
    it("ignores quotes and punctuation in the query", () => {
      expect(matchesAllWords("Some Artist Say Hi", 'Say "Hi"')).toBe(true);
    });

    it("ignores punctuation in the result", () => {
      expect(matchesAllWords('EM XINH "SAY HI"', "say hi")).toBe(true);
    });

    it("requires every word to match", () => {
      expect(matchesAllWords("Autechre Amber", "autechre tri repetae")).toBe(
        false,
      );
    });

    it("matches non-latin text", () => {
      expect(matchesAllWords("Sigur Rós Ágætis byrjun", "rós")).toBe(true);
    });

    it("matches everything when the query has no words", () => {
      expect(matchesAllWords("Anything", '"" --')).toBe(true);
    });
  });
});
