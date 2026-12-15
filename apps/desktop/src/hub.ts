export interface HubSettings {
  lanEndpoint: string;
  remoteEndpoint: string;
  projectId: string;
  printer: string;
}

export interface HubConnection {
  endpoint: string;
  projectId: string;
  via: "lan" | "remote" | "none";
}

export type Probe = (endpoint: string) => Promise<boolean>;

export const DEFAULT_SETTINGS: HubSettings = {
  lanEndpoint: "http://orderup.local/v1",
  remoteEndpoint: "",
  projectId: "",
  printer: "",
};

export const chooseHub = async (settings: HubSettings, probe: Probe): Promise<HubConnection> => {
  if (settings.lanEndpoint && (await probe(settings.lanEndpoint))) {
    return { endpoint: settings.lanEndpoint, projectId: settings.projectId, via: "lan" };
  }
  if (settings.remoteEndpoint) return { endpoint: settings.remoteEndpoint, projectId: settings.projectId, via: "remote" };
  return { endpoint: "", projectId: settings.projectId, via: "none" };
};

export const healthProbe =
  (timeoutMs: number, request: typeof fetch = fetch): Probe =>
  async (endpoint) => {
    try {
      const response = await request(`${endpoint.replace(/\/$/, "")}/health/version`, { signal: AbortSignal.timeout(timeoutMs) });
      return response.ok;
    } catch {
      return false;
    }
  };

const isText = (value: unknown): value is string => typeof value === "string";

export const readSettings = (value: unknown): HubSettings => {
  if (typeof value !== "object" || value === null) return DEFAULT_SETTINGS;
  const entries = Object.entries(DEFAULT_SETTINGS).map(([key, fallback]) => {
    const candidate: unknown = Reflect.get(value, key);
    return [key, isText(candidate) ? candidate : fallback];
  });
  return Object.fromEntries(entries) as unknown as HubSettings;
};
