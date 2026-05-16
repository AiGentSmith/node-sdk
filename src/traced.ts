import { postLog } from "./transport";
import { getConfig } from "./config";

export interface TraceContext {
  responseBody?: Record<string, unknown> | null;
}

export interface TracedOptions {
  model?: string;
  projectId?: string;
  requestBody?: Record<string, unknown> | null;
}

/**
 * Manual instrumentation helper for any LLM call.
 *
 * ```ts
 * const response = await traced(
 *   async (ctx) => {
 *     const res = await client.chat.completions.create({ model: "gpt-4o", messages });
 *     ctx.responseBody = {
 *       choices: res.choices,
 *       usage: res.usage,
 *     };
 *     return res;
 *   },
 *   { model: "gpt-4o", requestBody: { messages } }
 * );
 * ```
 */
export async function traced<T>(
  fn: (ctx: TraceContext) => Promise<T>,
  opts: TracedOptions = {}
): Promise<T> {
  const ctx: TraceContext = {};
  const start = Date.now();
  try {
    const result = await fn(ctx);
    return result;
  } finally {
    const latencyMs = Date.now() - start;
    postLog({
      project_id: opts.projectId ?? getConfig().projectId,
      model: opts.model ?? "unknown",
      latency_ms: latencyMs,
      request_body: opts.requestBody ?? null,
      response_body: ctx.responseBody ?? null,
    });
  }
}
