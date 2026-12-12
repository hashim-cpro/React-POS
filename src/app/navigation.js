export const navigation = [
  { path: "/", label: "Dashboard", icon: "dashboard", onPhone: true },
  { path: "/inventory", label: "Inventory", icon: "inventory", onPhone: true },
  { path: "/sales", label: "Sales", icon: "sales", onPhone: true, featured: true },
  { path: "/purchases", label: "Purchases", icon: "purchases", onPhone: true },
  { path: "/expenses", label: "Expenses", icon: "expenses", onPhone: true },
  { path: "/settings", label: "Settings", icon: "settings", onPhone: false },
].map((item, index) => ({ ...item, shortcut: `Alt ${index + 1}` }));

export const findNavigationItem = (pathname) => navigation.find((item) => item.path === pathname);
