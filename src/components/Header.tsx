import React, { useRef } from "react";
import { useThemeStore } from "../store/useThemeStore";
import { useTracklistStore } from "../store/useTracklistStore";
import type { AppRoute } from "../types";

interface HeaderProps {
  route: AppRoute;
  onNavigateHome: () => void;
  onOpenHelp: () => void;
  onBack: () => void;
  onOpenSettings: () => void;
}

const iconButtonClass =
  "w-11 h-11 flex items-center justify-center border-2 border-[var(--ink)] bg-[var(--paper-raised)] text-[var(--ink)] zine-shadow-sm zine-press relative cursor-pointer";

export const Header: React.FC<HeaderProps> = ({
  route,
  onNavigateHome,
  onOpenHelp,
  onBack,
  onOpenSettings,
}) => {
  const { theme, toggleTheme } = useThemeStore();
  const { tracks, setTracks } = useTracklistStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        const lines = text
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => line.length > 0);
        setTracks(lines);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const showBackButton =
    route.kind === "help" ||
    (route.kind === "mosaic" && route.step === "canvas");

  return (
    <header className="max-w-7xl mx-auto w-full flex flex-col md:flex-row md:items-center justify-between gap-4 py-4">
      <div
        className="flex flex-wrap items-center gap-3 cursor-pointer group w-fit"
        onClick={onNavigateHome}
        role="button"
        tabIndex={0}
        aria-label="Return to Search"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onNavigateHome();
          }
        }}
      >
        <svg
          viewBox="0 0 44 44"
          className="w-11 h-11 shrink-0 animate-[spin_10s_linear_infinite] group-hover:animate-[spin_2s_linear_infinite]"
          aria-hidden="true"
        >
          <circle cx="22" cy="22" r="21" fill="var(--ink)" />
          <circle
            cx="22"
            cy="22"
            r="17"
            fill="none"
            stroke="var(--paper)"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          <circle
            cx="22"
            cy="22"
            r="13"
            fill="none"
            stroke="var(--paper)"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          <circle
            cx="22"
            cy="22"
            r="8.5"
            fill="var(--riso-red)"
            stroke="var(--paper)"
            strokeWidth="1.2"
          />
          <circle cx="22" cy="22" r="2.5" fill="var(--paper)" />
        </svg>

        <h1 className="font-['Anton'] text-4xl sm:text-5xl tracking-wide uppercase italic text-[var(--ink)] leading-none">
          WHITELABEL
        </h1>

        <span className="font-['JetBrains_Mono'] text-xs font-bold uppercase tracking-widest text-[var(--ink)] border-l-2 border-[var(--riso-red)] pl-2.5">
          // CRATE_DIGGER_TOOLKIT_V1.0
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
          accept=".txt"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={iconButtonClass}
          title="Import Tracklist (.txt)"
          aria-label="Import Tracklist"
        >
          <svg
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.2"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
            />
          </svg>
          {tracks.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[var(--riso-red)] border-2 border-[var(--ink)]" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          className={iconButtonClass}
          title="Help"
          aria-label="Help"
        >
          <svg
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.2"
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className={iconButtonClass}
          title="Settings"
          aria-label="Settings"
        >
          <svg
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.2"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.2"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className={iconButtonClass}
          title="Toggle Theme"
          aria-label="Toggle Theme"
        >
          {theme === "dark" ? (
            <svg
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.2"
                d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          ) : (
            <svg
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.2"
                d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
              />
            </svg>
          )}
        </button>

        {showBackButton && (
          <button
            type="button"
            onClick={onBack}
            className="px-4 h-11 flex items-center justify-center border-2 border-[var(--ink)] bg-[var(--riso-yellow)] text-[#111110] font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wider zine-shadow-sm zine-press cursor-pointer"
          >
            {route.kind === "help" ? "← Back" : "← Back to Search"}
          </button>
        )}
      </div>
    </header>
  );
};
