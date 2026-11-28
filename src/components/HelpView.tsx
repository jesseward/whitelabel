import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import howtoContent from "../../docs/HOWTO.md?raw";

export const HelpView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto bg-[var(--paper-raised)] border-[2.5px] border-[var(--ink)] zine-shadow p-6 md:p-10">
      <div className="mb-6 pb-3 border-b-2 border-[var(--ink)] flex items-center justify-between font-['JetBrains_Mono'] text-xs uppercase tracking-widest text-[var(--ink-muted)]">
        <span>// USER_MANUAL_REV_1</span>
        <span className="bg-[var(--riso-yellow)] text-[#111110] px-2 py-0.5 border-2 border-[var(--ink)] font-bold">
          ZINE EDITION
        </span>
      </div>
      <article className="prose dark:prose-invert max-w-none prose-headings:font-['Anton'] prose-headings:uppercase prose-headings:tracking-wide prose-headings:text-[var(--ink)] prose-p:text-[var(--ink)] prose-li:text-[var(--ink)] prose-strong:text-[var(--ink)] prose-code:font-['JetBrains_Mono'] prose-code:bg-[var(--paper-sunk)] prose-code:px-1.5 prose-code:py-0.5 prose-code:border prose-code:border-[var(--ink)] prose-a:text-[var(--riso-red)] prose-a:font-bold">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {howtoContent}
        </ReactMarkdown>
      </article>
    </div>
  );
};
