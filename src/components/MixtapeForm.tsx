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

const MiniCassetteIllustration: React.FC<{ styleId: string }> = ({
  styleId,
}) => {
  const isRave = styleId === "mixtape_rave";

  if (isRave) {
    return (
      <svg
        viewBox="0 0 96 60"
        className="w-16 h-10 shrink-0 border-2 border-[#111110]"
        aria-hidden="true"
      >
        {/* Clear / yellow-rimmed rave shell */}
        <rect x="0" y="0" width="96" height="60" fill="#fef08a" />
        <rect
          x="3"
          y="3"
          width="90"
          height="54"
          fill="#1c1917"
          fillOpacity="0.16"
          stroke="#111110"
          strokeWidth="1.5"
        />
        {/* Exposed brown magnetic tape reels */}
        <circle cx="29" cy="28" r="11" fill="#451a03" stroke="#111110" strokeWidth="1.5" />
        <circle cx="29" cy="28" r="4.5" fill="#faf5e8" stroke="#111110" strokeWidth="1.2" />
        <circle cx="67" cy="28" r="11" fill="#451a03" stroke="#111110" strokeWidth="1.5" />
        <circle cx="67" cy="28" r="4.5" fill="#faf5e8" stroke="#111110" strokeWidth="1.2" />
        {/* Center black rave label */}
        <rect x="18" y="13" width="60" height="30" fill="#111110" />
        <rect x="21" y="16" width="54" height="4" fill="#facc15" />
        <rect x="21" y="23" width="38" height="3" fill="#e11d48" />
        <rect x="21" y="35" width="54" height="5" fill="#faf5e8" fillOpacity="0.2" />
        {/* Bottom trapezoid bridge */}
        <polygon
          points="20,60 25,48 71,48 76,60"
          fill="#111110"
        />
        <circle cx="33" cy="54" r="2" fill="#facc15" />
        <circle cx="63" cy="54" r="2" fill="#e11d48" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 96 60"
      className="w-16 h-10 shrink-0 border-2 border-[#111110]"
      aria-hidden="true"
    >
      {/* Dark textured Maxell-style shell */}
      <rect x="0" y="0" width="96" height="60" fill="#262422" />
      {/* Gold/red XLII top bar */}
      <rect x="6" y="5" width="84" height="5" fill="#d97706" />
      <rect x="6" y="10" width="84" height="2.5" fill="#e11d48" />
      {/* White paper sticker label */}
      <rect
        x="8"
        y="15"
        width="80"
        height="28"
        fill="#faf5e8"
        stroke="#111110"
        strokeWidth="1.2"
      />
      {/* Tape window */}
      <rect
        x="24"
        y="24"
        width="48"
        height="13"
        fill="#1c1917"
        stroke="#111110"
        strokeWidth="1.2"
      />
      <circle cx="33" cy="30.5" r="4.5" fill="#faf5e8" />
      <circle cx="63" cy="30.5" r="4.5" fill="#faf5e8" />
      {/* Marker line on sticker */}
      <rect x="12" y="18" width="44" height="3" fill="#111110" />
      {/* Bottom trapezoid */}
      <polygon
        points="19,60 24,47 72,47 77,60"
        fill="#1c1917"
        stroke="#575248"
        strokeWidth="1"
      />
    </svg>
  );
};

const LiveCassettePreview: React.FC<{
  title: string;
  dj: string;
  extra: string;
  styleId: string;
}> = ({ title, dj, extra, styleId }) => {
  const displayTitle = (title.trim() || "UNTITLED MIX").toUpperCase();
  const displayDj = dj.trim().toUpperCase();
  const displayExtra = extra.trim().toUpperCase();
  const isRave = styleId === "mixtape_rave";

  if (isRave) {
    return (
      <div
        className="w-full aspect-[3/2] border-[2.5px] border-[#111110] bg-[#2a2723] relative overflow-hidden p-3 flex flex-col justify-between select-none"
        aria-label="Live cassette shell preview"
      >
        {/* Translucent shell grid / ribs */}
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(135deg, rgba(250,204,21,0.35) 0%, transparent 45%, rgba(225,29,72,0.35) 100%)",
          }}
        />
        {/* Corner screws */}
        <span className="absolute top-1.5 left-1.5 w-2.5 h-2.5 rounded-full border border-[#111110] bg-[#a89f8c]" />
        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full border border-[#111110] bg-[#a89f8c]" />
        <span className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 rounded-full border border-[#111110] bg-[#a89f8c]" />
        <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 rounded-full border border-[#111110] bg-[#a89f8c]" />

        {/* Exposed internal tape reels */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-1 opacity-85">
          <div className="w-12 h-12 rounded-full border-4 border-[#451a03] bg-[#141311] flex items-center justify-center">
            <div className="w-5 h-5 rounded-full border-2 border-[#facc15] bg-[#faf5e8]" />
          </div>
          <div className="h-3 flex-1 mx-2 bg-[#451a03]/80 border-y border-[#111110]" />
          <div className="w-12 h-12 rounded-full border-4 border-[#451a03] bg-[#141311] flex items-center justify-center">
            <div className="w-5 h-5 rounded-full border-2 border-[#e11d48] bg-[#faf5e8]" />
          </div>
        </div>

        {/* Black center rave label */}
        <div className="relative z-10 mx-2 -mt-6 bg-[#111110] border-2 border-[#facc15] px-3 py-2.5 flex items-center gap-2.5">
          <div className="shrink-0 flex flex-col items-center justify-center border border-[#facc15] px-1.5 py-1 text-[#facc15]">
            <span className="font-['JetBrains_Mono'] text-[8px] font-extrabold leading-none">
              RAVE
            </span>
            <span className="font-['Anton'] text-sm leading-none mt-0.5 text-[#e11d48]">
              90
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-['Anton'] text-lg leading-tight tracking-wide text-[#facc15] truncate">
              {displayTitle}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 font-['JetBrains_Mono'] text-[10px] font-bold">
              {displayDj && (
                <span className="text-[#fb2c58] truncate">
                  DJ: {displayDj}
                </span>
              )}
              {displayExtra && (
                <span className="text-[#faf5e8] truncate">{displayExtra}</span>
              )}
              {!displayDj && !displayExtra && (
                <span className="text-[#a89f8c]">SIDE A // HIGH BIAS</span>
              )}
            </div>
          </div>
        </div>

        {/* Bottom tape bridge */}
        <div className="relative z-10 mx-auto w-3/5 h-5 bg-[#141311] border-t-2 border-x-2 border-[#575248] flex items-center justify-around px-4">
          <span className="w-2 h-2 rounded-full bg-[#facc15]" />
          <span className="w-6 h-1.5 bg-[#575248]" />
          <span className="w-2 h-2 rounded-full bg-[#e11d48]" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full aspect-[3/2] border-[2.5px] border-[#111110] bg-[#262422] text-[#faf5e8] relative overflow-hidden p-3 flex flex-col justify-between select-none"
      aria-label="Live cassette shell preview"
    >
      {/* Corner screws */}
      <span className="absolute top-1.5 left-1.5 w-2.5 h-2.5 rounded-full border border-[#111110] bg-[#575248]" />
      <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full border border-[#111110] bg-[#575248]" />
      <span className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 rounded-full border border-[#111110] bg-[#575248]" />
      <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 rounded-full border border-[#111110] bg-[#575248]" />

      {/* Gold / red XLII 90 header */}
      <div className="mx-3 pt-0.5 flex items-center justify-between border-b-2 border-[#d97706] pb-1">
        <span className="font-['JetBrains_Mono'] text-[9px] font-extrabold tracking-widest text-[#facc15]">
          XLII 90
        </span>
        <span className="font-['JetBrains_Mono'] text-[8px] font-bold tracking-wider text-[#fb2c58]">
          HIGH POSITION
        </span>
      </div>

      {/* White paper sticker label */}
      <div className="mx-2 my-1 bg-[#faf5e8] text-[#111110] border-2 border-[#111110] p-2.5 flex flex-col gap-1.5">
        <div className="flex items-start gap-2">
          <span className="font-['Anton'] text-xl leading-none px-1.5 py-0.5 bg-[#111110] text-[#faf5e8] shrink-0">
            A
          </span>
          <div className="min-w-0 flex-1 border-b border-[#111110]/30 pb-1">
            <p className="font-['JetBrains_Mono'] text-sm font-extrabold tracking-tight text-[#111110] truncate">
              {displayTitle}
            </p>
            {(displayDj || displayExtra) && (
              <p className="font-['JetBrains_Mono'] text-[10px] font-bold text-[#be123c] truncate mt-0.5">
                {[displayDj ? `BY ${displayDj}` : "", displayExtra]
                  .filter(Boolean)
                  .join(" • ")}
              </p>
            )}
          </div>
        </div>

        {/* Tape window with spinning-look reels */}
        <div className="mx-auto w-4/5 h-8 bg-[#181615] border-2 border-[#111110] flex items-center justify-between px-4 relative">
          <div className="w-5 h-5 rounded-full border-2 border-[#faf5e8] flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-[#faf5e8]" />
          </div>
          <div className="h-2.5 flex-1 mx-2 bg-[#451a03] border border-[#575248]" />
          <div className="w-5 h-5 rounded-full border-2 border-[#faf5e8] flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-[#faf5e8]" />
          </div>
        </div>
      </div>

      {/* Lower Maxell-style footer + tape bridge */}
      <div className="mx-auto w-3/5 h-5 bg-[#1c1917] border-t-2 border-x-2 border-[#575248] flex items-center justify-center">
        <span className="font-['JetBrains_Mono'] text-[8px] font-extrabold tracking-widest text-[#d97706]">
          WHITE//LABEL
        </span>
      </div>
    </div>
  );
};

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
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-[var(--paper-raised)] border-[2.5px] border-[var(--ink)] zine-shadow p-6 md:p-8 space-y-5"
      >
        <div className="border-b-2 border-[var(--ink)] pb-4">
          <h2 className="font-['Anton'] text-3xl uppercase tracking-wide text-[var(--ink)] leading-none">
            PRESS A MIXTAPE
          </h2>
          <p className="font-['JetBrains_Mono'] text-xs font-bold uppercase tracking-widest text-[var(--ink-muted)] mt-1.5">
            3:2 CASSETTE SHELL GENERATOR
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="mixtape-title"
            className="block font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]"
          >
            Mixtape Title
          </label>
          <input
            id="mixtape-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Summer Daze '94"
            className="w-full p-3.5 border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] font-['JetBrains_Mono'] text-sm font-bold focus:outline-none focus:bg-[var(--paper-raised)] zine-shadow-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="mixtape-dj"
            className="block font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]"
          >
            DJ / Artist Name (Optional)
          </label>
          <input
            id="mixtape-dj"
            type="text"
            value={dj}
            onChange={(e) => setDj(e.target.value)}
            placeholder="e.g. DJ Shadow"
            className="w-full p-3.5 border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] font-['JetBrains_Mono'] text-sm font-bold focus:outline-none focus:bg-[var(--paper-raised)] zine-shadow-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="mixtape-extra"
            className="block font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]"
          >
            Extra Text / Info (Optional)
          </label>
          <input
            id="mixtape-extra"
            type="text"
            value={extra}
            onChange={(e) => setExtra(e.target.value)}
            placeholder="e.g. Live at The Edge or Side A / B"
            className="w-full p-3.5 border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] font-['JetBrains_Mono'] text-sm font-bold focus:outline-none focus:bg-[var(--paper-raised)] zine-shadow-sm"
          />
        </div>

        <div
          className="space-y-2"
          role="group"
          aria-label="Select Cassette Style"
        >
          <span className="block font-['JetBrains_Mono'] text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]">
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
                  className={`p-4 border-2 border-[var(--ink)] text-left transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? "bg-[var(--riso-yellow)] text-[#111110] zine-shadow-sm"
                      : "bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-sunk)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 w-full">
                    <MiniCassetteIllustration styleId={option.id} />
                    {isSelected && (
                      <span className="bg-[#111110] text-[var(--riso-yellow)] px-2 py-0.5 font-['JetBrains_Mono'] text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-['JetBrains_Mono'] text-sm font-extrabold uppercase tracking-tight">
                      {option.name}
                    </p>
                    <p
                      className={`text-xs mt-1 leading-snug ${
                        isSelected ? "text-[#111110]/80" : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {option.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={!title.trim()}
          className="w-full py-4 border-[2.5px] border-[var(--ink)] font-['JetBrains_Mono'] font-extrabold uppercase tracking-widest zine-shadow zine-press bg-[var(--riso-red)] hover:bg-[var(--riso-red-hover)] text-white disabled:bg-[var(--paper-sunk)] disabled:text-[var(--ink-muted)] disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center gap-3 cursor-pointer"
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
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          GENERATE MIXTAPE COVER →
        </button>
      </form>

      <aside className="lg:col-span-5 zine-halftone border-[2.5px] border-[var(--ink)] zine-shadow p-5 md:p-6 space-y-4">
        <div className="font-['JetBrains_Mono'] text-xs font-extrabold uppercase bg-[var(--paper-raised)] border-2 border-[var(--ink)] px-2.5 py-1 inline-block text-[var(--ink)]">
          LIVE SHELL PREVIEW // 3:2
        </div>

        <LiveCassettePreview
          title={title}
          dj={dj}
          extra={extra}
          styleId={style.id}
        />

        <p className="font-['JetBrains_Mono'] text-[11px] font-bold uppercase tracking-wider bg-[var(--paper-raised)] border-2 border-[var(--ink)] px-3 py-2 text-[var(--ink)]">
          LIVE MOCKUP — HIT GENERATE TO RENDER FULL 3D ARTWORK
        </p>
      </aside>
    </div>
  );
};
