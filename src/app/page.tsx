import Link from "next/link";
import { ArrowRight, AudioLines, Cable, Clapperboard, ImageIcon, KeyRound, LogIn, MessageCircle, Wrench, type LucideIcon } from "lucide-react";
import { Code, CodeTabs } from "@/components/Code";
import { Button, CopyField, Eyebrow } from "@/components/ui";
import { CHAT, MCP } from "@/content/samples";
import tools from "@/content/tools.json";

const toolCount = tools.groups.reduce((n, g) => n + g.tools.length, 0);

const PARTS: { icon: LucideIcon; title: string; href: string; body: string }[] = [
  { icon: MessageCircle, title: "Chat", href: "/docs/chat", body: "Replies from any public character or your own. Works with the OpenAI libraries you already use." },
  { icon: ImageIcon, title: "Images", href: "/docs/images", body: "Anime, photos, posters. Pick a model, get a picture, or start a job and come back for it." },
  { icon: AudioLines, title: "Speech", href: "/docs/audio", body: "Read text aloud in a character's voice, or turn a recording into text." },
  { icon: Clapperboard, title: "Videos", href: "/docs/videos", body: "Short clips from a description or a picture. Start one and check back in a few minutes." },
  { icon: Wrench, title: "Tools", href: "/docs/tools", body: `${toolCount} tools for characters, stories, chats, personas and voices, each a single request.` },
  { icon: LogIn, title: "Sign in with Serika", href: "/docs/oauth", body: "Let people bring their own Serika account to your app. What it makes for them uses their plan." },
];

function Title({ eyebrow, title, id, children }: { eyebrow: string; title: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={id} className="text-2xl font-extrabold md:text-[28px]">{title}</h2>
      <p className="max-w-2xl text-[15px] leading-relaxed text-sd-muted">{children}</p>
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex flex-col gap-16 md:gap-20">
      <section className="flex flex-col gap-5">
        <Eyebrow>Serika for developers</Eyebrow>
        <h1 className="text-[44px] font-black uppercase italic leading-[0.92] sm:text-[64px]">
          Build with
          <span className="block text-sd-violet">Serika</span>
        </h1>
        <p className="max-w-xl text-[17px] leading-relaxed text-sd-muted">
          Put Serika&apos;s characters in your app, make images, or hand your account to Claude and let it write with you. It all runs on the plan you already have.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button href="/dashboard/api-keys" size="lg" icon={<KeyRound className="h-4 w-4" />}>Get an API key</Button>
          <Button href="/docs/quickstart" size="lg" variant="secondary">Read the quickstart</Button>
        </div>
      </section>

      <section aria-labelledby="first" className="flex flex-col gap-6">
        <Title id="first" eyebrow="The API" title="Your first reply in one request">Name a character, send a message. Leave the character out and you have a plain assistant.</Title>
        <CodeTabs samples={CHAT} />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PARTS.map(({ icon: Icon, title, href, body }) => (
            <li key={href}>
              <Link href={href} className="group flex h-full gap-3 rounded-sd border border-sd-line-soft bg-sd-surface p-4 transition-colors hover:border-sd-violet/50">
                <span className="grid h-9 w-9 flex-none place-items-center rounded-sd bg-sd-violet/15 text-sd-violet-soft" aria-hidden><Icon className="h-[18px] w-[18px]" /></span>
                <span>
                  <span className="flex items-center gap-1 font-display font-bold">{title}<ArrowRight className="h-4 w-4 text-sd-dim transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
                  <span className="mt-1 block text-sm leading-relaxed text-sd-muted">{body}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="claude" className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col items-start gap-5">
          <Title id="claude" eyebrow="MCP server" title="Or just ask Claude">
            Add Serika to Claude and describe what you want. It writes the character, tries them out, fixes what sounds off and saves them to your account. It asks before publishing or deleting anything.
          </Title>
          <Button href="/docs/mcp" variant="secondary" icon={<Cable className="h-4 w-4" />}>Connect Claude</Button>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <CopyField value={MCP} label="server address" />
          <Code lang="bash" title="Claude Code">{`claude mcp add --transport http serika ${MCP}`}</Code>
        </div>
      </section>

      <section aria-labelledby="cost" className="flex flex-col gap-5 border-t border-sd-line-soft pt-10">
        <Title id="cost" eyebrow="What it costs" title="Your plan covers it">
          API requests draw on the same weekly allowance as your chats on serika.dev, free plan included. If you need more, switch your keys to pay-as-you-go.
        </Title>
        <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <Link href="/docs/usage" className="rounded-sd text-sd-violet-soft hover:text-[#C4B5FD]">See the allowances</Link>
          <a href="https://serika.dev/premium" className="rounded-sd text-sd-violet-soft hover:text-[#C4B5FD]">Compare plans</a>
        </p>
      </section>
    </div>
  );
}
