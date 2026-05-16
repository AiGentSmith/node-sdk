import { postLog } from "./transport";

// Minimal interface covering the parts we need to wrap — avoids a hard
// dependency on the openai package types at compile time.
interface ChatCompletionParams {
  model: string;
  messages: unknown[];
  [key: string]: unknown;
}

interface ChatCompletionResponse {
  choices: unknown[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface OpenAILike {
  chat: {
    completions: {
      create: (
        params: ChatCompletionParams,
        options?: unknown
      ) => Promise<ChatCompletionResponse>;
    };
  };
}

/**
 * Wrap an OpenAI client instance so every `chat.completions.create` call is
 * automatically captured and sent to Cognisafe.
 *
 * ```ts
 * import OpenAI from "openai";
 * import { wrapOpenAI } from "cognisafe";
 *
 * const openai = wrapOpenAI(new OpenAI());
 * // All calls are now observed
 * const res = await openai.chat.completions.create({ model: "gpt-4o", messages });
 * ```
 *
 * Note: streaming responses (`stream: true`) are passed through unchanged and
 * not captured — use `traced()` for manual instrumentation of streaming calls.
 */
export function wrapOpenAI<T extends OpenAILike>(client: T): T {
  const originalCreate = client.chat.completions.create.bind(
    client.chat.completions
  );

  (client.chat.completions as { create: unknown }).create = async function (
    params: ChatCompletionParams,
    options?: unknown
  ): Promise<ChatCompletionResponse> {
    // Skip interception for streaming — can't buffer without consuming the stream
    if ((params as { stream?: boolean }).stream) {
      return originalCreate(params, options);
    }

    const start = Date.now();
    const response = await originalCreate(params, options);
    const latencyMs = Date.now() - start;

    postLog({
      model: params.model,
      latency_ms: latencyMs,
      request_body: params as Record<string, unknown>,
      response_body: {
        choices: response.choices,
        usage: response.usage ?? null,
      },
    });

    return response;
  };

  return client;
}
