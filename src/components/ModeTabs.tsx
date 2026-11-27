import React from "react";

interface ModeTabsProps {
  activeMode: "mosaic" | "mixtape";
  onSelectMode: (mode: "mosaic" | "mixtape") => void;
}

const TABS = [
  {
    id: "mosaic" as const,
    label: "Mosaic Creator",
    activeClass: "border-blue-500 text-blue-600 dark:text-blue-400",
  },
  {
    id: "mixtape" as const,
    label: "Mixtape Generator",
    activeClass: "border-indigo-500 text-indigo-600 dark:text-indigo-400",
  },
];

export const ModeTabs: React.FC<ModeTabsProps> = ({
  activeMode,
  onSelectMode,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Generator mode"
      className="flex border-b border-gray-100 dark:border-gray-800"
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
            className={`py-4 px-6 text-xs font-black tracking-widest uppercase transition-colors border-b-2 ${
              isSelected
                ? tab.activeClass
                : "border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
