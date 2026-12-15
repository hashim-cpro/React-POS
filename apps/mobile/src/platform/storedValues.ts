import { getItemAsync, setItemAsync } from "expo-secure-store";
import { createId } from "@orderup/sync";
import { EMPTY_SETTINGS, type ServerSettings } from "../lib/serverSettings.ts";

const DEVICE_KEY = "orderup.deviceId";
const ENDPOINT_KEY = "orderup.endpoint";
const PROJECT_KEY = "orderup.projectId";

export const loadDeviceId = async (): Promise<string> => {
  const saved = await getItemAsync(DEVICE_KEY);
  if (saved) return saved;
  const created = createId();
  await setItemAsync(DEVICE_KEY, created);
  return created;
};

export const loadServerSettings = async (): Promise<ServerSettings> => {
  const [endpoint, projectId] = await Promise.all([getItemAsync(ENDPOINT_KEY), getItemAsync(PROJECT_KEY)]);
  return { endpoint: endpoint ?? EMPTY_SETTINGS.endpoint, projectId: projectId ?? EMPTY_SETTINGS.projectId };
};

export const saveServerSettings = async (settings: ServerSettings): Promise<void> => {
  await Promise.all([setItemAsync(ENDPOINT_KEY, settings.endpoint), setItemAsync(PROJECT_KEY, settings.projectId)]);
};
