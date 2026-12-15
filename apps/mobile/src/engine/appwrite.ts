import { Client } from "appwrite";
import type { ServerSettings } from "../lib/serverSettings.ts";

export const DATABASE_ID = "orderup";
export const POST_DOCUMENT_FUNCTION_ID = "post-document";
export const REGISTER_DEVICE_FUNCTION_ID = "register-device";

export const createClient = (settings: ServerSettings): Client => new Client().setEndpoint(settings.endpoint).setProject(settings.projectId);
