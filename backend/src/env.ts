export interface BackendEnv {
  endpoint: string;
  projectId: string;
  apiKey: string;
  selfSigned: boolean;
}

const REQUIRED = ["APPWRITE_ENDPOINT", "APPWRITE_PROJECT_ID", "APPWRITE_API_KEY"] as const;

type Source = Readonly<Record<string, string | undefined>>;

const value = (source: Source, name: string): string => source[name]?.trim() ?? "";

export const loadEnv = (source: Source = process.env): BackendEnv => {
  const missing = REQUIRED.filter((name) => !value(source, name));
  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}. Run npm run server:start -w @orderup/backend to create backend/server/.env, then add an API key from the Appwrite console.`);
  }
  const endpoint = value(source, "APPWRITE_ENDPOINT");
  if (!URL.canParse(endpoint)) throw new Error(`APPWRITE_ENDPOINT is not a URL: ${endpoint}`);
  return {
    endpoint,
    projectId: value(source, "APPWRITE_PROJECT_ID"),
    apiKey: value(source, "APPWRITE_API_KEY"),
    selfSigned: value(source, "APPWRITE_SELF_SIGNED") === "true",
  };
};
