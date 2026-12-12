import {
  ArchiveBoxIcon,
  BanknotesIcon,
  CalculatorIcon,
  Cog6ToothIcon,
  PresentationChartBarIcon,
  ShoppingCartIcon,
} from "@heroicons/react/24/outline";
import {
  ArchiveBoxIcon as ArchiveBoxSolidIcon,
  BanknotesIcon as BanknotesSolidIcon,
  CalculatorIcon as CalculatorSolidIcon,
  Cog6ToothIcon as Cog6ToothSolidIcon,
  PresentationChartBarIcon as PresentationChartBarSolidIcon,
  ShoppingCartIcon as ShoppingCartSolidIcon,
} from "@heroicons/react/24/solid";
import DashboardPage from "../features/dashboard/DashboardPage";
import ExpensesPage from "../features/expenses/ExpensesPage";
import InventoryPage from "../features/inventory/InventoryPage";
import PurchasesPage from "../features/purchases/PurchasesPage";
import SalesPage from "../features/sales/SalesPage";
import SettingsPage from "../features/settings/SettingsPage";

export const navigation = [
  {
    path: "/",
    label: "Dashboard",
    page: DashboardPage,
    icon: PresentationChartBarIcon,
    activeIcon: PresentationChartBarSolidIcon,
  },
  { path: "/inventory", label: "Inventory", page: InventoryPage, icon: ArchiveBoxIcon, activeIcon: ArchiveBoxSolidIcon },
  { path: "/sales", label: "Sales", page: SalesPage, icon: CalculatorIcon, activeIcon: CalculatorSolidIcon, featured: true },
  { path: "/purchases", label: "Purchases", page: PurchasesPage, icon: ShoppingCartIcon, activeIcon: ShoppingCartSolidIcon },
  { path: "/expenses", label: "Expenses", page: ExpensesPage, icon: BanknotesIcon, activeIcon: BanknotesSolidIcon },
  {
    path: "/settings",
    label: "Settings",
    page: SettingsPage,
    icon: Cog6ToothIcon,
    activeIcon: Cog6ToothSolidIcon,
    desktopOnly: true,
  },
];
