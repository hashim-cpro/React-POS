import { describe, expect, it } from "vitest";
import { createFakeRemote } from "../src/adapters/fakeRemote.ts";
import { device } from "./fixtures.ts";

describe("seed", () => {
  it("writes missing rows locally without queueing them, and the server copy wins later", async () => {
    const remote = createFakeRemote();
    const { engine } = await device({ remote, id: "till" });
    expect(await engine.seed("items", [{ id: "cash", name: "Cash" }])).toBe(1);
    expect(await engine.seed("items", [{ id: "cash", name: "Ignored" }])).toBe(0);
    expect(engine.status().pending).toBe(0);
    expect((await engine.get("items", "cash"))?.name).toBe("Cash");
    remote.write("items", { id: "cash", name: "Cash in hand", price: 0, active: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" });
    await engine.syncNow();
    expect((await engine.get("items", "cash"))?.name).toBe("Cash in hand");
    expect(remote.rows("items").filter((row) => row.name === "Cash")).toHaveLength(0);
  });
});
