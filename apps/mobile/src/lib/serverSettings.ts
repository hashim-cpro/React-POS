export interface ServerSettings {
  endpoint: string;
  projectId: string;
}

export const EMPTY_SETTINGS: ServerSettings = { endpoint: "", projectId: "" };

export const normalizeSettings = (settings: ServerSettings): ServerSettings => ({
  endpoint: settings.endpoint.trim().replace(/\/+$/, ""),
  projectId: settings.projectId.trim(),
});

export const isConfigured = (settings: ServerSettings): boolean => /^https?:\/\/\S+$/.test(settings.endpoint) && settings.projectId !== "";
