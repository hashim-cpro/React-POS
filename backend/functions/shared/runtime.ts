import { Client, TablesDB } from "node-appwrite";

export interface FunctionRequest {
  bodyJson: unknown;
  headers: Record<string, string | undefined>;
}

export interface FunctionResponse {
  json: (body: unknown, status?: number) => unknown;
}

export interface FunctionContext {
  req: FunctionRequest;
  res: FunctionResponse;
  log: (message: string) => void;
  error: (message: string) => void;
}

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
};

export const databaseId = () => process.env["ORDERUP_DATABASE_ID"] ?? "orderup";

export const tablesFor = (req: FunctionRequest): TablesDB => {
  const key = req.headers["x-appwrite-key"];
  if (!key) throw new Error("The function needs a dynamic API key (x-appwrite-key)");
  const client = new Client()
    .setEndpoint(required("APPWRITE_FUNCTION_API_ENDPOINT"))
    .setProject(required("APPWRITE_FUNCTION_PROJECT_ID"))
    .setKey(key);
  return new TablesDB(client);
};

export const userIdOf = (req: FunctionRequest): string | undefined => req.headers["x-appwrite-user-id"];

export const isConflict = (problem: unknown): boolean =>
  typeof problem === "object" && problem !== null && Reflect.get(problem, "code") === 409;
