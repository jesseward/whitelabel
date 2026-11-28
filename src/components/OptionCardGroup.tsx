interface OptionItem {
  id: string;
  name: string;
  description: string;
}

type AccentColor = "indigo" | "orange" | "blue";

interface OptionCardGroupProps<T extends OptionItem> {
  label: string;
  options: readonly T[];
  selectedId: string | null;
  onSelect: (option: T) => void;
  accent?: AccentColor;
  showSelectedBadge?: boolean;
}

export function OptionCardGroup<T extends OptionItem>({
  label,
  options,
  selectedId,
  onSelect,
  showSelectedBadge = false,
}: OptionCardGroupProps<T>) {
  return (
    <div className="space-y-2" role="group" aria-label={label}>
      <span className="block font-['JetBrains_Mono'] text-[11px] font-extrabold text-[var(--ink-muted)] uppercase tracking-widest">
        {label}
      </span>
      <div className="space-y-2">
        {options.map((option) => {
          const isSelected = selectedId === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(option)}
              className={`w-full p-3.5 border-2 border-[var(--ink)] text-left transition-all cursor-pointer ${
                isSelected
                  ? "bg-[var(--riso-yellow)] text-[#111110] zine-shadow-sm"
                  : "bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-sunk)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wide">
                  {option.name}
                </p>
                {isSelected && showSelectedBadge && (
                  <span className="bg-[var(--ink)] text-[var(--paper)] px-1.5 py-0.5 font-['JetBrains_Mono'] text-[10px] font-bold uppercase">
                    ACTIVE
                  </span>
                )}
              </div>
              <p
                className={`text-xs mt-1 leading-snug ${
                  isSelected ? "text-[#111110]/85" : "text-[var(--ink-muted)]"
                }`}
              >
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
