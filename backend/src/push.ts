import { setTimeout } from "node:timers/promises";
import { parseArgs } from "node:util";
import { createServices } from "./appwriteClient.ts";
import { appwriteSchemaApi } from "./appwriteSchemaApi.ts";
import type { AppwriteProjectConfig } from "./appwriteTypes.ts";
import { readGenerated, runMain } from "./cli.ts";
import { loadEnv } from "./env.ts";
import { APPWRITE_CONFIG_FILE } from "./paths.ts";
import { dryRun, pushSchema } from "./pushSchema.ts";

runMain(async () => {
  const { values } = parseArgs({ options: { client: { type: "string" }, "dry-run": { type: "boolean", default: false } } });
  const isDryRun = values["dry-run"];
  const config = readGenerated<AppwriteProjectConfig>(APPWRITE_CONFIG_FILE, values.client);
  const api = appwriteSchemaApi(createServices(loadEnv()));
  await pushSchema(isDryRun ? dryRun(api) : api, config, {
    log: (message) => console.log(isDryRun ? `[dry run] ${message}` : message),
    wait: !isDryRun,
    pollMs: 1000,
    timeoutMs: 300_000,
    sleep: (ms) => setTimeout(ms),
  });
  console.log(isDryRun ? "Dry run finished, nothing was written." : `Pushed ${config.tables.length} tables to ${config.tablesDB.map((database) => database.$id).join(", ")}.`);
});
