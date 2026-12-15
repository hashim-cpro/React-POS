import { Account, Client, Functions, Storage } from "appwrite";

const env = import.meta.env;

export const appwriteConfig = {
  endpoint: env.VITE_APPWRITE_ENDPOINT,
  projectId: env.VITE_APPWRITE_PROJECT_ID,
  databaseId: env.VITE_APPWRITE_DATABASE_ID || "orderup",
  postDocumentFunctionId: env.VITE_POST_DOCUMENT_FUNCTION_ID || "post-document",
  registerDeviceFunctionId: env.VITE_REGISTER_DEVICE_FUNCTION_ID || "register-device",
  profilePicturesBucketId: env.VITE_PROFILE_PICTURES_BUCKET_ID,
};

const REQUIRED_SETTINGS = {
  VITE_APPWRITE_ENDPOINT: appwriteConfig.endpoint,
  VITE_APPWRITE_PROJECT_ID: appwriteConfig.projectId,
};

export const missingSettings = () =>
  globalThis.orderupDesktop
    ? []
    : Object.entries(REQUIRED_SETTINGS)
        .filter(([, value]) => !value)
        .map(([name]) => name);

export const client = new Client();

let connected = { endpoint: false, project: false };

export const connectTo = ({ endpoint, projectId }) => {
  if (endpoint) client.setEndpoint(endpoint);
  if (projectId) client.setProject(projectId);
  connected = { endpoint: connected.endpoint || Boolean(endpoint), project: connected.project || Boolean(projectId) };
};

export const isConnected = () => connected.endpoint && connected.project;

connectTo(appwriteConfig);

export const desktopBridge = () => globalThis.orderupDesktop ?? null;

const findHub = async () => {
  const bridge = desktopBridge();
  if (!bridge) return appwriteConfig.endpoint ? "remote" : "none";
  const hub = await bridge.hub();
  if (hub.via !== "none") connectTo(hub);
  return hub.via;
};

let hubSearch;

export const connectToHub = () => (hubSearch ??= findHub());

export const account = new Account(client);
export const storage = new Storage(client);
export const functions = new Functions(client);
