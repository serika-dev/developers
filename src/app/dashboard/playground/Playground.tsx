"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { Code } from "@/components/Code";
import { Button, Card, Field, Input, Notice, PageHeader, Select, Tabs, Textarea } from "@/components/ui";
import tools from "@/content/tools.json";
import { ApiError, V1, withKey, type Model } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";

type Mode = "chat" | "image" | "speech" | "tool";
type Result = { kind: "text" | "json"; text: string } | { kind: "image"; url: string } | { kind: "audio"; url: string } | null;

const TOOLS = tools.groups.flatMap((g) => g.tools.map((t) => ({ ...t, group: g.title })));
const STARTERS: Record<string, unknown> = {
  test_character: { draft: { name: "Mira", prompt: "{{char}} runs a library that only opens at night. Dry, patient, secretly kind." }, message: "Are you still open?" },
  list_characters: { mine: true },
  generate_image: { prompt: "a night library, warm lamps, rain on the windows" },
};
/** Example arguments: a ready one, or the required fields left blank. */
const starterFor = (name: string) => JSON.stringify(STARTERS[name] ?? Object.fromEntries((TOOLS.find((t) => t.name === name)?.params || []).filter((p) => p.required).map((p) => [p.name, p.type === "boolean" ? false : p.type.endsWith("[]") ? [] : ""])), null, 2);

const shellQuote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;

