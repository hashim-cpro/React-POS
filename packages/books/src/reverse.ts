import type { DocumentStatus, Reversal, StockMovement, Voucher, VoucherLine } from "@orderup/domain";
import { createId, type Engine } from "@orderup/sync";
import { nextDocumentNumber } from "./numbering.ts";
import { post } from "./post.ts";
import { optionalText, text } from "./rows.ts";

interface ReverseRequest {
  table: string;
  id: string;
  reason: string;
  date: string;
  deviceId: string;
  postedBy?: string;
}

export const reverse = async (engine: Engine, request: ReverseRequest) => {
  const source = await engine.get(request.table, request.id);
  if (!source) throw new Error(`${request.table} ${request.id} does not exist`);
  const voucherId = optionalText(source.voucherId);
  const [voucher, voucherLines, stockMovements] = await Promise.all([
    voucherId ? engine.get("vouchers", voucherId) : Promise.resolve(undefined),
    voucherId ? engine.rows("voucher_lines", { where: { voucherId } }) : Promise.resolve([]),
    engine.rows("stock_movements", { where: { sourceId: request.id } }),
  ]);
  const header: Reversal = {
    id: createId(),
    number: await nextDocumentNumber(engine, request.deviceId, "reversals"),
    date: request.date,
    status: "draft",
    sourceTable: request.table,
    sourceId: request.id,
    reason: request.reason,
  };
  return post(
    engine,
    {
      table: "reversals",
      header,
      source: {
        table: request.table,
        id: request.id,
        status: text(source.status) as DocumentStatus,
        reversalVoucherId: optionalText(source.reversalVoucherId),
        voucher: (voucher as unknown as Voucher | undefined) ?? null,
        voucherLines: voucherLines as unknown as VoucherLine[],
        stockMovements: stockMovements as unknown as StockMovement[],
      },
    },
    request.postedBy,
  );
};
