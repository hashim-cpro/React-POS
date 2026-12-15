import { describe, expect, it } from "vitest";
import createOutbox from "../sync/outbox";
import retryDelay, { BASE_RETRY_DELAY, MAX_RETRY_DELAY } from "../sync/retryDelay";

describe("retryDelay", () => {
  it("doubles each attempt within a jittered window", () => {
    expect(retryDelay(0, () => 0)).toBe(BASE_RETRY_DELAY / 2);
    expect(retryDelay(0, () => 1)).toBe(BASE_RETRY_DELAY);
    expect(retryDelay(3, () => 1)).toBe(BASE_RETRY_DELAY * 8);
  });

  it("never waits longer than the maximum", () => {
    expect(retryDelay(50, () => 1)).toBe(MAX_RETRY_DELAY);
  });
});

describe("outbox", () => {
  it("keeps each key once and only hands out sendable keys", () => {
    const outbox = createOutbox(["sales"]);
    outbox.add(["inventory", "sales"]);
    expect(outbox.size()).toBe(2);
    expect(outbox.take((key) => key === "sales")).toEqual(["sales"]);
    expect(outbox.list()).toEqual(["inventory"]);
  });
});
