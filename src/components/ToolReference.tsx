"use client";

import React, { useMemo, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import tools from "@/content/tools.json";
import { Params } from "./Docs";
import { Input, Pill } from "./ui";

const permissionFor = (scopes: string[]) => tools.permissions.filter((p) => p.scopes.some((s) => scopes.includes(s))).map((p) => p.id);

export function ToolReference() {
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const groups = useMemo(() => tools.groups
    .map((g) => ({ ...g, tools: g.tools.filter((t) => !words || `${t.name} ${t.title} ${t.description}`.toLowerCase().includes(words)) }))
    .filter((g) => g.tools.length), [words]);
  return (
    <>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-sd-dim" aria-hidden />
        <Input type="search" aria-label="Search tools" placeholder="Search tools" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
      </div>
      {!groups.length && <p>No tool matches “{query}”.</p>}
      {groups.map((g) => (
        <React.Fragment key={g.id}>
          <h2 id={g.id}>{g.title}</h2>
          <div className="divide-y divide-sd-line-soft overflow-hidden rounded-sd border border-sd-line-soft">
            {g.tools.map((t) => (
              <details key={t.name} id={t.name} className="group bg-sd-surface">
                <summary className="flex cursor-pointer list-none items-start gap-3 px-3.5 py-3 hover:bg-sd-surface-2 [&::-webkit-details-marker]:hidden">
                  <ChevronRight className="mt-0.5 h-4 w-4 flex-none text-sd-dim transition-transform group-open:rotate-90" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <code className="font-mono text-[13px] font-semibold">{t.name}</code>
                      {!t.readOnly && <Pill tone="muted">Changes things</Pill>}
                      {t.confirms && <Pill tone="warning">Asks first</Pill>}
                    </span>
                    <span className="mt-0.5 block text-[13px] text-sd-muted">{t.title}</span>
                  </span>
                </summary>
                <div className="flex flex-col gap-3 border-t border-sd-line-soft bg-sd-bg p-3.5">
                  <p>{t.description}</p>
                  <p className="!text-[13px] !text-sd-muted">{t.scopes.length ? <>API key permission: {permissionFor(t.scopes).map((p, i) => <React.Fragment key={p}>{i > 0 && " or "}<code>{p}</code></React.Fragment>)}</> : "Works with any key"}</p>
                  {t.params.length > 0 && <Params caption={`${t.name} arguments`} items={t.params} />}
                </div>
              </details>
            ))}
          </div>
        </React.Fragment>
      ))}
      {!words && (
        <>
          <h2 id="prompts">Prompts</h2>
          <p>MCP apps can also offer these ready-made starting points.</p>
          <ul>{tools.groups.flatMap((g) => g.prompts).map((p) => <li key={p.name}><code>{p.name}</code>: {p.description}</li>)}</ul>
        </>
      )}
    </>
  );
}
