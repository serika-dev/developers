import { V1, type Model } from "@/lib/api";
import { compact } from "@/lib/format";
import { Table } from "./Docs";
import { CopyButton } from "./ui";

async function load(): Promise<Model[] | null> {
  try {
    const res = await fetch(`${V1}/models`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const { data } = (await res.json()) as { data: Model[] };
    return [...new Map(data.map((m) => [m.id, m])).values()];
  } catch {
    return null;
  }
}

const id = (m: Model) => <span key="id" className="-my-1.5 flex items-center gap-1"><code className="break-all font-mono text-[13px] text-sd-fg">{m.id}</code><CopyButton value={m.id} label={`Copy ${m.id}`} /></span>;
const name = (m: Model) => (m.name || m.id).replace(/\s*\(openrouter\)$/i, "");

export async function ModelTables() {
  const models = await load();
  if (!models?.length) return <p>The list couldn&apos;t be loaded just now. The endpoint above always has it.</p>;
  const text = models.filter((m) => m.type !== "image");
  const image = models.filter((m) => m.type === "image").sort((a, b) => (a.tokenCost || 0) - (b.tokenCost || 0));
  return (
    <>
      <h2 id="chat-models">Chat models</h2>
      <Table caption="Chat models" head={["Id", "Name", "About"]} rows={text.map((m) => [id(m), name(m), m.description || ""])} />
      <h2 id="image-models">Image models</h2>
      <p>The cost is what one picture takes out of your allowance.</p>
      <Table caption="Image models" head={["Id", "Name", "Cost", "About"]} rows={image.map((m) => [id(m), name(m), m.tokenCost ? compact(m.tokenCost) : "", m.description || ""])} />
    </>
  );
}
