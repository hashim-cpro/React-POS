import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, chooseHub, healthProbe, readSettings } from "../src/hub.ts";

const settings = { ...DEFAULT_SETTINGS, remoteEndpoint: "https://hub.example.com/v1", projectId: "shop" };

describe("chooseHub", () => {
  it("uses the shop network when the hub answers there", async () => {
    expect(await chooseHub(settings, async () => true)).toEqual({ endpoint: DEFAULT_SETTINGS.lanEndpoint, projectId: "shop", via: "lan" });
  });

  it("falls back to the remote address away from the shop", async () => {
    expect(await chooseHub(settings, async () => false)).toEqual({ endpoint: settings.remoteEndpoint, projectId: "shop", via: "remote" });
  });

  it("reports no hub when nothing is configured or reachable", async () => {
    expect((await chooseHub({ ...settings, remoteEndpoint: "" }, async () => false)).via).toBe("none");
  });
});

describe("healthProbe", () => {
  it("treats network errors as unreachable", async () => {
    const failing = (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;
    expect(await healthProbe(50, failing)("http://orderup.local/v1")).toBe(false);
  });

  it("calls the Appwrite health endpoint", async () => {
    const seen: string[] = [];
    const answering = (async (url: string) => {
      seen.push(url);
      return new Response("{}", { status: 200 });
    }) as unknown as typeof fetch;
    expect(await healthProbe(50, answering)("http://orderup.local/v1/")).toBe(true);
    expect(seen).toEqual(["http://orderup.local/v1/health/version"]);
  });
});

describe("readSettings", () => {
  it("keeps only known text settings", () => {
    expect(readSettings({ projectId: "a", printer: 4, other: "x" })).toEqual({ ...DEFAULT_SETTINGS, projectId: "a" });
  });
});
