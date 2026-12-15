import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { REPORT_LIMIT } from "../reporting/createReportLog";
import createReporter from "../reporting/createReporter";
import scrub from "../reporting/scrub";
import memoryStorage from "../storage/memoryStorage";
import { httpError } from "./httpError";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const setup = ({ send = vi.fn(async () => {}), canSend = () => true, storage = memoryStorage() } = {}) => {
  let id = 0;
  const reporter = createReporter({
    storage,
    send,
    canSend,
    now: () => "2026-12-15T10:00:00.000Z",
    createId: () => `report-${(id += 1)}`,
    location: () => ({ pathname: "/sales" }),
  });
  return { reporter, send, storage };
};

describe("scrub", () => {
  it("removes emails, long numbers and secrets", () => {
    expect(scrub("pat@example.com paid with 4111 1111 1111 1111 token=abc123 ?secret=xyz")).toBe(
      "[email] paid with [number] [secret] ?secret=[hidden]"
    );
  });
});

describe("reporter", () => {
  it("records the area, kind, page and a scrubbed message", () => {
    const { reporter } = setup();
    reporter.captureError(new Error("Broke for pat@example.com"), { area: "page", context: { note: "pat@example.com" } });
    expect(reporter.listReports()[0]).toMatchObject({
      area: "page",
      kind: "unknown",
      page: "/sales",
      message: "Broke for [email]",
      context: { note: "[email]" },
      count: 1,
      sent: false,
    });
  });

  it("counts repeats of the same problem instead of adding rows", () => {
    const { reporter } = setup();
    reporter.captureError(httpError(503), { area: "sync" });
    reporter.captureError(httpError(503), { area: "sync" });
    expect(reporter.listReports()).toHaveLength(1);
    expect(reporter.listReports()[0].count).toBe(2);
  });

  it("keeps only the newest reports and survives a reload", () => {
    const storage = memoryStorage();
    const { reporter } = setup({ storage });
    for (let index = 0; index < REPORT_LIMIT + 5; index += 1) reporter.captureError(new Error(`problem ${index}`));
    expect(reporter.listReports()).toHaveLength(REPORT_LIMIT);
    expect(setup({ storage }).reporter.listReports()[0].message).toBe(`problem ${REPORT_LIMIT + 4}`);
  });

  it("uploads once a user is known and marks reports sent", async () => {
    const { reporter, send } = setup();
    reporter.captureError(new Error("first"));
    await vi.advanceTimersByTimeAsync(5000);
    expect(send).not.toHaveBeenCalled();
    reporter.setUser("user-1");
    await vi.advanceTimersByTimeAsync(5000);
    expect(send).toHaveBeenCalledWith("user-1", expect.objectContaining({ message: "first" }));
    expect(reporter.listReports()[0].sent).toBe(true);
  });

  it("keeps reports unsent when the upload fails and never reports its own failure", async () => {
    const send = vi.fn(async () => {
      throw httpError(500);
    });
    const { reporter } = setup({ send });
    reporter.setUser("user-1");
    reporter.captureError(new Error("first"));
    await vi.advanceTimersByTimeAsync(5000);
    expect(reporter.listReports()).toHaveLength(1);
    expect(reporter.listReports()[0].sent).toBe(false);
  });

  it("stays local when reports are not set up on the server", async () => {
    const { reporter, send } = setup({ canSend: () => false });
    reporter.setUser("user-1");
    reporter.captureError(new Error("first"));
    await vi.advanceTimersByTimeAsync(5000);
    expect(send).not.toHaveBeenCalled();
  });

  it("sends a user's report straight away with recent problems attached", async () => {
    const { reporter, send } = setup();
    reporter.setUser("user-1");
    reporter.captureError(new Error("till froze"), { area: "page" });
    reporter.submitUserReport({ message: "The till froze", includeRecent: true });
    await vi.advanceTimersByTimeAsync(0);
    const userReport = send.mock.calls.map(([, report]) => report).find((report) => report.area === "user");
    expect(userReport.message).toBe("The till froze");
    expect(userReport.context.recent).toContain("page/unknown: till froze");
  });

  it("notifies subscribers when reports change", () => {
    const { reporter } = setup();
    const listener = vi.fn();
    const unsubscribe = reporter.subscribeReports(listener);
    reporter.captureError(new Error("first"));
    unsubscribe();
    reporter.clearReports();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
