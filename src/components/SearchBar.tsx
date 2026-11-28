import React, { useState } from "react";
import {
  isProviderAvailable,
  useSettingsStore,
} from "../store/useSettingsStore";
import { PROVIDER_LIST } from "../constants/providers";
import { ProviderIcon } from "./ProviderIcon";

interface SearchBarProps {
  onSearch: (query: string) => void;
  value?: string;
  onChange?: (query: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  value,
  onChange,
}) => {
  const [internalQuery, setInternalQuery] = useState("");
  const [showTips, setShowTips] = useState(false);
  const { enabledProviders, toggleProvider, apiKeys } = useSettingsStore();

  const query = value ?? internalQuery;
  const updateQuery = (next: string) => {
    if (value === undefined) setInternalQuery(next);
    onChange?.(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div className="mb-8">
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            aria-label="Search albums"
            placeholder="Search or use artist: / album: filters..."
            className="flex-1 px-4 py-3.5 border-[2.5px] border-[var(--ink)] bg-[var(--paper-raised)] text-[var(--ink)] placeholder:text-[var(--ink-muted)] font-['JetBrains_Mono'] font-bold text-sm md:text-base zine-shadow-sm focus:outline-none focus:bg-[var(--paper-raised)]"
          />
          <button
            type="submit"
            className="px-7 py-3.5 bg-[var(--riso-red)] hover:bg-[var(--riso-red-hover)] text-white border-[2.5px] border-[var(--ink)] font-['JetBrains_Mono'] font-extrabold text-sm uppercase tracking-widest zine-shadow zine-press cursor-pointer"
          >
            Search
          </button>
        </div>
      </form>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-['JetBrains_Mono'] text-[11px] font-extrabold text-[var(--ink-muted)] uppercase tracking-widest mr-1 w-full md:w-auto">
            Providers:
          </span>
          {PROVIDER_LIST.map((p) => {
            const isDisabled = !isProviderAvailable(p.id, apiKeys);
            const isPressed = enabledProviders[p.id] && !isDisabled;
            const isRedRiso = p.id === "discogs" || p.id === "lastfm";

            const stateClasses = isDisabled
              ? "border-dashed opacity-55 cursor-not-allowed bg-[var(--paper-sunk)] text-[var(--ink-muted)]"
              : isPressed
                ? isRedRiso
                  ? "bg-[var(--riso-red)] text-white zine-shadow-sm"
                  : "bg-[var(--riso-yellow)] text-[#111110] zine-shadow-sm"
                : "bg-[var(--paper-raised)] text-[var(--ink-muted)] hover:bg-[var(--paper-sunk)]";

            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={isPressed}
                onClick={() => !isDisabled && toggleProvider(p.id)}
                disabled={isDisabled}
                title={
                  isDisabled
                    ? `${p.name} requires an API Key. Configure it in Settings.`
                    : ""
                }
                className={`flex items-center gap-2 border-2 border-[var(--ink)] rounded-full px-3.5 py-1 font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wide transition-all cursor-pointer ${stateClasses}`}
              >
                <ProviderIcon provider={p.id} />
                <span>{p.name}</span>
                {isDisabled && (
                  <span className="text-[9px] font-black px-1 border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] leading-tight">
                    KEY
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            aria-expanded={showTips}
            onClick={() => setShowTips(!showTips)}
            className="font-['JetBrains_Mono'] text-xs font-bold uppercase tracking-wider text-[var(--ink)] hover:text-[var(--riso-red)] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <svg
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {showTips ? "Hide Tips" : "Search Tips"}
          </button>

          <p className="hidden xl:block font-['JetBrains_Mono'] text-[11px] font-bold text-[var(--ink-muted)] uppercase tracking-wider whitespace-nowrap shrink-0">
            artist:&quot;Aphex Twin&quot;
          </p>
        </div>
      </div>

      {showTips && (
        <div className="mt-4 border-2 border-[var(--ink)] bg-[var(--paper-raised)] zine-shadow-sm p-4">
          <h4 className="font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-widest text-[var(--ink)] mb-3">
            Advanced Filters
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-['JetBrains_Mono'] text-xs">
            <div className="space-y-2">
              <p className="text-[var(--ink-muted)]">
                <code className="bg-[var(--paper-sunk)] border border-[var(--ink)] text-[var(--ink)] font-bold px-1.5 py-0.5 mr-1.5">
                  artist:name
                </code>
                Filter by specific artist
              </p>
              <p className="text-[var(--ink-muted)]">
                <code className="bg-[var(--paper-sunk)] border border-[var(--ink)] text-[var(--ink)] font-bold px-1.5 py-0.5 mr-1.5">
                  album:title
                </code>
                Search for a specific album
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-[var(--ink-muted)]">
                <code className="bg-[var(--paper-sunk)] border border-[var(--ink)] text-[var(--ink)] font-bold px-1.5 py-0.5 mr-1.5">
                  &quot;exact phrase&quot;
                </code>
                Use quotes for literal matches
              </p>
              <p className="text-[var(--ink-muted)]">
                <span className="font-bold text-[var(--ink)] mr-1.5">
                  Example:
                </span>
                artist:Autechre album:Amber
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
