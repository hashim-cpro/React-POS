import { join } from "node:path";

export const BACKEND_DIR = join(import.meta.dirname, "..");
export const GENERATED_DIR = join(BACKEND_DIR, "generated");
export const CLIENTS_DIR = join(BACKEND_DIR, "clients");

export const MANIFEST_FILE = "manifest.json";
export const APPWRITE_CONFIG_FILE = "appwrite.config.json";

export const outputDir = (client?: string): string => (client ? join(GENERATED_DIR, "clients", client) : GENERATED_DIR);
