import React from "react";

interface ModeTabsProps {
  activeMode: "mosaic" | "mixtape";
  onSelectMode: (mode: "mosaic" | "mixtape") => void;
}

const TABS = [
  { id: "mosaic" as const, label: "Mosaic Creator" },
  { id: "mixtape" as const, label: "Mixtape Generator" },
];

export const ModeTabs: React.FC<ModeTabsProps> = ({
  activeMode,
  onSelectMode,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Generator mode"
      className="flex flex-wrap items-end gap-2 pt-3"
    >
      {TABS.map((tab) => {
        const isSelected = activeMode === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelectMode(tab.id)}
            className={`px-5 py-2.5 text-xs md:text-sm font-['JetBrains_Mono'] font-extrabold tracking-widest uppercase border-[2.5px] border-b-0 border-[var(--ink)] transition-colors -mb-[3px] relative z-10 cursor-pointer ${
              isSelected
                ? "bg-[var(--ink)] text-[var(--paper)]"
                : "bg-[var(--paper-raised)] text-[var(--ink)] hover:bg-[var(--paper-sunk)]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
