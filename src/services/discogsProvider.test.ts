import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  type Mock,
} from "vitest";
import { DiscogsProvider, mapDiscogsAlbums } from "./discogsProvider";
import { useSettingsStore } from "../store/useSettingsStore";

const jsonResponse = (body: unknown) => ({
  ok: true,
  json: () => Promise.resolve(body),
});

describe("DiscogsProvider", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    vi.stubEnv("VITE_DISCOGS_TOKEN", "");
    useSettingsStore.setState({
      apiKeys: { lastfm: "", discogs: "token", gemini: "" },
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("returns empty results without calling fetch when no token is configured", async () => {
    useSettingsStore.setState({
      apiKeys: { lastfm: "", discogs: "", gemini: "" },
    });

    const result = await new DiscogsProvider().search({ query: "amber" });
    expect(result).toEqual({ albums: [], totalResults: 0, page: 1 });
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("splits Artist - Album titles including multiple hyphens and fallback artist", async () => {
    (globalThis.fetch as Mock).mockResolvedValue(
      jsonResponse({
        pagination: { items: 2 },
        results: [
          {
            id: 1,
            title: "Artist Name - Album - Deluxe Edition",
            cover_image: "https://img/1.jpg",
          },
          {
            id: 2,
            title: "Standalone Album",
            cover_image: "https://img/2.jpg",
          },
        ],
      }),
    );

    const result = await new DiscogsProvider().search({ query: "album" });
    expect(result).toEqual({
      albums: [
        {
          id: "discogs-1",
          url: "https://img/1.jpg",
          artist: "Artist Name",
          album: "Album - Deluxe Edition",
          provider: "discogs",
        },
        {
          id: "discogs-2",
          url: "https://img/2.jpg",
          artist: "Unknown Artist",
          album: "Standalone Album",
          provider: "discogs",
        },
      ],
      totalResults: 2,
      page: 1,
    });
  });

  it("handles empty or missing results and pagination safely", async () => {
    (globalThis.fetch as Mock).mockResolvedValue(jsonResponse({}));

    const result = await new DiscogsProvider().search({ query: "amber" });
    expect(result).toEqual({ albums: [], totalResults: 0, page: 1 });
    expect(mapDiscogsAlbums({})).toEqual([]);
    expect(mapDiscogsAlbums({ results: [] })).toEqual([]);
  });

  it("throws on HTTP error", async () => {
    (globalThis.fetch as Mock).mockResolvedValue({
      ok: false,
      status: 401,
      statusText: "Unauthorized",
    });

    await expect(
      new DiscogsProvider().search({ query: "amber" }),
    ).rejects.toThrow("discogs API error: Unauthorized (401)");
  });
});
