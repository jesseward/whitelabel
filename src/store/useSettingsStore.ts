import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ApiKeyService, Provider } from "../types";
import { API_KEY_SERVICE_MAP, PROVIDERS } from "../constants/providers";

interface SettingsState {
  enabledProviders: Record<Provider, boolean>;
  apiKeys: Record<ApiKeyService, string>;
  toggleProvider: (provider: Provider) => void;
  setApiKey: (service: ApiKeyService, key: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      enabledProviders: {
        lastfm: PROVIDERS.lastfm.defaultEnabled,
        discogs: PROVIDERS.discogs.defaultEnabled,
        musicbrainz: PROVIDERS.musicbrainz.defaultEnabled,
        itunes: PROVIDERS.itunes.defaultEnabled,
      },
      apiKeys: {
        lastfm: "",
        discogs: "",
        gemini: "",
      },
      toggleProvider: (provider) =>
        set((state) => ({
          enabledProviders: {
            ...state.enabledProviders,
            [provider]: !state.enabledProviders[provider],
          },
        })),
      setApiKey: (service, key) =>
        set((state) => ({
          apiKeys: {
            ...state.apiKeys,
            [service]: key,
          },
        })),
    }),
    {
      name: "whitelabel-settings",
      version: 1, // Increment to invalidate old storage containing 'theaudiodb'
    },
  ),
);

/** True when a configured key is blank or an unreplaced template placeholder. */
export const isPlaceholderKey = (key: string): boolean => {
  const trimmed = key.trim();
  return !trimmed || trimmed.startsWith("your_");
};

/** Returns the active key from settings (or `.env` fallback), or `""` if missing/placeholder. */
export const resolveApiKey = (
  service: ApiKeyService,
  apiKeys?: Record<ApiKeyService, string>,
): string => {
  const storeKey = (apiKeys ?? useSettingsStore.getState().apiKeys)[service];
  if (!isPlaceholderKey(storeKey)) return storeKey.trim();

  const envKey = API_KEY_SERVICE_MAP[service].getEnvValue();
  return isPlaceholderKey(envKey) ? "" : envKey.trim();
};

/** True when a non-placeholder key is supplied via Vite env vars. */
export const hasEnvApiKey = (service: ApiKeyService): boolean =>
  !isPlaceholderKey(API_KEY_SERVICE_MAP[service].getEnvValue());

/** True when a provider either requires no key or has a valid key available. */
export const isProviderAvailable = (
  provider: Provider,
  apiKeys?: Record<ApiKeyService, string>,
): boolean => {
  const meta = PROVIDERS[provider];
  if (!meta.requiresKey || !meta.apiKeyService) return true;
  return Boolean(resolveApiKey(meta.apiKeyService, apiKeys));
};
