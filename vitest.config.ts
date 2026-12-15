import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: ["packages/*", "backend", "apps/desktop", "apps/web"],
    passWithNoTests: true,
  },
});
