import { useEffect, useState } from "react";
import {
  hasEnvApiKey,
  isProviderAvailable,
  useSettingsStore,
} from "../store/useSettingsStore";
import { API_KEY_SERVICES, PROVIDER_LIST } from "../constants/providers";

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsDialog = ({ isOpen, onClose }: SettingsDialogProps) => {
  const { enabledProviders, apiKeys, toggleProvider, setApiKey } =
    useSettingsStore();
  const [activeTab, setActiveTab] = useState<"providers" | "keys">("providers");

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-dialog-title"
        className="bg-[var(--paper-raised)] border-[3px] border-[var(--ink)] shadow-[6px_6px_0_0_var(--ink)] w-full max-w-lg overflow-hidden text-[var(--ink)]"
      >
        <div className="p-6 border-b-[2.5px] border-[var(--ink)] flex justify-between items-center">
          <h2
            id="settings-dialog-title"
            className="font-['Anton'] text-3xl uppercase tracking-wide text-[var(--ink)] leading-none"
          >
            Settings
          </h2>
          <button
            type="button"
            aria-label="Close settings"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center border-2 border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--paper-sunk)] text-[var(--ink)] zine-shadow-sm zine-press cursor-pointer"
          >
            <svg
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Settings sections"
          className="flex border-b-[2.5px] border-[var(--ink)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "providers"}
            onClick={() => setActiveTab("providers")}
            className={`flex-1 py-3 px-4 font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wider transition-colors border-r-2 border-[var(--ink)] cursor-pointer ${
              activeTab === "providers"
                ? "bg-[var(--ink)] text-[var(--paper)]"
                : "bg-[var(--paper-sunk)] text-[var(--ink)] hover:bg-[var(--paper)]"
            }`}
          >
            Data Providers
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "keys"}
            onClick={() => setActiveTab("keys")}
            className={`flex-1 py-3 px-4 font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
              activeTab === "keys"
                ? "bg-[var(--ink)] text-[var(--paper)]"
                : "bg-[var(--paper-sunk)] text-[var(--ink)] hover:bg-[var(--paper)]"
            }`}
          >
            API Keys
          </button>
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto zine-scrollbar">
          {activeTab === "providers" && (
            <div className="space-y-3">
              <p className="text-sm text-[var(--ink-muted)] mb-4">
                Toggle which services you want to search for album art.
              </p>

              {PROVIDER_LIST.map((provider) => {
                const enabled = enabledProviders[provider.id];
                const isDisabled = !isProviderAvailable(provider.id, apiKeys);
                const isChecked = enabled && !isDisabled;

                return (
                  <div
                    key={provider.id}
                    className={`flex items-center justify-between border-2 border-[var(--ink)] bg-[var(--paper)] p-3 ${
                      isDisabled ? "opacity-75" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="capitalize font-['JetBrains_Mono'] text-sm font-bold text-[var(--ink)]">
                        {provider.name}
                      </span>
                      {isDisabled && (
                        <span className="bg-[var(--riso-red)] text-white border border-[var(--ink)] px-2 py-0.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase">
                          Key Required
                        </span>
                      )}
                    </div>
                    <label
                      className={`relative inline-flex items-center ${isDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Enable ${provider.name}`}
                        className="sr-only peer"
                        checked={isChecked}
                        disabled={isDisabled}
                        onChange={() => toggleProvider(provider.id)}
                      />
                      <div
                        className={`w-12 h-6 border-2 border-[var(--ink)] relative transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ink)] ${
                          isDisabled
                            ? "bg-[var(--paper-sunk)]"
                            : isChecked
                              ? "bg-[var(--riso-yellow)]"
                              : "bg-[var(--paper-sunk)]"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-4 h-4 border-2 border-[var(--ink)] transition-transform ${
                            isChecked
                              ? "translate-x-6 bg-[var(--riso-red)]"
                              : "translate-x-0 bg-[var(--paper-raised)]"
                          }`}
                        />
                      </div>
                    </label>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === "keys" && (
            <div className="space-y-6">
              <p className="text-sm text-[var(--ink-muted)] mb-4">
                Add your own API keys to enable these services. Keys are saved
                in your browser&apos;s local storage until you clear site data,
                and are only sent to the matching provider.
              </p>

              {API_KEY_SERVICES.map((svc) => {
                const inputId = `apikey-${svc.id}`;
                return (
                  <div key={svc.id} className="space-y-2">
                    <label
                      htmlFor={inputId}
                      className="block font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]"
                    >
                      {svc.label}
                    </label>
                    <input
                      id={inputId}
                      type="password"
                      value={apiKeys[svc.id]}
                      onChange={(e) => setApiKey(svc.id, e.target.value)}
                      placeholder={
                        hasEnvApiKey(svc.id)
                          ? `Using ${svc.envVarName} from .env`
                          : svc.placeholder
                      }
                      className="w-full border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] font-['JetBrains_Mono'] text-sm p-3 focus:outline-none focus:bg-[var(--paper-raised)] zine-shadow-sm"
                    />
                    <p className="text-xs text-[var(--ink-muted)]">
                      {svc.description}{" "}
                      <a
                        href={svc.docsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--riso-red)] font-bold underline"
                      >
                        {svc.docsLinkText}
                      </a>
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-6 border-t-[2.5px] border-[var(--ink)] bg-[var(--paper-sunk)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-[var(--riso-red)] hover:bg-[var(--riso-red-hover)] text-white border-2 border-[var(--ink)] zine-shadow-sm zine-press font-['JetBrains_Mono'] font-extrabold uppercase px-6 py-2 text-xs tracking-wider cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
