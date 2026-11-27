import type {
  SearchProvider,
  SearchParams,
  SearchResult,
  Provider,
} from "../types";

/**
 * Base class for all music database providers to reduce boilerplate.
 */
export abstract class BaseProvider implements SearchProvider {
  abstract name: Provider;
  abstract rateLimit: { limit: number; interval: number };
  protected abstract baseUrl: string;

  /**
   * Universal fetch wrapper with basic error handling
   */
  protected async fetchJson<T>(
    url: string,
    options: RequestInit = {},
  ): Promise<T> {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(
        `${this.name} API error: ${response.statusText} (${response.status})`,
      );
    }

    return response.json();
  }

  abstract search(params: SearchParams, page?: number): Promise<SearchResult>;
}
