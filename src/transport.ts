import { getConfig } from "./config";

export interface LogEntry {
  project_id?: string;
  model: string;
  latency_ms: number;
  request_body?: Record<string, unknown> | null;
  response_body?: Record<string, unknown> | null;
}

async function _doPost(url: string, apiKey: string, entry: LogEntry): Promise<void> {
  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Cognisafe-Key": apiKey,
        "User-Agent": "cognisafe-sdk-js/0.1.0",
      },
      body: JSON.stringify(entry),
      // keepalive allows the request to outlive the page in browser environments
      keepalive: true,
    });
  } catch (err) {
    console.error("[cognisafe] transport error:", err);
  }
}

export function postLog(entry: LogEntry): void {
  const { apiKey, projectId, apiUrl } = getConfig();
  const url = `${apiUrl}/internal/log`;

  const payload: LogEntry = {
    project_id: entry.project_id ?? projectId,
    ...entry,
  };

  // Fire-and-forget — do not await
  _doPost(url, apiKey, payload);
}
