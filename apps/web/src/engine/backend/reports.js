import { engine } from "../database";
import { enqueueWrite } from "../writeQueue";

const LIMITS = { area: 16, kind: 32, message: 1000, detail: 2000, context: 2000, page: 200, userAgent: 512 };

const clip = (value, limit) => String(value ?? "").slice(0, limit);

const contextText = (context = {}) =>
  Object.entries(context)
    .map(([key, value]) => `${key}: ${typeof value === "string" ? value : String(value)}`)
    .join("\n");

export const reportsEnabled = () => true;

export const sendReport = (_userId, report) =>
  enqueueWrite(
    () =>
      engine.insert("problem_reports", {
        area: clip(report.area, LIMITS.area),
        kind: clip(report.kind, LIMITS.kind),
        message: clip(report.message, LIMITS.message) || report.kind,
        detail: clip(report.detail, LIMITS.detail),
        context: clip(contextText(report.context), LIMITS.context),
        page: clip(report.page, LIMITS.page),
        userAgent: clip(globalThis.navigator?.userAgent, LIMITS.userAgent),
        occurrences: report.count ?? 1,
        occurredAt: report.at,
      }),
    "problem report"
  );
