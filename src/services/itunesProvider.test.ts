import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { ITunesProvider, mapITunesAlbums } from "./itunesProvider";

describe("ITunesProvider", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("queries entity=album,song, upgrades artwork URLs, and deduplicates tracks by collectionId", async () => {
    (globalThis.fetch as Mock).mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          resultCount: 3,
          results: [
            {
              collectionId: 7,
              artistName: "Autechre",
              collectionName: "Amber",
              artworkUrl100: "https://img/100x100bb.jpg",
            },
            {
              collectionId: 7,
              artistName: "Autechre",
              collectionName: "Amber",
              artworkUrl100: "https://img/100x100bb.jpg",
            },
            {
              collectionId: 8,
              artistName: "Autechre",
              collectionName: "Lp5",
              artworkUrl100: "https://img/lp5-100x100bb.jpg",
            },
          ],
        }),
    });

    const result = await new ITunesProvider().search({ query: "autechre" });
    const url = new URL((globalThis.fetch as Mock).mock.calls[0][0] as string);
    expect(url.searchParams.get("entity")).toBe("album,song");
    expect(url.searchParams.has("offset")).toBe(false);
    expect(result).toEqual({
      albums: [
        {
          id: "itunes-7",
          url: "https://img/600x600bb.jpg",
          artist: "Autechre",
          album: "Amber",
          provider: "itunes",
        },
        {
          id: "itunes-8",
          url: "https://img/lp5-600x600bb.jpg",
          artist: "Autechre",
          album: "Lp5",
          provider: "itunes",
        },
      ],
      totalResults: 2,
      page: 1,
    });
  });

  it("short-circuits page > 1 without hitting the network", async () => {
    const result = await new ITunesProvider().search({ query: "amber" }, 2);
    expect(result).toEqual({ albums: [], totalResults: 0, page: 2 });
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("rejects on API failure so callers can report it", async () => {
    (globalThis.fetch as Mock).mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Server Error",
    });

    await expect(
      new ITunesProvider().search({ query: "amber" }),
    ).rejects.toThrow("itunes API error");
  });

  it("handles missing artworkUrl100, incomplete records, and missing results safely", async () => {
    (globalThis.fetch as Mock).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    });

    const result = await new ITunesProvider().search({ query: "amber" });
    expect(result).toEqual({ albums: [], totalResults: 0, page: 1 });

    expect(
      mapITunesAlbums([
        { collectionId: 1, artistName: "A", collectionName: "B" },
        { artistName: "No Collection" },
      ]),
    ).toEqual([
      {
        id: "itunes-1",
        url: "",
        artist: "A",
        album: "B",
        provider: "itunes",
      },
    ]);
  });
});
