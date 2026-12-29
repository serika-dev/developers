import Link from "next/link";
import type { ReactNode } from "react";
import { Code, CodeTabs } from "@/components/Code";
import { Endpoint, Note, Params, Table } from "@/components/Docs";
import { ModelTables } from "@/components/ModelTables";
import { ToolReference } from "@/components/ToolReference";
import { CopyField } from "@/components/ui";
import { OAUTH_SCOPES } from "./oauth";
import tools from "./tools.json";
import { BASE, CHAT, IMAGE, MCP, SPEECH, STREAM, TOOL, TRANSCRIBE, samples } from "./samples";

export interface Doc { title: string; description: string; body: ReactNode }

const c = (text: string) => <code>{text}</code>;
const rest = (rows: [string, string][]) => rows.map(([request, text]) => [<code key="r" className="whitespace-nowrap font-mono text-[13px] text-sd-fg">{request}</code>, text]);

const CREATE_CHARACTER = samples(
  `curl ${BASE}/characters \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "name": "Mira", "prompt": "{{char}} runs a library that only opens at night.", "tags": ["calm", "books"] }'`,
  `const res = await fetch("${BASE}/characters", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.SERIKA_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: "Mira",
    prompt: "{{char}} runs a library that only opens at night.",
    tags: ["calm", "books"],
  }),
});
console.log((await res.json()).url);`,
  `import os, requests

character = requests.post(
    "${BASE}/characters",
    headers={"Authorization": f"Bearer {os.environ['SERIKA_API_KEY']}"},
    json={
        "name": "Mira",
        "prompt": "{{char}} runs a library that only opens at night.",
        "tags": ["calm", "books"],
    },
).json()
print(character["url"])`,
);

const VIDEO = samples(
  `# Start
curl ${BASE}/videos \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "prompt": "rain on a library window at night" }'

# Check, with the id from the first reply
curl ${BASE}/videos/VIDEO_ID -H "Authorization: Bearer $SERIKA_API_KEY"`,
  `const headers = {
  Authorization: \`Bearer \${process.env.SERIKA_API_KEY}\`,
  "Content-Type": "application/json",
};
let video = await fetch("${BASE}/videos", {
  method: "POST",
  headers,
  body: JSON.stringify({ prompt: "rain on a library window at night" }),
}).then((r) => r.json());

while (!["DONE", "FAILED"].includes(video.status)) {
  await new Promise((r) => setTimeout(r, 10000));
  video = await fetch(\`${BASE}/videos/\${video.id}\`, { headers }).then((r) => r.json());
}
console.log(video.url ?? video.error.message);`,
  `import os, time, requests

api = requests.Session()
api.headers["Authorization"] = f"Bearer {os.environ['SERIKA_API_KEY']}"

video = api.post("${BASE}/videos", json={"prompt": "rain on a library window at night"}).json()
while video["status"] not in ("DONE", "FAILED"):
    time.sleep(10)
    video = api.get(f"${BASE}/videos/{video['id']}").json()
print(video.get("url") or video["error"]["message"])`,
);
const toolCount = tools.groups.reduce((n, g) => n + g.tools.length, 0);

