"use client";

import React, { useState } from "react";
import { CopyButton, Tabs } from "./ui";

export type Lang = "bash" | "js" | "python" | "json" | "text";

const KEYWORDS: Partial<Record<Lang, string>> = {
  bash: "curl|claude",
  js: "import|from|const|let|await|async|for|of|new|return|if|console",
  python: "import|from|for|in|with|as|print|def|return|if|not|None|True|False",
  json: "true|false|null",
};

/** Enough colouring to read a sample: comments, strings, keywords, numbers. */
function colour(code: string, lang: Lang): React.ReactNode[] {
  if (lang === "text") return [code];
  const comment = lang === "js" ? "\\/\\/[^\\n]*" : lang === "json" ? "(?!)" : "(?<=^|\\s)#[^\\n]*";
  const re = new RegExp(`(${comment})|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)|\\b(${KEYWORDS[lang]})\\b|\\b(\\d+(?:\\.\\d+)?)\\b`, "gm");
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of code.matchAll(re)) {
    if (m.index > at) out.push(code.slice(at, m.index));
    const tone = m[1] ? "text-sd-dim" : m[2] ? "text-[#C4B5FD]" : m[3] ? "text-sd-violet-soft" : "text-[#FDBA74]";
    out.push(<span key={m.index} className={tone}>{m[0]}</span>);
    at = m.index + m[0].length;
  }
  out.push(code.slice(at));
  return out;
}

function Block({ code, lang }: { code: string; lang: Lang }) {
  return (
    <pre tabIndex={0} aria-label="Code" className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-sd-fg-2">
      <code>{colour(code, lang)}</code>
    </pre>
  );
}

export function Code({ children, lang = "text", title }: { children: string; lang?: Lang; title?: string }) {
  const code = children.trim();
  return (
    <figure className="overflow-hidden rounded-sd border border-sd-line-soft bg-sd-surface">
      <figcaption className="flex h-10 items-center justify-between border-b border-sd-line-soft pl-4 pr-1 text-xs text-sd-dim">
        <span>{title || { bash: "Terminal", js: "JavaScript", python: "Python", json: "JSON", text: "Text" }[lang]}</span>
        <CopyButton value={code} label="Copy code" className="h-8 w-8" />
      </figcaption>
      <Block code={code} lang={lang} />
    </figure>
  );
}

/** The same thing in several languages. */
export function CodeTabs({ samples }: { samples: { id: string; label: string; lang: Lang; code: string }[] }) {
  const [id, setId] = useState(samples[0].id);
  const sample = samples.find((s) => s.id === id) || samples[0];
  return (
    <figure className="overflow-hidden rounded-sd border border-sd-line-soft bg-sd-surface">
      <figcaption className="flex h-11 items-center justify-between border-b border-sd-line-soft px-1.5">
        <Tabs label="Language" value={id} onChange={setId} options={samples} />
        <CopyButton value={sample.code.trim()} label="Copy code" className="h-8 w-8" />
      </figcaption>
      <Block code={sample.code.trim()} lang={sample.lang} />
    </figure>
  );
}
