"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, CopyField, Dialog, Field, Input, Notice, PageHeader, Pill, Skeleton, Textarea } from "@/components/ui";
import { OAUTH_SCOPES } from "@/content/oauth";
import { request } from "@/lib/api";
import { day } from "@/lib/format";
import { useLoad } from "@/lib/useLoad";

interface App { clientId: string; clientSecret?: string; clientName: string; clientDescription?: string | null; redirectUris: string[]; scopes: string[]; createdAt: string; totalAuthorizations?: number }
interface Draft { name: string; description: string; redirects: string; scopes: string[] }
type Open = { kind: "new" } | { kind: "edit" | "reset" | "delete"; app: App } | { kind: "secret"; clientId: string; secret: string } | null;

const BLANK: Draft = { name: "", description: "", redirects: "", scopes: ["profile"] };
const PATH = "/openai/v1/oauth/clients";
const label = (id: string) => OAUTH_SCOPES.find((s) => s.id === id)?.label || id;

export function Apps() {
  const { data: apps, error, reload } = useLoad(() => request<App[]>("GET", PATH));
  const [open, setOpen] = useState<Open>(null);
  const [draft, setDraft] = useState<Draft>(BLANK);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async (work: () => Promise<Open>, done?: string) => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      setOpen(await work());
      if (done) toast.success(done);
      await reload();
    } catch (err) {
      setProblem((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const path = (app: App, rest = "") => `${PATH}/${encodeURIComponent(app.clientId)}${rest}`;
  const startNew = () => { setProblem(null); setDraft(BLANK); setOpen({ kind: "new" }); };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const body = { clientName: draft.name.trim(), clientDescription: draft.description.trim(), redirectUris: draft.redirects.split(/\s+/).filter(Boolean), scopes: draft.scopes };
    if (open?.kind === "edit") run(async () => { await request("PUT", path(open.app), body); return null; }, "Saved");
    else run(async () => { const made = await request<App>("POST", PATH, body); return { kind: "secret", clientId: made.clientId, secret: made.clientSecret || "" }; });
  };

  return (
    <>
      <PageHeader title="OAuth apps" action={<Button icon={<Plus className="h-4 w-4" />} onClick={startNew}>New app</Button>}>
        For apps where people sign in with their own Serika account. To use only yours, an API key is enough.
      </PageHeader>
      <div className="flex flex-col gap-4">
        {error && !apps && <Notice tone="danger" title="Your apps didn't load" action={<Button size="sm" variant="secondary" onClick={reload}>Try again</Button>}>{error}</Notice>}
        {!apps && !error && <Skeleton className="h-28" />}
        {apps?.length === 0 && (
          <Card className="flex flex-col items-center gap-2 px-6 py-14 text-center">
            <h2 className="text-lg font-bold">No apps yet</h2>
            <p className="max-w-sm text-sm leading-relaxed text-sd-muted">Register one to add “Sign in with Serika” to it.</p>
            <div className="mt-3 flex gap-2"><Button onClick={startNew}>Register an app</Button><Button variant="secondary" href="/docs/oauth">How it works</Button></div>
          </Card>
        )}
        {apps?.map((a) => (
          <Card key={a.clientId} className="flex flex-col gap-4 p-4 sm:p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0">
                <h2 className="break-words text-base font-bold">{a.clientName}</h2>
                <p className="mt-1 text-[13px] text-sd-dim">Created {day(a.createdAt)} · {a.totalAuthorizations || 0} sign-ins</p>
                <p className="mt-2.5 flex flex-wrap gap-1">{a.scopes.map((s) => <Pill key={s} tone="muted">{label(s)}</Pill>)}</p>
              </div>
              <div className="flex flex-none flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => { setProblem(null); setDraft({ name: a.clientName, description: a.clientDescription || "", redirects: a.redirectUris.join("\n"), scopes: a.scopes }); setOpen({ kind: "edit", app: a }); }}>Edit</Button>
                <Button size="sm" variant="secondary" onClick={() => { setProblem(null); setOpen({ kind: "reset", app: a }); }}>New secret</Button>
                <Button size="sm" variant="danger" onClick={() => { setProblem(null); setOpen({ kind: "delete", app: a }); }}>Delete</Button>
              </div>
            </div>
            <div><p className="mb-1.5 text-[13px] text-sd-dim">Client id</p><CopyField value={a.clientId} label="client id" /></div>
          </Card>
        ))}
      </div>

      <Dialog open={open?.kind === "new" || open?.kind === "edit"} onClose={() => setOpen(null)} title={open?.kind === "edit" ? "Edit app" : "New app"}>
        <form onSubmit={save} className="flex flex-col gap-4">
          <Field label="Name" hint="People see this when they sign in."><Input autoFocus required maxLength={100} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} autoComplete="off" /></Field>
          <Field label="Description" hint="One line about what your app does. Optional."><Input maxLength={200} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} autoComplete="off" /></Field>
          <Field label="Return addresses" hint="One per line. https, or http on localhost. They must match exactly."><Textarea required rows={2} spellCheck={false} className="font-mono !text-[13px]" placeholder="https://your.app/callback" value={draft.redirects} onChange={(e) => setDraft({ ...draft, redirects: e.target.value })} /></Field>
          <fieldset>
            <legend className="mb-1 text-sm font-medium">What it may ask for</legend>
            {OAUTH_SCOPES.map((s) => (
              <label key={s.id} className="flex cursor-pointer gap-3 rounded-sd px-2 py-1.5 hover:bg-sd-surface-2">
                <input type="checkbox" className="mt-0.5" checked={draft.scopes.includes(s.id)} onChange={(e) => setDraft({ ...draft, scopes: e.target.checked ? [...draft.scopes, s.id] : draft.scopes.filter((x) => x !== s.id) })} />
                <span className="text-sm leading-snug"><span className="font-semibold">{s.label}</span><span className="block text-[13px] text-sd-muted">{s.description}</span></span>
              </label>
            ))}
          </fieldset>
          {problem && <Notice tone="danger" title={problem} />}
          <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button type="submit" loading={busy} disabled={!draft.scopes.length}>{open?.kind === "edit" ? "Save" : "Register"}</Button></div>
        </form>
      </Dialog>

      <Dialog keep open={open?.kind === "secret"} onClose={() => setOpen(null)} title="Copy your secret">
        {open?.kind === "secret" && (
          <div className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-sd-fg-2">You won&apos;t see the secret again. Keep it on your server: anyone who has it can act as your app.</p>
            <div><p className="mb-1.5 text-[13px] text-sd-dim">Client id</p><CopyField value={open.clientId} label="client id" /></div>
            <div><p className="mb-1.5 text-[13px] text-sd-dim">Client secret</p><CopyField value={open.secret} label="client secret" secret /></div>
            <div className="flex justify-end"><Button onClick={() => setOpen(null)}>I&apos;ve saved it</Button></div>
          </div>
        )}
      </Dialog>

      <Dialog open={open?.kind === "reset" || open?.kind === "delete"} onClose={() => setOpen(null)} title={open?.kind === "delete" ? `Delete ${open.app.clientName}?` : open?.kind === "reset" ? `New secret for ${open.app.clientName}?` : ""}>
        {(open?.kind === "reset" || open?.kind === "delete") && (
          <div className="flex flex-col gap-5">
            <p className="text-sm leading-relaxed text-sd-fg-2">{open.kind === "delete" ? "People can't sign in to it any more, and everyone who did is signed out. This can't be undone." : "The old secret stops working at once, and everyone signed in to your app has to sign in again."}</p>
            {problem && <Notice tone="danger" title={problem} />}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button>
              {open.kind === "delete"
                ? <Button variant="danger" loading={busy} onClick={() => run(async () => { await request("DELETE", path(open.app)); return null; }, `${open.app.clientName} deleted`)}>Delete app</Button>
                : <Button loading={busy} onClick={() => run(async () => ({ kind: "secret", clientId: open.app.clientId, secret: (await request<{ clientSecret: string }>("POST", path(open.app, "/reset-secret"))).clientSecret }))}>Make a new secret</Button>}
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
