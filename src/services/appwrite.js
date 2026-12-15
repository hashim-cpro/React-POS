import { Account, Client, Databases, Storage } from "appwrite";

const env = import.meta.env;

export const appwriteConfig = {
  endpoint: env.VITE_APPWRITE_ENDPOINT,
  projectId: env.VITE_APPWRITE_PROJECT_ID,
  databaseId: env.VITE_APPWRITE_DATABASE_ID,
  profilePicturesBucketId: env.VITE_PROFILE_PICTURES_BUCKET_ID,
  collections: {
    inventory: env.VITE_INVENTORY_COLLECTION,
    sales: env.VITE_SALES_COLLECTION,
    purchases: env.VITE_PURCHASES_COLLECTION,
    expenses: env.VITE_EXPENSES_COLLECTION,
    account: env.VITE_USERS_COLLECTION,
    views: env.VITE_VIEWS_COLLECTION,
    fields: env.VITE_FIELDS_COLLECTION,
    preferences: env.VITE_PREFERENCES_COLLECTION,
  },
};

if (!appwriteConfig.endpoint || !appwriteConfig.projectId) {
  console.error("Appwrite is not configured: set VITE_APPWRITE_ENDPOINT and VITE_APPWRITE_PROJECT_ID.");
}

const client = new Client();
if (appwriteConfig.endpoint) client.setEndpoint(appwriteConfig.endpoint);
if (appwriteConfig.projectId) client.setProject(appwriteConfig.projectId);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
