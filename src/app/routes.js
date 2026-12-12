import DashboardPage from "../features/dashboard/DashboardPage";
import ExpensesPage from "../features/expenses/ExpensesPage";
import InventoryPage from "../features/inventory/InventoryPage";
import PurchasesPage from "../features/purchases/PurchasesPage";
import SalesPage from "../features/sales/SalesPage";
import SettingsPage from "../features/settings/SettingsPage";

export const pages = {
  "/": DashboardPage,
  "/inventory": InventoryPage,
  "/sales": SalesPage,
  "/purchases": PurchasesPage,
  "/expenses": ExpensesPage,
  "/settings": SettingsPage,
};
