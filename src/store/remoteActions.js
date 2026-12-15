import { createAction } from "@reduxjs/toolkit";

export const storeSwitched = createAction("remote/storeSwitched");
export const storeDataChanged = createAction("remote/storeDataChanged");
export const storeConfigLoaded = createAction("remote/storeConfigLoaded");
export const userPrefsLoaded = createAction("remote/userPrefsLoaded");

export const REMOTE_ACTION_TYPES = [storeSwitched.type, storeDataChanged.type, storeConfigLoaded.type, userPrefsLoaded.type];
