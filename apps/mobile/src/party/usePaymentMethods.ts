import type { Engine } from "@orderup/sync";
import { useLiveQuery } from "@orderup/sync/react";
import type { SegmentOption } from "../components/SegmentedControl.tsx";
import { textOf } from "../lib/cells.ts";

const PAYMENT_METHOD_TABLES = ["payment_methods"];

const loadPaymentMethods = async (engine: Engine): Promise<SegmentOption<string>[]> => {
  const rows = await engine.rows("payment_methods", { where: { active: true }, orderBy: [["position", "asc"]] });
  return rows.map((row) => ({ value: textOf(row.id), label: textOf(row.name) }));
};

export const usePaymentMethods = () => useLiveQuery(loadPaymentMethods, PAYMENT_METHOD_TABLES, []);
