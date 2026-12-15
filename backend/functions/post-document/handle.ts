import { postDocument, toPostableDocument, validateDocument, type PostableDocument, type PostingResult } from "@orderup/domain";
import type { DocumentStore, Row, Write } from "../shared/store.ts";
import { loadOpenTargets, loadPostingContext } from "./context.ts";
import { parseSubmission, type Submission } from "./shape.ts";

export type Outcome = { accepted: true } | { accepted: false; problems: string[] };

interface Options {
  now: string;
  staffId?: string;
}

const rejected = (...problems: string[]): Outcome => ({ accepted: false, problems });

const stamp = (row: Row, now: string): Row => ({ createdAt: now, updatedAt: now, ...row });

const extrasFor = async (submission: Submission, store: DocumentStore): Promise<Record<string, unknown> | string> => {
  if (submission.table === "cheque_events") {
    const [cheque] = await store.byIds("cheques", [String(submission.header["chequeId"])]);
    return cheque ? { cheque } : "The cheque does not exist";
  }
  if (submission.table === "reversals") {
    const sourceTable = String(submission.header["sourceTable"]);
    const [source] = await store.byIds(sourceTable, [String(submission.header["sourceId"])]);
    if (!source) return "The document to reverse does not exist";
    const voucherId = typeof source["voucherId"] === "string" ? source["voucherId"] : null;
    const [vouchers, voucherLines, stockMovements] = await Promise.all([
      voucherId ? store.byIds("vouchers", [voucherId]) : Promise.resolve([]),
      voucherId ? store.where("voucher_lines", "voucherId", [voucherId]) : Promise.resolve([]),
      store.where("stock_movements", "sourceId", [String(source["id"])]),
    ]);
    return { source: { ...source, table: sourceTable, voucher: vouchers[0] ?? null, voucherLines, stockMovements } };
  }
  return {};
};

const writesFor = (submission: Submission, result: PostingResult, now: string): Write[] => {
  const header = stamp({ ...submission.header, status: "posted", voucherId: result.voucher?.id ?? null }, now);
  const children = Object.entries(submission.children).flatMap(([table, rows]) => rows.map((row) => ({ table, row: stamp(row, now), action: "create" as const })));
  const derived: Write[] = [
    ...(result.voucher ? [{ table: "vouchers", row: stamp({ ...result.voucher }, now), action: "create" as const }] : []),
    ...result.voucherLines.map((line) => ({ table: "voucher_lines", row: stamp({ ...line }, now), action: "create" as const })),
    ...result.stockMovements.map((movement) => ({ table: "stock_movements", row: stamp({ ...movement }, now), action: "create" as const })),
  ];
  const followUps: Write[] =
    submission.table === "reversals"
      ? [{ table: String(submission.header["sourceTable"]), row: { id: String(submission.header["sourceId"]), status: "reversed", reversalVoucherId: result.voucher?.id ?? null, updatedAt: now }, action: "update" }]
      : submission.table === "cheque_events"
        ? [{ table: "cheques", row: { id: String(submission.header["chequeId"]), status: String(submission.header["event"]), updatedAt: now }, action: "update" }]
        : [];
  return [{ table: submission.table, row: header, action: "create" }, ...children, ...derived, ...followUps];
};

const isConflict = (problem: unknown) => typeof problem === "object" && problem !== null && Reflect.get(problem, "code") === 409;

export const handlePostDocument = async (body: unknown, store: DocumentStore, options: Options): Promise<Outcome> => {
  const submission = parseSubmission(body);
  if (typeof submission === "string") return rejected(submission);

  const [existing] = await store.byIds(submission.table, [String(submission.header["id"])]);
  if (existing) return { accepted: true };

  const extras = await extrasFor(submission, store);
  if (typeof extras === "string") return rejected(extras);

  const document: PostableDocument = toPostableDocument(submission, extras);
  const context = await loadPostingContext(store, options.staffId);
  const openTargets = await loadOpenTargets(store, submission.children["payment_allocations"] ?? []);
  const validation = validateDocument(document, { ...context, openTargets });
  if (!validation.ok) return rejected(...validation.problems);

  let result: PostingResult;
  try {
    result = postDocument(document, context);
  } catch (problem) {
    return rejected(problem instanceof Error ? problem.message : String(problem));
  }

  try {
    await store.commit(writesFor(submission, result, options.now));
  } catch (problem) {
    if (isConflict(problem)) return { accepted: true };
    throw problem;
  }
  return { accepted: true };
};
