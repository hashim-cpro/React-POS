import { describe, expect, it } from "vitest";
import { createFakeRemote } from "../src/adapters/fakeRemote.ts";
import { gateRemote } from "../src/adapters/gatedRemote.ts";

describe("gated remote", () => {
  it("refuses every request and opens no subscription until a server is set", async () => {
    let ready = false;
    const server = createFakeRemote();
    server.write("items", { id: "a", name: "Brake pad", updatedAt: "2026-12-15T00:00:00.000Z" });
    let subscribed = 0;
    const remote = gateRemote(() => ready, { ...server, subscribe: (tables, onChange) => (subscribed++, server.subscribe(tables, onChange)) }, "Set up a server first");

    await expect(remote.pull({ table: "items", cursor: null, limit: 10, filters: [] })).rejects.toThrow("Set up a server first");
    remote.subscribe(["items"], () => undefined)();
    expect(subscribed).toBe(0);

    ready = true;
    const page = await remote.pull({ table: "items", cursor: null, limit: 10, filters: [] });
    expect(page.rows.map((row) => row["id"])).toEqual(["a"]);
    remote.subscribe(["items"], () => undefined)();
    expect(subscribed).toBe(1);
  });
});
