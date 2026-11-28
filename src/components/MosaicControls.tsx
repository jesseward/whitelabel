import React from "react";

interface MosaicControlsProps {
  bgColor: string;
  setBgColor: (color: string) => void;
  columns: number;
  setColumns: (cols: number) => void;
  gap: number;
  setGap: (gap: number) => void;
  padding: number;
  setPadding: (pad: number) => void;
  format: "png" | "jpeg";
  setFormat: (format: "png" | "jpeg") => void;
  onExport: () => void;
  disabled?: boolean;
  isExporting?: boolean;
  exportWarning?: string | null;
}

export const MosaicControls: React.FC<MosaicControlsProps> = ({
  bgColor,
  setBgColor,
  columns,
  setColumns,
  gap,
  setGap,
  padding,
  setPadding,
  format,
  setFormat,
  onExport,
  disabled,
  isExporting,
  exportWarning,
}) => {
  const colors = [
    "#0a0a0a",
    "#ffffff",
    "#1f2937",
    "#dc2626",
    "#ea580c",
    "#d97706",
    "#16a34a",
    "#2563eb",
    "#7c3aed",
    "#db2777",
  ];

  return (
    <div className="p-5">
      <div className="space-y-5">
        <div className="space-y-2.5">
          <label
            htmlFor="mosaic-bg-picker"
            className="font-['JetBrains_Mono'] text-[11px] font-extrabold text-[var(--ink-muted)] uppercase tracking-widest flex items-center justify-between"
          >
            Background
            <span className="border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] px-1.5 py-0.5 font-bold text-xs uppercase">
              {bgColor}
            </span>
          </label>
          <div className="grid grid-cols-5 gap-2">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setBgColor(c)}
                disabled={disabled}
                aria-pressed={bgColor === c}
                aria-label={`Set background color to ${c}`}
                className={`w-full border-2 border-[var(--ink)] aspect-square cursor-pointer transition-transform disabled:opacity-50 disabled:cursor-not-allowed ${
                  bgColor === c
                    ? "scale-105 zine-shadow-sm ring-2 ring-[var(--riso-red)] ring-offset-1"
                    : "hover:scale-105"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
            <div className="relative col-span-5 mt-1">
              <input
                id="mosaic-bg-picker"
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                aria-label="Custom Background Color Picker"
                className="w-full h-9 cursor-pointer opacity-0 absolute inset-0 z-10 disabled:cursor-not-allowed"
                disabled={disabled}
              />
              <div className="w-full h-9 border-2 border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--paper-sunk)] text-[var(--ink)] font-['JetBrains_Mono'] text-xs font-extrabold uppercase flex items-center justify-center transition-colors">
                Custom Color Picker
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="mosaic-columns"
            className="font-['JetBrains_Mono'] text-[11px] font-extrabold text-[var(--ink-muted)] uppercase tracking-widest flex items-center justify-between"
          >
            Columns
            <span className="border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] px-1.5 py-0.5 font-bold text-xs">
              {columns}
            </span>
          </label>
          <input
            id="mosaic-columns"
            type="range"
            min="1"
            max="10"
            value={columns}
            disabled={disabled}
            aria-label="Columns"
            onChange={(e) => setColumns(parseInt(e.target.value))}
            className="zine-range"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="mosaic-gap"
            className="font-['JetBrains_Mono'] text-[11px] font-extrabold text-[var(--ink-muted)] uppercase tracking-widest flex items-center justify-between"
          >
            Gap
            <span className="border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] px-1.5 py-0.5 font-bold text-xs">
              {gap}px
            </span>
          </label>
          <input
            id="mosaic-gap"
            type="range"
            min="0"
            max="50"
            value={gap}
            disabled={disabled}
            aria-label="Gap"
            onChange={(e) => setGap(parseInt(e.target.value))}
            className="zine-range"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="mosaic-padding"
            className="font-['JetBrains_Mono'] text-[11px] font-extrabold text-[var(--ink-muted)] uppercase tracking-widest flex items-center justify-between"
          >
            Padding
            <span className="border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] px-1.5 py-0.5 font-bold text-xs">
              {padding}px
            </span>
          </label>
          <input
            id="mosaic-padding"
            type="range"
            min="0"
            max="100"
            value={padding}
            disabled={disabled}
            aria-label="Padding"
            onChange={(e) => setPadding(parseInt(e.target.value))}
            className="zine-range"
          />
        </div>
      </div>

      <div className="space-y-4 pt-5 mt-5 border-t-2 border-[var(--ink)]">
        <h4 className="font-['JetBrains_Mono'] text-[11px] font-extrabold text-[var(--ink-muted)] uppercase tracking-widest">
          Export Settings
        </h4>

        <div className="border-2 border-[var(--ink)] flex font-['JetBrains_Mono'] text-xs font-extrabold uppercase">
          <button
            type="button"
            aria-pressed={format === "png"}
            onClick={() => setFormat("png")}
            className={`flex-1 py-2 border-r-2 border-[var(--ink)] transition-colors cursor-pointer ${
              format === "png"
                ? "bg-[var(--ink)] text-[var(--paper)]"
                : "bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-sunk)]"
            }`}
          >
            PNG
          </button>
          <button
            type="button"
            aria-pressed={format === "jpeg"}
            onClick={() => setFormat("jpeg")}
            className={`flex-1 py-2 transition-colors cursor-pointer ${
              format === "jpeg"
                ? "bg-[var(--ink)] text-[var(--paper)]"
                : "bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-sunk)]"
            }`}
          >
            JPEG
          </button>
        </div>

        <button
          type="button"
          onClick={onExport}
          disabled={disabled || isExporting}
          className="w-full py-3.5 bg-[var(--riso-red)] hover:bg-[var(--riso-red-hover)] text-white border-[2.5px] border-[var(--ink)] font-['JetBrains_Mono'] font-extrabold text-sm uppercase tracking-widest zine-shadow zine-press disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 cursor-pointer"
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
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          {isExporting ? "EXPORTING..." : "DOWNLOAD"}
        </button>

        {exportWarning && (
          <p
            role="status"
            className="border-2 border-[var(--ink)] bg-[var(--riso-yellow)] text-[#111110] p-2.5 font-['JetBrains_Mono'] text-xs font-bold"
          >
            {exportWarning}
          </p>
        )}
      </div>
    </div>
  );
};
