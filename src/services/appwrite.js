import { Account, Client, Functions, Realtime, Storage, TablesDB, Teams } from "appwrite";

const env = import.meta.env;

export const appwriteConfig = {
  endpoint: env.VITE_APPWRITE_ENDPOINT,
  projectId: env.VITE_APPWRITE_PROJECT_ID,
  databaseId: env.VITE_APPWRITE_DATABASE_ID,
  gatewayFunctionId: env.VITE_APPWRITE_GATEWAY_FUNCTION_ID,
  avatarsBucketId: env.VITE_APPWRITE_AVATARS_BUCKET_ID,
};

if (!appwriteConfig.endpoint || !appwriteConfig.projectId) {
  console.error("Appwrite is not configured: set VITE_APPWRITE_ENDPOINT and VITE_APPWRITE_PROJECT_ID.");
}

const client = new Client();
if (appwriteConfig.endpoint) client.setEndpoint(appwriteConfig.endpoint);
if (appwriteConfig.projectId) client.setProject(appwriteConfig.projectId);

export const account = new Account(client);
export const tablesDB = new TablesDB(client);
export const teams = new Teams(client);
export const functions = new Functions(client);
export const realtime = new Realtime(client);
export const storage = new Storage(client);
