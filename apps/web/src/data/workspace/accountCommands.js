import { selectProfilePictureId } from "../../features/account/accountSlice";
import { staffIdFor } from "../device";
import { engineCommand } from "./engineCommand";
import { savePreferences } from "./preferencesRow";

const saveAccount = (engine, _, state) => savePreferences(engine, staffIdFor(state.auth.user), { profilePictureId: selectProfilePictureId(state) || null });

export const changeAccount = engineCommand(saveAccount);
