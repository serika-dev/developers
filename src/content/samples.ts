import type { Lang } from "@/components/Code";

export interface Sample { id: string; label: string; lang: Lang; code: string }

/** curl, JavaScript and Python for the same request. */
export const samples = (curl: string, js: string, python: string): Sample[] => [
  { id: "curl", label: "curl", lang: "bash", code: curl },
  { id: "js", label: "JavaScript", lang: "js", code: js },
  { id: "python", label: "Python", lang: "python", code: python },
];

export const BASE = "https://api.serika.dev/api/openai/v1";
export const MCP = "https://api.serika.dev/mcp";

export const CHAT = samples(
  `curl ${BASE}/chat/completions \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "character_id": "YOUR_CHARACTER_ID",
    "messages": [{ "role": "user", "content": "Are you still open?" }]
  }'`,
  `import OpenAI from "openai";

const serika = new OpenAI({
  apiKey: process.env.SERIKA_API_KEY,
  baseURL: "${BASE}",
});

const reply = await serika.chat.completions.create({
  model: "openrouter/free", // see /docs/models
  character_id: "YOUR_CHARACTER_ID",
  messages: [{ role: "user", content: "Are you still open?" }],
});
console.log(reply.choices[0].message.content);`,
  `import os
from openai import OpenAI

serika = OpenAI(
    api_key=os.environ["SERIKA_API_KEY"],
    base_url="${BASE}",
)

reply = serika.chat.completions.create(
    model="openrouter/free",  # see /docs/models
    messages=[{"role": "user", "content": "Are you still open?"}],
    extra_body={"character_id": "YOUR_CHARACTER_ID"},
)
print(reply.choices[0].message.content)`,
);

export const STREAM = samples(
  `curl -N ${BASE}/chat/completions \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "stream": true, "messages": [{ "role": "user", "content": "Tell me a story." }] }'`,
  `const stream = await serika.chat.completions.create({
  model: "openrouter/free",
  messages: [{ role: "user", content: "Tell me a story." }],
  stream: true,
});
for await (const chunk of stream) {
  console.log(chunk.choices[0]?.delta?.content ?? "");
}`,
  `stream = serika.chat.completions.create(
    model="openrouter/free",
    messages=[{"role": "user", "content": "Tell me a story."}],
    stream=True,
)
for chunk in stream:
    if chunk.choices:
        print(chunk.choices[0].delta.content or "", end="")`,
);

export const IMAGE = samples(
  `curl ${BASE}/images/generations \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "qwen/qwen-image-2.1-turbo",
    "prompt": "a night library, warm lamps, rain on the windows",
    "size": "1024x1024"
  }'`,
  `const image = await serika.images.generate({
  model: "qwen/qwen-image-2.1-turbo",
  prompt: "a night library, warm lamps, rain on the windows",
  size: "1024x1024",
});
console.log(image.data[0].url);`,
  `image = serika.images.generate(
    model="qwen/qwen-image-2.1-turbo",
    prompt="a night library, warm lamps, rain on the windows",
    size="1024x1024",
)
print(image.data[0].url)`,
);

export const SPEECH = samples(
  `curl ${BASE}/audio/speech \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "input": "The library closes at dawn.", "character_id": "YOUR_CHARACTER_ID" }' \\
  --output speech.mp3`,
  `import { writeFile } from "node:fs/promises";

const speech = await serika.audio.speech.create({
  model: "auto",
  voice: "default", // or a voice id from /voices
  input: "The library closes at dawn.",
});
await writeFile("speech.mp3", Buffer.from(await speech.arrayBuffer()));`,
  `with serika.audio.speech.with_streaming_response.create(
    model="auto",
    voice="default",  # or a voice id from /voices
    input="The library closes at dawn.",
) as speech:
    speech.stream_to_file("speech.mp3")`,
);

export const TRANSCRIBE = samples(
  `curl ${BASE}/audio/transcriptions \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -F file=@recording.mp3`,
  `import { createReadStream } from "node:fs";

const result = await serika.audio.transcriptions.create({
  model: "auto",
  file: createReadStream("recording.mp3"),
});
console.log(result.text);`,
  `with open("recording.mp3", "rb") as recording:
    result = serika.audio.transcriptions.create(model="auto", file=recording)
print(result.text)`,
);

export const TOOL = samples(
  `curl ${BASE}/tools/create_character \\
  -H "Authorization: Bearer $SERIKA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Mira",
    "prompt": "{{char}} runs a library that only opens at night.",
    "starterMessage": "*looks up from a ledger* You are early."
  }'`,
  `const res = await fetch("${BASE}/tools/create_character", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.SERIKA_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: "Mira",
    prompt: "{{char}} runs a library that only opens at night.",
    starterMessage: "*looks up from a ledger* You are early.",
  }),
});
const character = await res.json();
console.log(character.id, character.url);`,
  `import os, requests

character = requests.post(
    "${BASE}/tools/create_character",
    headers={"Authorization": f"Bearer {os.environ['SERIKA_API_KEY']}"},
    json={
        "name": "Mira",
        "prompt": "{{char}} runs a library that only opens at night.",
        "starterMessage": "*looks up from a ledger* You are early.",
    },
).json()
print(character["id"], character["url"])`,
);
