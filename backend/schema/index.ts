import type { Schema } from "@orderup/sync";
import core from "./modules/core.ts";
import parties from "./modules/parties.ts";
import tax from "./modules/tax.ts";
import catalog from "./modules/catalog.ts";
import stock from "./modules/stock.ts";
import money from "./modules/money.ts";
import ledger from "./modules/ledger.ts";
import sales from "./modules/sales.ts";
import purchasing from "./modules/purchasing.ts";
import cheques from "./modules/cheques.ts";
import instalments from "./modules/instalments.ts";
import recovery from "./modules/recovery.ts";
import cash from "./modules/cash.ts";
import statements from "./modules/statements.ts";
import workspace from "./modules/workspace.ts";
import drafts from "./modules/drafts.ts";

export const SCHEMA_VERSION = 1;

const modules = { core, parties, tax, catalog, stock, money, ledger, sales, purchasing, cheques, instalments, recovery, cash, statements, workspace, drafts };

export const defaultSchema: Schema = {
  version: SCHEMA_VERSION,
  modules: Object.keys(modules),
  tables: Object.values(modules).flat(),
};
