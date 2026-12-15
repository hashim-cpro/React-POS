const env = import.meta.env;

export const appwriteConfig = {
  endpoint: env.VITE_APPWRITE_ENDPOINT,
  projectId: env.VITE_APPWRITE_PROJECT_ID,
  databaseId: env.VITE_APPWRITE_DATABASE_ID,
  profilePicturesBucketId: env.VITE_PROFILE_PICTURES_BUCKET_ID,
  reportsCollectionId: env.VITE_REPORTS_COLLECTION,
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

const REQUIRED_SETTINGS = {
  VITE_APPWRITE_ENDPOINT: appwriteConfig.endpoint,
  VITE_APPWRITE_PROJECT_ID: appwriteConfig.projectId,
  VITE_APPWRITE_DATABASE_ID: appwriteConfig.databaseId,
};

export const missingSettings = () =>
  Object.entries(REQUIRED_SETTINGS)
    .filter(([, value]) => !value)
    .map(([name]) => name);
