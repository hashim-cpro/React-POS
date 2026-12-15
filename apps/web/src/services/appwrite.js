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

export const client = new Client();

export const connectTo = ({ endpoint, projectId }) => {
  if (endpoint) client.setEndpoint(endpoint);
  if (projectId) client.setProject(projectId);
};

connectTo(appwriteConfig);

export const desktopBridge = () => globalThis.orderupDesktop ?? null;

export const connectToHub = async () => {
  const bridge = desktopBridge();
  if (!bridge) return appwriteConfig.endpoint ? "remote" : "none";
  const hub = await bridge.hub();
  if (hub.via !== "none") connectTo(hub);
  return hub.via;
};

export const account = new Account(client);
export const storage = new Storage(client);
export const functions = new Functions(client);
