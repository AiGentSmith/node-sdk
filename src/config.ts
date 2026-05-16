export interface CognisafeConfig {
  apiKey: string;
  projectId: string;
  apiUrl: string;
}

const _config: CognisafeConfig = {
  apiKey: "",
  projectId: "default",
  apiUrl: "https://cognisafe.uk",
};

export function configure(opts: Partial<CognisafeConfig>): void {
  if (opts.apiKey !== undefined) _config.apiKey = opts.apiKey;
  if (opts.projectId !== undefined) _config.projectId = opts.projectId;
  if (opts.apiUrl !== undefined) _config.apiUrl = opts.apiUrl.replace(/\/$/, "");
}

export function getConfig(): CognisafeConfig {
  return _config;
}
