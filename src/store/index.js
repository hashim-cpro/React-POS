import { configureStore } from "@reduxjs/toolkit";
import auth from "../features/auth/authSlice";
import account from "../features/account/accountSlice";
import inventory from "../features/inventory/inventorySlice";
import cart from "../features/sales/cartSlice";
import sales from "../features/sales/salesSlice";
import purchases from "../features/purchases/purchasesSlice";
import expenses from "../features/expenses/expensesSlice";
import { persistence, restoreSessionState } from "./persistence";

export const store = configureStore({
  reducer: { auth, account, inventory, cart, sales, purchases, expenses },
  preloadedState: restoreSessionState(),
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistence),
});
