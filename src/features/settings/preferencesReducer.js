import { combineReducers } from "@reduxjs/toolkit";
import keymap from "./keymapSlice";
import navigation from "./navigationSlice";

export default combineReducers({ navigation, keymap });
