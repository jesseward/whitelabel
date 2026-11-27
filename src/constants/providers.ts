import type { ApiKeyService, Provider } from "../types";

export interface ProviderMetadata {
  id: Provider;
  name: string;
  requiresKey: boolean;
  defaultEnabled: boolean;
  apiKeyService?: ApiKeyService;
}

export const PROVIDERS: Record<Provider, ProviderMetadata> = {
  lastfm: {
    id: "lastfm",
    name: "Last.fm",
    requiresKey: true,
    defaultEnabled: true,
    apiKeyService: "lastfm",
  },
  discogs: {
    id: "discogs",
    name: "Discogs",
    requiresKey: true,
    defaultEnabled: true,
    apiKeyService: "discogs",
  },
  musicbrainz: {
    id: "musicbrainz",
    name: "MusicBrainz",
    requiresKey: false,
    defaultEnabled: true,
  },
  itunes: {
    id: "itunes",
    name: "Apple iTunes",
    requiresKey: false,
    defaultEnabled: true,
  },
};

export const PROVIDER_LIST = Object.values(PROVIDERS);

export interface ApiKeyServiceMetadata {
  id: ApiKeyService;
  label: string;
  envVarName: string;
  placeholder: string;
  description: string;
  docsUrl: string;
  docsLinkText: string;
  getEnvValue: () => string;
}

export const API_KEY_SERVICES: readonly ApiKeyServiceMetadata[] = [
  {
    id: "lastfm",
    label: "Last.fm API Key",
    envVarName: "VITE_LASTFM_API_KEY",
    placeholder: "Enter your Last.fm API Key",
    description: "Required for Last.fm search.",
    docsUrl: "https://www.last.fm/api/account/create",
    docsLinkText: "Get key",
    getEnvValue: () => import.meta.env.VITE_LASTFM_API_KEY || "",
  },
  {
    id: "discogs",
    label: "Discogs Personal Access Token",
    envVarName: "VITE_DISCOGS_TOKEN",
    placeholder: "Enter your Discogs Token",
    description: "Required for Discogs search.",
    docsUrl: "https://www.discogs.com/settings/developers",
    docsLinkText: "Get token",
    getEnvValue: () => import.meta.env.VITE_DISCOGS_TOKEN || "",
  },
  {
    id: "gemini",
    label: "Google Gemini API Key",
    envVarName: "VITE_GEMINI_API_KEY",
    placeholder: "Enter your Gemini API Key",
    description: "Required for AI enhancements.",
    docsUrl: "https://aistudio.google.com/app/apikey",
    docsLinkText: "Get key",
    getEnvValue: () => import.meta.env.VITE_GEMINI_API_KEY || "",
  },
];

export const API_KEY_SERVICE_MAP: Record<
  ApiKeyService,
  ApiKeyServiceMetadata
> = {
  lastfm: API_KEY_SERVICES[0],
  discogs: API_KEY_SERVICES[1],
  gemini: API_KEY_SERVICES[2],
};
