import { account } from "../services/appwrite";
import { createDocumentSync } from "./documentSync";
import { userPrefsLoaded } from "./remoteActions";

const selectParts = (state) => ({ views: state.views, preferences: state.preferences, account: state.account });

export const userPrefsSync = createDocumentSync({
  selectParts,
  canSave: (state) => Boolean(state.auth.user),
  ignored: [userPrefsLoaded.type],
  save: (_, prefs) => account.updatePrefs({ prefs }).catch((error) => console.error("Could not save preferences", error)),
});