export function Playground() {
  const models = useLoad(async () => ((await (await fetch(`${V1}/models`)).json()) as { data: Model[] }).data);
  const [key, setKey] = useState("");
  const [mode, setMode] = useState<Mode>("chat");
  const [model, setModel] = useState("");
  const [character, setCharacter] = useState("");
  const [system, setSystem] = useState("");
  const [message, setMessage] = useState("Are you still open?");
  const [prompt, setPrompt] = useState("a night library, warm lamps, rain on the windows");
  const [imageModel, setImageModel] = useState("");
  const [size, setSize] = useState("1024x1024");
  const [speech, setSpeech] = useState("The library closes at dawn, and you are early.");
  const [voice, setVoice] = useState("");
  const [tool, setTool] = useState("test_character");
  const [args, setArgs] = useState(() => starterFor("test_character"));
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [error, setError] = useState<string | null>(null);
  const running = useRef<AbortController | null>(null);

  // The key stays in this tab: it's gone when the tab closes.
  useEffect(() => { queueMicrotask(() => setKey(sessionStorage.getItem("playground_key") || "")); }, []);
  useEffect(() => () => running.current?.abort(), []);

  const text = models.data?.filter((m) => m.type !== "image") || [];
  const image = models.data?.filter((m) => m.type === "image").sort((a, b) => (a.tokenCost || 0) - (b.tokenCost || 0)) || [];
  const pickedImage = imageModel || image[0]?.id || "";

  const build = (): { path: string; body: unknown } => {
    if (mode === "chat") {
      return {
        path: "/chat/completions",
        body: { ...(model ? { model } : {}), ...(character.trim() ? { character_id: character.trim() } : {}), stream: true, messages: [...(system.trim() ? [{ role: "system", content: system.trim() }] : []), { role: "user", content: message }] },
      };
    }
    if (mode === "image") return { path: "/images/generations", body: { model: pickedImage, prompt, size } };
    if (mode === "speech") return { path: "/audio/speech", body: { input: speech, ...(voice.trim() ? { voice: voice.trim() } : {}), ...(character.trim() && !voice.trim() ? { character_id: character.trim() } : {}) } };
    return { path: `/tools/${tool}`, body: args.trim() ? JSON.parse(args) : {} };
  };

  let preview = "";
  try {
    const { path, body } = build();
    preview = `curl ${V1}${path} \\\n  -H "Authorization: Bearer $SERIKA_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d ${shellQuote(JSON.stringify(body, null, 2))}${mode === "speech" ? " \\\n  --output speech.mp3" : ""}`;
  } catch {
    preview = "# The arguments aren't valid JSON yet";
  }

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) { running.current?.abort(); return; }
    let call: { path: string; body: unknown };
    try { call = build(); } catch { setError("The arguments aren't valid JSON."); return; }
    sessionStorage.setItem("playground_key", key.trim());
    const controller = new AbortController();
    running.current = controller;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await withKey(key.trim(), "POST", call.path, call.body, controller.signal);
      if (mode === "chat") {
        const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        let said = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (!line.startsWith("data: ") || line.includes("[DONE]")) continue;
            try { said += JSON.parse(line.slice(6)).choices?.[0]?.delta?.content || ""; } catch { /* half a chunk */ }
          }
          setResult({ kind: "text", text: said });
        }
        if (!said) throw new ApiError("The model gave no answer. Try another one.", 200);
      } else if (mode === "speech") {
        setResult({ kind: "audio", url: URL.createObjectURL(await res.blob()) });
      } else {
        const data = await res.json();
        const url = mode === "image" ? data.data?.[0]?.url : null;
        setResult(url ? { kind: "image", url } : { kind: "json", text: JSON.stringify(data, null, 2) });
      }
    } catch (err) {
      if (!controller.signal.aborted) setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const picked = TOOLS.find((t) => t.name === tool);
  return (
    <>
      <PageHeader title="Playground">Try requests with one of your keys. They count towards your allowance like any other.</PageHeader>
      <form onSubmit={run} className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="flex min-w-0 flex-col gap-4 p-4 sm:p-5">
          <Field label="API key" hint={<>Kept in this tab only. No key yet? <a className="text-sd-violet-soft underline" href="/dashboard/api-keys">Make one</a>.</>}>
            <Input type="password" required autoComplete="off" spellCheck={false} placeholder="sk-..." value={key} onChange={(e) => setKey(e.target.value)} />
          </Field>
          <Tabs label="What to try" value={mode} onChange={(m) => { setMode(m); setResult(null); setError(null); }} options={[{ id: "chat", label: "Chat" }, { id: "image", label: "Image" }, { id: "speech", label: "Speech" }, { id: "tool", label: "Tool" }]} />

          {mode === "chat" && (
            <>
              <Field label="Model"><Select value={model} onChange={(e) => setModel(e.target.value)}><option value="">Whatever my plan picks</option>{text.map((m) => <option key={m.id} value={m.id}>{m.name || m.id}</option>)}</Select></Field>
              <Field label="Character id" hint="The last part of a character's address on serika.dev. Optional."><Input value={character} onChange={(e) => setCharacter(e.target.value)} spellCheck={false} /></Field>
              <Field label="System message" hint="Optional."><Textarea rows={2} value={system} onChange={(e) => setSystem(e.target.value)} /></Field>
              <Field label="Message"><Textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} /></Field>
            </>
          )}
          {mode === "image" && (
            <>
              <Field label="Model"><Select value={pickedImage} onChange={(e) => setImageModel(e.target.value)}>{image.map((m) => <option key={m.id} value={m.id}>{m.name || m.id}</option>)}</Select></Field>
              <Field label="Size"><Select value={size} onChange={(e) => setSize(e.target.value)}>{["1024x1024", "832x1216", "1216x832"].map((s) => <option key={s}>{s}</option>)}</Select></Field>
              <Field label="Prompt"><Textarea required rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)} /></Field>
            </>
          )}
          {mode === "speech" && (
            <>
              <Field label="Voice id" hint="From GET /voices. Optional."><Input value={voice} onChange={(e) => setVoice(e.target.value)} spellCheck={false} /></Field>
              <Field label="Character id" hint="Speaks with their voice when there's no voice id. Optional."><Input value={character} onChange={(e) => setCharacter(e.target.value)} spellCheck={false} /></Field>
              <Field label="Text"><Textarea required rows={5} maxLength={3000} value={speech} onChange={(e) => setSpeech(e.target.value)} /></Field>
            </>
          )}
          {mode === "tool" && (
            <>
              <Field label="Tool" hint={picked?.description}>
                <Select value={tool} onChange={(e) => { setTool(e.target.value); setArgs(starterFor(e.target.value)); }}>
                  {tools.groups.map((g) => <optgroup key={g.id} label={g.title}>{g.tools.map((t) => <option key={t.name}>{t.name}</option>)}</optgroup>)}
                </Select>
              </Field>
              <Field label="Arguments (JSON)"><Textarea rows={9} spellCheck={false} className="font-mono !text-[13px]" value={args} onChange={(e) => setArgs(e.target.value)} /></Field>
              {picked && !picked.readOnly && <Notice title="This changes your account">It runs for real, not as a test.</Notice>}
            </>
          )}
          <Button type="submit" size="lg" variant={busy ? "secondary" : "primary"} icon={busy ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}>{busy ? "Stop" : "Send"}</Button>
        </Card>

        <div className="flex min-w-0 flex-col gap-4">
          <Card className="min-h-[220px] p-4 sm:p-5" aria-live="polite" aria-busy={busy}>
            <h2 className="mb-3 text-base font-bold">Reply</h2>
            {error ? <Notice tone="danger" title="That didn't work">{error}</Notice>
              : !result ? <p className="text-sm text-sd-dim">{busy ? "Waiting for the reply…" : "The reply shows up here."}</p>
              // eslint-disable-next-line @next/next/no-img-element -- generated pictures live on Serika's storage
              : result.kind === "image" ? <img src={result.url} alt={prompt} className="w-full rounded-sd" />
              : result.kind === "audio" ? <audio controls src={result.url} className="w-full" />
              : result.kind === "json" ? <pre tabIndex={0} className="max-h-[480px] overflow-auto whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-sd-fg-2">{result.text}</pre>
              : <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-sd-fg-2">{result.text}</p>}
          </Card>
          <Code lang="bash" title="The same request">{preview}</Code>
        </div>
      </form>
    </>
  );
}
