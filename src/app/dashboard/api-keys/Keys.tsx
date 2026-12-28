"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, CopyField, Dialog, Field, Input, Notice, PageHeader, Pill, Skeleton } from "@/components/ui";
import tools from "@/content/tools.json";
import { request, type ApiKey, type Billing } from "@/lib/api";
import { compact, day } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";
import { DiscordNotice } from "../Dashboard";

const DEFAULTS = ["text_generation", "image_generation", "audio_generation", "character_info", "user_info"];
const LABELS: Record<string, string> = {
  text_generation: "Write text",
  image_generation: "Make images",
  audio_generation: "Speech and transcription",
  video_generation: "Make videos",
  character_info: "Read characters",
  user_info: "Read usage",
  unlinked_image_generation: "Images outside your gallery",
  characters: "Edit characters",
  stories: "Edit stories",
  personas: "Edit personas",
  chats: "Read chats",
  voices: "Set voices",
};
const label = (id: string) => LABELS[id] || id;

function Permissions({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const box = (p: { id: string; description: string }) => (
    <label key={p.id} className="flex cursor-pointer gap-3 rounded-sd px-2 py-2 hover:bg-sd-surface-2">
      <input type="checkbox" className="mt-0.5" checked={value.includes(p.id)} onChange={(e) => onChange(e.target.checked ? [...value, p.id] : value.filter((x) => x !== p.id))} />
      <span className="text-sm leading-snug"><span className="font-semibold">{label(p.id)}</span><span className="block text-[13px] text-sd-muted">{p.description}</span></span>
    </label>
  );
  return (
    <div className="flex flex-col gap-4">
      <fieldset><legend className="mb-1 px-2 text-[13px] font-semibold text-sd-dim">Basics</legend>{tools.permissions.filter((p) => DEFAULTS.includes(p.id)).map(box)}</fieldset>
      <fieldset><legend className="mb-1 px-2 text-[13px] font-semibold text-sd-dim">Only if you need it</legend>{tools.permissions.filter((p) => !DEFAULTS.includes(p.id)).map(box)}</fieldset>
    </div>
  );
}

type Open = { kind: "create" } | { kind: "shown"; key: ApiKey } | { kind: "permissions" | "regenerate" | "delete"; key: ApiKey } | null;

export function Keys() {
  const { data: keys, error, reload } = useLoad(() => request<ApiKey[]>("GET", "/openai/v1/keys"));
  const billing = useLoad(() => request<Billing>("GET", "/openai/v1/billing"));
  const [open, setOpen] = useState<Open>(null);
  const [name, setName] = useState("");
  const [permissions, setPermissions] = useState<string[]>(DEFAULTS);
  const [busy, setBusy] = useState(false);

  const run = async (work: () => Promise<Open>, done?: string) => {
    if (busy) return;
    setBusy(true);
    try {
      const next = await work();
      setOpen(next);
      if (done) toast.success(done);
      await reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const path = (key: ApiKey, rest = "") => `/openai/v1/keys/${encodeURIComponent(key._id)}${rest}`;
  const startCreate = () => { setName(""); setPermissions(DEFAULTS); setOpen({ kind: "create" }); };

  return (
    <>
      <PageHeader title="API keys" action={<Button icon={<Plus className="h-4 w-4" />} onClick={startCreate}>New key</Button>}>
        Keys let your own programs use your Serika account. Keep them on your server.
      </PageHeader>

      <div className="flex flex-col gap-4">
        {billing.data && !billing.data.discordLinked && <DiscordNotice />}
        {error && !keys && <Notice tone="danger" title="Your keys didn't load" action={<Button size="sm" variant="secondary" onClick={reload}>Try again</Button>}>{error}</Notice>}
        {!keys && !error && <Skeleton className="h-28" />}
        {keys?.length === 0 && (
          <Card className="flex flex-col items-center gap-2 px-6 py-14 text-center">
            <h2 className="text-lg font-bold">No keys yet</h2>
            <p className="max-w-sm text-sm leading-relaxed text-sd-muted">Make one, copy it, and send your first request with the quickstart.</p>
            <Button className="mt-3" onClick={startCreate}>Create a key</Button>
          </Card>
        )}
        {keys?.map((k) => (
          <Card key={k._id} className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0">
                <h2 className="flex flex-wrap items-center gap-2 text-base font-bold"><span className="break-all">{k.name}</span>{!k.active && <Pill tone="muted">Off</Pill>}</h2>
                <p className="mt-1 text-[13px] text-sd-dim">Created {day(k.createdAt)} · {k.lastUsed ? `last used ${day(k.lastUsed)}` : "not used yet"} · {compact(k.totalTokens)} tokens{k.totalImages ? `, ${compact(k.totalImages)} images` : ""}</p>
                <p className="mt-2.5 flex flex-wrap gap-1">{k.permissions?.length ? k.permissions.map((p) => <Pill key={p} tone={DEFAULTS.includes(p) ? "muted" : "violet"}>{label(p)}</Pill>) : <span className="text-[13px] text-sd-warning">This key can&apos;t do anything: it has no permissions.</span>}</p>
              </div>
              <div className="flex flex-none flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => { setPermissions(k.permissions || []); setOpen({ kind: "permissions", key: k }); }}>Permissions</Button>
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => run(async () => { await request(k.active ? "PUT" : "POST", path(k, k.active ? "/disable" : "/enable")); return null; }, k.active ? `${k.name} is off` : `${k.name} is on`)}>{k.active ? "Turn off" : "Turn on"}</Button>
                <Button size="sm" variant="secondary" onClick={() => setOpen({ kind: "regenerate", key: k })}>Regenerate</Button>
                <Button size="sm" variant="danger" onClick={() => setOpen({ kind: "delete", key: k })}>Delete</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={open?.kind === "create"} onClose={() => setOpen(null)} title="New key">
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => ({ kind: "shown", key: await request<ApiKey>("POST", "/openai/v1/keys", { name: name.trim() || "API key", permissions }) }));
          }}
        >
          <Field label="Name" hint="So you know where it's used, such as “Discord bot”."><Input autoFocus maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="API key" autoComplete="off" /></Field>
          <div>
            <p className="mb-2 text-sm font-medium">What it can do</p>
            <Permissions value={permissions} onChange={setPermissions} />
          </div>
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button type="submit" loading={busy} disabled={!permissions.length}>Create key</Button></div>
        </form>
      </Dialog>

      <Dialog keep open={open?.kind === "shown"} onClose={() => setOpen(null)} title="Copy your key">
        {open?.kind === "shown" && (
          <div className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-sd-fg-2">This is the only time you&apos;ll see it. Anyone who has it can use your account within its permissions.</p>
            <CopyField value={open.key.key || ""} label="key" secret />
            <div className="flex justify-end gap-2"><Button onClick={() => setOpen(null)}>I&apos;ve saved it</Button></div>
          </div>
        )}
      </Dialog>

      <Dialog open={open?.kind === "permissions"} onClose={() => setOpen(null)} title={open?.kind === "permissions" ? `What ${open.key.name} can do` : ""}>
        {open?.kind === "permissions" && (
          <div className="flex flex-col gap-5">
            <Permissions value={permissions} onChange={setPermissions} />
            <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button loading={busy} onClick={() => run(async () => { await request("PUT", path(open.key, "/permissions"), { permissions }); return null; }, "Permissions saved")}>Save</Button></div>
          </div>
        )}
      </Dialog>

      <Dialog open={open?.kind === "regenerate" || open?.kind === "delete"} onClose={() => setOpen(null)} title={open?.kind === "delete" ? `Delete ${open.key.name}?` : open?.kind === "regenerate" ? `Regenerate ${open.key.name}?` : ""}>
        {(open?.kind === "regenerate" || open?.kind === "delete") && (
          <div className="flex flex-col gap-5">
            <p className="text-sm leading-relaxed text-sd-fg-2">{open.kind === "delete" ? "Programs using this key stop working at once, and its usage history goes with it. This can't be undone. To pause it instead, turn it off." : "You get a new key with the same name and permissions. The old one stops working at once."}</p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button>
              {open.kind === "delete"
                ? <Button variant="danger" loading={busy} onClick={() => run(async () => { await request("DELETE", path(open.key)); return null; }, `${open.key.name} deleted`)}>Delete key</Button>
                : <Button loading={busy} onClick={() => run(async () => ({ kind: "shown", key: await request<ApiKey>("POST", path(open.key, "/regenerate")) }))}>Regenerate</Button>}
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
