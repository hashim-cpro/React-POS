import { readFileSync } from "node:fs";
import { join } from "node:path";
import { outputDir } from "./paths.ts";

export const readGenerated = <T>(file: string, client?: string): T => JSON.parse(readFileSync(join(outputDir(client), file), "utf8")) as T;

const describeError = (error: unknown): string => {
  if (!(error instanceof Error)) return String(error);
  return error.cause instanceof Error ? `${error.message}: ${error.cause.message}` : error.message;
};

export const runMain = (main: () => Promise<void>): void => {
  main().catch((error: unknown) => {
    console.error(describeError(error));
    process.exit(1);
  });
};
