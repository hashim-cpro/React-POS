import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { build } from "esbuild";
import { FUNCTION_BUILD_DIR, FUNCTIONS } from "../functions/catalog.ts";
import { BACKEND_DIR } from "./paths.ts";

const buildOne = async (id: string) => {
  const outdir = join(BACKEND_DIR, FUNCTION_BUILD_DIR, id);
  await rm(outdir, { recursive: true, force: true });
  await mkdir(outdir, { recursive: true });
  await build({
    entryPoints: [join(BACKEND_DIR, "functions", id, "main.ts")],
    outfile: join(outdir, "index.js"),
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node22",
    banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
    logLevel: "warning",
  });
  await writeFile(join(outdir, "package.json"), `${JSON.stringify({ name: id, private: true, type: "module", main: "index.js" }, null, 2)}\n`);
  return outdir;
};

for (const { id } of FUNCTIONS) console.log(`Built ${id} into ${await buildOne(id)}`);
