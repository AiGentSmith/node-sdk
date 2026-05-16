import { postLog } from "./transport";

interface AnthropicMessageParams {
  model: string;
  messages: unknown[];
  max_tokens: number;
  [key: string]: unknown;
}

interface AnthropicMessageResponse {
  content: Array<{ type: string; text?: string; [key: string]: unknown }>;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface AnthropicLike {
  messages: {
    create: (
      params: AnthropicMessageParams,
      options?: unknown
    ) => Promise<AnthropicMessageResponse>;
  };
}

/**
 * Wrap an Anthropic client instance so every `messages.create` call is
 * automatically captured and sent to Cognisafe.
 *
 * ```ts
 * import Anthropic from "@anthropic-ai/sdk";
 * import { wrapAnthropic } from "cognisafe";
 *
 * const anthropic = wrapAnthropic(new Anthropic());
 * const res = await anthropic.messages.create({ model: "claude-opus-4-7", ... });
 * ```
 */
export function wrapAnthropic<T extends AnthropicLike>(client: T): T {
  const originalCreate = client.messages.create.bind(client.messages);

  (client.messages as { create: unknown }).create = async function (
    params: AnthropicMessageParams,
    options?: unknown
  ): Promise<AnthropicMessageResponse> {
    if ((params as { stream?: boolean }).stream) {
      return originalCreate(params, options);
    }

    const start = Date.now();
    const response = await originalCreate(params, options);
    const latencyMs = Date.now() - start;

    const responseText =
      response.content.find((b) => b.type === "text")?.text ?? null;

    postLog({
      model: params.model,
      latency_ms: latencyMs,
      request_body: params as Record<string, unknown>,
      response_body: {
        choices: [{ message: { content: responseText } }],
        usage: response.usage
          ? {
              prompt_tokens: response.usage.input_tokens,
              completion_tokens: response.usage.output_tokens,
            }
          : null,
      },
    });

    return response;
  };

  return client;
}
