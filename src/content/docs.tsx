import Link from "next/link";
import type { ReactNode } from "react";
import { Code, CodeTabs } from "@/components/Code";
import { Endpoint, Note, Params, Table } from "@/components/Docs";
import { ModelTables } from "@/components/ModelTables";
import { ToolReference } from "@/components/ToolReference";
import { CopyField } from "@/components/ui";
import tools from "./tools.json";
import { BASE, CHAT, IMAGE, MCP, STREAM, TOOL, samples } from "./samples";

export interface Doc { title: string; description: string; body: ReactNode }

const c = (text: string) => <code>{text}</code>;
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
        <p>Each key carries its own list. New keys can write text, make images and read characters and usage. Anything that reads your private things or changes your account is off until you turn it on.</p>
        <Table
          caption="Permissions"
          head={["Permission", "What it allows", "On by default"]}
          rows={tools.permissions.map((p) => [<code key="p" className="font-mono text-[13px] text-sd-fg">{p.id}</code>, p.description, ["text_generation", "image_generation", "character_info", "user_info"].includes(p.id) ? "Yes" : "No"])}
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
        <p>By default, a request with your key uses the same allowance as your chats, calls and images on serika.dev. There are two limits: one for a 5-hour window, one for the week. The <Link href="/dashboard/billing">Usage and billing</Link> page shows both.</p>
        <Table
          caption="Plan allowances"
          head={["Plan", "Per week", "Per 5 hours", "Included"]}
          rows={[
            ["Free", "10K", "5K", "Free chat models"],
            ["Serika Mini", "1M", "200K", "All chat models, images"],
            ["Serika Lite", "2.5M", "500K", "All chat models, images"],
            ["Serika+", "8M", "1.5M", "All chat models, images"],
            ["Serika+ AI", "20M", "4M", "All chat models, images"],
            ["Serika+ AI Pro", "100M", "20M", "All chat models, images"],
            ["Serika+ AI Max", "240M", "45M", "All chat models, images"],
          ]}
        />
        <ul>
          <li><strong>Text</strong> counts the tokens in the prompt and the reply. Bigger models use the allowance faster. The prompt includes the character and Serika&apos;s own instructions, so it is longer than what you send.</li>
          <li><strong>Images</strong> have a fixed cost per picture, listed under <Link href="/docs/models">Models</Link>. A picture that fails costs nothing.</li>
          <li><strong>Embeddings</strong> cost very little: about 170 tokens for every 10,000 tokens you embed with the default model.</li>
        </ul>
        <p>When a limit is reached you get a {c("429")} that says when it resets.</p>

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
            ["400", "jobs_only_model", "This image model only works through image jobs."],
            ["401", "", "The key is missing, wrong or turned off."],
            ["402", "daily_limit_reached", "Your plan has no images left today, or none at all."],
            ["403", "insufficient_permissions", "The key lacks a permission."],
            ["403", "discord_not_linked", "Link Discord to your Serika account first."],
            ["403", "premium_model, premium_required", "The model needs a paid plan."],
            ["403", "account_suspended", "The account behind the key is suspended."],
            ["404", "character_not_found", "No such character, or it's someone's private one."],
            ["429", "session_limit_reached, weekly_limit_reached", "The allowance is used up. resetsAt says when it's back."],
            ["429", "", "Too many requests in a minute."],
            ["500", "generation_error", "The model failed. Try again, or use another one."],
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

        <h2 id="delete">Delete a picture</h2>
        <Endpoint method="DELETE" path="/images/{imageId}" permission="image_generation" />
        <p>Only your own. This can&apos;t be undone.</p>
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
        <p>One character, with the same fields.</p>
        <h2 id="your-own">Your own characters</h2>
        <p>Creating, editing and publishing characters, and reading your private ones, goes through the <Link href="/docs/tools">tools</Link>: {c("create_character")}, {c("update_character")}, {c("test_character")} and the rest.</p>
      </>
    ),
  },

  tools: {
    title: "Tools",
    description: "Work with your characters, stories, chats, personas, images and voices.",
    body: (
      <>
        <p>Everything Claude can do through the <Link href="/docs/mcp">MCP server</Link>, your program can do with plain requests. There are {toolCount} tools, and each is one address: send the arguments as JSON, get the result as JSON.</p>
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
    "session": { "limit": 1500000, "used": 1495, "remaining": 1498505, "percent": 0.1, "resetsAt": "2026-12-28T17:04:01.440Z" },
    "weekly": { "limit": 8000000, "used": 1495, "remaining": 7998505, "percent": 0, "resetsAt": "2026-12-29T12:03:59.362Z" }
  }
}`}</Code>
        <p>{c("billing")} says what pays for this key&apos;s requests: {c("plan")} or {c("metered")} (pay-as-you-go).</p>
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
