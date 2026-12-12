import DashboardPage from "../features/dashboard/DashboardPage";
import ExpensesPage from "../features/expenses/ExpensesPage";
import InventoryPage from "../features/inventory/InventoryPage";
import PurchasesPage from "../features/purchases/PurchasesPage";
import SalesPage from "../features/sales/SalesPage";
import SettingsPage from "../features/settings/SettingsPage";

export const navigation = [
  { path: "/", label: "Dashboard", icon: "dashboard", page: DashboardPage, showOnMobile: true },
  { path: "/inventory", label: "Inventory", icon: "inventory", page: InventoryPage, showOnMobile: true },
  { path: "/sales", label: "Sales", icon: "sales", page: SalesPage, showOnMobile: true, featured: true },
  { path: "/purchases", label: "Purchases", icon: "purchases", page: PurchasesPage, showOnMobile: true },
  { path: "/expenses", label: "Expenses", icon: "expenses", page: ExpensesPage, showOnMobile: true },
  { path: "/settings", label: "Settings", icon: "settings", page: SettingsPage, showOnMobile: false },
];
