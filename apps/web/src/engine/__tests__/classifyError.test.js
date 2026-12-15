import { describe, expect, it } from "vitest";
import classifyError, { describeError } from "../errors/classifyError";
import EngineError from "../errors/EngineError";
import { httpError } from "./httpError";

describe("classifyError", () => {
  it.each([
    [401, "auth", false],
    [403, "permission", false],
    [404, "config", false],
    [400, "rejected", false],
    [413, "tooLarge", false],
    [429, "rateLimited", true],
    [503, "server", true],
  ])("maps HTTP %i to %s", (code, kind, retryable) => {
    const error = classifyError(httpError(code), { online: true });
    expect(error.kind).toBe(kind);
    expect(error.retryable).toBe(retryable);
    expect(error.status).toBe(code);
  });

  it("treats any failure while offline as offline", () => {
    expect(classifyError(httpError(500), { online: false }).kind).toBe("offline");
  });

  it("recognises network, parse and storage failures", () => {
    expect(classifyError(new TypeError("Failed to fetch"), { online: true }).kind).toBe("network");
    expect(classifyError(new SyntaxError("Unexpected token"), { online: true }).kind).toBe("corrupt");
    expect(classifyError(Object.assign(new Error("full"), { name: "QuotaExceededError" }), { online: true }).kind).toBe("storage");
  });

  it("keeps an error that is already classified", () => {
    const error = new EngineError("permission");
    expect(classifyError(error)).toBe(error);
  });

  it("falls back to unknown for anything else", () => {
    expect(classifyError("boom", { online: true }).kind).toBe("unknown");
  });

  it("describes errors as plain serialisable objects", () => {
    expect(describeError(new EngineError("permission", { cause: new Error("Missing scope") }))).toEqual({
      kind: "permission",
      message: "This account isn't allowed to save this data.",
      detail: "Missing scope",
      retryable: false,
    });
  });
});
