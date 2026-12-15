import { developmentRows } from "./development.ts";
import { foundationRows } from "./foundation.ts";
import type { SeedRow } from "./rows.ts";

export type { SeedRow } from "./rows.ts";

export const seedRows = (includeDevelopmentData: boolean): SeedRow[] => [
  ...foundationRows(),
  ...(includeDevelopmentData ? developmentRows() : []),
];
