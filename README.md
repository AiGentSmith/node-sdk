# cognisafe

LLM observability, cost tracking, and automated safety scoring — by [Cognisafe](https://cognisafe.uk).

Instrument your LLM calls in two lines. Every request is captured, costed, and scanned for safety issues in the background — with zero latency impact.

## Installation

```bash
npm install cognisafe
# or
pnpm add cognisafe
# or
yarn add cognisafe
```

## Quick start

### 1. Get your API key

Sign up at [cognisafe.uk](https://cognisafe.uk) and create an API key in **Settings**.

### 2. Configure once at app startup

```ts
import { configure } from "cognisafe";

configure({
  apiKey: "csk_...",
  projectId: "my-project",    // optional label for this app/service
  apiUrl: "https://cognisafe.uk",
});
```

### 3. Wrap your client

**OpenAI**

```ts
import OpenAI from "openai";
import { configure, wrapOpenAI } from "cognisafe";

configure({ apiKey: "csk_...", apiUrl: "https://cognisafe.uk" });

const openai = wrapOpenAI(new OpenAI());

// All calls are now observed automatically
const response = await openai.chat.completions.create({
  model: "gpt-4o",
  messages: [{ role: "user", content: "Hello" }],
});
```

**Anthropic**

```ts
import Anthropic from "@anthropic-ai/sdk";
import { configure, wrapAnthropic } from "cognisafe";

configure({ apiKey: "csk_...", apiUrl: "https://cognisafe.uk" });

const anthropic = wrapAnthropic(new Anthropic());

const response = await anthropic.messages.create({
  model: "claude-opus-4-7",
  max_tokens: 1024,
  messages: [{ role: "user", content: "Hello" }],
});
```

**Manual tracing (any provider)**

```ts
import { configure, traced } from "cognisafe";

configure({ apiKey: "csk_...", apiUrl: "https://cognisafe.uk" });

const messages = [{ role: "user", content: "Hello" }];

const response = await traced(
  async (ctx) => {
    const res = await openai.chat.completions.create({ model: "gpt-4o", messages });
    ctx.responseBody = {
      choices: res.choices,
      usage: res.usage,
    };
    return res;
  },
  { model: "gpt-4o", requestBody: { messages } }
);
```

## What you get

- **Requests dashboard** — every LLM call with model, tokens, cost, latency
- **Safety scoring** — automated threat detection on every prompt/response
- **Cost tracking** — per-project spend with tier limits
- **Governance** — red-team assessment runs against any LLM endpoint

## Notes

- Streaming responses (`stream: true`) are passed through without capture — use `traced()` for streaming calls
- Requires Node.js 18+ (uses native `fetch`)
- The log POST is fire-and-forget — it never blocks your LLM call

## Links

- [Dashboard](https://cognisafe.uk)
- [Docs](https://cognisafe.uk/docs)
- [PyPI package](https://pypi.org/project/cognisafe/) (Python)
