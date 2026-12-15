import { parseArgs } from "node:util";
import type { Manifest } from "@orderup/sync";
import { seedRows } from "../seed/index.ts";
import { createServices } from "./appwriteClient.ts";
import { readGenerated, runMain } from "./cli.ts";
import { loadEnv } from "./env.ts";
import { MANIFEST_FILE } from "./paths.ts";
import { PROJECT } from "./project.ts";
import { seedDatabase } from "./seedDatabase.ts";
import { seedProblems } from "./seedProblems.ts";

runMain(async () => {
  const { values } = parseArgs({
    options: {
      client: { type: "string" },
      "dry-run": { type: "boolean", default: false },
      "foundation-only": { type: "boolean", default: false },
    },
  });
  const manifest = readGenerated<Manifest>(MANIFEST_FILE, values.client);
  const rows = seedRows(!values["foundation-only"]);
  const problems = seedProblems(manifest, rows);
  if (problems.length) throw new Error(`Seed data does not match the manifest:\n${problems.join("\n")}`);
  if (values["dry-run"]) {
    console.log(`Seed data is valid: ${rows.length} rows. Nothing was written.`);
    return;
  }
  const { tables } = createServices(loadEnv());
  await seedDatabase(
    { upsertRows: async (databaseId, tableId, batch) => void (await tables.upsertRows({ databaseId, tableId, rows: batch })) },
    PROJECT.databaseId,
    rows,
    (message) => console.log(message),
  );
  console.log(`Seeded ${rows.length} rows.`);
});
