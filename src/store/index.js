import { configureStore } from "@reduxjs/toolkit";
import auth from "../features/auth/authSlice";
import account from "../features/account/accountSlice";
import inventory from "../features/inventory/inventorySlice";
import cart from "../features/sales/cartSlice";
import sales from "../features/sales/salesSlice";
import purchases from "../features/purchases/purchasesSlice";
import expenses from "../features/expenses/expensesSlice";
import appearance from "../features/settings/appearanceSlice";
import views from "../features/views/viewsSlice";
import fields from "../features/views/fieldsSlice";
import preferences from "../features/settings/preferencesReducer";
import { persistence, restoreSessionState } from "./persistence";
import sync from "./syncSlice";

export const store = configureStore({
  reducer: { auth, account, inventory, cart, sales, purchases, expenses, appearance, views, fields, preferences, sync },
  preloadedState: restoreSessionState(),
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistence),
});
