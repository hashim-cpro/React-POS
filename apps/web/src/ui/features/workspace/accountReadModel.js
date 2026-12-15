import { accountLoaded } from "../account/accountSlice";
import { profilePictureUrl, staffIdFor, defineReadModel } from "../../../engine";
import { PREFERENCES_TABLE, loadPreferences } from "./preferencesRow";

export const accountReadModel = defineReadModel({
  name: "account",
  tables: [PREFERENCES_TABLE],
  load: async (engine, state) => {
    const profilePictureId = (await loadPreferences(engine, staffIdFor(state.auth.user)))?.profilePictureId;
    return profilePictureId ? { profilePictureId, profilePictureUrl: profilePictureUrl(profilePictureId) } : {};
  },
  loaded: accountLoaded,
});
