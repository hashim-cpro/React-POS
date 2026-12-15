import { selectProfilePictureId } from "../account/accountSlice";
import { staffIdFor } from "../../../engine";
import { engineCommand } from "./engineCommand";
import { savePreferences } from "./preferencesRow";

const saveAccount = (engine, _, state) => savePreferences(engine, staffIdFor(state.auth.user), { profilePictureId: selectProfilePictureId(state) || null });

export const changeAccount = engineCommand(saveAccount);
