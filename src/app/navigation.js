export const navigation = [
  { id: "dashboard", path: "/", label: "Dashboard", icon: "dashboard", capability: "reports_view" },
  { id: "inventory", path: "/inventory", label: "Inventory", icon: "inventory", capability: "inventory_view" },
  { id: "sales", path: "/sales", label: "Sales", icon: "sales" },
  { id: "purchases", path: "/purchases", label: "Purchases", icon: "purchases", capability: "purchases_view" },
  { id: "expenses", path: "/expenses", label: "Expenses", icon: "expenses", capability: "expenses_view" },
  { id: "settings", path: "/settings", label: "Settings", icon: "settings" },
];

export const FIXED_PAGE_IDS = ["sales", "settings"];

export const TILL_PAGE_ID = "sales";

export const RAIL_CAPACITY = 8;

export const PHONE_SLOT_COUNT = 4;

export const STORE_DEFAULT_NAVIGATION = navigation.map(({ id }) => ({ kind: "page", id }));

export const STORE_DEFAULT_PHONE_SLOTS = ["page:dashboard", "page:inventory", "page:purchases", "page:expenses"];

export const VIEW_SEARCH_PARAM = "view";

export const findPage = (id) => navigation.find((page) => page.id === id);

export const isNavigationMatch = (item, pathname) => (item.path === "/" ? pathname === "/" : pathname === item.path || pathname.startsWith(`${item.path}/`));

export const findNavigationItem = (pathname) => navigation.find((item) => isNavigationMatch(item, pathname));
