import { parseArgs } from "node:util";
import { runMain } from "./cli.ts";
import { readManifestAt } from "./gitManifest.ts";
import { outputDir } from "./paths.ts";
import { buildTarget, driftProblems, evolutionProblems, writeTarget, type Target } from "./targets.ts";
import { clientNames, loadVariant } from "./variants.ts";

const { values } = parseArgs({
  options: {
    client: { type: "string" },
    check: { type: "boolean", default: false },
    base: { type: "string" },
  },
});

const buildTargets = async (): Promise<Target[]> => {
  const variants = await Promise.all((values.client ? [values.client] : clientNames()).map(loadVariant));
  return [
    ...(values.client ? [] : [buildTarget(outputDir())]),
    ...variants.map((variant) => buildTarget(outputDir(variant.name), variant)),
  ];
};

const previousManifest = (target: Target) => readManifestAt(values.base ?? "HEAD", target.dir);

const problemsFor = (target: Target): string[] => [
  ...(values.check ? driftProblems(target) : []),
  ...evolutionProblems(target, previousManifest(target)),
];

runMain(async () => {
  const targets = await buildTargets();
  const problems = targets.flatMap(problemsFor);
  if (problems.length) throw new Error(`Schema check failed:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`);
  if (values.check) {
    console.log(`Generated files are up to date: ${targets.map((target) => target.label).join(", ")}.`);
    return;
  }
  targets.forEach(writeTarget);
  targets.forEach((target) => console.log(`Wrote ${target.label} to ${target.dir} (manifest version ${target.manifest.version}).`));
});
