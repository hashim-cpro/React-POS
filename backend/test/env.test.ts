import { describe, expect, it } from "vitest";
import { loadEnv } from "../src/env.ts";

const complete = { APPWRITE_ENDPOINT: "http://localhost/v1", APPWRITE_PROJECT_ID: "orderup", APPWRITE_API_KEY: "standard_test" };

describe("loadEnv", () => {
  it("reads the Appwrite connection", () => {
    expect(loadEnv(complete)).toEqual({ endpoint: "http://localhost/v1", projectId: "orderup", apiKey: "standard_test", selfSigned: false });
    expect(loadEnv({ ...complete, APPWRITE_SELF_SIGNED: "true" }).selfSigned).toBe(true);
  });

  it("names every missing variable", () => {
    expect(() => loadEnv({})).toThrow("Missing environment variables: APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_API_KEY");
    expect(() => loadEnv({ ...complete, APPWRITE_API_KEY: "  " })).toThrow("Missing environment variables: APPWRITE_API_KEY");
  });

  it("rejects an endpoint that is not a URL", () => {
    expect(() => loadEnv({ ...complete, APPWRITE_ENDPOINT: "localhost" })).toThrow("APPWRITE_ENDPOINT is not a URL");
  });
});
