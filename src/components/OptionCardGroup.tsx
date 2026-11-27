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

const ACCENT_CLASSES: Record<
  AccentColor,
  { card: string; title: string; badge: string }
> = {
  indigo: {
    card: "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10",
    title: "text-indigo-600 dark:text-indigo-400",
    badge:
      "bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300",
  },
  orange: {
    card: "border-orange-500 bg-orange-50 dark:bg-orange-500/10",
    title: "text-orange-600 dark:text-orange-400",
    badge:
      "bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300",
  },
  blue: {
    card: "border-blue-500 bg-blue-50 dark:bg-blue-500/10",
    title: "text-blue-600 dark:text-blue-400",
    badge: "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300",
  },
};

export function OptionCardGroup<T extends OptionItem>({
  label,
  options,
  selectedId,
  onSelect,
  accent = "indigo",
  showSelectedBadge = false,
}: OptionCardGroupProps<T>) {
  const accentStyles = ACCENT_CLASSES[accent];

  return (
    <div className="space-y-2" role="group" aria-label={label}>
      <span className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">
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
              className={`w-full p-4 rounded-xl border text-left transition-all ${
                isSelected
                  ? accentStyles.card
                  : "border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <p
                  className={`text-sm font-bold ${isSelected ? accentStyles.title : ""}`}
                >
                  {option.name}
                </p>
                {isSelected && showSelectedBadge && (
                  <span
                    className={`text-xs ${accentStyles.badge} px-2 py-0.5 rounded-full font-bold`}
                  >
                    SELECTED
                  </span>
                )}
              </div>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
