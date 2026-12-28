import React from "react";
import { cn } from "@/lib/format";
import { CopyButton } from "./ui";

/** Method and path at the top of an endpoint's section. */
export function Endpoint({ method, path, permission }: { method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"; path: string; permission?: string }) {
  const url = path.startsWith("https:") ? path : `https://api.serika.dev/api/openai/v1${path}`;
  return (
    <div className="rounded-sd border border-sd-line-soft bg-sd-surface">
      <div className="flex items-center gap-3 py-1 pl-3 pr-1">
        <span className={cn("flex-none rounded-sd px-1.5 py-0.5 font-mono text-[11px] font-bold", method === "GET" ? "bg-sd-success/15 text-sd-success" : method === "DELETE" ? "bg-sd-danger/15 text-sd-danger" : "bg-sd-violet/15 text-sd-violet-soft")}>{method}</span>
        <code className="min-w-0 flex-1 break-all py-2 font-mono text-[13px]">{path}</code>
        <CopyButton value={url} label="Copy address" />
      </div>
      {permission && <p className="border-t border-sd-line-soft px-3 py-2 !text-[13px] !text-sd-muted">{permission === "none" ? "No key needed" : permission === "any" ? "Works with any key" : permission.includes(" ") ? `Needs ${permission} permission` : <>Needs the <code>{permission}</code> permission</>}</p>}
    </div>
  );
}

export interface Param { name: string; type: string; required?: boolean; description: React.ReactNode }

export function Params({ items, caption }: { items: Param[]; caption: string }) {
  return (
    <dl aria-label={caption} className="divide-y divide-sd-line-soft rounded-sd border border-sd-line-soft">
      {items.map((p) => (
        <div key={p.name} className="grid gap-1 px-3.5 py-3 sm:grid-cols-[210px_1fr] sm:gap-4">
          <dt className="flex min-w-0 flex-wrap content-start items-baseline gap-x-2">
            <code className="font-mono text-[13px] font-semibold">{p.name}</code>
            {p.required && <span className="text-[11px] font-semibold text-sd-warning">required</span>}
            <span className="w-full break-words font-mono text-[12px] text-sd-dim">{p.type}</span>
          </dt>
          <dd className="text-sm leading-relaxed text-sd-fg-2 [&_a]:text-sd-violet-soft [&_a]:underline [&_code]:font-mono [&_code]:text-[13px] [&_code]:text-sd-fg">{p.description}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Table({ head, rows, caption }: { head: string[]; rows: React.ReactNode[][]; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-sd border border-sd-line-soft" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full border-collapse text-left text-sm">
        <thead><tr>{head.map((h) => <th key={h} scope="col" className="whitespace-nowrap border-b border-sd-line-soft bg-sd-surface px-3.5 py-2.5 text-xs font-semibold text-sd-muted">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-sd-line-soft last:border-b-0">
              {r.map((c, j) => <td key={j} className="px-3.5 py-2.5 align-top leading-relaxed text-sd-fg-2">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Note = ({ children }: { children: React.ReactNode }) => <div className="rounded-sd border border-sd-violet/40 bg-sd-violet/10 px-4 py-3 [&_p]:!text-sm">{children}</div>;
