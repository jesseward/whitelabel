import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import { useCrateStore } from "./store/useCrateStore";
import { SearchService } from "./services/searchService";

vi.mock("./services/searchService", () => ({
  SearchService: {
    searchAll: vi.fn(),
    resolveTracklist: vi.fn(),
  },
}));

const renderApp = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  );
};

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useCrateStore.setState({
      selectedAlbums: [],
      isHydrated: true,
      hydrate: vi.fn().mockResolvedValue(undefined),
    });
  });

  it("switches between Mosaic Creator and Mixtape Generator tabs", () => {
    renderApp();

    expect(screen.getByPlaceholderText(/artist: \/ album:/i)).toBeVisible();

    fireEvent.click(screen.getByRole("tab", { name: /mixtape generator/i }));
    expect(screen.getByLabelText(/mixtape title/i)).toBeVisible();

    fireEvent.click(screen.getByRole("tab", { name: /mosaic creator/i }));
    expect(screen.getByPlaceholderText(/artist: \/ album:/i)).toBeVisible();
  });

  it("returns to the previous route from Help and resets home via the logo", async () => {
    renderApp();

    fireEvent.click(screen.getByRole("tab", { name: /mixtape generator/i }));
    expect(screen.getByLabelText(/mixtape title/i)).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Help" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /← Back/i })).toBeVisible(),
    );

    fireEvent.click(screen.getByRole("button", { name: /← Back/i }));
    expect(screen.getByLabelText(/mixtape title/i)).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: /return to search/i }));
    expect(screen.getByPlaceholderText(/artist: \/ album:/i)).toBeVisible();
  });

  it("paginates search results with Load More Results", async () => {
    (SearchService.searchAll as Mock)
      .mockResolvedValueOnce({
        albums: [
          {
            id: "itunes-1",
            url: "https://example.com/1.jpg",
            artist: "Autechre",
            album: "Amber",
            provider: "itunes",
          },
        ],
        page: 1,
        hasMore: true,
        errors: [],
      })
      .mockResolvedValueOnce({
        albums: [
          {
            id: "itunes-2",
            url: "https://example.com/2.jpg",
            artist: "Autechre",
            album: "Tri Repetae",
            provider: "itunes",
          },
        ],
        page: 2,
        hasMore: false,
        errors: [],
      });

    renderApp();

    fireEvent.change(screen.getByLabelText("Search albums"), {
      target: { value: "Autechre" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /select amber by autechre/i }),
      ).toBeVisible(),
    );

    const loadMoreBtn = screen.getByRole("button", {
      name: /load more results/i,
    });
    fireEvent.click(loadMoreBtn);

    await waitFor(() =>
      expect(
        screen.getByRole("button", {
          name: /select tri repetae by autechre/i,
        }),
      ).toBeVisible(),
    );
    expect(SearchService.searchAll).toHaveBeenNthCalledWith(
      1,
      "Autechre",
      1,
      expect.any(Object),
    );
    expect(SearchService.searchAll).toHaveBeenNthCalledWith(
      2,
      "Autechre",
      2,
      expect.any(Object),
    );
  });

  it("shows empty-state guidance when no albums match and refetches on repeat submit", async () => {
    (SearchService.searchAll as Mock).mockResolvedValue({
      albums: [],
      page: 1,
      hasMore: false,
      errors: [],
    });

    renderApp();

    fireEvent.change(screen.getByLabelText("Search albums"), {
      target: { value: "nonexistent release" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() =>
      expect(screen.getByText("No matching albums found.")).toBeVisible(),
    );

    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() =>
      expect(SearchService.searchAll).toHaveBeenCalledTimes(2),
    );
  });

  it("populates the search bar and triggers search from quick-dig chips", async () => {
    (SearchService.searchAll as Mock).mockResolvedValue({
      albums: [],
      page: 1,
      hasMore: false,
      errors: [],
    });

    renderApp();

    fireEvent.click(screen.getByRole("button", { name: "A Tribe Called Quest" }));

    await waitFor(() =>
      expect(SearchService.searchAll).toHaveBeenCalledWith(
        "A Tribe Called Quest",
        1,
        expect.any(Object),
      ),
    );
    expect(screen.getByLabelText("Search albums")).toHaveValue(
      "A Tribe Called Quest",
    );
  });
});