export const DOCS: Record<string, Doc> = {
  quickstart: {
    title: "Quickstart",
    description: "Make a key and talk to a character.",
    body: (
      <>
        <h2 id="key">1. Make a key</h2>
        <p>Sign in with your Serika account and create a key on the <Link href="/dashboard/api-keys">API keys</Link> page. Your account needs Discord linked; you can link it in your <a href="https://serika.dev/account">Serika account</a>. The key is shown once, so save it somewhere safe:</p>
        <Code lang="bash">{`export SERIKA_API_KEY="sk-..."`}</Code>

        <h2 id="chat">2. Send a message</h2>
        <p>The API speaks the OpenAI format, so the official OpenAI libraries work once you point them at Serika. A character&apos;s id is the last part of its address on serika.dev. Leave {c("character_id")} out to talk to a plain assistant.</p>
        <CodeTabs samples={CHAT} />

        <h2 id="pays">3. That&apos;s it</h2>
        <p>There is nothing to pay up front. Requests use the same allowance as chatting on serika.dev, whichever plan you&apos;re on. <Link href="/docs/usage">What requests cost</Link> has the details.</p>

        <h2 id="next">Where to go next</h2>
        <ul>
          <li><Link href="/docs/chat">Chat</Link>: streaming, system messages and the other options</li>
          <li><Link href="/docs/images">Images</Link>: make pictures, directly or as a job</li>
          <li><Link href="/docs/tools">Tools</Link>: create and edit characters, stories and more from your program</li>
          <li><Link href="/docs/mcp">Connect an app</Link>: let Claude do the same things in a conversation</li>
        </ul>
      </>
    ),
  },

  authentication: {
    title: "Keys and permissions",
    description: "How requests are signed, and what a key is allowed to do.",
    body: (
      <>
        <h2 id="address">Address and header</h2>
        <p>Every endpoint lives under one address. Send your key as a bearer token.</p>
        <CopyField value={BASE} label="API address" />
        <Code lang="text" title="Header">{`Authorization: Bearer sk-...`}</Code>
        <p>Keep keys on your server. Anyone who has one can use your allowance and do whatever its permissions allow. If a key leaks, regenerate it on the <Link href="/dashboard/api-keys">API keys</Link> page: the old one stops working at once.</p>

        <h2 id="permissions">Permissions</h2>
        <p>Each key carries its own list. New keys can write text, make images, speak and transcribe, and read characters and usage. Videos, and anything that reads your private things or changes your account, are off until you turn them on.</p>
        <Table
          caption="Permissions"
          head={["Permission", "What it allows", "On by default"]}
          rows={tools.permissions.map((p) => [<code key="p" className="font-mono text-[13px] text-sd-fg">{p.id}</code>, p.description, ["text_generation", "image_generation", "audio_generation", "character_info", "user_info"].includes(p.id) ? "Yes" : "No"])}
        />
        <p>A request without the permission it needs gets a {c("403")} with the code {c("insufficient_permissions")}.</p>
      </>
    ),
  },

  usage: {
    title: "What requests cost",
    description: "API requests use your Serika plan. Pay-as-you-go is there if you outgrow it.",
    body: (
      <>
        <h2 id="plan">Your plan</h2>
        <p>By default, a request with your key uses the same allowance as your chats, calls and images on serika.dev. There is a limit for the week and, on most plans, one for a 5-hour window. The <Link href="/dashboard/billing">Usage and billing</Link> page shows both.</p>
        <Table
          caption="Plan allowances"
          head={["Plan", "Per week", "Per 5 hours", "Included"]}
          rows={[
            ["Free", "100K", "20K", "Free chat models"],
            ["Serika Mini", "1.4M", "280K", "All chat models, images"],
            ["Serika Lite", "2.5M", "500K", "All chat models, images"],
            ["Serika+", "8M", "1.6M", "All chat models, images"],
            ["Serika+ AI", "16M", "3.2M", "All chat models, images"],
            ["Serika+ AI Extra", "24M", "4.8M", "All chat models, images"],
            ["Serika+ AI Boost", "40M", "8M", "All chat models, images"],
            ["Serika+ AI Pro", "80M", "No limit", "All chat models, images"],
            ["Serika+ AI Max", "160M", "No limit", "All chat models, images"],
            ["Serika+ AI Ultra", "400M", "No limit", "All chat models, images"],
          ]}
        />
        <ul>
          <li><strong>Text</strong> counts the tokens in the prompt and the reply. Bigger models use the allowance faster. The prompt includes the character and Serika&apos;s own instructions, so it is longer than what you send.</li>
          <li><strong>Images</strong> have a fixed cost per picture, listed under <Link href="/docs/models">Models</Link>. A picture that fails costs nothing.</li>
          <li><strong>Speech</strong> costs 50 to 170 per character of text, depending on the speech model. Free speech models count like ordinary text.</li>
          <li><strong>Transcription</strong> costs about 20K per minute of audio.</li>
          <li><strong>Videos</strong> cost the most, and need Serika+ AI Pro, Max or Ultra. The model, the length and the size decide the price: {c("size_costs")} in {c("GET /videos/models")} lists what a default-length clip costs at each size, and a clip twice as long costs twice as much. Videos count towards the week, not the 5-hour window. A failed video costs nothing.</li>
          <li><strong>Embeddings</strong> cost very little: about 170 tokens for every 10,000 tokens you embed with the default model.</li>
        </ul>
        <p>When a limit is reached you get a {c("429")} that says when it resets.</p>

        <h2 id="credits">Usage credits</h2>
        <p>Credits keep requests going when your plan&apos;s limits are reached. You buy them on <a href="https://accounts.serika.dev/premium?credits=1">accounts.serika.dev</a>: €10 adds 25M. They are only used once a limit is reached, on the site and through the API alike, and they don&apos;t expire. They don&apos;t open models or features your plan leaves out.</p>

        <h2 id="metered">Pay-as-you-go</h2>
        <p>With pay-as-you-go turned on, requests are charged to your card instead and leave your plan alone: €0.60 per million tokens. Images count as tokens too, at the cost listed under <Link href="/docs/models">Models</Link>.</p>
        <p>You choose which of the two pays on the <Link href="/dashboard/billing">Usage and billing</Link> page. The choice covers all of your keys.</p>
      </>
    ),
  },

  errors: {
    title: "Errors and limits",
    description: "What can go wrong, and what to do about it.",
    body: (
      <>
        <h2 id="shape">Shape</h2>
        <p>Errors come back as JSON with an HTTP status that fits. Use {c("code")} in your program and show {c("message")} to people.</p>
        <Code lang="json">{`{
  "error": {
    "message": "You've used this week's Serika+ allowance. It refills on Tue, 29 Dec 2026 UTC.",
    "type": "usage_limit_exceeded",
    "code": "weekly_limit_reached",
    "resetsAt": "2026-12-29T12:00:00.000Z"
  }
}`}</Code>
        <h2 id="codes">Statuses</h2>
        <Table
          caption="Error statuses"
          head={["Status", "Code", "What it means"]}
          rows={[
            ["400", "model_unavailable", "The model isn't in the list, or not on this endpoint. available_models has the ones that are."],
            ["400", "content_refused", "The prompt asks for something Serika never makes."],
            ["400", "jobs_only_model", "This image model only works through image jobs."],
            ["401", "", "The key is missing, wrong or turned off."],
            ["402", "daily_limit_reached", "Your plan has no images left today, or none at all."],
            ["403", "insufficient_permissions", "The key lacks a permission."],
            ["403", "discord_not_linked", "Link Discord to your Serika account first."],
            ["403", "premium_model, premium_required", "The model needs a paid plan."],
            ["403", "account_suspended", "The account behind the key is suspended."],
            ["404", "character_not_found, voice_not_found, not_found", "It doesn't exist, or it's someone else's private one."],
            ["429", "session_limit_reached, weekly_limit_reached", "The allowance is used up. resetsAt says when it's back."],
            ["429", "", "Too many requests in a minute."],
            ["500, 502", "speech_failed, transcription_failed, edit_failed", "The model failed. Nothing is charged. Try again, or use another one."],
          ].map(([status, code, text]) => [<code key="s" className="font-mono text-[13px] text-sd-fg">{status}</code>, code ? <code key="c" className="font-mono text-[13px]">{code}</code> : "", text])}
        />
        <h2 id="rate">Requests per minute</h2>
        <p>An account can make 60 requests a minute, counted across all of its keys. The MCP server allows 240 a minute per address.</p>
      </>
    ),
  },

  chat: {
    title: "Chat",
    description: "Replies from a character or a plain assistant, in the OpenAI format.",
    body: (
      <>
        <Endpoint method="POST" path="/chat/completions" permission="text_generation" />
        <CodeTabs samples={CHAT} />
        <h3 id="chat-options">Options</h3>
        <Params caption="Chat options" items={[
          { name: "messages", type: "object[]", required: true, description: <>The conversation so far: <code>{"{ role, content }"}</code> with the role <code>user</code>, <code>assistant</code> or <code>system</code>. The API keeps no history, so send it all each time.</> },
          { name: "model", type: "string", description: <>A chat model from <Link href="/docs/models">Models</Link>. Without one, your plan uses the model you picked on serika.dev, or else the lightest one. Set it when you want the same model every time.</> },
          { name: "character_id", type: "string", description: "Who answers. Any public character, or one of your own private ones." },
          { name: "system_prompt", type: "string", description: "Replaces the character's own instructions; their name stays. To add to them instead, send a system message." },
          { name: "stream", type: "boolean", description: "Send the reply piece by piece as server-sent events. Default false." },
          { name: "temperature", type: "number", description: "0 to 2. Lower is steadier, higher is more surprising. Default 0.7." },
          { name: "max_tokens", type: "integer", description: "Stop the reply after this many tokens." },
        ]} />
        <h3 id="chat-reply">Reply</h3>
        <Code lang="json">{`{
  "id": "chatcmpl-6f0c...",
  "object": "chat.completion",
  "created": 1798459441,
  "model": "openrouter/free",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "*looks up* The library closes at dawn." },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 5, "completion_tokens": 10, "total_tokens": 15 }
}`}</Code>
        <p>{c("usage")} is an estimate of your own messages and the reply, without the character&apos;s instructions. What was really charged is on the <Link href="/dashboard/billing">Usage and billing</Link> page.</p>

        <h2 id="stream">Streaming</h2>
        <p>Each event holds a chunk with the next bit of text in {c("choices[0].delta.content")}. The last one has a {c("finish_reason")}, and then the connection closes.</p>
        <CodeTabs samples={STREAM} />

        <h2 id="responses">One-off prompts</h2>
        <Endpoint method="POST" path="/responses" permission="text_generation" />
        <p>A shorter form for a single prompt: send {c("input")} with your text instead of {c("messages")}. The other options are the same. The reply has the same {c("choices")} as above, not OpenAI&apos;s {c("output")} list.</p>
        <Code lang="bash">{`curl ${BASE}/responses \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "input": "Name three constellations." }'`}</Code>
      </>
    ),
  },

  images: {
    title: "Images",
    description: "Make pictures, directly or as a job you check on.",
    body: (
      <>
        <p>Pictures are saved to your Serika gallery as private images.</p>
        <Endpoint method="POST" path="/images/generations" permission="image_generation" />
        <CodeTabs samples={IMAGE} />
        <h3 id="image-options">Options</h3>
        <Params caption="Image options" items={[
          { name: "prompt", type: "string", required: true, description: "What to draw." },
          { name: "model", type: "string", required: true, description: <>An image model from <Link href="/docs/models">Models</Link>. No other model is ever used in its place.</> },
          { name: "size", type: "string", description: "Width x height, such as 832x1216. Default 1024x1024." },
          { name: "n", type: "integer", description: "How many, 1 to 10. Default 1. Each one counts." },
          { name: "negative_prompt", type: "string", description: "What to leave out, on models that support it." },
          { name: "seed", type: "integer", description: "Repeat a result, on models that support it." },
          { name: "steps, scale, sampler", type: "number, number, string", description: "Fine control for the anime diffusion models." },
          { name: "link_to_user", type: "boolean", description: <>False keeps the picture out of your gallery. Needs the <code>unlinked_image_generation</code> permission.</> },
        ]} />
        <h3 id="image-reply">Reply</h3>
        <Code lang="json">{`{
  "created": 1798459441,
  "model": "qwen/qwen-image-2.1-turbo",
  "data": [{ "url": "https://...", "revised_prompt": "a night library, ..." }]
}`}</Code>

        <h2 id="jobs">Jobs</h2>
        <p>Some models take longer than one request may last. Start a job with the same options and check on it until {c("status")} is {c("DONE")} or {c("FAILED")}. A model that needs this answers {c("jobs_only_model")} on the direct endpoint.</p>
        <Endpoint method="POST" path="/jobs/images" permission="image_generation" />
        <Endpoint method="GET" path="/jobs/{id}" permission="any" />
        <CodeTabs samples={samples(
          `# Start
curl ${BASE}/jobs/images \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "model": "IMAGE_MODEL", "prompt": "a lighthouse at dusk" }'

# Check, with the id from the first reply
curl ${BASE}/jobs/JOB_ID -H "Authorization: Bearer $SERIKA_API_KEY"`,
          `const headers = {
  Authorization: \`Bearer \${process.env.SERIKA_API_KEY}\`,
  "Content-Type": "application/json",
};
let job = await fetch("${BASE}/jobs/images", {
  method: "POST",
  headers,
  body: JSON.stringify({ model: "IMAGE_MODEL", prompt: "a lighthouse at dusk" }),
}).then((r) => r.json());

while (!["DONE", "FAILED"].includes(job.status)) {
  await new Promise((r) => setTimeout(r, 3000));
  job = await fetch(\`${BASE}/jobs/\${job.id}\`, { headers }).then((r) => r.json());
}
console.log(job.result?.data[0].url ?? job.error.message);`,
          `import os, time, requests

api = requests.Session()
api.headers["Authorization"] = f"Bearer {os.environ['SERIKA_API_KEY']}"

job = api.post("${BASE}/jobs/images", json={
    "model": "IMAGE_MODEL",
    "prompt": "a lighthouse at dusk",
}).json()

while job["status"] not in ("DONE", "FAILED"):
    time.sleep(3)
    job = api.get(f"${BASE}/jobs/{job['id']}").json()
print(job["result"]["data"][0]["url"] if job["status"] == "DONE" else job["error"]["message"])`,
        )} />
        <p>On the way a job is {c("RECEIVED")}, {c("PROCESSING")}, {c("PROVIDERQUEUE")} or {c("GENERATING")}. {c("GET /jobs")} lists yours, newest first, with {c("status")}, {c("limit")} and {c("offset")}.</p>

        <h2 id="edit">Edit a picture</h2>
        <Endpoint method="POST" path="/images/edits" permission="image_generation" />
        <p>Say what to change in plain words. Send the picture as an https address or a data URL in JSON, or as a file in a form. Editing needs a paid plan.</p>
        <Code lang="bash">{`curl ${BASE}/images/edits \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -F image=@library.png \\
  -F prompt="make it snow outside the windows"`}</Code>
        <Params caption="Edit options" items={[
          { name: "image", type: "file or string", required: true, description: "Up to 15 MB. PNG, JPEG, WebP or GIF." },
          { name: "prompt", type: "string", required: true, description: "What to change, up to 1,000 characters." },
          { name: "model", type: "string", description: "An image model that can edit. Leave it out to let Serika choose." },
        ]} />
        <p>The answer looks like the one above, with an {c("image_id")}.</p>

        <h2 id="gallery">Your gallery</h2>
        <Endpoint method="GET" path="/images" permission="image_generation" />
        <p>Your pictures, newest first, with {c("search")}, {c("page")} and {c("limit")} (up to 50).</p>
        <Endpoint method="PATCH" path="/images/{imageId}" permission="image_generation" />
        <p>Send {c('{ "isPublic": true }')} to show a picture and its prompt in the public gallery, or {c("false")} to hide it again.</p>
        <Endpoint method="DELETE" path="/images/{imageId}" permission="image_generation" />
        <p>Deletes one of your pictures. This can&apos;t be undone.</p>
      </>
    ),
  },

  embeddings: {
    title: "Embeddings",
    description: "Turn text into vectors for search and matching.",
    body: (
      <>
        <Endpoint method="POST" path="/embeddings" permission="any" />
        <CodeTabs samples={samples(
          `curl ${BASE}/embeddings \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "model": "thenlper/gte-base", "input": ["a night library", "a lighthouse"] }'`,
          `const result = await serika.embeddings.create({
  model: "thenlper/gte-base",
  input: ["a night library", "a lighthouse"],
  encoding_format: "float",
});
console.log(result.data[0].embedding.length);`,
          `result = serika.embeddings.create(
    model="thenlper/gte-base",
    input=["a night library", "a lighthouse"],
    encoding_format="float",
)
print(len(result.data[0].embedding))`,
        )} />
        <Params caption="Embedding options" items={[
          { name: "input", type: "string or string[]", required: true, description: "Up to 100 texts. Each is cut off after 8,000 characters." },
          { name: "model", type: "string", description: <>Default <code>thenlper/gte-base</code>.</> },
          { name: "encoding_format", type: '"float" | "base64"', description: "Default float." },
        ]} />
        <h2 id="embedding-models">Embedding models</h2>
        <Endpoint method="GET" path="/embeddings/models" permission="none" />
        <p>Lists them with their dimensions and price per million tokens.</p>
      </>
    ),
  },

  characters: {
    title: "Characters",
    description: "Look up public characters to talk to.",
    body: (
      <>
        <Endpoint method="GET" path="/characters" permission="character_info" />
        <Params caption="List options" items={[
          { name: "search", type: "string", description: "Part of the name." },
          { name: "limit", type: "integer", description: "1 to 100 per page. Always set it: without a limit or page you get every public character at once." },
          { name: "page", type: "integer", description: <>From 1, most liked first. The <code>X-Total-Count</code> header has the total.</> },
        ]} />
        <Code lang="json">{`[
  {
    "id": "7874947f-45d1-4248-8026-cbf6e6fc95ea",
    "name": "Mira",
    "description": "Night librarian",
    "avatar": "https://...",
    "creator": "sam",
    "createdOn": "2026-12-28T12:04:01.354Z",
    "tags": ["calm", "books"],
    "isNSFW": false
  }
]`}</Code>
        <Endpoint method="GET" path="/characters/{id}" permission="character_info" />
        <p>One character, with the same fields. For your own characters, private ones included, you get everything you wrote: the prompt, examples and appearance.</p>

        <h2 id="your-own">Your own characters</h2>
        <p>{c("GET /characters?mine=true")} lists them. To change anything, the key needs the {c("characters")} permission.</p>
        <Endpoint method="POST" path="/characters" permission="characters" />
        <CodeTabs samples={CREATE_CHARACTER} />
        <p>New characters are private. The fields are the arguments of <Link href="/docs/mcp-tools#create_character">create_character</Link>.</p>
        <Endpoint method="PATCH" path="/characters/{id}" permission="characters" />
        <p>Send only what changes. {c('{ "isPublic": true }')} publishes the character straight away, and {c("false")} makes it private again.</p>
        <Endpoint method="PUT" path="/characters/{id}/voice" permission="voices" />
        <p>{c('{ "voiceId": "..." }')} sets the voice. Without one, the character goes back to the default.</p>
        <Endpoint method="POST" path="/characters/{id}/copy" permission="characters" />
        <p>Makes your own private copy of a public character, if its creator allows copies.</p>
        <Endpoint method="DELETE" path="/characters/{id}" permission="characters" />
        <p>Deletes the character and every chat anyone has had with it, at once. This can&apos;t be undone.</p>
      </>
    ),
  },

  library: {
    title: "Stories, chats and more",
    description: "Read and change what is in your account.",
    body: (
      <>
        <p>These work like the character addresses: JSON in, JSON out, and only ever your own things unless noted. Lists take {c("search")}, {c("page")} and {c("limit")} (up to 50). A {c("DELETE")} takes effect at once and can&apos;t be undone.</p>
        <h2 id="stories">Stories</h2>
        <p>Needs {c("stories")}. The fields are those of <Link href="/docs/mcp-tools#create_story">create_story</Link>; {c("story_guide")} there explains how a story works.</p>
        <Table caption="Story addresses" head={["Request", "What it does"]} rows={rest([
          ["GET /stories", "Public stories, or yours with ?mine=true"],
          ["GET /stories/{id}", "One story. The rules of other people's stories stay hidden"],
          ["POST /stories", "Create one, private at first"],
          ["PATCH /stories/{id}", "Change fields. isPublic publishes or hides it"],
          ["DELETE /stories/{id}", "Delete it"],
        ])} />
        <h2 id="chats">Chats</h2>
        <p>Needs {c("chats")}. These are your chats on serika.dev. The <Link href="/docs/chat">chat endpoint</Link> doesn&apos;t save to them.</p>
        <Table caption="Chat addresses" head={["Request", "What it does"]} rows={rest([
          ["GET /chats", "Newest first. ?character_id= for one character"],
          ["GET /chats/{id}", "Recent messages and memories. ?messages= up to 50"],
          ["PATCH /chats/{id}", "Rename: { \"title\": \"...\" }"],
          ["POST /chats/{id}/memories", "Add a memory: { \"content\": \"...\", \"importance\": 3 }"],
          ["DELETE /chats/{id}/memories/{memoryId}", "Remove a memory"],
        ])} />
        <h2 id="personas">Personas</h2>
        <p>Needs {c("personas")}. A persona is who you play in chats.</p>
        <Table caption="Persona addresses" head={["Request", "What it does"]} rows={rest([
          ["GET /personas", "All of yours"],
          ["POST /personas", "Add one: a name, and a description, personality or background"],
          ["PATCH /personas/{id}", "Change fields. isDefault uses it in new chats"],
          ["DELETE /personas/{id}", "Delete it"],
        ])} />
      </>
    ),
  },

  audio: {
    title: "Speech and transcription",
    description: "Read text aloud in a character's voice, and turn recordings into text.",
    body: (
      <>
        <Endpoint method="POST" path="/audio/speech" permission="audio_generation" />
        <CodeTabs samples={SPEECH} />
        <p>The answer is the audio itself, sent as it is made, so you can start playing before it is finished.</p>
        <h3 id="speech-options">Options</h3>
        <Params caption="Speech options" items={[
          { name: "input", type: "string", required: true, description: "What to say, up to 3,000 characters." },
          { name: "voice", type: "string", description: <>A voice id from <code>GET /voices</code>. With <code>default</code>, or OpenAI&apos;s voice names, you get the voice you picked on serika.dev.</> },
          { name: "character_id", type: "string", description: "Speak with this character's voice. Used when voice isn't a voice id." },
          { name: "model", type: "string", description: <>A speech model from <code>GET /audio/models</code>. Default <code>auto</code>, the one your account uses.</> },
          { name: "response_format", type: '"mp3" | "wav" | "opus" | "pcm"', description: "Default mp3. PCM is 16-bit mono at 24 kHz." },
          { name: "speed", type: "number", description: "0.5 to 2. Default 1." },
        ]} />

        <h2 id="transcription">Transcription</h2>
        <Endpoint method="POST" path="/audio/transcriptions" permission="audio_generation" />
        <CodeTabs samples={TRANSCRIBE} />
        <Params caption="Transcription options" items={[
          { name: "file", type: "file", required: true, description: "The recording, up to 25 MB." },
          { name: "language", type: "string", description: "Language code such as en or ja. Found by itself when left out." },
          { name: "response_format", type: '"json" | "text" | "verbose_json"', description: "verbose_json adds the length and timed segments." },
        ]} />

        <h2 id="voices">Voices</h2>
        <Endpoint method="GET" path="/voices" permission="voices" />
        <p>Voices the community shares, or your own with {c("?mine=true")}. Filter with {c("search")} and {c("language")}. To make a new voice from a recording, use <a href="https://serika.dev/voices">serika.dev</a>, where you confirm you may use it.</p>
        <Endpoint method="GET" path="/audio/models" permission="none" />
        <p>The speech models. The ones marked {c("premium")} need Serika+.</p>
      </>
    ),
  },

  videos: {
    title: "Videos",
    description: "Make short clips from a description or a picture.",
    body: (
      <>
        <p>Videos take minutes, so each one is a job. Start it, then check until {c("status")} is {c("DONE")} or {c("FAILED")}. They need Serika+ AI Pro, Max or Ultra, pay-as-you-go keys included, and a key with {c("video_generation")}, which is off by default.</p>
        <Endpoint method="POST" path="/videos" permission="video_generation" />
        <CodeTabs samples={VIDEO} />
        <Params caption="Video options" items={[
          { name: "prompt", type: "string", required: true, description: "What happens in the clip." },
          { name: "model", type: "string", description: <>From <code>GET /videos/models</code>. Set it to be sure of the cost. Without one you get the best model that starts from what you sent: words, or a picture.</> },
          { name: "size", type: "string", description: "One of the model's sizes, such as 832x480. Anything else gives the model's first size." },
          { name: "frames", type: "integer", description: <>Length in frames. Divide by the model&apos;s <code>fps</code> for seconds. Models take <code>min_frames</code> to <code>max_frames</code> in steps of <code>frame_step</code>; anything between goes to the nearest.</> },
          { name: "image_url", type: "string", description: "A picture to start from, for models with the mode image. It becomes the first frame, cropped to the size." },
          { name: "image_base64", type: "string", description: "The same, as a data URL." },
          { name: "negative_prompt", type: "string", description: "What to leave out, on models that support it." },
          { name: "seed", type: "integer", description: "Repeat a result, on models that support it." },
        ]} />
        <Endpoint method="GET" path="/videos/{id}" permission="video_generation" />
        <Code lang="json">{`{
  "id": "6132ed8c-5f69-43c1-8407-eef070124565",
  "object": "video",
  "created": 1798459441,
  "status": "DONE",
  "progress": 100,
  "model": "...",
  "prompt": "rain on a library window",
  "size": "832x480",
  "frames": 81,
  "url": "https://..."
}`}</Code>
        <Endpoint method="GET" path="/videos" permission="video_generation" />
        <p>Yours, newest first, with {c("page")} and {c("limit")}.</p>
        <Endpoint method="GET" path="/videos/models" permission="none" />
        <p>The models, with their sizes, lengths and cost. {c("mode")} says what they start from: {c("text")} or {c("image")}.</p>
      </>
    ),
  },

  oauth: {
    title: "Sign in with Serika",
    description: "Let people use their own Serika account in your app.",
    body: (
      <>
        <p>This is OAuth 2.0 with authorization codes. Text and images your app makes for someone use that person&apos;s plan, not yours.</p>
        <h2 id="register">1. Register your app</h2>
        <p>On the <Link href="/dashboard/apps">OAuth apps</Link> page, give it a name, the address people return to and what it needs. You get a client id and a secret. Keep the secret on your server.</p>
        <h2 id="authorize">2. Send people to Serika</h2>
        <Code lang="text" title="Address">{`https://api.serika.dev/api/oauth/authorize
  ?response_type=code
  &client_id=YOUR_CLIENT_ID
  &redirect_uri=https://your.app/callback
  &scope=profile email
  &state=RANDOM_VALUE`}</Code>
        <p>Make {c("state")} a new random value each time and check it when they come back. They return to your {c("redirect_uri")} with a {c("code")}, or with {c("error=access_denied")} if they say no. You can add PKCE with {c("code_challenge")} and {c("code_challenge_method=S256")}.</p>
        <h2 id="token">3. Swap the code for a token</h2>
        <Endpoint method="POST" path="https://api.serika.dev/api/oauth/token" />
        <Code lang="bash">{`curl https://api.serika.dev/api/oauth/token \\
  -d grant_type=authorization_code \\
  -d code=THE_CODE \\
  -d redirect_uri=https://your.app/callback \\
  -d client_id=YOUR_CLIENT_ID \\
  -d client_secret=YOUR_CLIENT_SECRET`}</Code>
        <Code lang="json">{`{
  "access_token": "...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "...",
  "scope": "profile email"
}`}</Code>
        <p>A code works once, within 10 minutes. Access tokens last as long as {c("expires_in")} says. To get a new one, send {c("grant_type=refresh_token")} with the {c("refresh_token")}. You get a new refresh token each time and the old one stops working. They last 30 days.</p>
        <h2 id="use">4. Use it</h2>
        <Table caption="OAuth addresses" head={["Request", "Permission", "What it does"]} rows={[
          ["GET /api/oauth/userinfo", "profile", "Who they are. sub is their fixed id. Other permissions add fields"],
          ["GET /api/oauth/characters/{id}", "characters", "A character, their own private ones included"],
          ["POST /api/oauth/chat/completions", "generations", "The same as the chat endpoint, on their plan"],
          ["POST /api/oauth/images/generations", "generations", "One picture, on their plan"],
          ["POST /api/oauth/revoke", "", "End a token. Send it with your client id and secret"],
        ].map(([r, s, t]) => [<code key="r" className="font-mono text-[13px] text-sd-fg">{r}</code>, s, t])} />
        <Code lang="bash">{`curl https://api.serika.dev/api/oauth/userinfo -H "Authorization: Bearer ACCESS_TOKEN"`}</Code>
        <h2 id="scopes">Permissions</h2>
        <p>Ask for as little as you can. An app never gets more than it registered for, and people see the list before they agree.</p>
        <Table caption="OAuth permissions" head={["Permission", "What your app gets"]} rows={OAUTH_SCOPES.map((s) => [<code key="s" className="font-mono text-[13px] text-sd-fg">{s.id}</code>, s.description])} />
      </>
    ),
  },

  tools: {
    title: "Tools",
    description: "Work with your characters, stories, chats, personas, images and voices.",
    body: (
      <>
        <p>Everything Claude can do through the <Link href="/docs/mcp">MCP server</Link>, your program can do with plain requests. For everyday work, the addresses for <Link href="/docs/characters">characters</Link> and <Link href="/docs/library">stories, chats and personas</Link> are simpler. Tools cover the rest, such as playtesting a story or trying out a character. There are {toolCount} tools, and each is one address: send the arguments as JSON, get the result as JSON.</p>
        <Endpoint method="POST" path="/tools/{name}" permission="the tool's own" />
        <CodeTabs samples={TOOL} />
        <p>The <Link href="/docs/mcp-tools">tool reference</Link> lists them all with their arguments. To see what a key may use, with a JSON Schema for each tool:</p>
        <Endpoint method="GET" path="/tools" permission="any" />
        <h2 id="safe">Publishing and deleting</h2>
        <p>New characters, stories and images are private. Tools that publish or delete answer with a preview first and change nothing. Send the same request with {c('"confirm": true')} to go through with it.</p>
        <Code lang="json">{`{
  "preview": true,
  "name": "Mira",
  "now": "private",
  "after": "public",
  "missing": ["No avatar yet"],
  "note": "Ask the user, then call again with confirm: true."
}`}</Code>
        <h2 id="tool-usage">What uses your allowance</h2>
        <p>Only {c("test_character")} and {c("generate_image")}. The rest are free to call.</p>
      </>
    ),
  },

  models: {
    title: "Models",
    description: "Every model you can use right now, straight from the API.",
    body: (
      <>
        <Endpoint method="GET" path="/models" permission="none" />
        <ModelTables />
      </>
    ),
  },

  account: {
    title: "Account",
    description: "Check a key and see how much allowance is left.",
    body: (
      <>
        <Endpoint method="GET" path="/account" permission="user_info" />
        <Code lang="bash">{`curl ${BASE}/account -H "Authorization: Bearer $SERIKA_API_KEY"`}</Code>
        <Code lang="json">{`{
  "object": "account",
  "id": "11111111-1111-4111-8111-111111111111",
  "username": "sam",
  "plan": { "key": "plus", "name": "Serika+" },
  "billing": "plan",
  "permissions": ["text_generation", "user_info"],
  "usage": {
    "session": { "limit": 1600000, "used": 1495, "remaining": 1598505, "percent": 0.1, "resetsAt": "2026-12-28T17:04:01.440Z" },
    "weekly": { "limit": 8000000, "used": 1495, "remaining": 7998505, "percent": 0, "resetsAt": "2026-12-29T12:03:59.362Z" }
  },
  "credits": 25000000
}`}</Code>
        <p>{c("billing")} says what pays for this key&apos;s requests: {c("plan")} or {c("metered")} (pay-as-you-go). {c("credits")} is what is left of the usage credits bought on top of the plan.</p>
      </>
    ),
  },

  mcp: {
    title: "Connect an app",
    description: "Give Claude, or any MCP app, your Serika account to work with.",
    body: (
      <>
        <p>Serika has an MCP server. Once an app is connected, you can ask it to write a character and try them out, build and playtest a story, tidy up a chat&apos;s memories or make an avatar, and it does so in your account.</p>
        <CopyField value={MCP} label="server address" />

        <h2 id="claude">Claude</h2>
        <ol>
          <li>In claude.ai or Claude Desktop, open <strong>Settings</strong>, then <strong>Connectors</strong>.</li>
          <li>Choose <strong>Add custom connector</strong>, name it Serika and paste the address above.</li>
          <li>Press <strong>Connect</strong>, sign in to Serika and choose <strong>Allow</strong>.</li>
        </ol>
        <h2 id="claude-code">Claude Code</h2>
        <Code lang="bash">{`claude mcp add --transport http serika ${MCP}`}</Code>
        <p>Then run {c("/mcp")} in Claude Code and pick serika. A browser opens to sign in.</p>

        <h2 id="others">Other apps and your own agents</h2>
        <p>Add a remote server with the Streamable HTTP transport and the address above. Apps that support OAuth sign in by themselves. For the rest, send an API key as a bearer token. The key&apos;s <Link href="/docs/authentication#permissions">permissions</Link> decide which tools it gets.</p>
        <Code lang="json">{`{
  "mcpServers": {
    "serika": {
      "url": "${MCP}",
      "headers": { "Authorization": "Bearer sk-..." }
    }
  }
}`}</Code>

        <h2 id="access">What an app can do</h2>
        <p>When you sign in, Serika shows what the app is asking for:</p>
        <Table caption="App permissions" head={["Permission", "What it allows"]} rows={tools.scopes.map((s) => [<code key="s" className="font-mono text-[13px] text-sd-fg">{s.id}</code>, s.description])} />
        <p>Apps can&apos;t publish or delete in one go. They get a preview first and should ask you before they confirm. You can disconnect an app at any time in your <a href="https://serika.dev/options">Serika settings</a>.</p>

        <h2 id="older">Connected before?</h2>
        <Note><p>The server used to be for stories only, at {c("https://api.serika.dev/api/story-mcp/mcp")}. That address still works. To get the new tools, disconnect Serika in your app and connect it again.</p></Note>
      </>
    ),
  },

  "mcp-tools": {
    title: "Tool reference",
    description: `All ${toolCount} tools, on the MCP server and as API requests.`,
    body: <ToolReference />,
  },
};
