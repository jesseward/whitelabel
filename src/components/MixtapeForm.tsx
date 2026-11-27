import React, { useState } from "react";
import { MIXTAPE_STYLES, type AIStyle } from "../constants/aiStyles";

export interface MixtapeConfig {
  title: string;
  dj: string;
  extra: string;
  style: AIStyle;
}

interface MixtapeFormProps {
  initialValues?: Partial<MixtapeConfig>;
  onGenerate: (config: MixtapeConfig) => void;
}

export const MixtapeForm: React.FC<MixtapeFormProps> = ({
  initialValues,
  onGenerate,
}) => {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [dj, setDj] = useState(initialValues?.dj ?? "");
  const [extra, setExtra] = useState(initialValues?.extra ?? "");
  const [style, setStyle] = useState<AIStyle>(
    initialValues?.style ?? MIXTAPE_STYLES[0],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onGenerate({
      title: title.trim(),
      dj: dj.trim(),
      extra: extra.trim(),
      style,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl mx-auto bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 space-y-6"
    >
      <div className="space-y-2">
        <label
          htmlFor="mixtape-title"
          className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest"
        >
          Mixtape Title
        </label>
        <input
          id="mixtape-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Summer Daze '94"
          className="w-full p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="mixtape-dj"
          className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest"
        >
          DJ / Artist Name (Optional)
        </label>
        <input
          id="mixtape-dj"
          type="text"
          value={dj}
          onChange={(e) => setDj(e.target.value)}
          placeholder="e.g. DJ Shadow"
          className="w-full p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="mixtape-extra"
          className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest"
        >
          Extra Text / Info (Optional)
        </label>
        <input
          id="mixtape-extra"
          type="text"
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          placeholder="e.g. Live at The Edge or Side A / B"
          className="w-full p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        />
      </div>

      <div className="space-y-2" role="group" aria-label="Select Cassette Style">
        <span className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">
          Select Cassette Style
        </span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MIXTAPE_STYLES.map((option) => {
            const isSelected = style.id === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setStyle(option)}
                className={`p-6 rounded-xl border text-left transition-all flex flex-col justify-between h-36 ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 ring-2 ring-indigo-500/20"
                    : "border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700"
                }`}
              >
                <div>
                  <p
                    className={`text-base font-black ${isSelected ? "text-indigo-600 dark:text-indigo-400" : ""}`}
                  >
                    {option.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    {option.description}
                  </p>
                </div>
                {isSelected && (
                  <span className="text-[9px] bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 px-2 py-1 rounded-full font-black self-start uppercase tracking-wider">
                    Selected
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={!title.trim()}
        className={`w-full py-4 font-black rounded-xl transition-all flex items-center justify-center gap-3 shadow-lg active:scale-[0.98] ${
          !title.trim()
            ? "bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed"
            : "bg-gradient-to-r from-indigo-600 to-blue-600 text-white hover:from-indigo-700 hover:to-blue-700 shadow-indigo-500/20"
        }`}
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
            strokeWidth="2"
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
        GENERATE MIXTAPE COVER
      </button>
    </form>
  );
};
