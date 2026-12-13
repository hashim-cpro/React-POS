import { createAction } from "@reduxjs/toolkit";

export const storeDataLoaded = createAction("remote/storeDataLoaded");
export const rowReceived = createAction("remote/rowReceived");
export const rowDropped = createAction("remote/rowDropped");
export const storeConfigLoaded = createAction("remote/storeConfigLoaded");
export const userPrefsLoaded = createAction("remote/userPrefsLoaded");
