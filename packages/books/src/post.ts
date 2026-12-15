import { postDocument, toStoredDocument, validateDocument, type PostableDocument, type PostingResult } from "@orderup/domain";
import type { Engine, Row } from "@orderup/sync";
import { loadPostingContext } from "./context.ts";
import { openTargetsOf } from "./openTargets.ts";

export class DocumentProblem extends Error {
  readonly problems: readonly string[];

  constructor(problems: readonly string[]) {
    super(problems.join("; "));
    this.name = "DocumentProblem";
    this.problems = problems;
  }
}

const asRows = (rows: readonly object[]): Row[] => rows.map((row) => ({ ...row }) as Row);

const targetsFor = async (engine: Engine, document: PostableDocument) =>
  document.table === "payments" ? openTargetsOf(engine, document.header.partyId) : [];

export const post = async (engine: Engine, document: PostableDocument, postedBy?: string): Promise<PostingResult> => {
  const context = await loadPostingContext(engine, postedBy);
  const validation = validateDocument(document, { ...context, openTargets: await targetsFor(engine, document) });
  if (!validation.ok) throw new DocumentProblem(validation.problems);
  const result = postDocument(document, context);
  const stored = toStoredDocument(document);
  await engine.postDocument({
    table: stored.table,
    header: { ...stored.header, status: "posted", voucherId: result.voucher?.id ?? null },
    children: stored.children,
    derived: {
      vouchers: result.voucher ? asRows([result.voucher]) : [],
      voucher_lines: asRows(result.voucherLines),
      stock_movements: asRows(result.stockMovements),
    },
  });
  return result;
};
