import { expensesList } from "../expenses/expensesList";
import { inventoryList } from "../inventory/inventoryList";
import { khataList } from "../khata/khataList";
import { purchasesList } from "../purchases/purchasesList";
import { salesHistoryList } from "../sales/salesHistoryList";

export const listPages = [inventoryList, salesHistoryList, purchasesList, khataList, expensesList];

export const findListPage = (page) => listPages.find((list) => list.page === page);

export const viewPath = (view) => `${findListPage(view.page)?.path ?? "/"}?view=${encodeURIComponent(view.id)}`;
