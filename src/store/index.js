import { configureStore } from "@reduxjs/toolkit";
import auth from "../features/auth/authSlice";
import account from "../features/account/accountSlice";
import inventory from "../features/inventory/inventorySlice";
import cart from "../features/sales/cartSlice";
import sales from "../features/sales/salesSlice";
import purchases from "../features/purchases/purchasesSlice";
import expenses from "../features/expenses/expensesSlice";
import appearance from "../features/settings/appearanceSlice";
import stores from "../features/stores/storesSlice";
import views from "../features/views/viewsSlice";
import fields from "../features/views/fieldsSlice";
import preferences from "../features/settings/preferencesReducer";
import { rowSync } from "./rowSync";
import { storeConfigSync } from "./storeConfigSync";
import sync from "./syncSlice";
import { userPrefsSync } from "./userPrefsSync";

export const store = configureStore({
  reducer: { auth, account, inventory, cart, sales, purchases, expenses, appearance, stores, views, fields, preferences, sync },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(rowSync, storeConfigSync, userPrefsSync),
});
