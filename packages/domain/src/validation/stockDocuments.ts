import type { StockAdjustmentDocument, StockCountDocument, TransferDocument } from "../types/documents.ts";
import { atLeastZero, belongsTo, check, nonEmpty, positiveQuantity, requiredText, validQuantity } from "./checks.ts";

const itemProblems = (label: string, itemId: string, unitCost: number): string[] => [...requiredText(`${label} item`, itemId), ...atLeastZero(`${label} unit cost`, unitCost)];

export const stockAdjustmentProblems = ({ header, lines }: StockAdjustmentDocument): string[] => [
  ...requiredText("location", header.locationId),
  ...nonEmpty("the adjustment", lines),
  ...belongsTo("line", lines, (row) => row.adjustmentId, header.id),
  ...lines.flatMap((line, index) => {
    const label = `line ${index + 1}`;
    const quantity = validQuantity(`${label} quantity`, line.quantity);
    return [...itemProblems(label, line.itemId, line.unitCost), ...quantity, ...(quantity.length === 0 ? check(line.quantity !== 0, `${label} quantity cannot be zero`) : [])];
  }),
];

export const stockCountProblems = ({ header, lines }: StockCountDocument): string[] => [
  ...requiredText("location", header.locationId),
  ...nonEmpty("the count", lines),
  ...belongsTo("line", lines, (row) => row.countId, header.id),
  ...lines.flatMap((line, index) => {
    const label = `line ${index + 1}`;
    const quantities = [...validQuantity(`${label} expected quantity`, line.expectedQuantity), ...validQuantity(`${label} counted quantity`, line.countedQuantity)];
    return [...itemProblems(label, line.itemId, line.unitCost), ...quantities, ...(quantities.length === 0 ? check(line.countedQuantity >= 0, `${label} counted quantity cannot be negative`) : [])];
  }),
];

export const transferProblems = ({ header, lines }: TransferDocument): string[] => [
  ...requiredText("from location", header.fromLocationId),
  ...requiredText("to location", header.toLocationId),
  ...check(header.fromLocationId !== header.toLocationId, "a transfer must move stock between two different locations"),
  ...nonEmpty("the transfer", lines),
  ...belongsTo("line", lines, (row) => row.transferId, header.id),
  ...lines.flatMap((line, index) => [...itemProblems(`line ${index + 1}`, line.itemId, line.unitCost), ...positiveQuantity(`line ${index + 1} quantity`, line.quantity)]),
];
