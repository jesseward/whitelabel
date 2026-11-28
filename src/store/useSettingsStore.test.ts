import { describe, it, expect, beforeEach } from "vitest";
import {
  useSettingsStore,
  resolveApiKey,
  isProviderAvailable,
  isPlaceholderKey,
} from "./useSettingsStore";

describe("useSettingsStore", () => {
  beforeEach(() => {
    useSettingsStore.setState({
      enabledProviders: {
        lastfm: true,
        discogs: true,
        musicbrainz: true,
        itunes: true,
      },
      apiKeys: {
        lastfm: "",
        discogs: "",
        gemini: "",
      },
    });
  });

  it("should initialize with default values", () => {
    const state = useSettingsStore.getState();
    expect(state.enabledProviders.lastfm).toBe(true);
    expect(state.apiKeys.lastfm).toBe("");
  });

  it("should toggle providers", () => {
    const store = useSettingsStore.getState();
    expect(store.enabledProviders.lastfm).toBe(true);

    store.toggleProvider("lastfm");
    expect(useSettingsStore.getState().enabledProviders.lastfm).toBe(false);

    store.toggleProvider("lastfm");
    expect(useSettingsStore.getState().enabledProviders.lastfm).toBe(true);
  });

  it("should set API keys", () => {
    const store = useSettingsStore.getState();
    store.setApiKey("lastfm", "test-key-123");
    expect(useSettingsStore.getState().apiKeys.lastfm).toBe("test-key-123");
  });

  it("should update multiple keys independently", () => {
    const store = useSettingsStore.getState();
    store.setApiKey("lastfm", "key1");
    store.setApiKey("discogs", "key2");

    const state = useSettingsStore.getState();
    expect(state.apiKeys.lastfm).toBe("key1");
    expect(state.apiKeys.discogs).toBe("key2");
    expect(state.apiKeys.gemini).toBe("");
  });

  it("treats blank and your_* values as placeholder keys", () => {
    expect(isPlaceholderKey("")).toBe(true);
    expect(isPlaceholderKey("   ")).toBe(true);
    expect(isPlaceholderKey("your_api_key")).toBe(true);
    expect(isPlaceholderKey("real-key")).toBe(false);
  });

  it("resolves keys and provider availability consistently", () => {
    expect(resolveApiKey("lastfm")).toBe("");
    expect(isProviderAvailable("lastfm")).toBe(false);
    expect(isProviderAvailable("itunes")).toBe(true);

    useSettingsStore.getState().setApiKey("lastfm", "your_lastfm_key");
    expect(resolveApiKey("lastfm")).toBe("");
    expect(isProviderAvailable("lastfm")).toBe(false);

    useSettingsStore.getState().setApiKey("lastfm", "  actual-key  ");
    expect(resolveApiKey("lastfm")).toBe("actual-key");
    expect(isProviderAvailable("lastfm")).toBe(true);
  });
});
